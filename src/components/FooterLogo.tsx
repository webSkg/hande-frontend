"use client";

import Image from "next/image";
import Link from "next/link";

export default function FooterLogo() {
  return (
    <Link
      href="/"
      className="footer-home"
      aria-label="HEMT home"
      onNavigate={(event) => {
        if (window.location.pathname === "/") {
          event.preventDefault();
          window.scrollTo(0, 0);
        }
      }}
    >
      <Image className="footer-logo" src="/hemt-logo.png" alt="Health and Educational Management Trust" width={260} height={92} />
    </Link>
  );
}
