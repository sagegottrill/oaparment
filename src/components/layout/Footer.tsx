import Image from "next/image";
import Link from "next/link";
import { BOOK_NOW_HREF } from "@/lib/booking";

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "var(--color-brand-green)",
        color: "var(--color-text-light)",
        borderTop: "none",
        marginTop: "auto",
        padding: "clamp(2.5rem, 8vw, 5rem) 0",
      }}
    >
      <div className="container grid grid-cols-4 gap-xl">
        <div>
          <Link href="/" aria-label="The O' Apartments home" style={{ display: "inline-block", marginBottom: "var(--spacing-md)" }}>
            <Image
              src="/logo-footer.png"
              alt="The O' Apartments"
              width={260}
              height={68}
              className="footer-logo"
            />
          </Link>
          <p style={{ color: "rgba(255,255,255,0.85)" }}>
            Enjoy a taste of luxury in Ilaro. Designed for travelers who value style and convenience.
          </p>
          <Link href={BOOK_NOW_HREF} className="btn btn-primary" style={{ marginTop: "var(--spacing-md)" }}>
            Book Now
          </Link>
        </div>
        <div>
          <h4 style={{ color: "var(--color-text-light)" }}>Explore</h4>
          <ul className="flex-col gap-sm" style={{ listStyle: "none" }}>
            <li>
              <Link href="/our-apartments">Our Apartments</Link>
            </li>
            <li>
              <Link href="/gallery">Gallery</Link>
            </li>
            <li>
              <Link href="/about-us">About Us</Link>
            </li>
            <li>
              <Link href="/faq">FAQ</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 style={{ color: "var(--color-text-light)" }}>Contact Us</h4>
          <ul className="flex-col gap-sm" style={{ listStyle: "none", fontSize: "0.875rem" }}>
            <li>
              3 Tunji Otegbeye Street, Ona Egbo,
              <br />
              Ilaro, Ogun State
            </li>
            <li>
              <a href="tel:08075963676">08075963676</a> | <a href="tel:07060922880">07060922880</a>
            </li>
            <li>
              <a href="mailto:info@oapartment.com">info@oapartment.com</a>
            </li>
          </ul>
        </div>
        <div>
          <h4 style={{ color: "var(--color-text-light)" }}>Social Media</h4>
          <ul className="flex-col gap-sm" style={{ listStyle: "none" }}>
            <li>
              <a href="https://www.instagram.com/theoapartment" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a href="https://web.facebook.com/theoapartments" target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </li>
            <li>
              <a href="https://www.tiktok.com/@theoapartment" target="_blank" rel="noopener noreferrer">
                TikTok
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container" style={{ textAlign: "center", marginTop: "var(--spacing-2xl)" }}>
        <p style={{ color: "rgba(255,255,255,0.65)" }}>
          &copy; {new Date().getFullYear()} The O&apos; Apartments — All rights reserved
        </p>
        <p style={{ color: "rgba(255,255,255,0.65)", marginTop: "0.5rem", fontSize: "0.8125rem" }}>
          More from Orivon Edge:{" "}
          <a href="https://getcarcelerate.com" rel="noopener" style={{ color: "rgba(255,255,255,0.85)", textDecoration: "underline", textUnderlineOffset: "2px" }}>CarCelerate</a>{" · "}
          <a href="https://dima.africa" rel="noopener" style={{ color: "rgba(255,255,255,0.85)", textDecoration: "underline", textUnderlineOffset: "2px" }}>DIMA</a>{" · "}
          <a href="https://www.ndeputa.com" rel="noopener" style={{ color: "rgba(255,255,255,0.85)", textDecoration: "underline", textUnderlineOffset: "2px" }}>Ndepụta</a>{" · "}
          <a href="https://www.orivonedge.com/projects" rel="noopener" style={{ color: "rgba(255,255,255,0.85)", textDecoration: "underline", textUnderlineOffset: "2px" }}>All projects</a>
        </p>
        <p style={{ color: "rgba(255,255,255,0.65)", marginTop: "0.5rem", fontSize: "0.8125rem" }}>
          Built by{" "}
          <a
            href="https://www.orivonedge.com/"
            rel="noopener"
            style={{ color: "rgba(255,255,255,0.85)", textDecoration: "underline", textUnderlineOffset: "2px" }}
          >
            Orivon Edge
          </a>
        </p>
      </div>
    </footer>
  );
}
