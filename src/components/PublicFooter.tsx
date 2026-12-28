import { Mail, MapPin } from "lucide-react";
import Link from "next/link";
import FooterLogo from "./FooterLogo";

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="footer-grid">
        <div>
          <h3>HEMT</h3>
          <FooterLogo />
          <p>Health and Educational Management Trust works with communities to expand education, health access, and livelihood opportunities.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link href="/about">About Us</Link>
          <Link href="/causes">Our Causes</Link>
          <Link href="/programs">Our Programs</Link>
          <Link href="/events">Events</Link>
        </div>
        <div>
          <h4>Resources</h4>
          <Link href="/resources">News & Reports</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/donate">Donate Now</Link>
        </div>
        <div>
          <h4>Legal</h4>
          <Link href="/resources/privacy-policy">Privacy Policy</Link>
          <Link href="/resources/terms">Terms & Conditions</Link>
          <Link href="/resources/donation-policy">Donation Policy</Link>
        </div>
      </div>
      <address className="footer-contact">
        <span>
          <MapPin size={18} aria-hidden="true" />
          106F/F Jagat Puri, Near Jal Board, Krishna Nagar, Delhi-110051
        </span>
        <a href="mailto:info@healtheducational.org.in">
          <Mail size={18} aria-hidden="true" />
          info@healtheducational.org.in
        </a>
      </address>
      <div className="footer-bottom"><span>© 2026 HEMT</span><span>Health and Educational Management Trust</span></div>
    </footer>
  );
}
