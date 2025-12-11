import "./globals.css";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toaster"; // 👈

export const metadata: Metadata = {
  title: "CitéTalents",
  description: "Plateforme de stage d'observation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        {children}
        <Toaster /> {/* 👈 pour afficher les toasts partout */}
      </body>
    </html>
  );
}
