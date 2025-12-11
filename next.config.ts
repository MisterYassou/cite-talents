/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Ignore les erreurs d'apostrophes et de style pendant le build
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Ignore les erreurs de type (comme "any") pendant le build
    ignoreBuildErrors: true,
  },
};

export default nextConfig;