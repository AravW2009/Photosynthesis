import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inside Photosynthesis: A 3D Journey from Sunlight to Sugar",
  description:
    "An interactive scroll-based 3D journey through photosynthesis — from sunlight on the leaf to sugar formation in the chloroplast.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
