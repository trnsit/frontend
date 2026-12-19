import type { Metadata } from 'next';

// 'type' is a TS concept. It provides the blueprint of the data. It simply defines what kind of data is allowed.

// 'Metadata' is a Next.js concept. It provides the checklist of valid page header properties, such as title, description, icons, and keywords.

import { Inter, IBM_Plex_Mono } from 'next/font/google';

import QueryProvider from '@/components/QueryProvider';

import './globals.css';

export const metadata: Metadata = {
    title: 'Transit',
    description: 'Automated cryptographic vulnerability scanner and PQC migration engine'
};

const inter = Inter({ subsets: ['latin'] });
const ibmPlexMono = IBM_Plex_Mono({
    subsets: ['latin'],
    weight: ['400', '500', '600'],
    variable: '--font-ibm-mono'
});

const RootLayout = ({ children }: LayoutProps<'/'>): React.ReactNode => {
    // 'LayoutProps' is a Next.js concept.
    // It defines the allowed inputs (props) for a layout component—primarily the page content ({ children }) and any URL route parameters.

    // The '<'/'>' specifies the route path so TypeScript knows which URL parameters apply to this specific layout.

    return (
        <html lang='en' className={`h-full ${ibmPlexMono.variable}`}>
            <body className={`min-h-full bg-canvas text-ink flex flex-col ${inter.className}`}>
                <QueryProvider>{children}</QueryProvider>
            </body>
        </html>
    );
};

export default RootLayout;
