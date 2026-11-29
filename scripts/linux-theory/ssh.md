# overview | Secure remote login

## Why SSH

SSH lets you open a shell, run a command, or transfer files on a remote machine. Telnet sends the session in clear text, including credentials entered during login. Use SSH for administration on networks where other devices could observe traffic.

| Component | Purpose |
| --- | --- |
| SSH client | Starts the connection and checks server identity |
| sshd | Accepts connections and authenticates the user |
| TCP port 22 | Default server port, unless configured differently |

## How a connection works

```text
Client → TCP connection to sshd
       ↔ Key exchange and server identity check
       ↔ Encrypted channel using negotiated session keys
       → User authentication
       ↔ Remote shell, command or file transfer
```

The server proves it holds the host private key during key exchange. The client checks the host key against a trusted fingerprint or known host entry. User authentication comes later and answers a different question: whether the account permits this user to log in. A successful host check alone grants no account access.

> [!IMPORTANT]
> Get the fingerprint from an administrator, VM console or other trusted channel before accepting a new host key. The prompt itself cannot establish trust.

## Install and check the service

Use the VM console to prepare a disposable Linux VM. On Ubuntu or Debian install the server with `sudo apt install openssh-server`. On RHEL-family systems use `sudo dnf install openssh-server`. The systemd service is commonly `ssh.service` on Debian-family systems and `sshd.service` on RHEL-family systems. Some installations use socket activation. Check the actual unit and listener before starting another service.

```bash
systemctl list-unit-files 'ssh*'
sudo ss -ltn
```

**Example output** (excerpt)

```text
LISTEN 0 128 192.0.2.10:22 0.0.0.0:*
```

A listener confirms that a process accepts TCP connections on an address and port. Verify an authorized client can connect and that its host-key check succeeds. If the service is running but no listener appears, inspect the service or socket status and journal before changing network rules.

## Summary and review

1. **What does the host key identify?** The server being contacted.
2. **What is the default SSH port?** TCP 22, unless overridden.
3. **When does user authentication happen?** Once the protected channel is established.
4. **Why avoid Telnet for administration?** Its session travels in clear text.

[OpenSSH ssh](https://man.openbsd.org/ssh) · [OpenSSH sshd](https://man.openbsd.org/sshd)

# ssh | Connect with ssh

## Address, port and identity

Use `ssh user@host` to choose a remote username and server. Without a remote username, the client typically uses your local username or configured `User` value.

| Option | What it changes |
| --- | --- |
| `-p PORT` | Connects to a specific remote port |
| `-i FILE` | Selects an identity file to try |
| `-v` | Shows negotiation and authentication diagnostics |

```bash
ssh -v -p 22 -i ~/.ssh/training_ed25519 trainee@192.0.2.10
```

**Example output** (excerpt)

```text
debug1: Connecting to 192.0.2.10 [192.0.2.10] port 22.
```

## First connection and changed host keys

A new host may prompt you to accept its fingerprint. Compare it with a trusted value first. The accepted entry is typically saved in `~/.ssh/known_hosts`. If a saved key changes, stop and confirm whether the machine was rebuilt, readdressed, or legitimately rekeyed. If the change is authorized and you have verified the new fingerprint, remove only the affected stale entry using `ssh-keygen -R host`, or `ssh-keygen -R '[host]:port'` for a non-default port. Reconnect and verify the new fingerprint.

> [!WARNING]
> A changed key can indicate interception. Keep host-key checking enabled and do not clear the whole known_hosts file to silence the warning.

## Remote commands and session timeouts

An interactive session stays open until you exit or it disconnects. With a command argument, SSH runs the command remotely and returns its exit status. A connection or client error returns 255. A remote command could also return 255, so read the accompanying diagnostics. `ConnectTimeout` limits connection and initial handshake time. `ServerAliveInterval` and `ServerAliveCountMax` let the client detect an unresponsive peer after login.

```bash
ssh -o ConnectTimeout=5 trainee@192.0.2.10 'id -un'
echo "$?"
```

**Example output**

```text
trainee
0
```

A common mistake is to inspect the wrong machine after login. Check the account and hostname on the remote side before editing files.

## Practical · verify your remote identity

**Environment:** Real lab VM. Use two disposable machines on an isolated network, an existing trainee account, an authorized login method and a trusted host fingerprint. The documentation address in the examples is a placeholder for the lab VM's assigned address.

1. Confirm the service and fingerprint from the VM console.
2. Start a client session, compare the fingerprint, and run `id -un` and `hostname`.
3. Exit and run `id -un` remotely as a one-shot command.
4. Check the output and local exit status immediately.

**Expected result and verification:** The command reports the lab user and succeeds. Confirm the interactive hostname matches the VM console. **Cleanup:** Exit any session still open and shut down the VM when done.

## Summary and review

1. **What does lowercase -p select?** The remote TCP port.
2. **How do you verify a changed fingerprint?** Check it through a trusted channel before proceeding.
3. **What does SSH return when a remote command runs?** The remote command’s exit status.
4. **Which option adds diagnostics?** `-v`.

[OpenSSH ssh](https://man.openbsd.org/ssh) · [Client configuration](https://man.openbsd.org/ssh_config)

# ssh-keys | Keys and key-based login

## Public and private keys

Place the public key on the server. Keep the private key on the client. During authentication the client signs session-specific data and the server verifies the signature using the allowed public key. This proves possession without sending the private key.

```text
Client keeps private key        Server stores authorized public key
Client signs session data   →   sshd verifies the signature
Transport data             ↔   Separate keys negotiated by key exchange
```

Use Ed25519 where supported and permitted by policy. Some compatibility or compliance environments require RSA. Modern RSA keys can use RSA/SHA-2 signatures. The old SHA-1 `ssh-rsa` signature algorithm is a separate setting and should not be enabled casually.

| Command or option | Purpose |
| --- | --- |
| `ssh-keygen -t ed25519` | Generate an Ed25519 key |
| `ssh-keygen -t rsa -b 3072` | Generate a 3072-bit RSA key when policy requires it |
| `-f PATH` | Set the output filename |
| `ssh-add PATH` | Load a private key into the current agent |
| `ssh-add -l` | List identities held by that agent |

## Generate and load a key

Use a distinct filename so you do not overwrite an existing key. Enter a passphrase to protect the private key at rest. An SSH agent can hold the unlocked identity for a session. Use an existing agent if one is available.

```bash
ssh-keygen -t ed25519 -f ~/.ssh/training_ed25519
ssh-add ~/.ssh/training_ed25519
ssh-add -l
```

**Example output** (abridged)

```text
256 SHA256:<fingerprint> trainee@lab-client (ED25519)
```

If `ssh-add` cannot connect to an agent, check `SSH_AUTH_SOCK` and whether your session has an agent. Avoid loading a training identity into a shared agent.

## Install, verify and rotate

Where available, `ssh-copy-id -i ~/.ssh/training_ed25519.pub trainee@192.0.2.10` uses an existing authorized login to add a public key. With console access, you can instead append the exact public-key line to the target user’s `~/.ssh/authorized_keys`. Retain other authorized entries. The target account should own its SSH directory and file, with conservative modes such as 700 for the directory and 600 for the file. Ensure that others cannot write to the relevant paths. The server can set a different authorized-keys location.

When rotating, add the replacement key, test it in a second session, then remove the old public-key entry. Revoking access also means reviewing other copies, alternate login paths and active sessions as appropriate.

> [!WARNING]
> Copy only the `.pub` file. Never paste a private key into a ticket or place it in authorized_keys. Keep a recovery session open when changing access.

## Practical · install and verify a disposable key

**Environment:** Real lab VM. Use a dedicated trainee account on two disposable VMs, a verified host key and an existing authorized console or SSH login.

1. Generate the training identity at a new filename and protect it with a passphrase.
2. Install the public key through the approved path. Check the target account and permissions from the console.
3. Open a second client session with the new identity and keep the first session available.
4. Verify the correct identity was used with client diagnostics and confirm the remote username.

```bash
ssh -v -o IdentitiesOnly=yes -o PreferredAuthentications=publickey -i ~/.ssh/training_ed25519 trainee@192.0.2.10 'id -un'
```

**Example output** (excerpt)

```text
Authenticated to 192.0.2.10 ([192.0.2.10]:22) using "publickey".
trainee
```

**Expected result:** The remote account is `trainee` and the client reports public-key authentication. **Cleanup:** Use the VM console to remove the training public-key line, unload the training identity from the agent if used, and dispose of the training VMs or their temporary keys.

## Summary and review

1. **Which file can be shared with the server?** The public key ending in `.pub`.
2. **Does the login key encrypt the whole connection?** No. Transport encryption uses session keys from key exchange.
3. **What should you do before removing the old key?** Confirm that the replacement works in a separate session.
4. **What does IdentitiesOnly help control?** Which configured identities the client offers.

[OpenSSH ssh-keygen](https://man.openbsd.org/ssh-keygen) · [ssh-agent](https://man.openbsd.org/ssh-agent) · [ssh-add](https://man.openbsd.org/ssh-add) · [sshd](https://man.openbsd.org/sshd)
