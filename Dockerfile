# Use official Node.js 18 image as the base image
FROM node:18

# Set the working directory in the container
WORKDIR /usr/src/app

# Accept build arguments for environment variables
ARG NODE_ENV=production
ARG NEXT_PUBLIC_ENV=production

# Set environment variables inside the container
ENV NODE_ENV=$NODE_ENV
ENV NEXT_PUBLIC_ENV=$NEXT_PUBLIC_ENV
ENV NODE_OPTIONS="--max-old-space-size=14336"

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install dependencies
RUN npm install --force

# Copy the rest of the application code
COPY . .

# Build the Next.js application
RUN npm run build

# Expose the port Next.js is running on
EXPOSE 3000

# Define the command to run the application
CMD ["npm", "run", "start"]
