# Self-Hosting Cinder

Cinder is built to run anywhere efficiently. A VPS with 2 vCPUs and 4GB RAM can easily handle over 50,000 active sessions per day due to SQLite WAL optimizations.

## Quick Start (Docker)

```bash
git clone https://github.com/my-org/cinder.git
cd cinder

# 1. Update ALLOWED_ORIGINS in docker-compose.yml if necessary
# 2. Start the stack
docker-compose up -d
```

## Manual Deployment

1. Set up Node 18+ and pnpm.
2. Build the packages:
```bash
pnpm install
pnpm build
```

3. Start the Ingest Edge Server:
```bash
cd packages/ingest
PORT=3001 DATA_DIR=/path/to/fast/ssd pnpm start
```

4. Host the Dashboard (`packages/dashboard/dist`) on any static CDN (Vercel, Netlify, Cloudflare Pages, S3).
  - Ensure the reverse proxy configuration forwards `/v1` requests to your ingest edge server running on port 3001.

## Production Checklist
- [ ] Mount the SQLite `DATA_DIR` on an NVMe SSD for optimal WAL performance.
- [ ] Ensure `DATA_DIR` is backed up regularly.
- [ ] Map Nginx/Caddy proxy with aggressive rate-limiting directly at the reverse proxy edge.
