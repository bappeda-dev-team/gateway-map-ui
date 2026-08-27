import { defineConfig, loadEnv } from "vite";
import { readFile } from "node:fs/promises";

function normaliseBasePath(basePath: string): string {
    return basePath.endsWith("/") ? basePath : `${basePath}/`;
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "VITE_");
    const base = normaliseBasePath(env.VITE_APP_BASE_PATH || "/gateway-map/");
    const runtimeConfigPath = `${base}gateway-map-config.js`;

    return {
        // Spring Boot serves the built files from this path by default.
        // Override at build time with VITE_APP_BASE_PATH when needed.
        base,
        plugins: [
            {
                name: "serve-gateway-map-runtime-config",
                configureServer(server) {
                    server.middlewares.use(runtimeConfigPath, async (_request, response, next) => {
                        try {
                            const config = await readFile("public/gateway-map-config.js", "utf8");
                            response.statusCode = 200;
                            response.setHeader("Content-Type", "application/javascript; charset=utf-8");
                            response.setHeader("Cache-Control", "no-store");
                            response.end(config);
                        } catch (error) {
                            next(error as Error);
                        }
                    });
                },
            },
        ],
        server: {
            proxy: {
                "/api": {
                    target: "http://192.168.18.3:9000",
                    changeOrigin: true,
                },
                "/auth": {
                    target: "http://192.168.18.3:9000",
                    changeOrigin: true,
                },
            },
        },
    };
});
