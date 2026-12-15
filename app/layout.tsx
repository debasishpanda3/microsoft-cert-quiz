/**
 * app/layout.tsx
 *
 * Root layout shared by every page. Defines the persistent app chrome:
 *   ThemeProvider
 *     ├── Header            (sticky top nav, search, theme toggle)
 *     ├── <main>{children}  (the active route's page)
 *     ├── Footer
 *     └── AIChatbotWidget   (floating chat button, bottom-right on all pages)
 */
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AIChatbotWidget } from "@/components/ai-chatbot/AIChatbotWidget";

// ─── Fonts ────────────────────────────────────────────────────────────────────
// Exposed as CSS variables (--font-*) and consumed through Tailwind font utilities.
// Inter = body text, Plus Jakarta Sans = headings, JetBrains Mono = code/IDs.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: 'CertQuiz.ai — Cloud & AI Certification Practice',
  description: 'Concise practice questions and AI tutor for Anthropic, Azure AI, Databricks, SAP, Salesforce, and ServiceNow certifications.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      {/* Dark navy page background; flex column keeps the footer pinned to the bottom */}
      <body className="min-h-full flex flex-col bg-nf-black text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
        <ThemeProvider>
          <Header />
          {/* flex-1 lets the page content fill the space between header and footer */}
          <main className="flex-1">{children}</main>
          <Footer />
          {/* Floating AI tutor launcher — fixed-position, overlays every page */}
          <AIChatbotWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
