import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  // /llms is the friendly address; the content lives at /llms.txt (llmstxt.org convention).
  async redirects() {
    return [{ source: "/llms", destination: "/llms.txt", permanent: true }];
  },
};

export default nextConfig;
