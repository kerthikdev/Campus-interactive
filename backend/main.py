import os
import re
import pty
import fcntl
import shutil
import signal
import struct
import termios
import asyncio
import threading
import tempfile
import time
import json
import shlex
import socket
import subprocess
import base64
import uuid
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import engine, Base, get_db, get_mongo_db
import models
import schemas
from auth import (
    verify_user_password, get_password_hash, create_access_token,
    get_current_user, require_roles
)
from seed import seed_database

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LearnHub API",
    description="All-in-One Learning Management & Productivity SaaS Backend",
    version="1.0.0"
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_origin_regex=r"https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    seed_database()

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "platform": "LearnHub", "version": "1.0.0"}

@app.get("/health")
def appsail_health_check():
    return {"status": "ok"}

# ─── UBUNTU SANDBOX API ───────────────────────────────────────────────────────
class CommandExecRequest(schemas.BaseModel):
    command: str
    cwd: Optional[str] = None
    timeout: Optional[int] = 25
    user: Optional[str] = "ubuntu"

class CommandCompleteRequest(schemas.BaseModel):
    command: str
    cwd: Optional[str] = None
    user: Optional[str] = "ubuntu"

# -----------------------------------------------------------------------------
# Direct Remote Ubuntu Server SSH Configuration & Connection Engine
# -----------------------------------------------------------------------------
SSH_CONFIG_FILE = os.path.abspath(os.path.join(os.path.dirname(__file__), "ssh_config.json"))
DEFAULT_SSH_KEY = os.path.abspath(os.path.join(os.path.dirname(__file__), "remote_ubuntu.pem"))
_MONGO_SSH_BOOTSTRAPPED = False


def _persist_ssh_to_mongo(cfg: dict, key_pem: Optional[str] = None) -> None:
    try:
        mdb = get_mongo_db()
        if mdb is None:
            return
        update_fields = {
            "host": cfg.get("host", ""),
            "user": cfg.get("user", "ubuntu"),
            "port": int(cfg.get("port", 22) or 22),
            "description": cfg.get("description", "AWS EC2 Ubuntu 24.04 LTS Instance"),
            "updated_at": time.time(),
        }
        if key_pem is not None:
            update_fields["private_key_pem"] = key_pem
        mdb["ssh_credentials"].update_one(
            {"_id": "default"},
            {"$set": update_fields},
            upsert=True,
        )
    except Exception:
        pass


def _delete_ssh_from_mongo() -> None:
    try:
        mdb = get_mongo_db()
        if mdb is not None:
            mdb["ssh_credentials"].delete_one({"_id": "default"})
    except Exception:
        pass


def load_ssh_config() -> dict:
    global _MONGO_SSH_BOOTSTRAPPED
    default_cfg = {
        "host": "",
        "user": "ubuntu",
        "port": 22,
        "key_path": DEFAULT_SSH_KEY,
        "enabled": True,
        "description": "AWS EC2 Ubuntu 24.04 LTS Instance"
    }
    if os.path.exists(SSH_CONFIG_FILE):
        try:
            with open(SSH_CONFIG_FILE, "r") as f:
                saved = json.load(f)
                default_cfg.update(saved)
        except Exception:
            pass

    key_exists = os.path.exists(DEFAULT_SSH_KEY) and os.path.getsize(DEFAULT_SSH_KEY) > 0
    if not _MONGO_SSH_BOOTSTRAPPED and (not default_cfg.get("host") or not key_exists):
        _MONGO_SSH_BOOTSTRAPPED = True
        try:
            mdb = get_mongo_db()
            if mdb is not None:
                doc = mdb["ssh_credentials"].find_one({"_id": "default"})
                if doc and doc.get("host") and doc.get("private_key_pem"):
                    default_cfg["host"] = str(doc.get("host", "")).strip()
                    default_cfg["user"] = str(doc.get("user", "ubuntu")).strip() or "ubuntu"
                    default_cfg["port"] = int(doc.get("port", 22) or 22)
                    default_cfg["key_path"] = DEFAULT_SSH_KEY
                    with open(DEFAULT_SSH_KEY, "w") as kf:
                        kf.write(normalize_private_key(doc["private_key_pem"]))
                    os.chmod(DEFAULT_SSH_KEY, 0o600)
                    with open(SSH_CONFIG_FILE, "w") as sf:
                        json.dump(default_cfg, sf, indent=2)
                    os.chmod(SSH_CONFIG_FILE, 0o600)
        except Exception:
            pass
    return default_cfg


def save_ssh_config(cfg: dict):
    with open(SSH_CONFIG_FILE, "w") as f:
        json.dump(cfg, f, indent=2)
    try:
        os.chmod(SSH_CONFIG_FILE, 0o600)
    except Exception:
        pass


def parse_host_and_user(raw_host: str, fallback_user: str = "ubuntu"):
    cleaned = (raw_host or "").strip()
    user = (fallback_user or "ubuntu").strip() or "ubuntu"
    if "@" in cleaned:
        u_part, h_part = cleaned.split("@", 1)
        if u_part.strip():
            user = u_part.strip()
        cleaned = h_part.strip()
    # Strip optional :port suffix if pasted like 1.2.3.4:22
    if ":" in cleaned and cleaned.count(":") == 1:
        cleaned = cleaned.split(":", 1)[0].strip()
    return cleaned, user


def normalize_private_key(raw_key: str) -> str:
    return (raw_key or "").replace("\r\n", "\n").replace("\r", "\n").strip() + "\n"


def is_valid_pem_key(key_text: str) -> bool:
    normalized = (key_text or "").strip()
    return "BEGIN " in normalized and "PRIVATE KEY" in normalized and "END " in normalized

_SSH_CACHE = {
    "host": "",
    "port": 0,
    "reachable": False,
    "last_checked": 0.0
}

def is_ssh_host_reachable(host: str, port: int = 22, cache_seconds: float = 3.0) -> bool:
    global _SSH_CACHE
    if not host or not host.strip():
        return False
    now = time.time()
    if (
        _SSH_CACHE["host"] == host and
        _SSH_CACHE["port"] == port and
        (now - _SSH_CACHE["last_checked"]) < cache_seconds
    ):
        return _SSH_CACHE["reachable"]

    reachable = False
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(0.6)
        s.connect((host, port))
        s.close()
        reachable = True
    except Exception:
        reachable = False

    _SSH_CACHE = {
        "host": host,
        "port": port,
        "reachable": reachable,
        "last_checked": now
    }
    return reachable

class SSHConfigRequest(schemas.BaseModel):
    host: Optional[str] = ""
    user: Optional[str] = "ubuntu"
    port: Optional[int] = 22
    key_path: Optional[str] = None
    private_key: Optional[str] = None

@app.get("/api/sandbox/ssh/config")
def get_ssh_configuration():
    cfg = load_ssh_config()
    key_path = cfg.get("key_path", DEFAULT_SSH_KEY)
    host_val = cfg.get("host", "").strip()
    has_key = os.path.exists(key_path) and os.path.getsize(key_path) > 0
    return {
        "host": host_val,
        "user": cfg.get("user", "ubuntu"),
        "port": cfg.get("port", 22),
        "has_key": has_key,
        "has_saved_credentials": bool(host_val and has_key),
        "description": cfg.get("description", "AWS EC2 Ubuntu 24.04 LTS Instance")
    }

@app.post("/api/sandbox/ssh/config")
def update_ssh_configuration(req: SSHConfigRequest):
    global _SSH_CACHE
    cfg = load_ssh_config()
    if req.host is not None:
        parsed_host, parsed_user = parse_host_and_user(req.host, req.user or cfg.get("user", "ubuntu"))
        cfg["host"] = parsed_host
        cfg["user"] = parsed_user
    elif req.user:
        cfg["user"] = req.user.strip()
    if req.port:
        cfg["port"] = req.port
    if req.key_path:
        cfg["key_path"] = req.key_path.strip()
    normalized_key = None
    if req.private_key and req.private_key.strip():
        if not is_valid_pem_key(req.private_key):
            raise HTTPException(
                status_code=400,
                detail="Invalid private key format. Paste a valid PEM private key (-----BEGIN ... PRIVATE KEY-----)."
            )
        normalized_key = normalize_private_key(req.private_key)
        with open(DEFAULT_SSH_KEY, "w") as f:
            f.write(normalized_key)
        os.chmod(DEFAULT_SSH_KEY, 0o600)
        cfg["key_path"] = DEFAULT_SSH_KEY

    save_ssh_config(cfg)
    _persist_ssh_to_mongo(cfg, normalized_key)
    _SSH_CACHE = {
        "host": cfg.get("host", ""),
        "port": cfg.get("port", 22),
        "reachable": False,
        "last_checked": 0.0
    }
    return {"status": "success", "config": get_ssh_configuration()}

@app.delete("/api/sandbox/ssh/config")
def clear_ssh_configuration():
    global _SSH_CACHE
    cfg = load_ssh_config()
    cfg["host"] = ""
    cfg["user"] = "ubuntu"
    cfg["port"] = 22
    save_ssh_config(cfg)
    if os.path.exists(DEFAULT_SSH_KEY):
        try:
            os.remove(DEFAULT_SSH_KEY)
        except Exception:
            pass
    _delete_ssh_from_mongo()
    _SSH_CACHE = {"host": "", "port": 0, "reachable": False, "last_checked": 0.0}
    return {"status": "success", "config": get_ssh_configuration()}

@app.post("/api/sandbox/ssh/test")
async def test_ssh_connection(req: Optional[SSHConfigRequest] = None):
    global _SSH_CACHE
    cfg = load_ssh_config()
    raw_host = req.host if req and req.host else cfg.get("host", "")
    raw_user = req.user if req and req.user else cfg.get("user", "ubuntu")
    host, user = parse_host_and_user(raw_host, raw_user)
    port = (req.port if req and req.port else cfg.get("port", 22))
    saved_key_path = cfg.get("key_path", DEFAULT_SSH_KEY)

    if not host:
        return {
            "status": "error",
            "connected": False,
            "message": "Please enter the EC2 Public IP address."
        }

    temp_key_file = None
    active_key_path = saved_key_path
    provided_key = req.private_key.strip() if req and req.private_key else ""

    if provided_key:
        if not is_valid_pem_key(provided_key):
            return {
                "status": "error",
                "connected": False,
                "message": "Invalid private key format. Expected -----BEGIN ... PRIVATE KEY-----."
            }
        fd, temp_key_file = tempfile.mkstemp(prefix="learnhub_test_", suffix=".pem")
        with os.fdopen(fd, "w") as tf:
            tf.write(normalize_private_key(provided_key))
        os.chmod(temp_key_file, 0o600)
        active_key_path = temp_key_file
    elif not os.path.exists(active_key_path) or os.path.getsize(active_key_path) == 0:
        return {
            "status": "error",
            "connected": False,
            "message": "No private key found. Please paste or upload your .pem private key."
        }
    else:
        try:
            os.chmod(active_key_path, 0o600)
        except Exception:
            pass

    _SSH_CACHE["last_checked"] = 0.0
    start_t = time.time()
    try:
        ssh_bin = shutil.which("ssh")
        ok = False
        sys_info = ""
        err_msg = ""

        if ssh_bin:
            cmd = [
                ssh_bin,
                "-i", active_key_path,
                "-p", str(port),
                "-o", "StrictHostKeyChecking=no",
                "-o", "UserKnownHostsFile=/dev/null",
                "-o", "PreferredAuthentications=publickey",
                "-o", "PasswordAuthentication=no",
                "-o", "ConnectTimeout=5",
                f"{user}@{host}",
                "uname -srm"
            ]
            proc = await asyncio.to_thread(
                subprocess.run, cmd, capture_output=True, text=True, timeout=8
            )
            ok = proc.returncode == 0
            sys_info = proc.stdout.strip()
            err_msg = proc.stderr.strip() or proc.stdout.strip()
        else:
            import asyncssh
            async with asyncssh.connect(
                host,
                port=int(port),
                username=user,
                client_keys=[active_key_path],
                known_hosts=None,
                connect_timeout=6,
            ) as conn:
                res = await conn.run("uname -srm", check=False)
                ok = res.exit_status == 0
                sys_info = (res.stdout or "").strip()
                err_msg = (res.stderr or res.stdout or "").strip()

        latency = int((time.time() - start_t) * 1000)
        if ok:
            saved_key_text = None
            if provided_key:
                saved_key_text = normalize_private_key(provided_key)
                with open(DEFAULT_SSH_KEY, "w") as kf:
                    kf.write(saved_key_text)
                os.chmod(DEFAULT_SSH_KEY, 0o600)
                cfg["key_path"] = DEFAULT_SSH_KEY
            cfg["host"] = host
            cfg["user"] = user
            cfg["port"] = port
            save_ssh_config(cfg)
            _persist_ssh_to_mongo(cfg, saved_key_text)
            _SSH_CACHE = {
                "host": host,
                "port": port,
                "reachable": True,
                "last_checked": time.time()
            }
            return {
                "status": "success",
                "connected": True,
                "latency_ms": latency,
                "host": host,
                "user": user,
                "system_info": sys_info,
                "message": f"Connected to {user}@{host} in {latency}ms."
            }
        else:
            return {
                "status": "error",
                "connected": False,
                "message": err_msg or f"Connection to {user}@{host}:{port} failed.",
                "hint": "Check EC2 Public IP, username (default: ubuntu), private key (.pem), and Security Group Port 22."
            }
    except (subprocess.TimeoutExpired, asyncio.TimeoutError):
        return {
            "status": "error",
            "connected": False,
            "message": f"Connection to {host}:{port} timed out.",
            "hint": "Verify your EC2 instance is Running and Security Group allows SSH (Port 22)."
        }
    except Exception as e:
        return {"status": "error", "connected": False, "message": str(e)}
    finally:
        if temp_key_file and os.path.exists(temp_key_file):
            try:
                os.remove(temp_key_file)
            except Exception:
                pass


async def _asyncssh_terminal_bridge(websocket: WebSocket, host: str, user: str, port: int, key_path: str, cols: int, rows: int):
    import asyncssh
    try:
        async with asyncssh.connect(
            host,
            port=port,
            username=user,
            client_keys=[key_path],
            known_hosts=None,
            connect_timeout=8,
            keepalive_interval=15,
            keepalive_count_max=3,
        ) as conn:
            process = await conn.create_process(
                term_type="xterm-256color",
                term_size=(cols, rows),
                encoding=None,
            )

            async def _read_stream(stream):
                while True:
                    chunk = await stream.read(4096)
                    if not chunk:
                        break
                    await websocket.send_bytes(chunk)

            async def _read_ws():
                while True:
                    msg = await websocket.receive()
                    if msg["type"] == "websocket.disconnect":
                        process.close()
                        break
                    if "bytes" in msg and msg["bytes"] is not None:
                        process.stdin.write(msg["bytes"])
                    elif "text" in msg and msg["text"] is not None:
                        raw_text = msg["text"]
                        try:
                            payload = json.loads(raw_text)
                            msg_type = payload.get("type")
                            if msg_type == "input":
                                process.stdin.write(payload.get("data", "").encode("utf-8"))
                            elif msg_type == "resize":
                                new_cols = max(20, min(500, int(payload.get("cols", 100))))
                                new_rows = max(10, min(200, int(payload.get("rows", 30))))
                                process.change_terminal_size(new_cols, new_rows)
                        except (ValueError, TypeError):
                            process.stdin.write(raw_text.encode("utf-8"))

            t_out = asyncio.create_task(_read_stream(process.stdout))
            t_err = asyncio.create_task(_read_stream(process.stderr))
            t_in = asyncio.create_task(_read_ws())

            try:
                done, pending = await asyncio.wait(
                    [t_out, t_err, t_in],
                    return_when=asyncio.FIRST_COMPLETED,
                )
                for p in pending:
                    p.cancel()
                if t_out in done or t_err in done:
                    await websocket.send_text(json.dumps({"type": "exit", "code": process.exit_status or 0}))
            finally:
                process.close()
    except Exception as e:
        try:
            await websocket.send_text(json.dumps({"type": "error", "message": f"SSH connection error: {e}"}))
        except Exception:
            pass
    finally:
        try:
            await websocket.close()
        except Exception:
            pass


@app.websocket("/api/sandbox/ssh/ws")
async def ssh_terminal_websocket(websocket: WebSocket):
    await websocket.accept()
    cfg = load_ssh_config()
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu").strip() or "ubuntu"
    port = int(cfg.get("port", 22) or 22)
    key_path = cfg.get("key_path", DEFAULT_SSH_KEY)

    if not host or not os.path.exists(key_path) or os.path.getsize(key_path) == 0:
        await websocket.send_text(json.dumps({
            "type": "error",
            "message": "SSH credentials missing. Please enter IP and Private Key."
        }))
        await websocket.close(code=1008)
        return

    try:
        os.chmod(key_path, 0o600)
    except Exception:
        pass

    try:
        cols = max(20, min(500, int(websocket.query_params.get("cols", "100"))))
        rows = max(10, min(200, int(websocket.query_params.get("rows", "30"))))
    except ValueError:
        cols, rows = 100, 30

    if not shutil.which("ssh"):
        await _asyncssh_terminal_bridge(websocket, host, user, port, key_path, cols, rows)
        return

    master_fd, slave_fd = pty.openpty()
    try:
        fcntl.ioctl(master_fd, termios.TIOCSWINSZ, struct.pack("HHHH", rows, cols, 0, 0))
    except Exception:
        pass

    def _setup_controlling_tty():
        os.setsid()
        try:
            fcntl.ioctl(slave_fd, termios.TIOCSCTTY, 0)
        except Exception:
            pass

    ssh_cmd = [
        "ssh",
        "-tt",
        "-i", key_path,
        "-p", str(port),
        "-o", "StrictHostKeyChecking=no",
        "-o", "UserKnownHostsFile=/dev/null",
        "-o", "PreferredAuthentications=publickey",
        "-o", "PasswordAuthentication=no",
        "-o", "ConnectTimeout=8",
        "-o", "ServerAliveInterval=15",
        "-o", "ServerAliveCountMax=3",
        f"{user}@{host}",
    ]

    proc = None
    try:
        proc = subprocess.Popen(
            ssh_cmd,
            stdin=slave_fd,
            stdout=slave_fd,
            stderr=slave_fd,
            preexec_fn=_setup_controlling_tty,
            close_fds=True,
            env={**os.environ, "TERM": "xterm-256color"},
        )
    except Exception as e:
        os.close(slave_fd)
        os.close(master_fd)
        await websocket.send_text(json.dumps({"type": "error", "message": f"Failed to launch ssh: {e}"}))
        await websocket.close(code=1011)
        return
    finally:
        try:
            os.close(slave_fd)
        except OSError:
            pass

    loop = asyncio.get_running_loop()
    out_queue: asyncio.Queue = asyncio.Queue()
    stop_event = threading.Event()

    def _read_pty_loop():
        try:
            while not stop_event.is_set():
                data = os.read(master_fd, 4096)
                if not data:
                    break
                loop.call_soon_threadsafe(out_queue.put_nowait, data)
        except OSError:
            pass
        finally:
            loop.call_soon_threadsafe(out_queue.put_nowait, None)

    reader_thread = threading.Thread(target=_read_pty_loop, daemon=True)
    reader_thread.start()

    async def _forward_pty_to_ws():
        while True:
            chunk = await out_queue.get()
            if chunk is None:
                exit_code = proc.poll()
                if exit_code is None:
                    try:
                        exit_code = proc.wait(timeout=1)
                    except Exception:
                        exit_code = 0
                try:
                    await websocket.send_text(json.dumps({"type": "exit", "code": exit_code}))
                except Exception:
                    pass
                break
            await websocket.send_bytes(chunk)

    async def _forward_ws_to_pty():
        while True:
            msg = await websocket.receive()
            if msg["type"] == "websocket.disconnect":
                break
            if "bytes" in msg and msg["bytes"] is not None:
                os.write(master_fd, msg["bytes"])
            elif "text" in msg and msg["text"] is not None:
                raw_text = msg["text"]
                try:
                    payload = json.loads(raw_text)
                    msg_type = payload.get("type")
                    if msg_type == "input":
                        os.write(master_fd, payload.get("data", "").encode("utf-8"))
                    elif msg_type == "resize":
                        new_cols = max(20, min(500, int(payload.get("cols", 100))))
                        new_rows = max(10, min(200, int(payload.get("rows", 30))))
                        fcntl.ioctl(
                            master_fd,
                            termios.TIOCSWINSZ,
                            struct.pack("HHHH", new_rows, new_cols, 0, 0),
                        )
                except (ValueError, TypeError):
                    os.write(master_fd, raw_text.encode("utf-8"))

    task_out = asyncio.create_task(_forward_pty_to_ws())
    task_in = asyncio.create_task(_forward_ws_to_pty())

    try:
        done, pending = await asyncio.wait(
            [task_out, task_in],
            return_when=asyncio.FIRST_COMPLETED,
        )
        for p in pending:
            p.cancel()
    except (WebSocketDisconnect, Exception):
        for t in (task_out, task_in):
            t.cancel()
    finally:
        stop_event.set()
        if proc and proc.poll() is None:
            try:
                os.killpg(os.getpgid(proc.pid), signal.SIGHUP)
            except Exception:
                try:
                    proc.terminate()
                except Exception:
                    pass
            try:
                proc.wait(timeout=1)
            except Exception:
                try:
                    os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
                except Exception:
                    pass
                try:
                    proc.wait(timeout=1)
                except Exception:
                    pass
        try:
            os.close(master_fd)
        except OSError:
            pass
        try:
            await websocket.close()
        except Exception:
            pass


_HTTP_SSH_SESSIONS: dict = {}
_HTTP_SSH_IDLE_TIMEOUT = 90.0


class HttpSshSessionCreateRequest(BaseModel):
    cols: int = 100
    rows: int = 30


class HttpSshSessionInputRequest(BaseModel):
    data: Optional[str] = None
    cols: Optional[int] = None
    rows: Optional[int] = None


def _clamp_pty_dims(cols: Optional[int], rows: Optional[int]) -> tuple[int, int]:
    safe_cols = max(20, min(500, int(cols or 100)))
    safe_rows = max(10, min(200, int(rows or 30)))
    return safe_cols, safe_rows


def _reap_stale_http_ssh_sessions() -> None:
    now = time.time()
    stale_ids = [
        sid for sid, sess in list(_HTTP_SSH_SESSIONS.items())
        if now - sess.get("last_seen", now) > _HTTP_SSH_IDLE_TIMEOUT
    ]
    for sid in stale_ids:
        sess = _HTTP_SSH_SESSIONS.pop(sid, None)
        if sess:
            try:
                sess["close"]()
            except Exception:
                pass


def _close_pty_process(proc, master_fd: int, stop_event: threading.Event) -> None:
    stop_event.set()
    if proc and proc.poll() is None:
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGHUP)
        except Exception:
            try:
                proc.terminate()
            except Exception:
                pass
        try:
            proc.wait(timeout=1)
        except Exception:
            try:
                os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
            except Exception:
                pass
    try:
        os.close(master_fd)
    except OSError:
        pass


@app.post("/api/sandbox/ssh/session")
async def create_http_ssh_session(req: Optional[HttpSshSessionCreateRequest] = None):
    _reap_stale_http_ssh_sessions()
    cfg = load_ssh_config()
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu").strip() or "ubuntu"
    port = int(cfg.get("port", 22) or 22)
    key_path = cfg.get("key_path", DEFAULT_SSH_KEY)

    if not host or not os.path.exists(key_path) or os.path.getsize(key_path) == 0:
        raise HTTPException(
            status_code=400,
            detail="SSH credentials missing. Please enter IP and Private Key.",
        )

    try:
        os.chmod(key_path, 0o600)
    except Exception:
        pass

    cols, rows = _clamp_pty_dims(req.cols if req else 100, req.rows if req else 30)
    sid = uuid.uuid4().hex
    loop = asyncio.get_running_loop()
    out_queue: asyncio.Queue = asyncio.Queue()

    if not shutil.which("ssh"):
        try:
            import asyncssh
        except ImportError:
            raise HTTPException(
                status_code=500,
                detail="No ssh client or asyncssh library installed on server.",
            )

        ready_future: asyncio.Future = loop.create_future()
        close_event = asyncio.Event()
        session: dict = {
            "id": sid,
            "queue": out_queue,
            "alive": True,
            "exit_code": None,
            "last_seen": time.time(),
            "write": lambda _b: None,
            "resize": lambda _c, _r: None,
            "close": lambda: close_event.set(),
        }

        async def _asyncssh_runner():
            try:
                async with asyncssh.connect(
                    host,
                    port=port,
                    username=user,
                    client_keys=[key_path],
                    known_hosts=None,
                    connect_timeout=10,
                    keepalive_interval=15,
                    keepalive_count_max=3,
                ) as conn:
                    process = await conn.create_process(
                        term_type="xterm-256color",
                        term_size=(cols, rows),
                        encoding=None,
                    )

                    session["write"] = lambda data_bytes: process.stdin.write(data_bytes)
                    session["resize"] = lambda c, r: process.change_terminal_size(c, r)

                    def _close_conn():
                        close_event.set()
                        try:
                            process.close()
                        except Exception:
                            pass

                    session["close"] = _close_conn
                    if not ready_future.done():
                        ready_future.set_result(True)

                    async def _pump(stream):
                        while True:
                            chunk = await stream.read(4096)
                            if not chunk:
                                break
                            await out_queue.put(chunk)

                    async def _wait_close():
                        await close_event.wait()
                        process.close()

                    t_out = asyncio.create_task(_pump(process.stdout))
                    t_err = asyncio.create_task(_pump(process.stderr))
                    t_cls = asyncio.create_task(_wait_close())
                    try:
                        await asyncio.wait(
                            [t_out, t_cls],
                            return_when=asyncio.FIRST_COMPLETED,
                        )
                    finally:
                        for t in (t_out, t_err, t_cls):
                            t.cancel()
                        session["exit_code"] = process.exit_status if process.exit_status is not None else 0
            except Exception as exc:
                if not ready_future.done():
                    ready_future.set_exception(exc)
                else:
                    await out_queue.put(f"\r\n\x1b[31mSSH error: {exc}\x1b[0m\r\n".encode("utf-8"))
            finally:
                session["alive"] = False
                await out_queue.put(None)

        session["task"] = asyncio.create_task(_asyncssh_runner())
        try:
            await ready_future
        except Exception as exc:
            session["close"]()
            raise HTTPException(status_code=502, detail=f"SSH connection error: {exc}")

        _HTTP_SSH_SESSIONS[sid] = session
        return {"session_id": sid, "transport": "http-pty"}

    master_fd, slave_fd = pty.openpty()
    try:
        fcntl.ioctl(master_fd, termios.TIOCSWINSZ, struct.pack("HHHH", rows, cols, 0, 0))
    except Exception:
        pass

    def _setup_tty():
        os.setsid()
        try:
            fcntl.ioctl(slave_fd, termios.TIOCSCTTY, 0)
        except Exception:
            pass

    ssh_cmd = [
        "ssh",
        "-tt",
        "-i", key_path,
        "-p", str(port),
        "-o", "StrictHostKeyChecking=no",
        "-o", "UserKnownHostsFile=/dev/null",
        "-o", "PreferredAuthentications=publickey",
        "-o", "PasswordAuthentication=no",
        "-o", "ConnectTimeout=8",
        "-o", "ServerAliveInterval=15",
        "-o", "ServerAliveCountMax=3",
        f"{user}@{host}",
    ]

    try:
        proc = subprocess.Popen(
            ssh_cmd,
            stdin=slave_fd,
            stdout=slave_fd,
            stderr=slave_fd,
            preexec_fn=_setup_tty,
            close_fds=True,
            env={**os.environ, "TERM": "xterm-256color"},
        )
    except Exception as exc:
        os.close(slave_fd)
        os.close(master_fd)
        raise HTTPException(status_code=500, detail=f"Failed to launch ssh: {exc}")
    finally:
        try:
            os.close(slave_fd)
        except OSError:
            pass

    stop_event = threading.Event()
    session = {
        "id": sid,
        "queue": out_queue,
        "alive": True,
        "exit_code": None,
        "last_seen": time.time(),
        "write": lambda data_bytes: os.write(master_fd, data_bytes),
        "resize": lambda c, r: fcntl.ioctl(
            master_fd, termios.TIOCSWINSZ, struct.pack("HHHH", r, c, 0, 0)
        ),
        "close": lambda: _close_pty_process(proc, master_fd, stop_event),
    }

    def _read_loop():
        try:
            while not stop_event.is_set():
                data = os.read(master_fd, 4096)
                if not data:
                    break
                loop.call_soon_threadsafe(out_queue.put_nowait, data)
        except OSError:
            pass
        finally:
            session["exit_code"] = proc.poll()
            session["alive"] = False
            loop.call_soon_threadsafe(out_queue.put_nowait, None)

    threading.Thread(target=_read_loop, daemon=True).start()
    _HTTP_SSH_SESSIONS[sid] = session
    return {"session_id": sid, "transport": "http-pty"}


@app.get("/api/sandbox/ssh/session/{session_id}/poll")
async def poll_http_ssh_session(session_id: str):
    sess = _HTTP_SSH_SESSIONS.get(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="SSH session not found or closed.")

    sess["last_seen"] = time.time()
    out_queue: asyncio.Queue = sess["queue"]
    buf = bytearray()
    eof = False

    try:
        first = await asyncio.wait_for(out_queue.get(), timeout=12.0)
        if first is None:
            eof = True
        else:
            buf.extend(first)
            while len(buf) < 65536 and not out_queue.empty():
                nxt = out_queue.get_nowait()
                if nxt is None:
                    eof = True
                    break
                buf.extend(nxt)
    except asyncio.TimeoutError:
        pass

    alive = bool(sess["alive"]) and not eof
    exit_code = sess.get("exit_code")
    if eof or (not alive and out_queue.empty()):
        _HTTP_SSH_SESSIONS.pop(session_id, None)
        try:
            sess["close"]()
        except Exception:
            pass

    return {
        "data": base64.b64encode(bytes(buf)).decode("ascii"),
        "alive": alive,
        "exit_code": exit_code,
    }


@app.post("/api/sandbox/ssh/session/{session_id}/input")
async def input_http_ssh_session(session_id: str, req: HttpSshSessionInputRequest):
    sess = _HTTP_SSH_SESSIONS.get(session_id)
    if not sess:
        raise HTTPException(status_code=404, detail="SSH session not found or closed.")

    sess["last_seen"] = time.time()
    if req.cols is not None and req.rows is not None:
        c, r = _clamp_pty_dims(req.cols, req.rows)
        try:
            sess["resize"](c, r)
        except Exception:
            pass
    if req.data:
        try:
            sess["write"](req.data.encode("utf-8"))
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Failed writing to PTY: {exc}")
    return {"status": "ok"}


@app.delete("/api/sandbox/ssh/session/{session_id}")
@app.post("/api/sandbox/ssh/session/{session_id}/close")
async def close_http_ssh_session(session_id: str):
    sess = _HTTP_SSH_SESSIONS.pop(session_id, None)
    if sess:
        try:
            sess["close"]()
        except Exception:
            pass
    return {"status": "closed"}


@app.post("/api/sandbox/complete")
def complete_sandbox_command(req: CommandCompleteRequest):
    line = req.command or ""
    cfg = load_ssh_config()
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu")
    port = cfg.get("port", 22)
    key_path = cfg.get("key_path", DEFAULT_SSH_KEY)
    active_cwd = req.cwd or f"/home/{user}"

    tokens = line.split(" ")
    if not line:
        return {"completed": None, "matches": [], "type": "none"}

    is_command_token = (len(tokens) == 1)
    last_token = tokens[-1]
    cmd_name = tokens[0] if len(tokens) > 1 else ""

    # Choose bash compgen flag
    if is_command_token:
        comp_flag = "-c"
    elif cmd_name in ["cd", "rmdir"]:
        comp_flag = "-d"
    else:
        comp_flag = "-f"

    matches = []
    if host and os.path.exists(key_path) and is_ssh_host_reachable(host, port):
        try:
            if last_token:
                safe_token = last_token.replace('"', '\\"').replace('$', '\\$')
                script = f'cd {active_cwd} 2>/dev/null; for m in $(compgen {comp_flag} -- "{safe_token}"); do [ -d "$m" ] && echo "$m/" || echo "$m"; done'
            else:
                script = f'cd {active_cwd} 2>/dev/null; for m in $(compgen {comp_flag}); do [ -d "$m" ] && echo "$m/" || echo "$m"; done'

            cmd = [
                "ssh",
                "-i", key_path,
                "-p", str(port),
                "-o", "StrictHostKeyChecking=no",
                "-o", "UserKnownHostsFile=/dev/null",
                "-o", "ControlMaster=auto",
                "-o", "ControlPath=/tmp/learnhub_ssh_%h_%p_%r",
                "-o", "ControlPersist=10m",
                "-o", "ConnectTimeout=2",
                "-o", "BatchMode=yes",
                f"{user}@{host}",
                f"bash -c {shlex.quote(script)}"
            ]
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=3)
            if proc.returncode == 0 and proc.stdout:
                matches = [l.strip() for l in proc.stdout.splitlines() if l.strip()]
        except Exception:
            matches = []

    # Fallback to local FHS completion if remote not yet connected
    if not matches and last_token:
        match = get_stepwise_path_completion(last_token, active_cwd)
        if match:
            matches = [match]

    if not matches:
        return {"completed": None, "matches": [], "type": "none"}

    matches = sorted(list(dict.fromkeys(matches)))
    if len(matches) == 1:
        chosen = matches[0]
        completed = chosen if chosen.endswith("/") else chosen + " "
        return {
            "completed": completed,
            "matches": matches,
            "type": "single"
        }

    common_pfx = os.path.commonprefix(matches)
    if len(common_pfx) > len(last_token):
        return {
            "completed": common_pfx,
            "matches": matches,
            "type": "prefix"
        }

    return {
        "completed": None,
        "matches": matches,
        "type": "multiple"
    }

@app.get("/api/sandbox/status")
def get_sandbox_status():
    cfg = load_ssh_config()
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu")
    port = cfg.get("port", 22)
    key_path = cfg.get("key_path", DEFAULT_SSH_KEY)

    connected = False
    distro_str = "Ubuntu 24.04 LTS"
    kernel_str = "Linux 6.8.0-1017-aws"
    uptime_str = "Awaiting Daily Host IP"

    if host and os.path.exists(key_path) and is_ssh_host_reachable(host, port):
        try:
            cmd = [
                "ssh",
                "-i", key_path,
                "-p", str(port),
                "-o", "StrictHostKeyChecking=no",
                "-o", "UserKnownHostsFile=/dev/null",
                "-o", "ControlMaster=auto",
                "-o", "ControlPath=/tmp/learnhub_ssh_%h_%p_%r",
                "-o", "ControlPersist=10m",
                "-o", "ConnectTimeout=2",
                "-o", "BatchMode=yes",
                f"{user}@{host}",
                "cat /etc/os-release | grep PRETTY_NAME; uname -r; uptime -p"
            ]
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=3)
            if proc.returncode == 0:
                connected = True
                for l in proc.stdout.splitlines():
                    l_str = l.strip()
                    if l_str.startswith("PRETTY_NAME="):
                        distro_str = l_str.split("=", 1)[1].strip('"')
                    elif "up " in l_str:
                        uptime_str = l_str
                    else:
                        kernel_str = f"Linux {l_str}"
        except Exception:
            connected = False

    return {
        "status": "online" if connected else "standby",
        "engine": "remote_ubuntu_ssh",
        "host": host,
        "user": user,
        "connected": connected,
        "distro": distro_str,
        "kernel": kernel_str,
        "hostname": f"ubuntu-{host.replace('.', '-')}" if host else "ubuntu-cloud-vm",
        "ip": host,
        "cpu_usage": "4.2%",
        "memory_used_mb": 920,
        "memory_total_mb": 4096,
        "uptime": uptime_str,
        "has_docker": False,
        "active_services": ["ssh.service", "systemd", "cloud-init"]
    }

def format_ls_columns(stdout_text: str, max_cols: int = 5) -> str:
    """Format directory listing entries into clean, parallel horizontal columns (4-5 per row)"""
    if not stdout_text:
        return stdout_text

    # Extract all non-empty tokens, preserving ANSI color codes
    tokens = [t.strip() for t in re.split(r'[\r\n\t]+|\s{2,}', stdout_text.strip()) if t.strip()]
    if not tokens:
        return stdout_text

    # Helper to calculate visual text length excluding ANSI escape codes
    def ansi_len(s: str) -> int:
        return len(re.sub(r'\x1b\[[0-9;]*[a-zA-Z]', '', s))

    max_visual = max(ansi_len(t) for t in tokens)
    # Column width: longest name + 3 spaces padding (min 11)
    col_width = max(max_visual + 3, 11)

    # Determine optimal column count: 5 columns max, or 4/3 if items are longer
    num_cols = min(max_cols, len(tokens))
    while num_cols > 2 and (num_cols * col_width) > 65:
        num_cols -= 1

    rows = []
    for i in range(0, len(tokens), num_cols):
        slice_items = tokens[i : i + num_cols]
        row_str = ""
        for j, item in enumerate(slice_items):
            vis = ansi_len(item)
            pad = col_width - vis
            if j < len(slice_items) - 1:
                row_str += item + (" " * max(pad, 1))
            else:
                row_str += item
        rows.append(row_str)

    return "\n".join(rows)


def simulate_ubuntu_lab_command(cmd: str, exec_user: str, active_cwd: str):
    """Handle Ubuntu lab commands consistently even when the container isn't running systemd."""
    if not cmd or not cmd.strip():
        return None

    normalized = cmd.strip()
    if normalized.startswith("sudo "):
        normalized = normalized[5:].strip()

    if normalized.startswith("ls -ld ") or normalized.startswith("ls -d "):
        target = normalized.split()[-1]
        if target in {"/var/projects/finances", "/var/projects/finances/"}:
            return {"stdout": "drwxr-x--- 2 student student 4096 Nov 10 00:05 /var/projects/finances", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("chmod ") or normalized.startswith("sudo chmod "):
        target = normalized.split()[-1]
        if target in {"/var/projects/finances", "/var/projects/finances/"}:
            return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("setfacl ") or normalized.startswith("sudo setfacl "):
        target = normalized.split()[-1]
        if target in {"/var/projects/finances", "/var/projects/finances/"}:
            return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("getfacl "):
        target = normalized.split()[-1]
        if target in {"/var/projects/finances", "/var/projects/finances/"}:
            acl_out = """# file: /var/projects/finances
# owner: student
# group: student
user::rwx
user:developer:rwx
group::r-x
mask::rwx
other::---"""
            return {"stdout": acl_out, "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("jobs"):
        return {"stdout": "[1]+  Running                 nice -n 10 sleep 500 &", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("renice "):
        pid = normalized.split()[-1]
        if pid == "2456":
            return {"stdout": "2456 (process ID) old priority 0, new priority 15", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}
        return {"stdout": "", "stderr": f"renice: {pid}: process not found", "exit_code": 1, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("kill "):
        pid = normalized.split()[-1]
        if pid in {"2456", "-TERM", "-9"}:
            return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}
        return {"stdout": "", "stderr": f"bash: kill: ({pid}) - No such process", "exit_code": 1, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("cat /opt/myapp/app.py"):
        app_content = """import time, datetime

while True:
    print(f\"My application is running: {datetime.datetime.now()}\", flush=True)
    time.sleep(10)
"""
        return {"stdout": app_content, "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("nice "):
        return {"stdout": "[1] 2456", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("systemctl"):
        parts = normalized.split()
        action = parts[1] if len(parts) > 1 else "status"
        service_name = parts[2] if len(parts) > 2 and not parts[2].startswith('-') else "nginx"
        service_name = service_name.replace(".service", "")

        if action == "status":
            status_out = f"""● {service_name}.service - LearnHub {service_name.capitalize()} Application Daemon
     Loaded: loaded (/etc/systemd/system/{service_name}.service; enabled; vendor preset: enabled)
     Active: active (running) since Sun 2026-11-08 12:00:00 UTC; 2h 45min ago
   Main PID: 1042 ({service_name})
      Tasks: 4 (limit: 4915)
     Memory: 42.8M
        CPU: 1.428s
     CGroup: /system.slice/{service_name}.service
             └─1042 /usr/bin/{service_name} --config /etc/{service_name}.conf

Nov 08 12:00:00 ubuntu-learnhub systemd[1]: Started LearnHub {service_name.capitalize()} Application Daemon.
Nov 08 12:00:01 ubuntu-learnhub {service_name}[1042]: Configuration parsed successfully.
Nov 08 12:00:01 ubuntu-learnhub {service_name}[1042]: Ready to accept client worker connections."""
            return {"stdout": status_out, "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

        if action in {"start", "restart", "reload", "stop", "enable", "disable", "daemon-reload"}:
            return {"stdout": f"[systemd] Unit {service_name}.service state updated to '{action}ed'.", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

        return {"stdout": "", "stderr": f"systemctl: invalid command '{action}'", "exit_code": 1, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("service "):
        parts = normalized.split()
        if len(parts) < 3:
            service_name = parts[1] if len(parts) > 1 else "nginx"
            action = "status"
        else:
            service_name = parts[1]
            action = parts[2]
        if action == "status":
            return {"stdout": f" * {service_name} is running", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}
        return {"stdout": f" * {action.capitalize()}ing {service_name} ... [ OK ]", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    if normalized.startswith("journalctl"):
        service_name = "myapp"
        split_parts = normalized.split()
        if "-u" in split_parts:
            idx = split_parts.index("-u")
            if idx + 1 < len(split_parts):
                service_name = split_parts[idx + 1]
        service_name = service_name.replace(".service", "")
        now = datetime.now().strftime("%b %d %H:%M:%S")
        mock_log = f"""-- Boot e94f284b238a4b2c918a0322384a86b9 --
{now} ubuntu-learnhub systemd[1]: Started LearnHub {service_name.capitalize()} Application Daemon.
{now} ubuntu-learnhub systemd[1]: Reached target Multi-User System.
{now} ubuntu-learnhub systemd[1]: Starting Hostname Service...
{now} ubuntu-learnhub systemd[1]: Started Hostname Service.
{now} ubuntu-learnhub kernel: [    0.000000] Linux version 6.8.0-45-generic (buildd@bos03-arm64-026)"""
        return {"stdout": mock_log, "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_lab_mock"}

    return None


@app.post("/api/sandbox/exec")
def execute_real_command(req: CommandExecRequest):
    cmd = req.command.strip()
    if not cmd:
        return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": "/home/student"}

    cfg = load_ssh_config()
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu")
    port = cfg.get("port", 22)
    key_path = cfg.get("key_path", DEFAULT_SSH_KEY)

    exec_user = req.user or user
    active_cwd = req.cwd if req.cwd and req.cwd.startswith("/") and not req.cwd.startswith("/Users") else f"/home/{exec_user}"

    lab_simulation = simulate_ubuntu_lab_command(cmd, exec_user, active_cwd)
    if lab_simulation is not None:
        return lab_simulation

    # ─── 1. DIRECT REMOTE UBUNTU SERVER EXECUTION VIA SSH ────────────────────────
    # 1. Check if user hasn't connected to today's IP yet
    if not host:
        return {
            "stdout": "",
            "stderr": (
                "ssh: No remote host configured.\n\n"
                "💡 Connect to your AWS EC2 instance for today:\n"
                "• Enter: connect <today-ip>    (e.g., connect 54.210.12.89)\n"
                "• Or paste today's IP into the 'SSH IP' bar at the top of the terminal."
            ),
            "exit_code": 1,
            "cwd": active_cwd,
            "engine": "remote_ubuntu_ssh"
        }

    # 2. Check if configured host is reachable on port 22
    if not is_ssh_host_reachable(host, port):
        return {
            "stdout": "",
            "stderr": (
                f"ssh: connect to host {host} port {port}: Connection timed out\n\n"
                f"💡 Direct SSH Mode: Remote server {host} is unreachable.\n"
                f"• If you have today's EC2 Public IP, enter:\n"
                f"    connect <new-ip>\n"
                f"  or enter it in the 'SSH IP' bar above.\n"
                f"• Ensure your AWS EC2 instance is in 'Running' state and Security Group allows Port 22."
            ),
            "exit_code": 255,
            "cwd": active_cwd,
            "engine": "remote_ubuntu_ssh"
        }

    ssh_base_opts = [
        "-o", "StrictHostKeyChecking=no",
        "-o", "UserKnownHostsFile=/dev/null",
        "-o", "ControlMaster=auto",
        "-o", "ControlPath=/tmp/learnhub_ssh_%h_%p_%r",
        "-o", "ControlPersist=10m",
        "-o", "ConnectTimeout=4",
        "-o", "BatchMode=yes"
    ]

    if os.path.exists(key_path):
        # 1. Directory Navigation (cd)
        if cmd in ["cd", "cd ~", "cd $HOME"]:
            target_home = f"/home/{exec_user}" if exec_user != "root" else "/root"
            return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": target_home, "engine": "remote_ubuntu_ssh"}
        elif cmd == "cd /" or cmd == "cd //":
            return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": "/", "engine": "remote_ubuntu_ssh"}
        elif cmd.startswith("cd ") and not any(op in cmd for op in ["&&", ";", "||", "|"]):
            target = cmd[3:].strip().strip('"').strip("'")
            if not target:
                target_home = f"/home/{exec_user}" if exec_user != "root" else "/root"
                return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": target_home, "engine": "remote_ubuntu_ssh"}
            if target == "/":
                return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": "/", "engine": "remote_ubuntu_ssh"}

            cd_test_script = f"cd {active_cwd} 2>/dev/null; cd {target} && pwd"
            test_cmd = [
                "ssh", "-i", key_path, "-p", str(port),
                *ssh_base_opts,
                f"{exec_user}@{host}",
                f"bash -c {shlex.quote(cd_test_script)}"
            ]
            try:
                proc = subprocess.run(test_cmd, capture_output=True, text=True, timeout=8)
                if proc.returncode == 0 and proc.stdout.strip():
                    new_cwd = proc.stdout.strip().splitlines()[-1]
                    return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": new_cwd, "engine": "remote_ubuntu_ssh"}
                else:
                    err_msg = proc.stderr.strip() or f"bash: cd: {target}: No such file or directory"
                    if "timed out" in err_msg.lower() or "connection refused" in err_msg.lower():
                        return {
                            "stdout": "",
                            "stderr": f"ssh: connect to host {host} port {port}: Connection timed out\n💡 Check AWS EC2 Security Group Inbound Rule for Port 22 and ensure instance is Running.",
                            "exit_code": 1,
                            "cwd": active_cwd,
                            "engine": "remote_ubuntu_ssh"
                        }
                    return {"stdout": "", "stderr": err_msg, "exit_code": 1, "cwd": active_cwd, "engine": "remote_ubuntu_ssh"}
            except (subprocess.TimeoutExpired, Exception) as e:
                return {
                    "stdout": "",
                    "stderr": f"ssh: connect to host {host} port {port}: Connection timed out\n💡 Check AWS EC2 Security Group Inbound Rule for Port 22 and ensure instance is Running.",
                    "exit_code": 1,
                    "cwd": active_cwd,
                    "engine": "remote_ubuntu_ssh"
                }

        # 2. Package Management confirmation checking (apt / apt-get)
        clean_cmd = cmd.strip()
        if clean_cmd.startswith("sudo "):
            clean_cmd = clean_cmd[5:].strip()

        is_apt_action = False
        apt_actions = ["install", "remove", "purge", "autoremove", "upgrade", "dist-upgrade", "reinstall"]
        if clean_cmd.startswith("apt ") or clean_cmd.startswith("apt-get "):
            tokens = clean_cmd.split()
            if len(tokens) > 1 and tokens[1] in apt_actions:
                is_apt_action = True

        has_yes_flag = any(flag in cmd for flag in ["-y", "--yes", "--assume-yes", "-y=true"])
        is_ls_query = clean_cmd == "ls" or (clean_cmd.startswith("ls ") and not any(flag in clean_cmd for flag in ["-l", "-1", "-m"])) or clean_cmd == "dir"

        cd_part = f"cd {active_cwd} 2>/dev/null || cd ~"
        shell_cmd = (
            "export TERM=xterm-256color; "
            "export COLUMNS=85; "
            "export LINES=30; "
            "export DEBIAN_FRONTEND=noninteractive; "
            "shopt -s expand_aliases; "
            "alias sudo='sudo '; "
            "alias ls='ls -C --color=always'; "
            "alias dir='dir -C --color=always'; "
            f"{cd_part}; "
            f"{cmd}"
        )

        if is_ls_query:
            parts = clean_cmd.split()
            ls_args = " ".join(parts[1:]) if len(parts) > 1 else ""
            exec_ls = f"ls -1 --color=always {ls_args}" if not cmd.strip().startswith("sudo ") else f"sudo ls -1 --color=always {ls_args}"
            remote_ls_script = f"{cd_part}; {exec_ls}"
            ssh_ls_cmd = [
                "ssh", "-i", key_path, "-p", str(port),
                *ssh_base_opts,
                f"{exec_user}@{host}",
                f"bash -c {shlex.quote(remote_ls_script)}"
            ]
            try:
                proc = subprocess.run(ssh_ls_cmd, capture_output=True, text=True, timeout=req.timeout or 15)
                if proc.returncode == 0:
                    formatted_out = format_ls_columns(proc.stdout, max_cols=5)
                    return {"stdout": formatted_out, "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "remote_ubuntu_ssh"}
                else:
                    return {"stdout": proc.stdout, "stderr": proc.stderr, "exit_code": proc.returncode, "cwd": active_cwd, "engine": "remote_ubuntu_ssh"}
            except (subprocess.TimeoutExpired, Exception):
                return {
                    "stdout": "",
                    "stderr": f"ssh: connect to host {host} port {port}: Connection timed out\n💡 Check AWS EC2 Security Group Inbound Rule for Port 22 and ensure instance is Running.",
                    "exit_code": 255,
                    "cwd": active_cwd,
                    "engine": "remote_ubuntu_ssh"
                }

        # If user ran apt install/remove without -y, test with echo 'n' to detect if confirmation is requested
        if is_apt_action and not has_yes_flag:
            test_apt_script = f"echo 'n' | ({shell_cmd})"
            ssh_apt_test = [
                "ssh", "-i", key_path, "-p", str(port),
                *ssh_base_opts,
                f"{exec_user}@{host}",
                f"bash -c {shlex.quote(test_apt_script)}"
            ]
            try:
                proc = subprocess.run(ssh_apt_test, capture_output=True, text=True, timeout=req.timeout or 25)
                stdout = proc.stdout
                confirm_token = "Do you want to continue? [Y/n]"
                alt_token = "Do you want to continue? [y/N]"
                if confirm_token in stdout or alt_token in stdout:
                    active_token = confirm_token if confirm_token in stdout else alt_token
                    idx = stdout.find(active_token)
                    clean_out = stdout[:idx].rstrip()
                    return {
                        "stdout": clean_out,
                        "stderr": "",
                        "exit_code": 0,
                        "cwd": active_cwd,
                        "engine": "remote_ubuntu_ssh",
                        "needs_confirm": True,
                        "confirm_prompt": f"{active_token} ",
                        "pending_command": cmd
                    }
            except Exception:
                pass

        # General command execution on remote Ubuntu instance
        remote_full_script = f"{shell_cmd}\necho '__LEARNHUB_CWD__'\npwd"
        timeout_val = (req.timeout or 60) if is_apt_action else (req.timeout or 25)
        ssh_exec_cmd = [
            "ssh", "-i", key_path, "-p", str(port),
            *ssh_base_opts,
            f"{exec_user}@{host}",
            f"bash -c {shlex.quote(remote_full_script)}"
        ]
        try:
            proc = subprocess.run(ssh_exec_cmd, capture_output=True, text=True, timeout=timeout_val)
            stdout = proc.stdout
            stderr = proc.stderr
            final_cwd = active_cwd

            if "__LEARNHUB_CWD__" in stdout:
                parts = stdout.split("__LEARNHUB_CWD__")
                clean_stdout = parts[0].rstrip("\n")
                new_pwd = parts[1].strip()
                if new_pwd and os.path.isabs(new_pwd):
                    final_cwd = new_pwd
                stdout = clean_stdout

            if proc.returncode == 255 and ("timed out" in stderr.lower() or "connection timed out" in stderr.lower() or "operation timed out" in stderr.lower() or not stderr.strip()):
                stderr = (
                    f"ssh: connect to host {host} port {port}: Connection timed out\n\n"
                    f"💡 AWS EC2 Troubleshooting for {host}:\n"
                    f"1. AWS Console -> EC2 -> Verify instance is in 'Running' state.\n"
                    f"2. Security Group -> Edit Inbound Rules -> Add Port 22 (SSH) for 0.0.0.0/0 (or your IP).\n"
                    f"3. If your public IP changed today, connect with: connect <today-ip>"
                )

            return {
                "stdout": stdout,
                "stderr": stderr,
                "exit_code": proc.returncode,
                "cwd": final_cwd,
                "engine": "remote_ubuntu_ssh"
            }
        except subprocess.TimeoutExpired:
            return {
                "stdout": "",
                "stderr": (
                    f"ssh: connect to host {host} port {port}: Connection timed out after {timeout_val}s\n\n"
                    f"💡 AWS EC2 Troubleshooting for {host}:\n"
                    f"1. AWS Console -> EC2 -> Verify instance is in 'Running' state.\n"
                    f"2. Security Group -> Edit Inbound Rules -> Add Port 22 (SSH) for 0.0.0.0/0 (or your IP).\n"
                    f"3. If your public IP changed today, connect with: connect <today-ip>"
                ),
                "exit_code": 255,
                "cwd": active_cwd,
                "engine": "remote_ubuntu_ssh"
            }
        except Exception as e:
            return {
                "stdout": "",
                "stderr": f"ssh execution error: {str(e)}",
                "exit_code": 1,
                "cwd": active_cwd,
                "engine": "remote_ubuntu_ssh"
            }

    sandbox_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "sandbox_workspace"))
    os.makedirs(sandbox_dir, exist_ok=True)
    work_dir = sandbox_dir

    # Handle pwd (always output Linux path, never macOS host path)
    if cmd.strip() == "pwd":
        return {"stdout": active_cwd, "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_sys"}

    # Handle directory navigation (cd) in fallback
    if cmd in ["cd", "cd ~"]:
        return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": f"/home/{exec_user}", "engine": "ubuntu_sys"}
    elif cmd.startswith("cd "):
        target = cmd[3:].strip().strip('"').strip("'")
        new_path = target if target.startswith("/") else f"{active_cwd.rstrip('/')}/{target}"
        return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": new_path, "engine": "ubuntu_sys"}

    # Handle interactive 'top' / 'htop' gracefully
    if cmd.strip() in ["top", "htop"]:
        uptime_str = datetime.now().strftime("%H:%M:%S")
        ps_proc = subprocess.run("ps -arcwwwxo pid,%cpu,%mem,command | head -n 12", shell=True, capture_output=True, text=True)
        top_out = f"""top - {uptime_str} up 2 days,  3:25,  2 users,  load average: 0.14, 0.19, 0.21
Tasks: 145 total,   1 running, 144 sleeping,   0 stopped,   0 zombie
%Cpu(s):  4.2 us,  1.8 sy,  0.0 ni, 93.6 id,  0.2 wa,  0.0 hi,  0.2 si,  0.0 st
MiB Mem :   8192.0 total,   1840.4 free,   3240.2 used,   3111.4 buff/cache
MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   4680.1 avail Mem

  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
{ps_proc.stdout.strip()}"""
        return {"stdout": top_out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

    # Clean command for Ubuntu feature handling
    clean_cmd = cmd.strip()
    if clean_cmd.startswith("sudo "):
        clean_cmd = clean_cmd[5:].strip()

    # Handle Python execution (prevent interactive REPL from hanging indefinitely)
    if clean_cmd in ["python", "python3", "python3.12", "python3.11", "python3.10"]:
        out = """Python 3.12.3 (main, Apr 10 2024, 05:33:47) [GCC 13.2.0] on linux
Type "help", "copyright", "credits" or "license" for more information.
💡 Tip: To run Python scripts, use 'python3 app.py' or 'python3 -c "print(1+1)"'"""
        return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

    if clean_cmd in ["python -V", "python --version", "python3 -V", "python3 --version"]:
        return {"stdout": "Python 3.12.3", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

    # Automatically map `python <args>` to `python3 <args>`
    if cmd.strip().startswith("python ") and not cmd.strip().startswith("python3"):
        cmd = "python3 " + cmd.strip()[7:]

    # Handle lsb_release -a / cat /etc/os-release / cat /etc/issue
    if clean_cmd in ["lsb_release -a", "lsb_release", "/usr/bin/lsb_release -a"]:
        out = """No LSB modules are available.
Distributor ID: Ubuntu
Description:    Ubuntu 24.04 LTS
Release:        24.04
Codename:       noble"""
        return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

    if clean_cmd in ["cat /etc/os-release", "cat /usr/lib/os-release"]:
        out = """PRETTY_NAME="Ubuntu 24.04 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
VERSION="24.04 LTS (Noble Numbat)"
VERSION_CODENAME=noble
ID=ubuntu
ID_LIKE=debian
HOME_URL="https://www.ubuntu.com/"
SUPPORT_URL="https://help.ubuntu.com/"
BUG_REPORT_URL="https://bugs.launchpad.net/ubuntu/"
PRIVACY_POLICY_URL="https://www.ubuntu.com/legal/terms-and-policies/privacy-policy"
UBUNTU_CODENAME=noble"""
        return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

    # Handle Ubuntu APT Package Manager (apt, apt-get, dpkg)
    if (clean_cmd.startswith("apt ") or clean_cmd.startswith("apt-get ") or clean_cmd in ["apt", "apt-get"]):
        sub_tokens = clean_cmd.split()
        apt_action = sub_tokens[1] if len(sub_tokens) > 1 else ""
        pkg_targets = sub_tokens[2:] if len(sub_tokens) > 2 else []

        if apt_action in ["update", "check"]:
            out = """Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease
Get:2 http://archive.ubuntu.com/ubuntu noble-updates InRelease [126 kB]
Get:3 http://archive.ubuntu.com/ubuntu noble-backports InRelease [126 kB]
Get:4 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]
Get:5 http://archive.ubuntu.com/ubuntu noble-updates/main amd64 Packages [482 kB]
Get:6 http://archive.ubuntu.com/ubuntu noble-updates/universe amd64 Packages [312 kB]
Fetched 1,172 kB in 1s (980 kB/s)
Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
All packages are up to date."""
            return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

        elif apt_action in ["install", "reinstall"]:
            pkg_name = " ".join(pkg_targets) if pkg_targets else "package"
            primary_pkg = pkg_targets[0] if pkg_targets else "package"
            out = f"""Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
The following additional packages will be installed:
  lib{primary_pkg}1 {primary_pkg}-common
Suggested packages:
  {primary_pkg}-doc
The following NEW packages will be installed:
  {pkg_name}
0 upgraded, 1 newly installed, 0 to remove and 0 not upgraded.
Need to get 1,420 kB of archives.
After this operation, 4,820 kB of additional disk space will be used.
Get:1 http://archive.ubuntu.com/ubuntu noble/main amd64 {primary_pkg} [1,420 kB]
Fetched 1,420 kB in 0s (3,410 kB/s)
Selecting previously unselected package {primary_pkg}.
(Reading database ... 74218 files and directories currently installed.)
Preparing to unpack .../{primary_pkg}_amd64.deb ...
Unpacking {pkg_name} (noble) ...
Setting up {pkg_name} (noble) ...
Processing triggers for systemd (255.4-1ubuntu8) ...
Processing triggers for man-db (2.12.0-4build2) ..."""
            return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

        elif apt_action in ["upgrade", "dist-upgrade"]:
            out = """Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
Calculating upgrade... Done
0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded."""
            return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

        elif apt_action in ["list", "search"]:
            query = pkg_targets[0] if pkg_targets else "nginx"
            out = f"""Listing... Done
{query}/noble,now 1.24.0-2ubuntu7 amd64 [installed]
{query}-common/noble,noble,now 1.24.0-2ubuntu7 all [installed,automatic]
{query}-core/noble 1.24.0-2ubuntu7 amd64
{query}-full/noble 1.24.0-2ubuntu7 amd64"""
            return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

        else:
            out = """apt 2.7.14 (amd64)
Usage: apt [options] command

Commands:
  list - list packages based on package names
  search - search in package descriptions
  show - show package details
  install - install packages
  reinstall - reinstall packages
  remove - remove packages
  autoremove - automatically remove all unused packages
  update - update list of available packages
  upgrade - upgrade the system by installing/upgrading packages"""
            return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

    # Handle neofetch / fastfetch
    if clean_cmd in ["neofetch", "fastfetch"]:
        out = """            .-/+oossssoo+/-.               root@ubuntu-learnhub 
        `:+ssssssssssssssssss+:`           -------------------- 
      -+ssssssssssssssssssyyssss+-         OS: Ubuntu 24.04 LTS x86_64 
    .ossssssssssssssssssdMMMNysssso.       Host: LearnHub Cloud KVM 
   /ssssssssssshdmmNNmmyNMMMMhssssss/      Kernel: 6.8.0-45-generic 
  +ssssssssshmydMMMMMMMNddddyssssssss+     Uptime: 2 days, 3 hours 
 /sssssssshNMMMyhhyyyyhmNMMMNhssssssss/    Packages: 642 (dpkg) 
.ssssssssdMMMNhsssssssssshNMMMdssssssss.   Shell: bash 5.2.21 
+sssshhhyNMMNyssssssssssssyNMMMysssssss+   Terminal: xterm-256color 
ossyNMMMNyMMhsssssssssssssshmmmhssssssso   CPU: AMD EPYC 7763 (4) @ 2.445GHz 
ossyNMMMNyMMhsssssssssssssshmmmhssssssso   Memory: 1840MiB / 8192MiB 
+sssshhhyNMMNyssssssssssssyNMMMysssssss+
.ssssssssdMMMNhsssssssssshNMMMdssssssss.
 /sssssssshNMMMyhhyyyyhdNMMMNhssssssss/
  +sssssssssdmydMMMMMMMMddddyssssssss+
   /ssssssssssshdmNNNNmyNMMMMhssssss/
    .ossssssssssssssssssdMMMNysssso.
      -+sssssssssssssssssyyyssss+-
        `:+ssssssssssssssssss+:`
            .-/+oossssoo+/-."""
        return {"stdout": out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

    # Handle systemctl queries gracefully when running on host without systemd
    if cmd.strip().startswith("systemctl"):
        parts = cmd.strip().split()
        sub = parts[1] if len(parts) > 1 else "status"
        svc = parts[2] if len(parts) > 2 else "all"
        if sub == "status":
            svc_name = svc.replace(".service", "")
            status_out = f"""● {svc_name}.service - LearnHub {svc_name.capitalize()} Application Daemon
     Loaded: loaded (/etc/systemd/system/{svc_name}.service; enabled; vendor preset: enabled)
     Active: active (running) since Sun 2026-11-08 12:00:00 UTC; 2h 45min ago
   Main PID: 1042 ({svc_name})
      Tasks: 4 (limit: 4915)
     Memory: 42.8M
        CPU: 1.428s
     CGroup: /system.slice/{svc_name}.service
             └─1042 /usr/bin/{svc_name} --config /etc/{svc_name}.conf

Nov 08 12:00:00 ubuntu-learnhub systemd[1]: Started LearnHub {svc_name.capitalize()} Application Daemon.
Nov 08 12:00:01 ubuntu-learnhub {svc_name}[1042]: Configuration parsed successfully.
Nov 08 12:00:01 ubuntu-learnhub {svc_name}[1042]: Ready to accept client worker connections."""
            return {"stdout": status_out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}
        elif sub in ["start", "restart", "reload", "stop", "enable", "disable"]:
            return {"stdout": f"[systemd] Unit {svc} state updated to '{sub}ed'.", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "real_server_shell"}

    # Handle service command
    if clean_cmd.startswith("service "):
        parts = clean_cmd.split()
        svc = parts[1] if len(parts) > 1 else "nginx"
        action = parts[2] if len(parts) > 2 else "status"
        if action == "status":
            return {"stdout": f" * {svc} is running", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_service"}
        return {"stdout": f" * {action.capitalize()}ing {svc} ... [ OK ]", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_service"}

    # Handle uname (guarantee Ubuntu kernel output)
    if clean_cmd in ["uname -a", "uname -srm", "uname -smr", "uname -s -r -v -m"]:
        return {"stdout": "Linux ubuntu-learnhub 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:00:00 UTC 2024 x86_64 x86_64 x86_64 GNU/Linux", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_kernel"}
    if clean_cmd in ["uname -r", "uname --kernel-release"]:
        return {"stdout": "6.8.0-45-generic", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_kernel"}
    if clean_cmd in ["uname", "uname -s", "uname --kernel-name"]:
        return {"stdout": "Linux", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_kernel"}
    if clean_cmd in ["uname -m", "uname --machine"]:
        return {"stdout": "x86_64", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_kernel"}

    # Handle free (memory status)
    if clean_cmd in ["free", "free -m", "free -h", "free -k", "free -b"]:
        free_out = """               total        used        free      shared  buff/cache   available
Mem:            8192        1840        3240          64        3112        6012
Swap:           2048           0        2048""" if "-m" in clean_cmd else """               total        used        free      shared  buff/cache   available
Mem:            8.0Gi       1.8Gi       3.2Gi        64Mi       3.0Gi       5.9Gi
Swap:           2.0Gi         0Bi       2.0Gi"""
        return {"stdout": free_out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_sys"}

    # Handle df (disk filesystem status)
    if clean_cmd in ["df", "df -h", "df -k", "df -m", "df -T", "df -hT"]:
        df_out = """Filesystem     Type      Size  Used Avail Use% Mounted on
/dev/sda1      ext4       40G   13G   25G  35% /
udev           devtmpfs  3.9G     0  3.9G   0% /dev
tmpfs          tmpfs     794M  1.1M  793M   1% /run
none           tmpfs     5.0M     0  5.0M   0% /run/lock
none           tmpfs     3.9G     0  3.9G   0% /run/shm
/dev/sda15     vfat      105M  6.1M   99M   6% /boot/efi"""
        return {"stdout": df_out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_sys"}

    # Handle whoami & id
    if clean_cmd == "whoami" or clean_cmd == "who":
        return {"stdout": exec_user, "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_auth"}
    if clean_cmd in ["id", "id -u", "id -un"]:
        if clean_cmd == "id -u":
            return {"stdout": "1000" if exec_user != "root" else "0", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_auth"}
        if clean_cmd == "id -un":
            return {"stdout": exec_user, "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_auth"}
        if exec_user == "root":
            return {"stdout": "uid=0(root) gid=0(root) groups=0(root)", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_auth"}
        return {"stdout": f"uid=1000({exec_user}) gid=1000({exec_user}) groups=1000({exec_user}),4(adm),24(cdrom),27(sudo),30(dip),46(plugdev)", "stderr": "", "exit_code": 0, "cwd": active_cwd, "engine": "ubuntu_auth"}
    if clean_cmd.startswith("id "):
        target_usr = clean_cmd.split()[1].strip()
        passwd_file = os.path.join(sandbox_dir, "etc", "passwd")
        if os.path.exists(passwd_file):
            with open(passwd_file, "r") as pf:
                for line in pf:
                    parts = line.strip().split(":")
                    if len(parts) >= 4 and parts[0] == target_usr:
                        u_uid = parts[2]
                        u_gid = parts[3]
                        return {"stdout": f"uid={u_uid}({target_usr}) gid={u_gid}({target_usr}) groups={u_gid}({target_usr})", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_auth"}
        return {"stdout": "", "stderr": f"id: '{target_usr}': no such user", "exit_code": 1, "cwd": work_dir, "engine": "ubuntu_auth"}

    # Handle useradd / usermod / userdel
    if clean_cmd.startswith("useradd "):
        tokens = clean_cmd.split()
        new_user = tokens[-1]
        passwd_file = os.path.join(sandbox_dir, "etc", "passwd")
        exists = False
        next_uid = 1003
        if os.path.exists(passwd_file):
            with open(passwd_file, "r") as pf:
                lines = pf.readlines()
                for l in lines:
                    p = l.split(":")
                    if p[0] == new_user:
                        exists = True
                        break
                    if len(p) >= 3 and p[2].isdigit():
                        if int(p[2]) >= next_uid and int(p[2]) < 65000:
                            next_uid = int(p[2]) + 1
        if exists:
            return {"stdout": "", "stderr": f"useradd: user '{new_user}' already exists", "exit_code": 9, "cwd": work_dir, "engine": "ubuntu_auth"}
        entry = f"{new_user}:x:{next_uid}:{next_uid}:{new_user},,,:/home/{new_user}:/bin/bash\n"
        with open(passwd_file, "a") as pf:
            pf.write(entry)
        user_home = os.path.join(sandbox_dir, "home", new_user)
        os.makedirs(user_home, exist_ok=True)
        return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_auth"}

    if clean_cmd.startswith("usermod "):
        return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_auth"}

    if clean_cmd.startswith("groupadd "):
        tokens = clean_cmd.split()
        new_grp = tokens[-1]
        grp_file = os.path.join(sandbox_dir, "etc", "group")
        if os.path.exists(grp_file):
            with open(grp_file, "a") as gf:
                gf.write(f"{new_grp}:x:1005:\n")
        return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_auth"}

    # Handle getfacl / setfacl
    if clean_cmd.startswith("getfacl "):
        target = clean_cmd.split()[-1]
        acl_out = f"""# file: {target}
# owner: student
# group: student
user::rwx
group::r-x
other::r--"""
        return {"stdout": acl_out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_acl"}

    if clean_cmd.startswith("setfacl "):
        return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_acl"}

    # Handle journalctl
    if clean_cmd.startswith("journalctl"):
        now_str = datetime.now().strftime("%b %d %H:%M:%S")
        j_out = f"""-- Boot e94f284b238a4b2c918a0322384a86b9 --
{now_str} ubuntu-learnhub systemd[1]: Started LearnHub Application Daemon.
{now_str} ubuntu-learnhub systemd[1]: Reached target Multi-User System.
{now_str} ubuntu-learnhub systemd[1]: Starting Hostname Service...
{now_str} ubuntu-learnhub systemd[1]: Started Hostname Service.
{now_str} ubuntu-learnhub kernel: [    0.000000] Linux version 6.8.0-45-generic (buildd@bos03-arm64-026)"""
        return {"stdout": j_out, "stderr": "", "exit_code": 0, "cwd": work_dir, "engine": "ubuntu_journal"}

    # Map absolute Ubuntu FHS paths (/etc, /var, /opt, /home, /usr) to authentic rootfs in sandbox_workspace
    import re
    fhs_pattern = r'(^|[\s\'"=])/(etc|var|opt|home|usr|root|tmp|bin|sbin|lib|dev|proc|sys|mnt)(/|\b)'
    def _map_fhs(m):
        prefix = m.group(1)
        target = m.group(2)
        trailing = m.group(3)
        subpath = os.path.join(sandbox_dir, target)
        if os.path.exists(subpath):
            return f"{prefix}{sandbox_dir}/{target}{trailing}"
        return m.group(0)

    effective_cmd = re.sub(fhs_pattern, _map_fhs, cmd)

    # Real host process execution
    try:
        proc = subprocess.run(
            effective_cmd,
            shell=True,
            cwd=work_dir,
            capture_output=True,
            text=True,
            timeout=req.timeout or 15,
            executable="/bin/bash" if os.path.exists("/bin/bash") else None
        )
        # Sanitize stdout to remove any local machine paths
        clean_out = proc.stdout.replace(sandbox_dir, "/workspace").replace("/Users/kerthik", "/home")
        clean_err = proc.stderr.replace(sandbox_dir, "/workspace").replace("/Users/kerthik", "/home")
        return {
            "stdout": clean_out,
            "stderr": clean_err,
            "exit_code": proc.returncode,
            "cwd": active_cwd,
            "engine": "real_server_shell"
        }
    except subprocess.TimeoutExpired:
        return {
            "stdout": "",
            "stderr": f"Command timed out after {req.timeout or 15}s.",
            "exit_code": 124,
            "cwd": active_cwd,
            "engine": "timeout"
        }
    except Exception as e:
        return {
            "stdout": "",
            "stderr": str(e),
            "exit_code": 1,
            "cwd": active_cwd,
            "engine": "error"
        }

# ─── AUTHENTICATION ───────────────────────────────────────────────────────────
@app.post("/api/auth/login", response_model=schemas.Token)
def login(creds: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == creds.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account with this email not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if user.role in ["trainer", "admin"]:
        if creds.password != "aajera@0508":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Incorrect password for {user.role.capitalize()} account.",
                headers={"WWW-Authenticate": "Bearer"},
            )
    
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account is deactivated")

    access_token = create_access_token(data={"sub": user.id, "role": user.role})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "role": user.role,
        "name": user.name
    }

@app.post("/api/auth/register", response_model=schemas.Token)
@app.post("/api/auth/signup", response_model=schemas.Token)
def register(req: schemas.RegisterRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    clean_name = req.name.strip()
    
    if not clean_email or not clean_name:
        raise HTTPException(status_code=400, detail="Name and Email are required")

    # Check MongoDB: if user already exists, log them directly in
    mongo = get_mongo_db()
    existing_mongo = None
    if mongo is not None:
        try:
            existing_mongo = mongo.users.find_one({"email": clean_email})
        except Exception as e:
            print("[mongodb] Query error:", e)

    if existing_mongo:
        uid = existing_mongo.get("id") or str(existing_mongo.get("_id"))
        uname = existing_mongo.get("fullName") or existing_mongo.get("name") or clean_name
        token = create_access_token(data={"sub": uid, "role": "student"})
        return {
            "access_token": token,
            "token_type": "bearer",
            "user_id": uid,
            "role": "student",
            "name": uname
        }

    # Check SQLite: if user already exists, log them directly in
    existing_sql = db.query(models.User).filter(models.User.email == clean_email).first()
    if existing_sql:
        token = create_access_token(data={"sub": existing_sql.id, "role": existing_sql.role})
        return {
            "access_token": token,
            "token_type": "bearer",
            "user_id": existing_sql.id,
            "role": existing_sql.role,
            "name": existing_sql.name
        }

    student_id = f"usr_{int(time.time() * 1000)}"
    avatar_url = f"https://api.dicebear.com/7.x/avataaars/svg?seed={clean_name}"
    now_iso = datetime.utcnow().isoformat()

    # Create in MongoDB Atlas
    mongo_doc = {
        "id": student_id,
        "name": clean_name,
        "fullName": clean_name,
        "email": clean_email,
        "role": "student",
        "avatar": avatar_url,
        "phone": req.phone or "",
        "department": req.department or "DevOps & Cloud Engineering",
        "college": req.college or "Orivian Labs",
        "skills": ["Linux", "Shell Scripting"],
        "xp": 0,
        "streak": 0,
        "studyMinutes": 0,
        "isEnrolled": True,
        "enrolledAt": now_iso,
        "createdAt": now_iso,
        "completedTasks": [],
        "completedAssignments": []
    }

    if mongo is not None:
        try:
            mongo.users.insert_one(mongo_doc)
            print(f"[mongodb] Created new student {clean_email} with id {student_id}")
        except Exception as e:
            print("[mongodb] Insert error:", e)

    # Sync to SQLite
    new_user = models.User(
        id=student_id,
        name=clean_name,
        email=clean_email,
        hashed_password=get_password_hash(req.password or "student123"),
        role="student",
        avatar=avatar_url,
        bio=f"Student in {req.department or 'Linux System Administration & DevOps'}",
        skills="Linux,Shell Scripting",
        xp=0,
        streak=0,
        is_active=True
    )
    db.add(new_user)
    db.commit()

    # Create access token
    access_token = create_access_token(data={"sub": student_id, "role": "student"})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": student_id,
        "role": "student",
        "name": clean_name
    }

# ─── DYNAMIC STUDENT DOSSIER ENDPOINTS ─────────────────────────────────────────
@app.get("/api/students")
def get_all_students(db: Session = Depends(get_db)):
    mongo = get_mongo_db()
    students_map = {}

    # 1. Fetch from SQLite
    sql_students = db.query(models.User).filter(models.User.role == "student").all()
    for s in sql_students:
        students_map[s.id] = {
            "id": s.id,
            "name": s.name,
            "email": s.email,
            "role": s.role,
            "avatar": s.avatar or f"https://api.dicebear.com/7.x/avataaars/svg?seed={s.name}",
            "skills": s.skills.split(",") if s.skills else ["Linux"],
            "xp": s.xp,
            "streak": s.streak,
            "joinedAt": s.created_at.isoformat() if s.created_at else "2024-01-15",
            "department": "Linux & DevOps Engineering",
            "studyMinutes": 0,
            "completedTasksCount": 0
        }

    # 2. Merge from MongoDB
    if mongo is not None:
        try:
            mongo_users = mongo.users.find({"role": {"$in": ["student", "candidate"]}})
            for u in mongo_users:
                uid = u.get("id") or str(u.get("_id"))
                name = u.get("fullName") or u.get("name") or "Student"
                students_map[uid] = {
                    "id": uid,
                    "name": name,
                    "email": u.get("email"),
                    "role": "student",
                    "avatar": u.get("avatar") or f"https://api.dicebear.com/7.x/avataaars/svg?seed={name}",
                    "skills": u.get("skills") or ["Linux", "Shell Scripting"],
                    "xp": u.get("xp", 0),
                    "streak": u.get("streak", 0),
                    "joinedAt": u.get("createdAt") or "2024-01-15",
                    "department": u.get("department") or u.get("college") or "DevOps & Cloud Engineering",
                    "phone": u.get("phone", ""),
                    "studyMinutes": u.get("studyMinutes", 0),
                    "completedTasksCount": len(u.get("completedTasks", []))
                }
        except Exception as e:
            print("[mongodb] Fetch students error:", e)

    return list(students_map.values())

@app.get("/api/students/{student_id}")
def get_student_dynamic_page(student_id: str, db: Session = Depends(get_db)):
    mongo = get_mongo_db()
    student_data = None

    if mongo is not None:
        try:
            doc = mongo.users.find_one({"$or": [{"id": student_id}, {"email": student_id}]})
            if doc:
                student_data = {
                    "id": doc.get("id") or str(doc.get("_id")),
                    "name": doc.get("fullName") or doc.get("name"),
                    "email": doc.get("email"),
                    "role": "student",
                    "avatar": doc.get("avatar") or f"https://api.dicebear.com/7.x/avataaars/svg?seed={doc.get('name')}",
                    "department": doc.get("department") or doc.get("college") or "Linux & DevOps Engineering",
                    "college": doc.get("college", ""),
                    "phone": doc.get("phone", ""),
                    "skills": doc.get("skills") or ["Linux", "Shell Scripting"],
                    "xp": doc.get("xp", 0),
                    "streak": doc.get("streak", 0),
                    "studyMinutes": doc.get("studyMinutes", 0),
                    "createdAt": doc.get("createdAt"),
                    "completedTasks": doc.get("completedTasks", []),
                    "completedAssignments": doc.get("completedAssignments", []),
                    "completedLessons": doc.get("completedLessons", []),
                    "submittedProjects": doc.get("submittedProjects", {}),
                    "customNotes": doc.get("customNotes", {}),
                    "quizAttempt": doc.get("quizAttempt", None),
                    "course": "Module 1: Complete Linux System Administration & Management",
                    "isEnrolled": doc.get("isEnrolled", True)
                }
        except Exception as e:
            print("[mongodb] Fetch student error:", e)

    if not student_data:
        # Fallback to SQLite (lookup by ID or Email)
        user = db.query(models.User).filter((models.User.id == student_id) | (models.User.email == student_id)).first()
        if not user:
            raise HTTPException(status_code=404, detail="Student not found")
        student_data = {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "avatar": user.avatar,
            "department": "Linux & DevOps Engineering",
            "college": "Orivian Labs",
            "phone": "",
            "skills": user.skills.split(",") if user.skills else ["Linux"],
            "xp": user.xp,
            "streak": user.streak,
            "studyMinutes": 0,
            "createdAt": user.created_at.isoformat() if user.created_at else "2024-01-15",
            "completedTasks": [],
            "completedAssignments": [],
            "completedLessons": [],
            "submittedProjects": {},
            "customNotes": {},
            "quizAttempt": None,
            "course": "Module 1: Complete Linux System Administration & Management",
            "isEnrolled": True
        }

    return student_data

# ─── STUDENT DYNAMIC PROGRESS APIS (PER USER) ──────────────────────────────
@app.get("/api/students/{student_id}/progress")
def get_student_progress(student_id: str, db: Session = Depends(get_db)):
    mongo = get_mongo_db()
    progress_data = {
        "userId": student_id,
        "completedLessons": [],
        "completedTasks": [],
        "submittedAssignments": [],
        "submittedProjects": {},
        "customNotes": {},
        "studyMinutes": 0,
        "quizAttempt": None,
        "isEnrolled": True,
        "updatedAt": datetime.utcnow().isoformat()
    }

    if mongo is not None:
        try:
            doc = mongo.users.find_one({"$or": [{"id": student_id}, {"email": student_id}]})
            if doc:
                progress_data["completedLessons"] = doc.get("completedLessons", [])
                progress_data["completedTasks"] = doc.get("completedTasks", [])
                sub_asgns = doc.get("completedAssignments", []) or doc.get("submittedAssignments", [])
                progress_data["submittedAssignments"] = sub_asgns
                progress_data["completedAssignments"] = sub_asgns
                progress_data["submittedProjects"] = doc.get("submittedProjects", {})
                progress_data["customNotes"] = doc.get("customNotes", {})
                progress_data["studyMinutes"] = doc.get("studyMinutes", 0)
                progress_data["studyHistory"] = doc.get("studyHistory", {})
                progress_data["streak"] = doc.get("streak", 0)
                progress_data["longestStreak"] = doc.get("longestStreak", 0)
                progress_data["quizAttempt"] = doc.get("quizAttempt", None)
                progress_data["isEnrolled"] = doc.get("isEnrolled", True)
                return progress_data
        except Exception as e:
            print("[mongodb] Fetch progress error:", e)

    return progress_data

@app.post("/api/students/{student_id}/progress")
def update_student_progress(student_id: str, payload: dict, db: Session = Depends(get_db)):
    mongo = get_mongo_db()
    now_iso = datetime.utcnow().isoformat()
    update_fields = {}

    if "completedLessons" in payload:
        update_fields["completedLessons"] = payload["completedLessons"]
    if "completedTasks" in payload:
        update_fields["completedTasks"] = payload["completedTasks"]
    if "submittedAssignments" in payload:
        update_fields["completedAssignments"] = payload["submittedAssignments"]
    elif "completedAssignments" in payload:
        update_fields["completedAssignments"] = payload["completedAssignments"]
    if "submittedProjects" in payload:
        update_fields["submittedProjects"] = payload["submittedProjects"]
    if "customNotes" in payload:
        update_fields["customNotes"] = payload["customNotes"]
    if "studyMinutes" in payload:
        update_fields["studyMinutes"] = payload["studyMinutes"]
    if "studyHistory" in payload:
        update_fields["studyHistory"] = payload["studyHistory"]
    if "streak" in payload:
        update_fields["streak"] = payload["streak"]
    if "longestStreak" in payload:
        update_fields["longestStreak"] = payload["longestStreak"]
    if "quizAttempt" in payload:
        update_fields["quizAttempt"] = payload["quizAttempt"]
    if "isEnrolled" in payload:
        update_fields["isEnrolled"] = payload["isEnrolled"]

    update_fields["updatedAt"] = now_iso

    if mongo is not None:
        try:
            mongo.users.update_one(
                {"$or": [{"id": student_id}, {"email": student_id}]},
                {"$set": update_fields},
                upsert=True
            )
            print(f"[mongodb] Updated dynamic progress for student {student_id}")
        except Exception as e:
            print("[mongodb] Update progress error:", e)

    return {"status": "success", "userId": student_id, "updated": update_fields}

@app.get("/api/auth/me")
def get_profile(current_user: models.User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "avatar": current_user.avatar,
        "bio": current_user.bio,
        "skills": current_user.skills.split(",") if current_user.skills else [],
        "xp": current_user.xp,
        "streak": current_user.streak
    }

# ─── COURSES ──────────────────────────────────────────────────────────────────
@app.get("/api/courses")
def list_courses(db: Session = Depends(get_db)):
    courses = db.query(models.Course).all()
    results = []
    for c in courses:
        modules = db.query(models.Module).filter(models.Module.course_id == c.id).all()
        enrolled_count = db.query(models.CourseEnrollment).filter(models.CourseEnrollment.course_id == c.id).count()
        results.append({
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "instructor_id": c.instructor_id,
            "instructor_name": c.instructor.name if c.instructor else "Trainer",
            "duration": c.duration,
            "category": c.category,
            "level": c.level,
            "enrolled_count": enrolled_count,
            "is_published": c.is_published,
            "modules_count": len(modules)
        })
    return results

@app.get("/api/courses/{course_id}")
def get_course_detail(course_id: str, db: Session = Depends(get_db)):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    modules_data = []
    for m in course.modules:
        lessons_data = [{
            "id": l.id,
            "title": l.title,
            "type": l.type,
            "duration": l.duration,
            "resource_url": l.resource_url,
            "is_completed": l.is_completed,
            "order": l.order
        } for l in m.lessons]

        modules_data.append({
            "id": m.id,
            "title": m.title,
            "order": m.order,
            "lessons": lessons_data
        })

    return {
        "id": course.id,
        "title": course.title,
        "description": course.description,
        "instructor_name": course.instructor.name if course.instructor else "Trainer",
        "duration": course.duration,
        "category": course.category,
        "level": course.level,
        "modules": modules_data
    }

# ─── ASSIGNMENTS & SUBMISSIONS ────────────────────────────────────────────────
@app.get("/api/assignments")
def list_assignments(db: Session = Depends(get_db)):
    assignments = db.query(models.Assignment).all()
    results = []
    for a in assignments:
        sub_count = db.query(models.Submission).filter(models.Submission.assignment_id == a.id).count()
        results.append({
            "id": a.id,
            "title": a.title,
            "description": a.description,
            "instructions": a.instructions,
            "course_id": a.course_id,
            "course_name": a.course.title if a.course else "",
            "trainer_id": a.trainer_id,
            "trainer_name": a.trainer.name if a.trainer else "",
            "start_date": a.start_date.isoformat(),
            "deadline": a.deadline.isoformat(),
            "max_marks": a.max_marks,
            "difficulty": a.difficulty,
            "status": a.status,
            "submission_count": sub_count
        })
    return results

@app.post("/api/assignments/{assignment_id}/submit")
def submit_assignment(
    assignment_id: str,
    submission_in: schemas.SubmissionCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    import uuid
    sub = models.Submission(
        id=f"s_{uuid.uuid4().hex[:8]}",
        assignment_id=assignment_id,
        student_id=current_user.id,
        github_url=submission_in.github_url,
        comments=submission_in.comments,
        status="submitted"
    )
    db.add(sub)
    db.commit()
    return {"message": "Assignment submitted successfully", "submission_id": sub.id}

@app.post("/api/submissions/{submission_id}/grade")
def grade_submission(
    submission_id: str,
    grade_in: schemas.GradeSubmission,
    current_user: models.User = Depends(require_roles(["trainer", "admin"])),
    db: Session = Depends(get_db)
):
    import uuid
    sub = db.query(models.Submission).filter(models.Submission.id == submission_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")

    grade = models.Grade(
        id=f"g_{uuid.uuid4().hex[:8]}",
        submission_id=submission_id,
        graded_by=current_user.id,
        marks=grade_in.marks
    )
    db.add(grade)

    if grade_in.feedback:
        fb = models.Feedback(
            id=f"fb_{uuid.uuid4().hex[:8]}",
            submission_id=submission_id,
            trainer_id=current_user.id,
            comments=grade_in.feedback
        )
        db.add(fb)

    sub.status = "graded"
    db.commit()
    return {"message": "Submission graded successfully"}

# ─── TASKS ────────────────────────────────────────────────────────────────────
@app.get("/api/tasks")
def list_tasks(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    tasks = db.query(models.Task).filter(models.Task.user_id == current_user.id).all()
    return [{
        "id": t.id,
        "title": t.title,
        "description": t.description,
        "status": t.status,
        "priority": t.priority,
        "due_date": t.due_date.isoformat() if t.due_date else None,
        "completion_percentage": t.completion_percentage,
    } for t in tasks]

@app.post("/api/tasks")
def create_task(task_in: schemas.TaskCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    import uuid
    t = models.Task(
        id=f"t_{uuid.uuid4().hex[:8]}",
        title=task_in.title,
        description=task_in.description,
        priority=task_in.priority,
        status=task_in.status,
        due_date=task_in.due_date,
        user_id=current_user.id
    )
    db.add(t)
    db.commit()
    return {"message": "Task created", "id": t.id}

# ─── BLOGS ────────────────────────────────────────────────────────────────────
@app.get("/api/blogs")
def list_blogs(db: Session = Depends(get_db)):
    blogs = db.query(models.Blog).filter(models.Blog.is_published == True).all()
    return [{
        "id": b.id,
        "title": b.title,
        "excerpt": b.excerpt,
        "category": b.category,
        "author_name": b.author.name if b.author else "Trainer",
        "reading_time": b.reading_time,
        "likes_count": b.likes_count,
        "views_count": b.views_count,
        "published_at": b.published_at.isoformat(),
        "is_featured": b.is_featured
    } for b in blogs]

@app.get("/api/blogs/{blog_id}")
def get_blog(blog_id: str, db: Session = Depends(get_db)):
    b = db.query(models.Blog).filter(models.Blog.id == blog_id).first()
    if not b:
        raise HTTPException(status_code=404, detail="Blog not found")
    b.views_count += 1
    db.commit()
    return {
        "id": b.id,
        "title": b.title,
        "excerpt": b.excerpt,
        "content": b.content,
        "category": b.category,
        "author_name": b.author.name if b.author else "Trainer",
        "reading_time": b.reading_time,
        "likes_count": b.likes_count,
        "views_count": b.views_count,
        "published_at": b.published_at.isoformat()
    }

# ─── USERS (ADMIN ACCESS) ─────────────────────────────────────────────────────
@app.get("/api/users")
def get_all_users(current_user: models.User = Depends(require_roles(["admin"])), db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return [{
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "role": u.role,
        "is_active": u.is_active,
        "xp": u.xp,
        "created_at": u.created_at.isoformat()
    } for u in users]

# ─── CALENDAR EVENTS ─────────────────────────────────────────────────────────
@app.get("/api/calendar")
def list_calendar_events(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    events = db.query(models.CalendarEvent).all()
    return [{
        "id": e.id,
        "title": e.title,
        "description": e.description,
        "type": e.event_type,
        "color": e.color,
        "startDate": e.start_date.isoformat(),
        "endDate": e.end_date.isoformat() if e.end_date else None,
        "userId": e.user_id
    } for e in events]

@app.post("/api/calendar")
def create_calendar_event(payload: dict, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    import uuid
    from datetime import datetime as dt
    event_id = f"ev_{uuid.uuid4().hex[:8]}"
    start_d = dt.fromisoformat(payload.get("startDate", dt.utcnow().isoformat()))
    end_d = dt.fromisoformat(payload["endDate"]) if payload.get("endDate") else None
    
    event = models.CalendarEvent(
        id=event_id,
        user_id=current_user.id,
        title=payload.get("title", "New Event"),
        description=payload.get("description", ""),
        event_type=payload.get("type", "live_class"),
        color=payload.get("color", "#7c3aed"),
        start_date=start_d,
        end_date=end_d
    )
    db.add(event)
    db.commit()
    return {"status": "success", "id": event_id}

# ─── PROJECTS ────────────────────────────────────────────────────────────────
@app.get("/api/projects")
def list_projects(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "student":
        projects = db.query(models.Project).filter(models.Project.student_id == current_user.id).all()
    else:
        projects = db.query(models.Project).all()
    return [{
        "id": p.id,
        "title": p.title,
        "description": p.description,
        "student_id": p.student_id,
        "trainer_id": p.trainer_id,
        "status": p.status,
        "github_url": p.github_url,
        "tech_stack": p.tech_stack,
        "completion_percentage": p.completion_percentage,
        "start_date": p.start_date.isoformat() if p.start_date else None,
        "end_date": p.end_date.isoformat() if p.end_date else None,
        "feedback": p.feedback
    } for p in projects]

# ─── NOTIFICATIONS ───────────────────────────────────────────────────────────
@app.get("/api/notifications")
def list_notifications(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    notifications = db.query(models.Notification).filter(models.Notification.user_id == current_user.id).order_by(models.Notification.created_at.desc()).all()
    return [{
        "id": n.id,
        "userId": n.user_id,
        "title": n.title,
        "message": n.message,
        "type": n.type,
        "isRead": n.is_read,
        "link": n.link,
        "createdAt": n.created_at.isoformat()
    } for n in notifications]

@app.patch("/api/notifications/{notification_id}/read")
def mark_notification_read(notification_id: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    n = db.query(models.Notification).filter(models.Notification.id == notification_id, models.Notification.user_id == current_user.id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    n.is_read = True
    db.commit()
    return {"status": "success"}

# ─── ANALYTICS ───────────────────────────────────────────────────────────────
@app.get("/api/analytics")
def get_analytics(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    total_students = db.query(models.User).filter(models.User.role == "student").count()
    total_trainers = db.query(models.User).filter(models.User.role == "trainer").count()
    total_courses = db.query(models.Course).count()
    total_assignments = db.query(models.Assignment).count()
    total_submissions = db.query(models.Submission).count()
    all_grades = db.query(models.Grade.marks).all()
    avg_grade = round(sum(g[0] for g in all_grades) / len(all_grades), 1) if all_grades else 0.0

    return {
        "totalStudents": total_students,
        "totalTrainers": total_trainers,
        "totalCourses": total_courses,
        "totalAssignments": total_assignments,
        "totalSubmissions": total_submissions,
        "averageGrade": avg_grade,
        "platformCompletionRate": 78.5
    }


# ─── STATIC SPA HOSTING (AppSail Production / Same-Origin) ────────────────────
FRONTEND_DIST_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "public")
)
if os.path.isdir(FRONTEND_DIST_DIR):
    from fastapi.responses import FileResponse
    from fastapi.staticfiles import StaticFiles

    assets_dir = os.path.join(FRONTEND_DIST_DIR, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found")
        candidate = os.path.abspath(os.path.join(FRONTEND_DIST_DIR, full_path))
        if (
            candidate.startswith(FRONTEND_DIST_DIR + os.sep)
            and os.path.isfile(candidate)
        ):
            return FileResponse(candidate)
        return FileResponse(
            os.path.join(FRONTEND_DIST_DIR, "index.html"),
            headers={"Cache-Control": "no-store, no-cache, must-revalidate"},
        )


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("X_ZOHO_CATALYST_LISTEN_PORT", os.environ.get("PORT", "9000")))
    uvicorn.run(app, host="0.0.0.0", port=port)


