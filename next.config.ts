import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;

// Exposes Cloudflare bindings (env vars, secrets) to `next dev` the same way
// they are available in the deployed worker.
initOpenNextCloudflareForDev();
