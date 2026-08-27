export type GatewayStatus = "UP" | "DOWN" | "UNKNOWN" | string;

export interface GatewayPredicate {
  type: string;
  value: string;
}

export interface GatewayRoute {
  id: string;
  predicates: GatewayPredicate[];
}

export interface GatewayService {
  name: string;
  uri: string;
  routes: GatewayRoute[];
}

export interface GatewayInfo {
  name: string;
  baseUrl: string;
  status: GatewayStatus;
  services: GatewayService[];
}

export interface GatewayMapConfig {
  apiUrl: string | null;
  loginUrl: string;
  logoutUrl: string | null;
}

declare global {
  interface Window {
    __GATEWAY_MAP_CONFIG__?: Partial<GatewayMapConfig>;
  }
}
