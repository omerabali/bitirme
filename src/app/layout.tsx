import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/ibm-plex-sans";
import "./globals.css";
import { MotionRoot } from "@/components/motion";

export const metadata: Metadata = {
  title: "ProofCV",
  description: "İlan sorar, CV’n cevaplar. Her şartı CV’ndeki bir satırla eşleştir, başvurularını tek yerden takip et.",
};

export const viewport: Viewport = { themeColor: "#f5f4f7" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  );
}
