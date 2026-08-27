// This file is served alongside the static UI and may be changed after build.
// Keep the API on the same edge-service origin so the browser sends the
// authenticated session cookie. Never put client secrets or tokens in this file.
window.__GATEWAY_MAP_CONFIG__ = {
    // These relative paths are sent through the Vite proxy during development.
    // In production, they are handled directly by the edge-service.
    apiUrl: "/api/gateway-info",

    // POST username/password here. The gateway writes and manages the session cookie.
    loginUrl: "/auth/login",

    // Optional. Enable only after confirming an edge-service logout endpoint.
    logoutUrl: "/auth/logout",

};
