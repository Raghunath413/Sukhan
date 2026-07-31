"use client";

import { usePathname } from "next/navigation";
import Navbar from "../Navbar";
import Footer from "../Footer";

export function NavbarWrapper() {
  const pathname = usePathname();

  const hideNavbar =
    pathname === "/login" || pathname === "/register" || pathname.startsWith('/admin');

  if (hideNavbar) return null;

  return <Navbar />;
}

export function FooterWrapper() {
  const pathname = usePathname();

  const hideFooter =
    pathname === "/login" || pathname === "/register" || pathname.startsWith('/admin');

  if (hideFooter) return null;

  return <Footer />;
}