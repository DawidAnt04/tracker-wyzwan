import "./globals.css";

export const metadata = {
  title: "Tracker wyzwań",
  description: "Wspólne wyzwania i nawyki ze znajomymi",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}