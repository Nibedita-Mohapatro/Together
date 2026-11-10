/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@together/shared'],
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
