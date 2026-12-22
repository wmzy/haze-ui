import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  outputFileTracingRoot: new URL('../../', import.meta.url).pathname,
  turbopack: {
    root: new URL('../../', import.meta.url).pathname,
  },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
