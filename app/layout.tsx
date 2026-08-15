import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Alumni Match — Find alumni who've already walked your path",
  description:
    "A lightweight alumni matchmaking prototype for study-abroad students.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-dvh font-sans text-slate-900">
        <div className="flex min-h-dvh flex-col">
          <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
            <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-sm text-white">
                  A
                </span>
                Alumni Match
              </Link>
              <p className="hidden text-sm text-slate-500 sm:block">
                Study-abroad alumni matching
              </p>
            </div>
          </header>
          <main className="flex flex-1 flex-col">{children}</main>
          <footer className="border-t border-slate-200/80 bg-white/80">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <p>Demo MVP — seeded fictional alumni, no LinkedIn scraping.</p>
              <p>Exactly 3 matches · explainable scoring · copyable outreach</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
