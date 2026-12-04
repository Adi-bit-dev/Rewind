"use client"
import { useState } from "react";
import { Menu, X } from "lucide-react";
import "../componentStyles/navbar.css";

const links = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Privacy", href: "/common/privacy.html" },
  { label: "About", href: "/common/aboutUs.html" },
];

// Provides desktop and mobile navigation for public Rewind pages.
export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="nav">
      <div className="nav__inner">
        <a href="#" className="nav__brand" aria-label="Rewind home">
          <span className="nav__logo">
            <img src="https://res.cloudinary.com/dwqx5f9j6/image/upload/v1782652742/logo_eoconf.jpg" alt="H|" />
          </span>
          <span className="nav__wordmark">REWIND</span>
        </a>

        <nav aria-label="Primary">
          <ul className="nav__links">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <a href="/pages/authPage" className="nav__cta nav__cta--desktop">
          Get started
        </a>

        <button
          type="button"
          className="nav__toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`nav__mobile${open ? " nav__mobile--open" : ""}`}>
        <ul>
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="/pages/authPage" className="nav__cta" style={{color: "white"}}>
          Get started
        </a>
      </div>
    </header>
  );
}
