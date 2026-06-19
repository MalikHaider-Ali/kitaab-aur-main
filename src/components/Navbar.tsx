"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "ہوم" },
  { href: "/list-a-book", label: "کتاب لسٹ کریں" },
];

export default function Navbar() {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchValue.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchValue.trim())}`);
      setMobileMenuOpen(false);
    }
  }

  return (
    <header className="fixed top-0 w-full z-50 bg-surface shadow-sm">
      <div className="flex flex-row-reverse justify-between items-center px-margin-mobile md:px-stack-lg h-20">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="font-urdu-title text-urdu-title text-primary"
          >
            کتاب اور میں
          </Link>
        </div>

        <nav className="hidden md:flex flex-row-reverse gap-8 items-center">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-on-surface-variant hover:text-primary transition-colors font-urdu-body text-urdu-body"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            aria-label="تلاش کریں"
            onClick={() => {
              setSearchOpen((s) => !s);
              setMobileMenuOpen(false);
            }}
            className="material-symbols-outlined text-primary cursor-pointer"
          >
            search
          </button>
          <Link
            href="/list-a-book"
            className="hidden sm:inline-flex items-center gap-1 bg-primary text-white px-4 py-2 rounded-full text-sm font-urdu-body hover:bg-primary-container transition-colors"
          >
            کتاب لسٹ کریں
          </Link>

          {/* Hamburger - mobile only */}
          <button
            aria-label="مینو"
            aria-expanded={mobileMenuOpen}
            onClick={() => {
              setMobileMenuOpen((m) => !m);
              setSearchOpen(false);
            }}
            className="material-symbols-outlined text-primary cursor-pointer md:hidden"
          >
            {mobileMenuOpen ? "close" : "menu"}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form
          onSubmit={handleSearchSubmit}
          className="absolute top-20 right-0 left-0 bg-surface shadow-md p-4 flex md:justify-end"
        >
          <input
            autoFocus
            dir="rtl"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="کتاب، مصنف یا صنف تلاش کریں..."
            className="input-underline py-2 px-2 font-urdu-body w-full md:w-96"
          />
        </form>
      )}

      {/* Mobile menu panel */}
      {mobileMenuOpen && (
        <nav
          dir="rtl"
          className="md:hidden absolute top-20 right-0 left-0 bg-surface shadow-md flex flex-col"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="px-margin-mobile py-4 border-b border-outline-variant/30 text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors font-urdu-body text-urdu-body"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/list-a-book"
            onClick={() => setMobileMenuOpen(false)}
            className="m-margin-mobile inline-flex items-center justify-center gap-1 bg-primary text-white px-4 py-3 rounded-full text-sm font-urdu-body hover:bg-primary-container transition-colors"
          >
            کتاب لسٹ کریں
          </Link>
        </nav>
      )}
    </header>
  );
}