/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  // Ensure static assets work correctly behind proxy/tunnel
  // Don't use assetPrefix when behind Cloudflare tunnel - it handles routing
  assetPrefix: undefined,
  // Ensure proper base path handling
  basePath: '',
  // Disable trailing slash to avoid routing issues
  trailingSlash: false,
  // Ensure proper handling of static files
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig

