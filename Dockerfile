FROM node:18-alpine AS base

# Stage 1: Contracts
FROM base AS contracts
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install
COPY hardhat.config.js ./
COPY contracts ./contracts
COPY scripts ./scripts
COPY test ./test
# Start local node by default
CMD ["npx", "hardhat", "node"]

# Stage 2: Frontend
FROM base AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm install
COPY frontend ./
# Start Next.js dev server
CMD ["npm", "run", "dev"]
