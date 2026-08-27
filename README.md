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
