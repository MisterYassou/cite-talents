/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ayrhpfmzlgsvrpiskbas.supabase.co', // Ton projet Supabase
        port: '',
        pathname: '/storage/v1/object/public/**', // On autorise le dossier public
      },
    ],
  },
};

export default nextConfig;