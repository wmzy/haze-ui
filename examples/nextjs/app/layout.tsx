import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { lightTheme, spacing, typography } from 'haze-ui/tokens';

import 'haze-ui/styles.css';

export const metadata: Metadata = {
  title: 'Haze UI × Next.js',
  description: 'Minimal App Router example for haze-ui',
};

export default function RootLayout({children}: Readonly<{children: ReactNode}>) {
  return (
    <html lang='en'>
      <body className={`${lightTheme} ${spacing} ${typography}`}>{children}</body>
    </html>
  );
}
