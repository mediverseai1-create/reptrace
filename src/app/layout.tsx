import type { Metadata } from "next";
import { Schibsted_Grotesk, Newsreader, Chivo_Mono } from "next/font/google";
import "./globals.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--f-sans" });
const serif = Newsreader({ subsets: ["latin"], variable: "--f-serif", weight: ["300", "400"], style: ["normal", "italic"] });
const mono = Chivo_Mono({ subsets: ["latin"], variable: "--f-mono" });

export const metadata: Metadata = {
  title: { default: "RepTrace | AI revenue intelligence for B2B teams", template: "%s | RepTrace" },
  description: "RepTrace is the AI revenue intelligence platform for B2B teams. It analyzes every email, call and meeting, predicts deal risk and answers pipeline questions with sources.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}><body>{children}</body></html>;
}
