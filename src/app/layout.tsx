import "./globals.css";

export const metadata = { title: "Prumo - Controle Financeiro" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
