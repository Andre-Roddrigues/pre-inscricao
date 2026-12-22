import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/footer/footer";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pré-inscrição · UNITEC / POLITEC",
  description: "Faça a sua pré-inscrição nos cursos da UNITEC e do POLITEC em poucos passos. Rápido, simples e 100% online.",
  icons: { icon: "/logo.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A1550",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-MZ" className={manrope.variable}>
      <body className="min-h-screen antialiased">
        {children}
        {/* <Footer /> */}
      </body>
    </html>
  );
}
