FROM node:18-alpine

WORKDIR /app

# Install dependencies first (for better caching)
COPY package.json ./
RUN npm install

# Copy the rest of the application
COPY . .

# Expose Vite's port
EXPOSE 3000

# Start the Vite development server binding to all network interfaces
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
