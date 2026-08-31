# Stage 1: Build React app
FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY default.conf.template /etc/nginx/templates/default.conf.template
ENV PORT=8080
ENV API_GATEWAY_URL=http://localhost:8080
ENV NGINX_ENVSUBST_FILTER="PORT API_GATEWAY_URL"
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
