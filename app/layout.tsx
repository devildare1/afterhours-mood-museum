import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Afterhours — A museum for your moods",
  description:
    "A quieter corner of the internet. Discover art from The Met, collect what moves you, and curate a museum that feels like you.",
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
