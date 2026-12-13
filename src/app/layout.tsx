import type { Metadata } from "next";
import { Schibsted_Grotesk, Newsreader, Chivo_Mono } from "next/font/google";
import "./globals.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--f-sans" });
const serif = Newsreader({ subsets: ["latin"], variable: "--f-serif", weight: ["300", "400"], style: ["normal", "italic"] });
const mono = Chivo_Mono({ subsets: ["latin"], variable: "--f-mono" });

export const metadata: Metadata = {
  title: { default: "RepTrace | Evidence-backed pipeline answers", template: "%s | RepTrace" },
  description: "RepTrace links every email, call and meeting to its deal, scores the risk and answers pipeline questions with sources.",
  icons: { icon: "/art/logo.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}><body>{children}</body></html>;
}
