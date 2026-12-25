// Versione dell'app: l'ora UTC della compilazione («2026.12.24-0041»). Passa per process.env
// perché Next compila server e browser in processi figli che rileggono questo file: ereditandola
// hanno tutti lo stesso valore.
process.env.APP_BUILD_VERSION ??= new Date()
  .toISOString()
  .replace(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}).*$/, '$1.$2.$3-$4$5');

const { buildSecurityHeaders } = require('./lib/security-headers');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  env: { APP_BUILD_VERSION: process.env.APP_BUILD_VERSION },
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: buildSecurityHeaders(),
      },
    ];
  },
  // sharp (elaborazione delle foto) non si impacchetta con webpack: si carica da node_modules.
  // Il suo binario nativo (libvips) sta in node_modules/@img: il Dockerfile lo copia comunque
  // nell'immagine, e .github/workflows/docker-image.yml prova che ci sia davvero.
  serverExternalPackages: ['docx', '@supabase/supabase-js', 'sharp'],
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = config.externals ?? [];
      if (Array.isArray(config.externals)) {
        config.externals.push('pdfjs-dist', '@napi-rs/canvas');
      }
    }
    return config;
  },
};

module.exports = nextConfig;
