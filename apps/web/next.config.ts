import type { NextConfig } from "next";
import { API_PROXY_TARGET as apiProxyTarget } from "./lib/api-proxy-target";

// URL publique de l'API (ex. https://miam-api.up.railway.app). Si elle est définie, /api et
// /uploads sont relayés vers elle : le navigateur ne voit qu'une origine (pas de CORS, cookie
// de session posé sur le domaine du site).

const nextConfig: NextConfig = {
  async rewrites() {
    if (!apiProxyTarget) return [];
    return [
      { source: "/api/:path*", destination: `${apiProxyTarget}/api/:path*` },
      { source: "/uploads/:path*", destination: `${apiProxyTarget}/uploads/:path*` },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
