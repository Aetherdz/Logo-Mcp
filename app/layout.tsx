import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  resolveProjectRepoUrl,
  resolveSiteUrl,
} from '@/lib/seo';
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

const siteUrl = resolveSiteUrl();
const projectRepoUrl = resolveProjectRepoUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  category: 'technology',
  keywords: [
    'Model Context Protocol',
    'MCP server',
    'logos-apps-mcp',
    'SVG logos MCP',
    'Claude Code MCP',
    'OpenCode MCP',
    'Cursor MCP',
    'npx MCP server',
    'token-optimized MCP',
    'brand SVG icons API',
    'AI agent developer tools',
  ],
  authors: [{ name: SITE_NAME, url: projectRepoUrl ?? siteUrl }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
