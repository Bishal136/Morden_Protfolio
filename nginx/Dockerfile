FROM nginx:1.27-alpine

# Install OpenSSL so Nginx can generate an immediate fallback TLS certificate
# on port 443 before Let's Encrypt issuance (prevents Cloudflare Error 521).
RUN apk add --no-cache openssl
