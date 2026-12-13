const supa = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Yönetim panelinden yüklenen görseller Supabase Storage'dan gelir.
    remotePatterns: supa
      ? [{
          protocol: supa.protocol.replace(":", ""),
          hostname: supa.hostname,
          port: supa.port,
          pathname: "/storage/v1/object/public/**",
        }]
      : [],
  },
};
export default nextConfig;
