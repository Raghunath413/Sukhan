import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import ReduxProvider from "@/redux/provider";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { NavbarWrapper, FooterWrapper } from "@/components/provider/Wrapper";
import AuthProvider from "@/components/provider/AuthProvider";
import localFont from "next/font/local";

const urduFont = localFont({
  src: "../../public/fonts/urdu.ttf",
  variable: "--font-urdu",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sukhan",
  description: "Urdu & Hindi Poetry Platform",
};

const notoUrdu = Noto_Nastaliq_Urdu({
  variable: "--font-noto-urdu",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={urduFont.variable} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoUrdu.variable} antialiased`}
      >
        <ReduxProvider>
          <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
              <AuthProvider />
              <NavbarWrapper />
              <Toaster richColors position="bottom-center" />
              {children}
              <FooterWrapper></FooterWrapper>
            </ThemeProvider>
          </GoogleOAuthProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
