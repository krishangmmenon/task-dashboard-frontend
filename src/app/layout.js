import "./globals.css";

export const metadata = {
  title: "Judix Task App",
  description: "Full Stack Developer Intern Assignment",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-100 text-gray-900">{children}</body>
    </html>
  );
}
