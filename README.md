# Gateway Service Map UI

Static Vite + TypeScript frontend for an edge-service. The production output is only HTML, CSS, and JavaScript; it does not run a Node.js server.

## Authentication model

The UI does not implement OAuth and contains no client secret or token. It sends the username and password entered in the login form to the configured `loginUrl` as a JSON `POST` body. It is intended to be served by the same edge-service that owns authentication:

- a protected map request that returns `401` or `403` shows the login form;
- login, map, and logout requests use `credentials: "include"`; the browser stores and sends the gateway-issued `sessionId` cookie automatically;
- the Logout control is shown only after a confirmed gateway logout path is configured.

## Configure at deployment

Edit the built `gateway-map-config.js` file (or the source file before building). It is public configuration, so use paths only—never a secret.

```js
window.__GATEWAY_MAP_CONFIG__ = {
  apiUrl: "/the-existing-gateway-map-endpoint",
  loginUrl: "/auth/login",
  logoutUrl: null,
};
```

`apiUrl` intentionally has no guessed default. Set it only to the endpoint actually exposed by edge-service. `loginUrl` must accept a JSON object with `username` and `password`, then set the session cookie in its response.

The API is expected to return the data contract discussed for the map:

```ts
type GatewayInfo = {
  name: string;
  baseUrl: string;
  status: "UP" | "DOWN" | "UNKNOWN";
  services: Array<{
    name: string;
    uri: string;
    routes: Array<{ id: string; predicates: Array<{ type: string; value: string }> }>;
  }>;
};
```

The Copy URL action is rendered for every `Path` predicate and copies `baseUrl + Path predicate`.

## Build and serve

```bash
npm install
npm run build
```

The resulting `dist/` folder defaults to `/gateway-map/`. Change that only when needed:

```bash
VITE_APP_BASE_PATH=/another-path/ npm run build
```

Copy the contents of `dist/` to the edge-service static resources, while preserving `gateway-map-config.js` as deployment configuration.

## Docker deployment

The Docker image serves the UI at `/gateway-map/` and proxies `/api` plus `/auth` to edge-service. This keeps the browser on one origin, so the `sessionId` cookie works without browser CORS or cross-domain-cookie handling.

```bash
cp .env.example .env
docker compose up --build
```

Open `http://localhost:8080/gateway-map/`.

Set the actual edge-service address in `.env`:

```dotenv
GATEWAY_UPSTREAM_URL=http://192.168.18.3:9000
GATEWAY_MAP_API_URL=/api/gateway-info
GATEWAY_MAP_LOGIN_URL=/auth/login
GATEWAY_MAP_LOGOUT_URL=/auth/logout
```

`GATEWAY_UPSTREAM_URL` is internal to Nginx and never exposed to the browser. The three `GATEWAY_MAP_*_URL` variables deliberately default to relative paths. Do not set them to a different domain unless CORS and cookie policy are deliberately configured for it.
