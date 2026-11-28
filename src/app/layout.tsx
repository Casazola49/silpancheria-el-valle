import type { Metadata, Viewport } from "next";
import "./globals.css";
import { I18nProvider } from "@/i18n/I18n";
import { Encabezado } from "@/components/Encabezado";

export const metadata: Metadata = {
  title: "Silpanchería El Valle",
  description: "Pedidos, inventario y costos en tiempo real con recomendaciones de compra por IA",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-900">
        <I18nProvider>
          <Encabezado />
          <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4">{children}</main>
        </I18nProvider>
      </body>
    </html>
  );
}
