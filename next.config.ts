import type { NextConfig } from 'next';

// ステージングなど検索エンジンに載せたくない環境では、ビルド時に ROBOTS_NOINDEX=true を渡す（#526）
// stg も本番も `vercel build --prod` でビルドするため、VERCEL_ENV では区別できない
const noindex = process.env.ROBOTS_NOINDEX === 'true';

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    if (!noindex) return [];
    return [
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
    ],
  },
};

export default nextConfig;
