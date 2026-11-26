"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import "./trailhead.css";

const navItems = [
  { label: "Home", href: "/thetrailhead" },
  { label: "Event Info", href: "/thetrailhead/event" },
  { label: "Featured Rigs", href: "/thetrailhead/featured-rigs" },
  { label: "Vendors", href: "/thetrailhead/vendors" },
  { label: "Gallery", href: "/thetrailhead/gallery" },
  { label: "FAQ", href: "/thetrailhead/faq" },
  { label: "Offgrid", href: "/thetrailhead/offgrid" },
];

export default function TrailheadLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";

  return (
    <div className="th-site">
      <header className="th-header">
        <div className="th-brand-row">
          <Link
            href="/thetrailhead"
            aria-label="The Trailhead Home"
            className="th-logo-panel"
          >
            <img
              src="/trailhead-logo.png"
              alt="The Trailhead - Off-Road Overland Community"
              className="th-logo"
            />
          </Link>

          <div className="th-header-controls">
            <nav
              className="th-nav"
              aria-label="Trailhead navigation"
            >
              {navItems.map((item) => {
                const active =
                  item.href === "/thetrailhead"
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`th-nav-link${
                      item.label === "Offgrid"
                        ? " th-nav-offgrid"
                        : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="th-socials">
              <a
                href="https://www.instagram.com/thetrailhead_ga/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="The Trailhead on Instagram"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="3"
                    width="18"
                    height="18"
                    rx="5"
                  />

                  <circle cx="12" cy="12" r="4" />

                  <circle
                    cx="17.5"
                    cy="6.5"
                    r=".8"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>

                <span>Instagram</span>
              </a>

              <a
                href="https://www.facebook.com/thetrailhead.ga"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="The Trailhead on Facebook"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.45h-1.25c-1.24 0-1.62.77-1.62 1.56V12h2.76l-.44 2.89h-2.32v6.99A10 10 0 0 0 22 12z" />
                </svg>

                <span>Facebook</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {children}

      <footer className="th-footer">
        <div>
          <p className="th-footer-name">
            The Trailhead
          </p>

          <p>
            More than a meet. It’s a starting point.
          </p>
        </div>

        <div className="th-footer-credit">
          <span>Presented by</span>

          <Link href="/">
            Peach State Off-Road &amp; Overlanding{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}