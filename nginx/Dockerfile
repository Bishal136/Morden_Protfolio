FROM nginx:1.27-alpine

# Install OpenSSL so Nginx can generate an immediate fallback TLS certificate
# on port 443 before Let's Encrypt issuance (prevents Cloudflare Error 521).
RUN apk add --no-cache openssl

# Bake entrypoint and templates into the image so `docker compose up -d --build`
# recreates the container atomically on git pull (avoiding single-file bind-mount stale inodes).
COPY entrypoint.sh /entrypoint.sh
COPY templates /etc/nginx/portfolio-templates
RUN chmod +x /entrypoint.sh
