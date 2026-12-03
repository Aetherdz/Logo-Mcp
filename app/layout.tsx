import type { Metadata } from 'next';
import localFont from 'next/font/local';
import PreferencesProvider from '@/components/PreferencesProvider';
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  resolveProjectRepoUrl,
  resolveSiteUrl,
} from '@/lib/seo';
import './globals.css';

// Self-hosted variable fonts: no build-time dependency on fonts.googleapis.com,
// so a Google Fonts outage can never fail a production deployment.
const bricolage = localFont({
  src: './fonts/bricolage-grotesque-latin.woff2',
  weight: '500 700',
  variable: '--font-display',
  display: 'swap',
});

const jakarta = localFont({
  src: './fonts/plus-jakarta-sans-latin.woff2',
  weight: '400 700',
  variable: '--font-sans',
  display: 'swap',
});

const jetbrains = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  weight: '400 600',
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
    'logos-mcp',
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
      dir="ltr"
      suppressHydrationWarning
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrains.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-[var(--canvas)] text-[var(--ink)] font-sans antialiased selection:bg-indigo-600/15 selection:text-indigo-900"
      >
        <script
          // Applies persisted theme and locale before first paint so a dark
          // or Arabic visitor never sees a flash of the light English page.
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement;var t=localStorage.getItem('logos-mcp-theme');var dark=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(dark)d.classList.add('dark');var l=localStorage.getItem('logos-mcp-locale');if(l==='ar'){d.lang='ar';d.dir='rtl';}}catch(e){}})();`,
          }}
        />
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
