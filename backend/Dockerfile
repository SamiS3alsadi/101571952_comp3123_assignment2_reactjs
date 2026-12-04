FROM node:22-alpine
WORKDIR /app

# Install dependencies first so this layer is cached when only source code changes.
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
RUN mkdir -p uploads logs

EXPOSE 8081
CMD ["node", "server.js"]
