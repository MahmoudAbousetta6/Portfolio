import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getContent } from '@/app/actions';
import { VisibilityProvider } from '@/contexts/visibility-context';
import { ThemeProvider } from '@/components/theme-provider';
import { LayoutWrapper } from '@/components/layout-wrapper';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  
  return {
    title: content.siteSettings?.pageTitle || 'XR Portfolio',
    description: 'Portfolio for a Game-XR Developer',
    icons: content.siteSettings?.faviconUrl ? {
      icon: content.siteSettings.faviconUrl,
      shortcut: content.siteSettings.faviconUrl,
      apple: content.siteSettings.faviconUrl,
    } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = await getContent();
  const themeColors = content.themeColors || {};
  const dynamicThemeCss = `
:root{${themeColors.lightPrimaryHsl ? `--primary: ${themeColors.lightPrimaryHsl}; --ring: ${themeColors.lightPrimaryHsl};` : ''}${themeColors.lightAccentHsl ? ` --accent: ${themeColors.lightAccentHsl};` : ''}}
.dark{${themeColors.darkPrimaryHsl ? `--primary: ${themeColors.darkPrimaryHsl}; --ring: ${themeColors.darkPrimaryHsl};` : ''}${themeColors.darkAccentHsl ? ` --accent: ${themeColors.darkAccentHsl};` : ''}}
`;

  return (
    <html lang="en" className="!scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Exo+2:wght@400;600;700&display=swap"
          rel="stylesheet"
        ></link>
        {content.siteSettings?.faviconUrl && (
          <link rel="icon" href={content.siteSettings.faviconUrl} />
        )}
        {Boolean(themeColors.lightPrimaryHsl || themeColors.lightAccentHsl || themeColors.darkPrimaryHsl || themeColors.darkAccentHsl) && (
          <style dangerouslySetInnerHTML={{ __html: dynamicThemeCss }} />
        )}
      </head>
      <body className="font-body antialiased">
        <ThemeProvider initialTheme={(content.siteSettings?.defaultTheme as any) || 'system'}>
          <VisibilityProvider>
            <LayoutWrapper>
              <div className="flex min-h-screen flex-col bg-background">
                <Header 
                  visibility={content.visibility} 
                  sectionNames={content.sectionNames} 
                  headerButtons={content.headerButtons}
                  navigationOrder={content.navigationOrder}
                  siteSettings={content.siteSettings}
                />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
              <Toaster />
            </LayoutWrapper>
          </VisibilityProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
