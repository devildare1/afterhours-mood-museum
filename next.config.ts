import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow multipart overhead; upload handlers enforce the 5 MB image limit.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
};

export default nextConfig;
