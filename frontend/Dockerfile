# syntax=docker/dockerfile:1

FROM node:20-alpine

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

WORKDIR /app

# Copy dependency manifest first (Docker layer caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code (index.html, src/, public/ etc.)
COPY . .

EXPOSE 5173

ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# --host 0.0.0.0 is REQUIRED — without it Vite only listens on localhost
# inside the container and Docker cannot expose the port to your machine.
CMD ["npm", "run", "dev"]

