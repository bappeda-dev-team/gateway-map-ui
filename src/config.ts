import type { GatewayMapConfig } from "./types";

const defaults: GatewayMapConfig = {
  apiUrl: null,
  loginUrl: "/auth/login",
  logoutUrl: null,
};

export function getConfig(): GatewayMapConfig {
  const runtime = window.__GATEWAY_MAP_CONFIG__ ?? {};

  return {
    ...defaults,
    ...runtime,
  };
}
