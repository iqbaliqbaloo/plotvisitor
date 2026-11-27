import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  devIndicators: false,
  images: {
    qualities: [70, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname:
          "firebasestorage.googleapis.com",
        pathname: "/**",
      },
    ],
  },
}

nextConfig.experimental = {
    ...nextConfig.experimental,
    cpus: 2,
    workerThreads: false,
    staticGenerationMaxConcurrency: 2
};

export default nextConfig;