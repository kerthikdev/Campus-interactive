# Remote SSH in Linux Playground

From the Linux source directory, run `npm run dev` and open
`http://127.0.0.1:4191/linux/#/play`. Select **Remote SSH**. The dev server
starts the SSH bridge on `127.0.0.1:4192`.

For a built copy, run `npm run ssh:bridge` in one terminal and, in another,
serve that local build on port 4173, 4170 or 4191. For example, after building
with `npm run build -- --outDir /tmp/linux-ssh-preview`, use
`npm run preview -- --outDir /tmp/linux-ssh-preview --host 127.0.0.1 --port 4173 --strictPort`.
Then open `http://127.0.0.1:4173/linux/#/play`.

Use the server’s DNS name or IP, SSH port, username and private key. Confirm
the first host fingerprint with the server administrator before trusting it.
A changed fingerprint blocks the connection. Reconnect asks for your key again.
The remember option saves the connection address and username only. Trusted host
fingerprints are stored separately for each browser origin.

Hosted pages display instructions to open the local app. The bridge accepts the
listed loopback preview origins and checks the HTTP Host and per-run session
token. The app does not persist private keys or passphrases.
