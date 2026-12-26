import path from 'node:path';
import type { NextConfig } from 'next';

const repositoryRoot = path.join(__dirname, '..');

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: repositoryRoot,
  turbopack: { root: repositoryRoot },
  poweredByHeader: false,
  // In development, Next.js stands in for the reverse proxy that puts the UI
  // and the API under one address (TRD section 2).
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') {
      return [];
    }
    const api = process.env.API_URL ?? 'http://localhost:3001';
    return [{ source: '/api/:path*', destination: `${api}/api/:path*` }];
  },
};

export default nextConfig;
