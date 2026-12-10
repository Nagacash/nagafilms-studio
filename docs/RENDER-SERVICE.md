# Render service

`FILMCRAFT_MODE=render` makes "Request export" produce a real MP4. The app sends the project's clips to a small ffmpeg service. The service downloads them, joins them in order (scaled to the first clip's size, 30 fps, H.264/AAC) and hosts the MP4 for **5 minutes**, then deletes it.

It joins clips in order only. Trims made in the browser editor are not included, because the server never sees them.

## Files

`docs/render-service/` holds the service (`server.js`, zero dependencies), `Dockerfile` and `docker-compose.yml`.

## Deploy (Docker host with nginx)

1. Copy `docs/render-service/*` to `/opt/filmcraft-render` on the server.
2. Create `/opt/filmcraft-render/.env` (mode 600):
   ```
   FILMCRAFT_RENDER_TOKEN=<openssl rand -hex 32>
   PUBLIC_BASE_URL=https://render.example.com
   ```
3. `docker compose up -d --build`. It listens on `127.0.0.1:4390` only.
4. Point a DNS A record at the server, then proxy HTTPS to `127.0.0.1:4390` (nginx + certbot). Keep `proxy_read_timeout 120s`.
5. In the app environment set `FILMCRAFT_MODE=render`, `FILMCRAFT_RENDER_URL=https://render.example.com`, `FILMCRAFT_RENDER_TOKEN=<same token>`.

## Behaviour and limits

- `POST /export` needs `Authorization: Bearer <token>`. One render at a time; a second request gets 429.
- Only https asset URLs are fetched. Private and loopback addresses are refused, checked again at connect time.
- Max 20 assets, 300 MB per file, 800 MB in total, 55 s render time (the app's export route allows 60 s).
- Outputs and temp files older than 5 minutes are removed every 20 seconds. Nothing is kept longer.
- The container is capped at 2 CPUs and 3 GB of memory, runs read-only as a non-root user.
