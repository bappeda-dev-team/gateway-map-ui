import type { GatewayInfo, GatewayMapConfig } from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export async function loadGatewayInfo(config: GatewayMapConfig): Promise<GatewayInfo> {
  if (!config.apiUrl) {
    throw new ApiError(
      "Endpoint data belum dikonfigurasi. Isi apiUrl pada gateway-map-config.js dengan endpoint edge-service yang sudah tersedia.",
    );
  }

  const response = await fetch(config.apiUrl, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new ApiError(`Gateway map tidak dapat dimuat (${response.status}).`, response.status);
  }

  return (await response.json()) as GatewayInfo;
}

export async function login(
  config: GatewayMapConfig,
  username: string,
  password: string,
): Promise<void> {
  const response = await fetch(config.loginUrl, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json, text/plain, */*",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    throw new ApiError("Username atau password tidak valid.", response.status);
  }
}

export async function logout(config: GatewayMapConfig): Promise<void> {
  if (!config.logoutUrl) {
    return;
  }

  const response = await fetch(config.logoutUrl, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    throw new ApiError(`Logout gagal (${response.status}).`, response.status);
  }
}
