# Build this fork from the checked-out source; never copy an upstream binary.
FROM node:22-bookworm-slim AS frontend
WORKDIR /src/web
ENV NEXT_TELEMETRY_DISABLED=1
COPY web/package*.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY web/ ./
RUN NEXT_EXPORT=1 npm run build

FROM golang:1.26.3-bookworm AS backend
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
COPY --from=frontend /src/web/out ./server/webui/dist
RUN CGO_ENABLED=0 go build -tags embedui -trimpath -ldflags="-X main.version=0.3.15-ilias" -o /artex ./cmd/artex

FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      python3 ca-certificates ripgrep curl wget vim git jq unzip \
      dnsutils iputils-ping netcat-openbsd inetutils-telnet whois nmap \
    && rm -rf /var/lib/apt/lists/*
# Exact versions replace upstream's moving latest tags.
RUN npm install -g @playwright/mcp@0.0.88 @playwright/cli@0.1.27 playwright@1.66.1 \
    && playwright install --with-deps chromium \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=backend /artex /app/artex
COPY start.sh /app/start.sh
COPY skills/ /app/skills/
RUN chmod +x /app/artex /app/start.sh
VOLUME ["/app/data", "/app/auth"]
ENV ARTEX_AUTH_DIR=/app/auth
EXPOSE 8787 8788
ENTRYPOINT ["/app/start.sh"]
# Container interface; Compose publishes both ports on host loopback only.
CMD ["-addr", ":8787", "-proxy", ":8788"]
