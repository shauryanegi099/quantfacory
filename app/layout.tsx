import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/literata/opsz.css";
import "@fontsource-variable/literata/opsz-italic.css";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Backdrop } from "@/components/site/Backdrop";
import { FocusFrame } from "@/components/site/FocusTimer";
import { Header } from "@/components/site/Header";
import { StudyClock } from "@/components/site/StudyClock";
import { THEME_SCRIPT } from "@/lib/theme-script";

export const metadata: Metadata = {
  title: { default: "Random Walk: a quant finance course", template: "%s | Random Walk" },
  description: "An interactive course in quantitative finance, from the first idea in probability to two finished research papers.",
};

export const viewport: Viewport = { themeColor: "#0a1214" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <a href="#main" className="btn btn-main sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50">
          Skip to content
        </a>
        <Backdrop />
        <Header />
        <main id="main">{children}</main>
        <FocusFrame />
        <StudyClock />
      </body>
    </html>
  );
}
