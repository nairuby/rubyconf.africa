/**
 * Modern Navigation JavaScript - Vanilla JS implementation
 * Requirements: 3.1, 3.3
 * No jQuery dependencies
 */

class ModernNavigation {
  constructor() {
    this.mobileMenuButton = null;
    this.mobileMenu = null;
    this.isMenuOpen = false;

    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        this.setupNavigation(),
      );
    } else {
      this.setupNavigation();
    }
  }

  setupNavigation() {
    this.setupTheme();
    this.setupMobileMenu();
    this.setupDropdowns();
    this.setupLanguageSelector();
    this.setupSmoothScrolling();
    this.setupActiveStates();
    this.setupKeyboardNavigation();
  }

  setupTheme() {
    const button = document.getElementById("theme-toggle");
    if (!button) return;

    const root = document.documentElement;
    const barColour = document.querySelector('meta[name="theme-color"]');
    const show = (theme) => {
      root.dataset.theme = theme;
      button.setAttribute("aria-pressed", String(theme === "dark"));
      if (barColour) barColour.content = theme === "dark" ? "#160a0b" : "#ffffff";
    };
    const saved = () => {
      try {
        return localStorage.getItem("theme");
      } catch {
        return null;
      }
    };

    show(root.dataset.theme || "light");

    button.addEventListener("click", () => {
      const theme = root.dataset.theme === "dark" ? "light" : "dark";
      show(theme);
      try {
        localStorage.setItem("theme", theme);
      } catch {
        // Private browsing: the choice lasts for this page only
      }
    });

    // Follow the device until the visitor makes a choice
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", (e) => {
        if (!saved()) show(e.matches ? "dark" : "light");
      });
  }

  setupMobileMenu() {
    this.mobileMenuButton = document.getElementById("mobile-menu-button");
    this.mobileMenu = document.getElementById("mobile-menu");

    if (this.mobileMenuButton && this.mobileMenu) {
      this.mobileMenuButton.addEventListener("click", (e) => {
        e.preventDefault();
        this.toggleMobileMenu();
      });

      // Close mobile menu when clicking outside
      document.addEventListener("click", (e) => {
        if (
          this.isMenuOpen &&
          !this.mobileMenu.contains(e.target) &&
          !this.mobileMenuButton.contains(e.target)
        ) {
          this.closeMobileMenu();
        }
      });

      // Close mobile menu on escape key
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (this.isMenuOpen) {
            this.closeMobileMenu();
            this.mobileMenuButton.focus();
          }
          // Also close language dropdowns
          this.closeAllLanguageDropdowns();
        }
      });
    }
  }

  toggleMobileMenu() {
    if (this.isMenuOpen) {
      this.closeMobileMenu();
    } else {
      this.openMobileMenu();
    }
  }

  openMobileMenu() {
    this.mobileMenu.classList.remove("hidden");
    this.mobileMenu.closest(".nav").classList.add("is-open");
    this.mobileMenuButton.setAttribute("aria-expanded", "true");

    // Update button icon - switch from hamburger to close
    const hamburgerLine =
      this.mobileMenuButton.querySelector(".hamburger-line");
    const closeLine = this.mobileMenuButton.querySelector(".close-line");
    if (hamburgerLine && closeLine) {
      hamburgerLine.classList.add("hidden");
      closeLine.classList.remove("hidden");
    }

    this.isMenuOpen = true;

    // Focus first menu item for accessibility
    const firstMenuItem = this.mobileMenu.querySelector("a");
    if (firstMenuItem) {
      firstMenuItem.focus();
    }
  }

  closeMobileMenu() {
    this.mobileMenu.classList.add("hidden");
    this.mobileMenu.closest(".nav").classList.remove("is-open");
    this.mobileMenuButton.setAttribute("aria-expanded", "false");

    // Update button icon - switch from close to hamburger
    const hamburgerLine =
      this.mobileMenuButton.querySelector(".hamburger-line");
    const closeLine = this.mobileMenuButton.querySelector(".close-line");
    if (hamburgerLine && closeLine) {
      hamburgerLine.classList.remove("hidden");
      closeLine.classList.add("hidden");
    }

    this.isMenuOpen = false;
  }

  setupDropdowns() {
    // Hover is handled in CSS; this covers touch and keyboard
    document.querySelectorAll(".nav__group").forEach((group) => {
      const button = group.querySelector("button");
      const setOpen = (open) =>
        button.setAttribute("aria-expanded", String(open));

      button.addEventListener("click", () =>
        setOpen(button.getAttribute("aria-expanded") !== "true"),
      );
      group.addEventListener("focusout", (e) => {
        if (!group.contains(e.relatedTarget)) setOpen(false);
      });
      group.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          setOpen(false);
          button.focus();
        }
      });
      document.addEventListener("click", (e) => {
        if (!group.contains(e.target)) setOpen(false);
      });
    });
  }

  setupLanguageSelector() {
    // Setup language selector dropdowns
    const languageToggles = document.querySelectorAll(".language-toggle");
    const languageDropdowns = document.querySelectorAll(".language-dropdown");

    languageToggles.forEach((toggle, index) => {
      const dropdown = languageDropdowns[index];
      if (toggle && dropdown) {
        toggle.addEventListener("click", (e) => {
          e.stopPropagation();
          const isHidden = dropdown.classList.contains("hidden");

          // Close all language dropdowns first
          this.closeAllLanguageDropdowns();

          if (isHidden) {
            dropdown.classList.remove("hidden");
            toggle.setAttribute("aria-expanded", "true");
          }
        });
      }
    });

    // Close dropdowns when clicking outside
    document.addEventListener("click", () => {
      this.closeAllLanguageDropdowns();
    });

    // Prevent dropdown from closing when clicking inside
    languageDropdowns.forEach((dropdown) => {
      dropdown.addEventListener("click", (e) => {
        e.stopPropagation();
      });
    });
  }

  closeAllLanguageDropdowns() {
    const languageDropdowns = document.querySelectorAll(".language-dropdown");
    const languageToggles = document.querySelectorAll(".language-toggle");

    languageDropdowns.forEach((dropdown) => {
      dropdown.classList.add("hidden");
    });

    languageToggles.forEach((toggle) => {
      toggle.setAttribute("aria-expanded", "false");
    });
  }

  setupSmoothScrolling() {
    // Add smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (href === "#") return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();

          // Close mobile menu if open
          if (this.isMenuOpen) {
            this.closeMobileMenu();
          }

          // Smooth scroll to target
          target.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });

          // Update URL without jumping
          history.pushState(null, null, href);
        }
      });
    });
  }

  setupActiveStates() {
    // Set active states based on current page
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll("nav a");

    navLinks.forEach((link) => {
      const linkPath = new URL(link.href).pathname;

      if (
        linkPath === currentPath ||
        (currentPath === "/" && linkPath.endsWith("/index.html")) ||
        (currentPath.endsWith(".html") &&
          linkPath === currentPath.replace(".html", ""))
      ) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  setupKeyboardNavigation() {
    // Improve keyboard navigation
    const all = [...document.querySelectorAll("nav a, nav button")];

    all.forEach((link) => {
      link.addEventListener("keydown", (e) => {
        const navLinks = all.filter((item) =>
          item.checkVisibility({ checkVisibilityCSS: true }),
        );
        const index = navLinks.indexOf(link);
        let targetIndex;

        switch (e.key) {
          case "ArrowRight":
          case "ArrowDown":
            e.preventDefault();
            targetIndex = (index + 1) % navLinks.length;
            navLinks[targetIndex].focus();
            break;

          case "ArrowLeft":
          case "ArrowUp":
            e.preventDefault();
            targetIndex = (index - 1 + navLinks.length) % navLinks.length;
            navLinks[targetIndex].focus();
            break;

          case "Home":
            e.preventDefault();
            navLinks[0].focus();
            break;

          case "End":
            e.preventDefault();
            navLinks[navLinks.length - 1].focus();
            break;
        }
      });
    });
  }

  // Public method to handle window resize
  handleResize() {
    // Close mobile menu on desktop
    if (window.innerWidth >= 1024 && this.isMenuOpen) {
      this.closeMobileMenu();
    }
  }
}

// Initialize navigation when script loads
const navigation = new ModernNavigation();

// Handle window resize
window.addEventListener("resize", () => navigation.handleResize());

// Export for potential testing
if (typeof module !== "undefined" && module.exports) {
  module.exports = ModernNavigation;
}
