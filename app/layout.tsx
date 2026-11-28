import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Logos Apps MCP — Token-Optimized MCP Server for 15,019 SVG Logos',
  description:
    'Token-optimized Model Context Protocol (MCP) server and npx package for the 15,019-logo ln-dev7/logos-apps repository, built for Claude Code, OpenCode, and AI agents.',
  openGraph: {
    title: 'Logos Apps MCP — Token-Optimized MCP Server for 15,019 SVG Logos',
    description:
      'Connect 15,019 clean SVG app and brand logos to Claude Code and OpenCode with up to 94% lower token usage.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Logos Apps MCP — Token-Optimized MCP Server for 15,019 SVG Logos',
    description:
      'Connect 15,019 clean SVG app and brand logos to Claude Code and OpenCode with up to 94% lower token usage.',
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
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrains.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#FAFAFA] text-[#09090B] font-sans antialiased selection:bg-indigo-600/15 selection:text-indigo-900"
      >
        {children}
      </body>
    </html>
  );
}
