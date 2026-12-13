import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import "./globals.css";
import { sanityFetch } from "@/lib/sanity";
import { homeMetaQuery, type HomeMetaData } from "@/lib/sanity/queries/home";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// Name, role and location come from the Sanity homePage document, so the
// tab title, description and social cards always match the homepage hero.
export async function generateMetadata(): Promise<Metadata> {
  const home = await sanityFetch<HomeMetaData | null>(homeMetaQuery);
  if (!home) {
    throw new Error("homePage document is missing in Sanity.");
  }

  const title = `${home.name} | ${home.title}`;
  const description = `Personal portfolio of ${home.name}, ${home.title} based in ${home.location}.`;

  return {
    metadataBase: new URL("https://samabdullaev.com"),
    title: {
      default: title,
      template: `%s | ${home.name}`,
    },
    description: `${description} Projects, blog, travel, certificates, and more.`,
    authors: [{ name: home.name, url: "https://samabdullaev.com" }],
    creator: home.name,
    openGraph: {
      type: "website",
      locale: "en_GB",
      url: "https://samabdullaev.com",
      siteName: home.name,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

// ISR — every static / SSG page revalidates at most every 60 seconds
// against Sanity. Edits in Studio surface on the live site within ~60s
// of the next visit without needing a webhook or a redeploy. Pages can
// override per-segment if they need a different window.
// Fully dynamic pages (/blog, /certificates, /journey, /projects,
// /resources) ignore this — they always fetch fresh.
export const revalidate = 60;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#171717" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var saved = localStorage.getItem('theme');
                if (saved) {
                  document.documentElement.setAttribute('data-theme', saved);
                } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                  document.documentElement.setAttribute('data-theme', 'dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          {/* Skip-to-content link — hidden until keyboard-focused, lets
              screen-reader and keyboard users jump past the navbar. */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[1001] focus:px-4 focus:py-2 focus:bg-card focus:text-text focus:border-2 focus:border-text focus:rounded-lg focus:shadow-lg focus:outline-hidden focus:font-semibold"
          >
            Skip to content
          </a>
          <Navbar />
          <main id="main-content">{children}</main>
          <Footer />
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
