import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PriceUnlockProvider } from "@/components/price-unlock";
import { ThemeProvider } from "@/components/theme-provider";
import { basePath } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "My Devices",
  description: "A website listing all of the tech devices that I have owned.",
  authors: [{ name: "Akif Mohammed" }],
  icons: {
    icon: [
      { url: `${basePath}/images/favicon.svg`, type: "image/svg+xml" },
      { url: `${basePath}/images/favicon.png`, type: "image/png", sizes: "512x512" },
    ],
    apple: `${basePath}/images/apple-touch-icon.png`,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans antialiased", geist.variable, geistMono.variable)}
    >
      <body>
        <ThemeProvider>
          <PriceUnlockProvider>{children}</PriceUnlockProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
