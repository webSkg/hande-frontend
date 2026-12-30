"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Handshake, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function PublicHeader() {
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);

  function closeMenus() {
    setOpen(false);
    setAboutOpen(false);
    setEventsOpen(false);
  }

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1180) {
        setOpen(false);
        setAboutOpen(false);
        setEventsOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenus();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="public-header">
      <div className="trust-strip"><span>Health &amp; Educational Management Trust</span><span>80G benefits · Transparent giving · Secure donations</span></div>
      <div className="header-inner">
        <Link href="/" className="public-brand" aria-label="HEMT home">
          <Image className="public-logo" src="/hemt-logo.png" alt="HEMT - Health and Educational Management Trust" width={280} height={70} loading="eager" fetchPriority="high" />
        </Link>
        <nav className="header-links" aria-label="Primary navigation">
          <div id="primary-navigation" className={`public-nav ${open ? 'open' : ''}`}>
            <Link href="/" onClick={closeMenus}>Home</Link>
            <div className={`nav-dropdown ${aboutOpen ? "is-open" : ""}`}>
              <div className="nav-dropdown-heading">
                <Link href="/about" onClick={closeMenus}>About Us</Link>
                <button type="button" className="nav-dropdown-toggle" aria-label="Toggle About Us menu" aria-expanded={aboutOpen} onClick={() => setAboutOpen((value) => !value)}><ChevronDown size={15} /></button>
              </div>
              <div className="nav-dropdown-menu">
                <Link href="/about" onClick={closeMenus}>About us</Link>
                <Link href="/about/our-team" onClick={closeMenus}>Our team</Link>
                <Link href="/about/board-members" onClick={closeMenus}>Board members</Link>
                <Link href="/about/our-supporters" onClick={closeMenus}>Our supporters</Link>
              </div>
            </div>
            <Link href="/causes" onClick={closeMenus}>Our Causes</Link>
            <Link href="/programs" onClick={closeMenus}>Our Programs</Link>
            <div className={`nav-dropdown ${eventsOpen ? "is-open" : ""}`}>
              <div className="nav-dropdown-heading">
                <Link href="/events" onClick={closeMenus}>Events</Link>
                <button type="button" className="nav-dropdown-toggle" aria-label="Toggle Events menu" aria-expanded={eventsOpen} onClick={() => setEventsOpen((value) => !value)}><ChevronDown size={15} /></button>
              </div>
              <div className="nav-dropdown-menu">
                <Link href="/events" onClick={closeMenus}>Events</Link>
                <Link href="/success-stories" onClick={closeMenus}>Success stories</Link>
              </div>
            </div>
            <Link href="/gallery" onClick={closeMenus}>Gallery</Link>
            <Link href="/contact" onClick={closeMenus}>Contact Us</Link>
          </div>
          <Link href="/about/csr" className="header-csr" onClick={closeMenus} aria-label="CSR Partnership">
            <Handshake size={17} aria-hidden/><span>CSR<span className="header-long"> Partnership</span></span>
          </Link>
          <Link href="/donate" className="header-donate" onClick={closeMenus} aria-label="Donate Now">
            Donate<span className="header-long">&nbsp;Now</span>
          </Link>
        </nav>
        <button className="mobile-menu" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(value => !value)}>
          {open ? <X size={22}/> : <Menu size={22}/>} 
        </button>
      </div>
    </header>
  );
}
