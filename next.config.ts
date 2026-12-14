import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    resolveAlias: {
      "@components": "@/components",
      "@supabase": "@/app/supabase/client",
      "@lib": "@/lib",
    },
  },
  // webpack config for non-Turbopack builds
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        "@components": false,
        "@supabase": false,
        "@lib": false,
      };
    }
    return config;
  },
};

export default nextConfig;
