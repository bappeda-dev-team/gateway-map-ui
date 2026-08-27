FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine

COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/gateway-map-config.template.js /etc/gateway-map/gateway-map-config.template.js
COPY docker/entrypoint.sh /entrypoint.sh
COPY --from=build /app/dist /usr/share/nginx/html/gateway-map

RUN rm /etc/nginx/conf.d/default.conf && chmod +x /entrypoint.sh

EXPOSE 8080

ENTRYPOINT ["/entrypoint.sh"]
