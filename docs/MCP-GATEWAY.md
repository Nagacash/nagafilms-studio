# MCP gateway

Lets Claude (and other MCP clients) use the Naga Films studios as tools: `list_models`, `check_credits`, `estimate_cost`, `generate_image`, `generate_video`, `get_task`. Users **sign in with their Naga account**; there is no extra key to create. Everything is paid from the signed-in user's own credits. With 0 credits the connection is refused.

```
Claude ──HTTPS──> nginx (KVM 4) ──127.0.0.1:4391──> mcp-gateway ──HTTPS──> www.naga-films.com (Vercel)
                  TLS, rate limit   container                               /api/gateway/*  (wallet, caps, MuAPI)
```

The gateway holds **no secrets and no database access**. It forwards the caller's own bearer token to the website, which owns tokens, wallets and the provider key. If the gateway is compromised the attacker gets nothing they could not already get by guessing tokens.

## How sign-in works

1. The client calls `https://mcp.naga-films.com/mcp`, gets `401` with a pointer to `/.well-known/oauth-protected-resource`.
2. That points at the Naga site as OAuth server (`/.well-known/oauth-authorization-server`). The client registers itself (`/api/oauth/register`), sends the user to `/oauth/authorize` (login if needed, consent screen, PKCE S256 required).
3. `/api/oauth/token` swaps the code for an access token (1 h) and refresh token (30 d, rotated on every use). Only SHA-256 hashes are stored (`api_tokens`). Issuance is refused when the wallet is empty.
4. The gateway checks each token against `GET /api/gateway/me` (cached 30 s) and refuses when the balance is 0.

Users can be cut off at once by setting `revoked_at` on their `api_tokens` row (a revoke screen in the account UI is a follow-up). Revocation reaches the gateway within `AUTH_CACHE_MS` (30 s).

## Multi-user

Built for every Naga user, not just the owner: each user signs in with their own account, gets their own token, wallet, daily cap and rate limits, and can only see their own generations (`/api/gateway/tasks/:id` filters by user). The gateway is stateless apart from counters keyed by token fingerprint. One small instance (0.5 CPU / 256 MB) is sized for light use; per-IP and per-token limits stop one user from starving the rest. Raise the container limits if usage grows.

Admins (`ADMIN_EMAILS` / role `admin`) currently follow the same rules as everyone: own wallet, own daily cap. An admin-specific policy (higher cap, no cap, free generations) is not built; decide before launch.

## Cost controls (in order)

1. No credits → cannot connect (402).
2. `generate_*` does nothing until the caller passes `confirm_credits` that covers the fresh estimate (so the assistant has to show the user the price). The website re-checks the price and rejects with 409 if it went up.
3. Per-generation ceiling `MAX_SINGLE_CREDITS` (50).
4. Daily limit per connection: each user sets it on the Connect screen (default 100). The website enforces it per user (summed across their MCP connections, failed jobs refunded); the gateway tracks it too. `DAILY_CAP_CREDITS` and `MAX_SINGLE_CREDITS` are optional server-wide ceilings.
5. Rate limits: per IP, failed logins per IP, requests/min per token, generations/hour per token, concurrent requests per token (plus nginx `limit_req`).
6. The website still holds credits atomically before calling the provider, exactly like `/api/generate`.

## Deploy on the KVM 4 (no Docker on your own machine needed)

Run as the non-root deploy user (see the hardening checklist first).

1. DNS: add an `A` record `mcp.naga-films.com` → `72.62.60.52`. Wait until `dig +short mcp.naga-films.com` shows it.
2. Copy the folder: `scp -r docs/mcp-gateway deploy@72.62.60.52:/opt/naga-mcp`
3. On the server:
   ```bash
   cd /opt/naga-mcp && cp .env.example .env && chmod 600 .env   # edit PUBLIC_URL / ALLOWED_HOSTS if the domain differs
   docker compose up -d --build        # builds on the server; listens on 127.0.0.1:4391 only
   curl -s http://127.0.0.1:4391/healthz   # {"ok":true}
   ```
4. nginx + TLS:
   ```bash
   # a) temporary HTTP-only site so certbot can verify the domain (the full config needs the cert files to exist)
   printf 'server {\n listen 80;\n listen [::]:80;\n server_name mcp.naga-films.com;\n location /.well-known/acme-challenge/ { root /var/www/html; }\n location / { return 404; }\n}\n' | sudo tee /etc/nginx/sites-available/mcp.naga-films.com
   sudo ln -sf /etc/nginx/sites-available/mcp.naga-films.com /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot certonly --webroot -w /var/www/html -d mcp.naga-films.com
   # b) full config: put the two limit_*_zone lines from the top of deploy/nginx-mcp.conf into /etc/nginx/conf.d/mcp-ratelimit.conf, then
   sudo cp deploy/nginx-mcp.conf /etc/nginx/sites-available/mcp.naga-films.com
   sudo nginx -t && sudo systemctl reload nginx
   ```
5. Website (Vercel) must have the OAuth + `/api/gateway/*` code deployed and the DB migrated first: `pnpm db:migrate` (adds `oauth_clients`, `oauth_codes`, `api_tokens`, `generations.api_token_id`). Vercel needs `MUAPI_API_KEY` as today; optional `MCP_DEFAULT_DAILY_CAP` (default 100).
6. Connect: Claude → Settings → Connectors → add custom connector → `https://mcp.naga-films.com/mcp`. Sign in with the Naga account when prompted.
7. Smoke test from outside: `curl -i -X POST https://mcp.naga-films.com/mcp` must return `401` with a `WWW-Authenticate` header, and `curl -i https://mcp.naga-films.com/healthz` must be `404`.

Update: `scp` the folder again, `docker compose up -d --build`. Logs: `docker logs naga-mcp` (one JSON line per request: ids, status, timings; never headers, prompts or tokens).

## Threat model

| Threat | Mitigation |
|---|---|
| Anonymous use / cost abuse | Bearer token on every request, checked against the website; token shape checked before any upstream call; failed-login throttle per IP |
| Stolen token | 1 h lifetime, refresh rotation, daily cap, per-generation ceiling, price confirmation, revoke in DB |
| Draining someone's wallet via prompt injection (assistant tricked into generating) | Confirmation step forces a stated price; caps bound the loss |
| SSRF through `image_url`/params | https only, no credentials/ports/IP literals/internal names, DNS result must be public; the website re-validates; the gateway's only outbound connection is the fixed upstream host with a connect-time address check, no redirects |
| Arbitrary provider endpoints | `model` must be a catalog slug (no `/`), `endpoint`/`webhook_url`/`api_key`-style params rejected, scalar params only |
| DNS rebinding / browser attacks | Origin header must be allow-listed (default none), Host allow-list, no wildcard CORS |
| Resource exhaustion | 32 KB body cap, header/request timeouts, upstream 20 s timeout and 1 MB response cap, concurrency cap, container CPU/memory/pids limits |
| Secret leakage | Gateway has no secrets; logs contain no tokens/prompts; token only ever sent to the upstream host |
| Container escape | non-root, read-only rootfs, `cap_drop ALL`, `no-new-privileges`, loopback port, small tmpfs `noexec` |
| Rogue OAuth clients | Open dynamic registration is rate-limited; redirect URIs must be https/loopback and match exactly; consent screen shows the client name and where the result goes; PKCE S256 mandatory; codes single-use, 5 min |

## Residual risks (be honest)

- Nothing here is "fully secure". A compromised user account or a user who approves a malicious client can spend up to the daily cap.
- Revocation takes up to 30 s to reach the gateway (auth cache).
- Cap enforcement on the website is read-then-write: parallel requests can overshoot by (burst limit × max price). Gateway-side concurrency and rate limits keep that small; a hard fix needs a transaction (not available on the Neon HTTP driver).
- Models with dynamic pricing are charged the estimate; the provider's real cost may differ (operator risk, as today).
- Open client registration means anyone can create `oauth_clients` rows (rate-limited per IP; add a cleanup job if abused).
- Rate limits and the auth cache are in memory (single instance); a restart resets them. Daily spend counters persist.
- Claude.ai web connectors require OAuth, which this implements; any client without OAuth support cannot connect (by design: no static keys).
- The OAuth/website code is untested against the live database and Vercel; the gateway image has not been built on the server yet. Treat the first deploy as a test.

## Server hardening checklist (KVM 4, Ubuntu 24.04)

Do these in order; keep a second SSH session open while changing SSH or the firewall.

```bash
# 1. Non-root deploy user with your SSH key
adduser deploy && usermod -aG sudo,docker deploy
mkdir -p /home/deploy/.ssh && cp ~/.ssh/authorized_keys /home/deploy/.ssh/ && chown -R deploy:deploy /home/deploy/.ssh && chmod 700 /home/deploy/.ssh

# 2. SSH: keys only, no root login (test a new session as deploy BEFORE reloading)
cat >/etc/ssh/sshd_config.d/99-hardening.conf <<'EOT'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
MaxAuthTries 3
X11Forwarding no
EOT
sshd -t && systemctl reload ssh

# 3. Firewall: only 22, 80, 443
ufw default deny incoming && ufw default allow outgoing
ufw allow 22/tcp && ufw allow 80/tcp && ufw allow 443/tcp
ufw enable

# 4. fail2ban + automatic security updates
apt update && apt install -y fail2ban unattended-upgrades
systemctl enable --now fail2ban
dpkg-reconfigure -plow unattended-upgrades

# 5. Docker must not publish ports publicly: every compose file binds 127.0.0.1:PORT
ss -tlnp | grep -v '127.0.0.1\|::1'     # should list only sshd and nginx (22, 80, 443)
docker ps --format '{{.Names}} {{.Ports}}'  # every port starts with 127.0.0.1
```

Note: Docker edits iptables itself and can bypass `ufw` for published ports. That is why every port must be published on `127.0.0.1` only; re-check with the `ss` command after each change.

6. Backups: turn on Hostinger's weekly VPS snapshots in hPanel and keep `/opt/*/.env` copies in your password manager. The gateway state (`mcp-data` volume) holds only spend counters and can be lost safely; the real data lives in Neon.
7. Keep it patched: `sudo apt update && sudo apt upgrade` monthly, `docker compose build --pull` for the services quarterly (new Node 22 base image), `certbot renew --dry-run` once to confirm renewal works.
8. Watch it: `docker logs naga-mcp | grep '"status":4' | tail` for 401/429 spikes; review `api_tokens` (`last_used_at`) now and then.
