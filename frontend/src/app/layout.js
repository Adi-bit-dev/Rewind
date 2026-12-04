import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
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

// Site-wide metadata for search engines and browser tabs.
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
      <meta name="google-site-verification" content="0k38UsS6rPiLZpaX6ygow9SFZSQKcgU7St4DyW6ZXeE" />
      <body className="min-h-full flex flex-col">
        {/* Microsfot clarity tracking script */}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);
              t.async=1;
              t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];
              y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "xeqliueycw");
          `}
        </Script>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
