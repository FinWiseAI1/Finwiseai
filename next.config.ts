import type { NextConfig } from "next";

const distDir =
  process.env.NEXT_DIST_DIR?.trim() ||
  (process.env.WSL_DISTRO_NAME ? "/tmp/finwise-next-dev" : ".next");

const nextConfig: NextConfig = {
  distDir,
  allowedDevOrigins: ["localhost", "127.0.0.1"],
};

export default nextConfig;
