import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Bebas_Neue } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bebasNeue = Bebas_Neue({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "6 Degrees of Kevin Bacon | Movie Discovery Platform",
  description: "Discover movies, explore actor connections, and find the shortest path between any two actors in Hollywood.",
  keywords: ["movies", "actors", "six degrees", "kevin bacon", "film database", "movie discovery"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${bebasNeue.variable} antialiased min-h-screen bg-background`}
      >
        <Providers>
          {/* Background gradient effect */}
          <div className="fixed inset-0 -z-10">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-background to-background" />
            <div className="absolute inset-0 noise-overlay" />
          </div>
          
          <Navbar />
          <main className="pt-16">
            {children}
          </main>
          
          {/* Footer */}
          <footer className="border-t border-border/50 py-8 mt-20">
            <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
              <p>
                Built with{" "}
                <a href="https://getflxbl.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  FLXBL
                </a>
                {" "}and{" "}
                <a href="https://nextjs.org" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  Next.js
                </a>
              </p>
              <p className="mt-1 text-xs">Movie data from TMDB</p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
