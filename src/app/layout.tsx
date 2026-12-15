import type { Metadata } from "next";
import { Hanken_Grotesk, Schibsted_Grotesk } from "next/font/google";
import { TRPCReactProvider } from "@/trpc/client";
import { ViewAsBar } from "./_dev/view-as-bar";
import "./globals.css";

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "My account | Current Software",
  description: "Customer account portal",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} ${schibsted.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <TRPCReactProvider>
          <ViewAsBar />
          {children}
        </TRPCReactProvider>
      </body>
    </html>
  );
}
