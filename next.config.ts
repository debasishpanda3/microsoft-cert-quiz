import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.jsdelivr.net',
      },
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
      {
        protocol: 'https',
        hostname: 'learn.microsoft.com',
      },
    ],
  },
  // Per-exam quiz pages were merged into /exam/[examId]; keep the old URLs working.
  async redirects() {
    return ['gh-300', 'gh-600', 'gh-900', 'ab-900', 'az-102', 'az-204'].map((id) => ({
      source: `/${id}-quiz`,
      destination: `/exam/${id}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
