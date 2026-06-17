import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KI-PV-Assistent — quellenbasierte Orientierung für Energieprojekte",
  description:
    "Unabhängiger, quellenbasierter KI-Assistent für PV, Speicher, Wallbox und Wärmepumpe. Regeln, Förderung und Standortdaten verständlich zusammengeführt.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-800">{children}</body>
    </html>
  );
}
