import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    // The old in-app analysis page was replaced by /research/[id].
    return [{ source: '/analysis', destination: '/', permanent: true }];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  turbopack: {
    // Pin the project root so a lockfile in a parent directory is never picked up.
    root: path.resolve(__dirname),
  },
  experimental: {
    // A build cache restored into a fresh checkout can serve stale compiled CSS,
    // so production builds always compile from scratch. The dev cache stays on.
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
