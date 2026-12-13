import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSettings } from "@/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSettings();
  const title = seo.title || "ALCHEMIX | Digital Fragrance Archive";
  const description =
    seo.description ||
    "ALCHEMIX niş parfüm arşivi. The Art of Scent. The Science of Alchemy. Parfümleri, notalarını ve hikâyelerini keşfedin.";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: title, template: "%s | ALCHEMIX" },
    description,
    openGraph: {
      siteName: "ALCHEMIX", locale: "tr_TR", type: "website", title, description,
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Yazı tipleri doğrudan Google Fonts'tan yüklenir; yedek yığınlar globals.css ve Tailwind'de tanımlı.
const fontsHref =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Hanken+Grotesk:wght@300;400;500&display=swap&subset=latin-ext";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={fontsHref} />
      </head>
      <body
        style={
          {
            "--font-serif": '"Cormorant Garamond"',
            "--font-sans": '"Hanken Grotesk"',
          } as React.CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
