import { useEffect, useState } from "react";

const navigation = [
  ["Home", "#home"],
  ["About", "#about"],
  ["Skills", "#skills"],
  ["Education", "#experience"],
  ["Projects", "#projects"],
  ["Contact", "#contact"],
  ["Blog", "#blog"]
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    function updateActiveSection() {
      let current = "";
      document.querySelectorAll("section[id]").forEach((section) => {
        const sectionTop = section.offsetTop - 120;
        if (
          window.scrollY >= sectionTop
          && window.scrollY < sectionTop + section.offsetHeight
        ) {
          current = section.id;
        }
      });
      setActiveSection(current);
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    window.addEventListener("scroll", updateActiveSection);
    document.addEventListener("keydown", closeOnEscape);
    updateActiveSection();
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <header>
      <a href="#home" className="logo">Anas</a>
      <nav id="navbar" className={menuOpen ? "show" : ""}>
        {navigation.map(([label, href]) => (
          <a
            href={href}
            className={activeSection === href.slice(1) ? "active" : ""}
            key={href}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </a>
        ))}
        <a href="login.html" onClick={() => setMenuOpen(false)}>Login</a>
        <a href="signup.html" onClick={() => setMenuOpen(false)}>Sign Up</a>
        <a href="admin.html" className="admin-nav-btn" onClick={() => setMenuOpen(false)}>
          <i className="fa-solid fa-gauge-high" aria-hidden="true" /> Admin
        </a>
      </nav>
      <button
        id="menuBtn"
        type="button"
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <i className="fas fa-bars" />
      </button>
    </header>
  );
}
