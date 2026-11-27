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
from pydantic import BaseModel, Field
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import engine, Base, get_db, get_mongo_db, SessionLocal
import models
import schemas
from auth import (
    verify_user_password, get_password_hash, create_access_token,
    get_current_user, require_roles
)
from access_v3 import router as access_router, ensure_roles, visible_ids, authorize_read, team
from management_portal import router as management_router, audit as management_audit
from organization_portal import router as organization_router
from trainer_portal import router as trainer_router, student_router as learning_work_router
import workflow_v4
import batch_control
import batch_connections
import batch_onboarding
import ai_planner
import next_class
import syllabus_delivery
import classroom
import classroom_workspace
import classroom_plus
import classroom_ai
import learning_chat
import trainer_planning
import lecture_planner
import batch_scheduling
import batch_authority
import notifications
import campus_calendar
from work_v6 import router as work_v6_router

from runtime_config import VERSION,allowed_origins,validate_production
validate_production()

# Create tables
Base.metadata.create_all(bind=engine)
with SessionLocal() as batch_migration_db:batch_authority.migrate(batch_migration_db)

app = FastAPI(
    title="LearnHub API",
    description="All-in-One Learning Management & Productivity SaaS Backend",
    version=VERSION
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(access_router)
app.include_router(management_router)
app.include_router(organization_router)
app.include_router(trainer_router)
app.include_router(learning_work_router)
app.include_router(work_v6_router)
app.include_router(notifications.router)
app.include_router(campus_calendar.router)
app.include_router(batch_connections.router)
app.include_router(batch_onboarding.router)
app.include_router(batch_scheduling.router)
app.include_router(lecture_planner.router)
app.include_router(next_class.router)
app.include_router(ai_planner.router)
app.include_router(syllabus_delivery.router)
app.include_router(classroom.router)
app.include_router(classroom_workspace.router)
app.include_router(classroom_plus.router)
app.include_router(classroom_ai.router)
app.include_router(learning_chat.router)
app.include_router(trainer_planning.router)

@app.middleware('http')
async def response_safety(request,call_next):
    response=await call_next(request)
    response.headers['X-Content-Type-Options']='nosniff'
    response.headers['Referrer-Policy']='no-referrer'
    response.headers['X-Frame-Options']='DENY'
    response.headers['X-Request-ID']=uuid.uuid4().hex
    if request.url.path.startswith('/api/'):
        response.headers['Cache-Control']='no-store'
    return response

@app.get('/api/certifications')
def devops_certification_module(user=Depends(get_current_user)):
    from pathlib import Path
    return json.loads((Path(__file__).parent/'certification_catalog.json').read_text())

@app.get('/api/course-catalog')
def platform_course_catalog(user=Depends(get_current_user)):
    from organization_portal import PLATFORM_COURSES,CATALOG
    return {'mainCourses':PLATFORM_COURSES,'tracks':CATALOG}

@app.get('/api/ready')
def readiness(db: Session=Depends(get_db)):
    from sqlalchemy import text
    try:db.execute(text('SELECT 1'))
    except Exception:return JSONResponse(status_code=503,content={'status':'not_ready'})
    return {'status':'ready','version':VERSION}

# Denied management operations are audited without recording request bodies or secrets.
from fastapi.responses import JSONResponse
from starlette.requests import Request
from jose import jwt as management_jwt
from auth import SECRET_KEY as management_signing_key, ALGORITHM as management_algorithm

@app.exception_handler(HTTPException)
async def management_http_error(request: Request, exc: HTTPException):
    if request.url.path.startswith('/api/management/'):
        token=request.headers.get('Authorization','').removeprefix('Bearer ')
        try:
            subject=management_jwt.decode(token,management_signing_key,algorithms=[management_algorithm]).get('sub')
            with SessionLocal() as audit_db:
                actor=audit_db.get(models.User,subject) if subject else None
                if actor:
                    management_audit(audit_db,actor,'request.denied',request.url.path,reason=str(exc.detail)[:500],changes={'method':request.method,'httpStatus':exc.status_code},result='failure')
                    audit_db.commit()
        except Exception:
            pass  # Never turn an authorization failure into a successful response.
    if request.url.path.startswith('/api/admin/'):
        token=request.headers.get('Authorization','').removeprefix('Bearer ')
        try:
            subject=management_jwt.decode(token,management_signing_key,algorithms=[management_algorithm]).get('sub')
            with SessionLocal() as audit_db:
                memberships=audit_db.query(models.OrganizationMembership).filter_by(user_id=subject,role='admin',enabled=True).all()
                org_id=request.headers.get('X-Organization-ID') or (memberships[0].organization_id if len(memberships)==1 else None)
                if org_id and any(row.organization_id==org_id for row in memberships):
                    audit_db.add(models.OrganizationActivity(id=str(uuid.uuid4()),organization_id=org_id,actor_id=subject,action='request.denied',result='failure',target_id=request.url.path,reason=str(exc.detail)[:500],changes=json.dumps({'httpStatus':exc.status_code,'method':request.method})))
                    audit_db.commit()
        except Exception:
            pass
    return JSONResponse(status_code=exc.status_code,content={'detail':exc.detail},headers=exc.headers)

@app.on_event("startup")
def startup_event():
    with SessionLocal() as db:
        ensure_roles(db)

@app.on_event("startup")
async def start_work_automation():
    if os.getenv('WORK_AUTOMATION_ENABLED','1')=='0':return
    from work_v6 import migrate_legacy,run_automation
    def sweep():
        with SessionLocal() as db:
            migrate_legacy(db);run_automation(db)
    await asyncio.to_thread(sweep)
    async def loop():
        while True:
            await asyncio.sleep(30)
            try:await asyncio.to_thread(sweep)
            except Exception:
                import logging
                logging.getLogger('oriviancampus.work').exception('V6 automation sweep failed; no student result is inferred from this platform failure.')
    app.state.work_automation=asyncio.create_task(loop())

@app.on_event("shutdown")
async def stop_work_automation():
    task=getattr(app.state,'work_automation',None)
    if task:
        task.cancel()
        try:await task
        except asyncio.CancelledError:pass

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "platform": "OrivianCampus", "version": VERSION}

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
from ssh_credentials import load_ssh_config, save_ssh_config, save_ssh_key, delete_ssh_config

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
    if cleaned and not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9.:-]{0,252}", cleaned):
        raise HTTPException(status_code=400, detail="Enter a valid server IP or hostname")
    if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_.-]{0,63}", user):
        raise HTTPException(status_code=400, detail="Invalid SSH username")
    return cleaned, user


def normalize_private_key(raw_key: str) -> str:
    return (raw_key or "").replace("\r\n", "\n").replace("\r", "\n").strip() + "\n"


def is_valid_pem_key(key_text: str) -> bool:
    from cryptography.hazmat.primitives.serialization import load_pem_private_key, load_ssh_private_key
    try:
        raw = normalize_private_key(key_text).encode()
        if b"BEGIN OPENSSH PRIVATE KEY" in raw:
            load_ssh_private_key(raw, password=None)
        else:
            load_pem_private_key(raw, password=None)
        return True
    except (ValueError, TypeError):
        return False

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
    host: Optional[str] = None
    user: Optional[str] = None
    port: Optional[int] = Field(default=None, ge=1, le=65535)
    private_key: Optional[str] = Field(default=None, max_length=32768)

    class Config:
        extra = "forbid"

@app.get("/api/sandbox/ssh/config")
def get_ssh_configuration(current_user: models.User = Depends(get_current_user)):
    cfg = load_ssh_config(current_user.id)
    key_path = cfg["key_path"]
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
def update_ssh_configuration(req: SSHConfigRequest, current_user: models.User = Depends(get_current_user)):
    global _SSH_CACHE
    cfg = load_ssh_config(current_user.id)
    if req.host is not None:
        parsed_host, parsed_user = parse_host_and_user(req.host, req.user or cfg.get("user", "ubuntu"))
        cfg["host"] = parsed_host
        cfg["user"] = parsed_user
    elif req.user:
        cfg["user"] = req.user.strip()
    if req.port:
        cfg["port"] = req.port
    cfg["host"], cfg["user"] = parse_host_and_user(cfg.get("host", ""), cfg.get("user", "ubuntu"))
    normalized_key = None
    if req.private_key and req.private_key.strip():
        if not is_valid_pem_key(req.private_key):
            raise HTTPException(
                status_code=400,
                detail="Invalid private key format. Paste a valid PEM private key (-----BEGIN ... PRIVATE KEY-----)."
            )
        normalized_key = normalize_private_key(req.private_key)
        save_ssh_key(current_user.id, normalized_key)

    save_ssh_config(current_user.id, cfg)
    _SSH_CACHE = {
        "host": cfg.get("host", ""),
        "port": cfg.get("port", 22),
        "reachable": False,
        "last_checked": 0.0
    }
    return {"status": "success", "config": get_ssh_configuration(current_user)}

@app.delete("/api/sandbox/ssh/config")
def clear_ssh_configuration(current_user: models.User = Depends(get_current_user)):
    global _SSH_CACHE
    delete_ssh_config(current_user.id)
    for sid, session in list(_HTTP_SSH_SESSIONS.items()):
        if session.get("owner_id") == current_user.id:
            _HTTP_SSH_SESSIONS.pop(sid, None)
            session["close"]()
    _SSH_CACHE = {"host": "", "port": 0, "reachable": False, "last_checked": 0.0}
    return {"status": "success", "config": get_ssh_configuration(current_user)}

@app.post("/api/sandbox/ssh/test")
async def test_ssh_connection(req: Optional[SSHConfigRequest] = None, current_user: models.User = Depends(get_current_user)):
    global _SSH_CACHE
    cfg = load_ssh_config(current_user.id)
    raw_host = req.host if req and req.host else cfg.get("host", "")
    raw_user = req.user if req and req.user else cfg.get("user", "ubuntu")
    host, user = parse_host_and_user(raw_host, raw_user)
    port = (req.port if req and req.port else cfg.get("port", 22))
    saved_key_path = cfg["key_path"]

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
                "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", active_key_path,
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
                agent_path=None,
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
                save_ssh_key(current_user.id, saved_key_text)
            cfg["host"] = host
            cfg["user"] = user
            cfg["port"] = port
            save_ssh_config(current_user.id, cfg)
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
            agent_path=None,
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
    try:
        message = json.loads(await asyncio.wait_for(websocket.receive_text(), timeout=5))
        token = message.get("token") if isinstance(message, dict) and message.get("type") == "auth" else None
        if not isinstance(token, str):
            raise HTTPException(status_code=401, detail="Not authenticated")
        with SessionLocal() as db:
            current_user = get_current_user(token=token, db=db)
    except (HTTPException, ValueError, asyncio.TimeoutError, WebSocketDisconnect):
        await websocket.close(code=1008)
        return
    cfg = load_ssh_config(current_user.id)
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu").strip() or "ubuntu"
    port = int(cfg.get("port", 22) or 22)
    key_path = cfg["key_path"]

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
        "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", key_path,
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
async def create_http_ssh_session(req: Optional[HttpSshSessionCreateRequest] = None, current_user: models.User = Depends(get_current_user)):
    _reap_stale_http_ssh_sessions()
    cfg = load_ssh_config(current_user.id)
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu").strip() or "ubuntu"
    port = int(cfg.get("port", 22) or 22)
    key_path = cfg["key_path"]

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
            "owner_id": current_user.id,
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
                    agent_path=None,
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
        "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", key_path,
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
        "owner_id": current_user.id,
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
async def poll_http_ssh_session(session_id: str, current_user: models.User = Depends(get_current_user)):
    sess = _HTTP_SSH_SESSIONS.get(session_id)
    if not sess or sess.get("owner_id") != current_user.id:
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
async def input_http_ssh_session(session_id: str, req: HttpSshSessionInputRequest, current_user: models.User = Depends(get_current_user)):
    sess = _HTTP_SSH_SESSIONS.get(session_id)
    if not sess or sess.get("owner_id") != current_user.id:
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
async def close_http_ssh_session(session_id: str, current_user: models.User = Depends(get_current_user)):
    sess = _HTTP_SSH_SESSIONS.get(session_id)
    if not sess or sess.get("owner_id") != current_user.id:
        raise HTTPException(status_code=404, detail="SSH session not found or closed.")
    _HTTP_SSH_SESSIONS.pop(session_id, None)
    if sess:
        try:
            sess["close"]()
        except Exception:
            pass
    return {"status": "closed"}


@app.post("/api/sandbox/complete")
def complete_sandbox_command(req: CommandCompleteRequest, current_user: models.User = Depends(get_current_user)):
    line = req.command or ""
    cfg = load_ssh_config(current_user.id)
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu")
    port = cfg.get("port", 22)
    key_path = cfg["key_path"]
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
                "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", key_path,
                "-p", str(port),
                "-o", "StrictHostKeyChecking=no",
                "-o", "UserKnownHostsFile=/dev/null",
                "-o", "ControlMaster=no",
                "-o", "ControlPath=none",
                "-o", "ControlPersist=no",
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
def get_sandbox_status(current_user: models.User = Depends(get_current_user)):
    cfg = load_ssh_config(current_user.id)
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu")
    port = cfg.get("port", 22)
    key_path = cfg["key_path"]

    connected = False
    distro_str = "Ubuntu 24.04 LTS"
    kernel_str = "Linux 6.8.0-1017-aws"
    uptime_str = "Awaiting Daily Host IP"

    if host and os.path.exists(key_path) and is_ssh_host_reachable(host, port):
        try:
            cmd = [
                "ssh",
                "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", key_path,
                "-p", str(port),
                "-o", "StrictHostKeyChecking=no",
                "-o", "UserKnownHostsFile=/dev/null",
                "-o", "ControlMaster=no",
                "-o", "ControlPath=none",
                "-o", "ControlPersist=no",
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


@app.post("/api/sandbox/exec")
def execute_real_command(req: CommandExecRequest, current_user: models.User = Depends(get_current_user)):
    cmd = req.command.strip()
    if not cmd:
        return {"stdout": "", "stderr": "", "exit_code": 0, "cwd": "/home/student"}

    cfg = load_ssh_config(current_user.id)
    host = cfg.get("host", "").strip()
    user = cfg.get("user", "ubuntu")
    port = cfg.get("port", 22)
    key_path = cfg["key_path"]

    exec_user = req.user or user
    active_cwd = req.cwd if req.cwd and req.cwd.startswith("/") and not req.cwd.startswith("/Users") else f"/home/{exec_user}"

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
        "-o", "ControlMaster=no",
        "-o", "ControlPath=none",
        "-o", "ControlPersist=no",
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
                "ssh", "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", key_path, "-p", str(port),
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
                "ssh", "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", key_path, "-p", str(port),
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
                "ssh", "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", key_path, "-p", str(port),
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
            "ssh", "-F", "/dev/null", "-o", "ControlMaster=no", "-o", "ControlPath=none", "-o", "IdentitiesOnly=yes", "-o", "IdentityAgent=none", "-i", key_path, "-p", str(port),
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

    raise HTTPException(status_code=400, detail="Your account has no usable SSH private key. Enter your own credentials.")

@app.post("/api/auth/login", response_model=schemas.Token)
def login(creds: schemas.LoginRequest, db: Session = Depends(get_db)):
    from login_security import budget,failed,successful
    identity=creds.email.strip().lower()
    attempts=budget(db,identity)
    matches = db.query(models.User).filter(func.lower(func.trim(models.User.email)) == identity).limit(2).all()
    user = matches[0] if len(matches) == 1 else None
    if not user or not verify_user_password(user, creds.password):
        if not user:
            # Match the password-hash cost without revealing whether an account exists.
            get_password_hash(creds.password)
        failed(db,attempts)
        raise HTTPException(status_code=401,detail="Incorrect email or password",headers={"WWW-Authenticate":"Bearer"})
    successful(db,attempts)
    if not user.hashed_password.startswith("pbkdf2_sha256$"):
        user.hashed_password = get_password_hash(creds.password)
        db.commit()

    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account is deactivated")

    token_claims = {"sub": user.id, "role": user.role}
    access_token = create_access_token(data=token_claims)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "role": user.role,
        "name": user.name
    }

@app.get("/api/auth/me")
def get_profile(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    management = db.get(models.ManagementMember,current_user.id)
    return {
        **batch_onboarding.profile(db,current_user),
        "organizationAccessBlocked": getattr(current_user,"organization_access_blocked",False),
        "managementRole": management.role if management and management.enabled else None,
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
def list_assignments(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role=='student':
        membership=db.get(models.AccountMembership,current_user.id)
        trainers=[membership.parent_id] if membership else []
    else:
        trainers=[current_user.id]+visible_ids(db,current_user)
    assignments = db.query(models.Assignment).filter(models.Assignment.trainer_id.in_(trainers)).all()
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
    if db.query(models.OrganizationMembership).filter_by(user_id=current_user.id).first():raise HTTPException(409,'Use your assigned batch work at /api/learning-work. Legacy submissions are read-only for organization accounts.')
    import uuid
    assignment=db.get(models.Assignment,assignment_id)
    membership=db.get(models.AccountMembership,current_user.id)
    if current_user.role!='student' or not assignment or not membership or assignment.trainer_id!=membership.parent_id:
        raise HTTPException(403,'This assignment is outside your trainer cohort.')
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
    if db.query(models.OrganizationMembership).filter_by(user_id=current_user.id).first():raise HTTPException(409,'Use the batch review workflow at /api/trainer/submissions. Legacy grading is read-only for organization accounts.')
    import uuid
    sub = db.query(models.Submission).filter(models.Submission.id == submission_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")

    authorize_read(db, current_user, sub.student_id)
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
    users = db.query(models.User).filter(models.User.id.in_(visible_ids(db,current_user))).all()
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
class PersonalCalendarInput(BaseModel):
    title:str=Field(min_length=1,max_length=200)
    description:str=Field(default='',max_length=5000)
    type:str=Field(default='personal',min_length=1,max_length=50)
    color:str=Field(default='#64748b',pattern=r'^#[0-9a-fA-F]{6}$')
    startDate:datetime
    endDate:Optional[datetime]=None

@app.post("/api/calendar")
def create_calendar_event(payload: PersonalCalendarInput, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    from datetime import timezone
    def utc(value):return value.astimezone(timezone.utc).replace(tzinfo=None) if value.tzinfo else value
    start_d=utc(payload.startDate);end_d=utc(payload.endDate) if payload.endDate else None
    if not payload.title.strip() or (end_d and end_d<=start_d):raise HTTPException(400,'Enter a title and an end time later than the start.')
    event_id = f"ev_{uuid.uuid4().hex[:8]}"
    event = models.CalendarEvent(
        id=event_id,
        user_id=current_user.id,
        title=payload.title.strip(),
        description=payload.description,
        event_type=payload.type,
        color=payload.color,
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
        projects = db.query(models.Project).filter(models.Project.student_id.in_(visible_ids(db,current_user))).all()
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
    ids=visible_ids(db,current_user)
    people=db.query(models.User).filter(models.User.id.in_(ids)).all() if ids else []
    return {"version":VERSION,"totalStudents":sum(u.role=="student" for u in people),"totalTrainers":sum(u.role=="trainer" for u in people)}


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


