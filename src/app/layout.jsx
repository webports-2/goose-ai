import "./globals.css";

export const metadata = { title: "Fruit AI" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* apply the saved theme before the page is drawn, so it doesn't flash */}
        <script dangerouslySetInnerHTML={{ __html: `try { document.documentElement.className = localStorage.getItem("fruitai-look") ?? "mono"; } catch { document.documentElement.className = "mono"; }` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
