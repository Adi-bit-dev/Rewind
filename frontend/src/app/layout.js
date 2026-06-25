import { Geist, Geist_Mono } from "next/font/google";
import Boot from "../../utils/boot";
import Providers from "../../utils/providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Rewind - Chat with you're past self",
  description: "Rewind is an AI companion that lets you talk to past versions of yourself. Using your memories, goals, experiences, and life events, it creates meaningful conversations with the person you used to be. Reflect on your journey, revisit forgotten dreams, and gain perspective from your own story. Rewind transforms your memories into conversations that grow with you over time.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Boot />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
