import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import styles from "./app-shell.module.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Talenezio", template: "%s | Talenezio" },
  description: "Explore the Talenezio experience.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className={styles.body}>
        <div className={styles.shell}>
          <header className={styles.header}>
            <nav className={styles.headerContent} aria-label="Main navigation">
              <Link href="/" className={styles.brand} aria-label="Talenezio home">
                <span className={styles.brandMark} aria-hidden="true">
                  T
                </span>
                <span>Talenezio</span>
              </Link>
            </nav>
          </header>

          <div className={styles.content}>{children}</div>

          <footer className={styles.footer}>
            <div className={styles.footerContent}>
              <div>
                <Link href="/" className={styles.footerBrand}>
                  Talenezio
                </Link>
                <p className={styles.copyright}>© Talenezio. All rights reserved.</p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
