#!/bin/sh
set -eu

: "${GATEWAY_UPSTREAM_URL:=http://192.168.18.3:9000}"
: "${GATEWAY_MAP_API_URL:=/api/gateway-info}"
: "${GATEWAY_MAP_LOGIN_URL:=/auth/login}"
: "${GATEWAY_MAP_LOGOUT_URL:=/auth/logout}"
: "${LISTEN_PORT:=8080}"

export GATEWAY_UPSTREAM_URL
export GATEWAY_MAP_API_URL
export GATEWAY_MAP_LOGIN_URL
export GATEWAY_MAP_LOGOUT_URL
export LISTEN_PORT

# Restrict substitution to environment variables. Nginx variables such as
# $host and $proxy_add_x_forwarded_for must stay intact in its configuration.
envsubst '${GATEWAY_UPSTREAM_URL} ${LISTEN_PORT}' \
  < /etc/nginx/templates/default.conf.template \
  > /etc/nginx/nginx.conf

envsubst '${GATEWAY_MAP_API_URL} ${GATEWAY_MAP_LOGIN_URL} ${GATEWAY_MAP_LOGOUT_URL}' \
  < /etc/gateway-map/gateway-map-config.template.js \
  > /usr/share/nginx/html/gateway-map/gateway-map-config.js

exec nginx -g 'daemon off;'
