/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== 'production'

const nextConfig = {
  images: {
    // Izinkan gambar dari backend lokal saat development. Di production
    // gambar hanya berasal dari domain publik yang terdaftar di bawah.
    dangerouslyAllowLocalIP: isDev,
    // Next 16 membatasi quality yang diizinkan; daftarkan 90 agar gambar
    // preview/thumbnail tetap tajam (default hanya 75).
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'gedearyaserver.sipintek.com',
      },
      {
        protocol: 'https',
        hostname: 'igedearya.sipintek.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '3000',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
      },
    ],
  },
}

module.exports = nextConfig
