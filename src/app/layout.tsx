import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { VisitPixel } from "@/components/VisitPixel";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

const title = "ihelpmaybe";
const description =
  "Public Pulse / HEX tools. Sovereignty, decentralization, and money backed by time. Not financial advice. Not official PulseChain or HEX.";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ihelpmaybe.github.io";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: title,
  title: {
    default: title,
    template: `%s — ${title}`,
  },
  description,
  keywords: ["PulseChain", "HEX", "ihelpmaybe", "crypto", "sovereignty"],
  authors: [{ name: title }],
  creator: title,
  publisher: title,
  category: "technology",
  // Icons live ONLY in /public — do not also put favicon.ico / apple-icon.png / icon.png
  // under src/app/ (Next file conventions would serve a second copy and go stale).
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: title,
    title,
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "ihelpmaybe",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: title,
  url: siteUrl,
  description,
  publisher: {
    "@type": "Organization",
    name: title,
    url: siteUrl,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${poppins.className} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* Zero white flash before CSS */}
        <style
          dangerouslySetInnerHTML={{
            __html: "html,body{background:#000;color:#fff;margin:0}",
          }}
        />
        {/* Before paint: subpages + reduced-motion skip the splash lock */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{try{if(localStorage.getItem('ihmb-nav-mark')==='hex')document.documentElement.classList.add('mark-hex');}catch(e){}var p=location.pathname;var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;var seen=false;try{seen=localStorage.getItem('ihmb-intro-seen')==='1'||sessionStorage.getItem('ihmb-intro-seen')==='1';}catch(e){}function unlock(){document.documentElement.classList.add('intro-done','intro-instant');document.documentElement.style.overflow='';document.body&&(document.body.style.overflow='');var s=document.querySelector('.splash');if(s){s.style.opacity='0';s.style.pointerEvents='none';}try{localStorage.setItem('ihmb-intro-seen','1');sessionStorage.setItem('ihmb-intro-seen','1');}catch(e){}}if(p!=='/'||r||seen){unlock();}else{document.addEventListener('click',function(e){var t=e.target;if(t&&t.closest&&(t.closest('.splash-skip')||t.closest('.splash'))){unlock();}},true);setTimeout(function(){if(!document.documentElement.classList.contains('intro-done'))unlock();},6000);}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      {/* Extensions / custom cursors often mutate body style before hydrate */}
      <body
        className="min-h-full antialiased"
        data-ihmb-site="hub"
        suppressHydrationWarning
      >
        {children}
        <VisitPixel />
      </body>
    </html>
  );
}
