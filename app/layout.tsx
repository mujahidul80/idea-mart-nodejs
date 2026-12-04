import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SessionWrapper from "@/components/SessionWrapper";
import { SettingsProvider } from "@/components/SettingsContext";
import { getCachedSettings } from "@/lib/store-data";

const inter = Inter({ subsets: ["latin"] });

// DYNAMIC SEO (Shared by all pages)
export async function generateMetadata(): Promise<Metadata> {
  const s = await getCachedSettings();
  const siteName = s?.storeName || "";

  return {
    title: {
      template: siteName ? `%s | ${siteName}` : "%s",
      default: siteName,
    },
    description: s?.metaDescription || "",
    icons: { 
      icon: s?.faviconUrl || "/favicon.ico",
      shortcut: s?.faviconUrl || "/favicon.ico",
      apple: s?.faviconUrl || "/favicon.ico", // আপনার যদি আলাদা apple-touch-icon থাকে, তবে সেটির পাথ দিতে পারেন
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionWrapper>
          <SettingsProvider>
            <main>
              {/* CRITICAL: No UI elements here. 
                 This ensures the Admin panel stays clean 
                 and the Storefront doesn't double up.
              */}
              {children}
            </main>
          </SettingsProvider>
        </SessionWrapper>
      </body>
    </html>
  );
}