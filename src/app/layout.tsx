import type { Metadata } from "next";
import "./globals.css";
import "./platform.css";
import PublicHeader from "@/components/PublicHeader";
import PublicFooter from "@/components/PublicFooter";

export const metadata: Metadata = {
  title: {
    default: "HEMT | Health and Educational Management Trust",
    template: "%s | HEMT",
  },
  description:
    "Community-led education, health, and livelihood programmes by Health and Educational Management Trust.",
  openGraph: {
    title: "HEMT | Health and Educational Management Trust",
    description: "Creating dignified, lasting change with communities.",
    type: "website",
  },
  icons: {
    icon: { url: "/hemt-icon.png", sizes: "192x192", type: "image/png" },
    apple: "/hemt-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <PublicHeader />
        {children}
        <PublicFooter />
      </body>
    </html>
  );
}
