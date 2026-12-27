# Hide and Hunt server

Serves the game and keeps player accounts. It needs Node 22.13 or newer and one package: run `npm ci` in this folder first. The `Dockerfile` in the main folder sets it all up. When it is running, put its address in `game/online.json` and release a new version.

Try it on a computer: run `npm start`, then open http://localhost:3000

## Putting it online

Any host that runs Node and offers a **persistent disk** works. Run a single copy of it. Set these on the host:

| Setting | What it is |
|---|---|
| `BASE_URL` | The public address, such as `https://play.example.com`. It must start with https. |
| `DATA_DIR` | A folder on the persistent disk. Without this, accounts can vanish on every update. |
| `TRUST_PROXY` | Set to `1` if the host puts one proxy in front of the app, as most do. |
| `RESEND_API_KEY`, `MAIL_FROM` | From resend.com, for password reset emails. Until both are set, "Forgot password" tells players it isn't available. |

Enter keys in the host's settings page, never in these files. Back up `players.db` regularly.

## How accounts are protected

- Passwords are stored only as salted scrypt hashes.
- Other players can only ever receive a player's name. No route returns an email.
- Sign-ins last 30 days in a cookie that page scripts can't read. Changing a password signs out every device.
- Reset links work once and expire after an hour.
- Repeated tries are slowed down.

Emails are checked for format, but new players are not yet asked to confirm that they own the address.
