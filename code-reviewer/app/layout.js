import "./globals.css";

export const metadata = {
  title: "CodeLens: AI Code Reviewer",
  description: "Paste code and get a streamed review of bugs, security and readability.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
