# Use Node LTS
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

# Build (for NestJS)
RUN npm run build

# Expose port
EXPOSE 3000

# Run app
CMD ["node", "dist/main.js"]
