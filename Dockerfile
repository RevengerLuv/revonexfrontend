FROM node:20-alpine

# Set working directory
WORKDIR /app

# Enable production environment
ENV NODE_ENV=production

# Install essential build tools (if any native dependencies exist)
# RUN apk add --no-cache python3 make g++

# Copy package files first for better layer caching
COPY package*.json ./

# Clean up any potential local corruption and install dependencies
# We use --omit=dev for modern npm and --no-audit/fund for faster builds on CI
RUN npm config delete proxy && \
    npm config delete https-proxy && \
    npm ci --omit=dev --no-audit --no-fund

# Copy the rest of the application code
COPY . .

# Create a non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 && \
    chown -R nextjs:nodejs /app

# Switch to non-root user
USER nextjs

# Expose the application port
EXPOSE 5000

# Health check (optional but recommended for Render)
# HEALTHCHECK --interval=30s --timeout=3s \
#   CMD wget --quiet --tries=1 --spider https://revonex-backend.onrender.com/health || exit 1

# Start the application
CMD ["npm", "start"]