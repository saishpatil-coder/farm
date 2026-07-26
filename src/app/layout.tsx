import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

export const metadata: Metadata = {
  title: "FarmaDirect - Direct Farmer-to-Consumer Marketplace",
  description: "Connect directly with local producers, purchase fresh organic farm crops, fruits, grains, and spices, and support sustainable local agriculture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-bg-sand text-text-dark">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
