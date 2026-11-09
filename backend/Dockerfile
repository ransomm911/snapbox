# syntax=docker/dockerfile:1

# ─── Stage: Runtime ───────────────────────────────────────────────────────────
FROM node:20-alpine

# Install dumb-init for proper signal handling (graceful shutdown)
RUN apk add --no-cache dumb-init

WORKDIR /app

# Copy dependency manifest first (Docker layer caching)
# If package.json hasn't changed, npm install is skipped on rebuild
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Create uploads directories (will be overridden by Docker volume)
RUN mkdir -p /app/uploads/photos /app/uploads/strips

# Expose port 3001
EXPOSE 3001

# Use dumb-init to properly handle SIGTERM for graceful shutdown
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# nodemon for auto-restart on file changes (hot reload in Docker)
CMD ["npm", "run", "dev"]

