import type { Metadata } from "next";
import "./globals.css";
import QueryProvider from "@/components/QueryProvider";
import { Navbar } from "@/components/navbar";
import { Toaster } from "@/components/ui/sonner";

import localFont from 'next/font/local'
 
const aspekta = localFont({
  src: './AspektaVF.woff2',
})

export const metadata: Metadata = {
  title: "PFCR Calculator",
  description: "PFCR Calculator is a tool for prop traders to calculate their PFCR.",
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
    <QueryProvider>
      <body className={`${aspekta.className} antialiased`}>
        {children}
        <Toaster />
      </body>
    </QueryProvider>
    </html>
  );
}
