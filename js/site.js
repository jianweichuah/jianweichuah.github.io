(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-enhanced");

  /* 1. Theme Toggle (light default, respects saved preference or OS dark mode) */
  const themeToggle = document.getElementById("theme-toggle");
  const storageKey = "jwc-theme";

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeToggle) {
      const isDark = theme === "dark";
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      themeToggle.setAttribute("aria-pressed", String(isDark));
    }
  }

  const savedTheme = localStorage.getItem(storageKey);
  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    applyTheme("dark");
  } else {
    applyTheme("light");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(storageKey, nextTheme);
      } catch (_) {
        /* ignore storage restrictions */
      }
    });
  }

  /* 2. Sticky Header Scroll Shadow */
  const header = document.getElementById("site-header");
  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  updateHeaderScroll();
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });

  /* 3. Mobile Drawer */
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      const isOpen = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      drawer.setAttribute("aria-hidden", String(!isOpen));
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        drawer.setAttribute("aria-hidden", "true");
      });
    });
  }

  /* 4. Experience Filter Tabs */
  const filterButtons = document.querySelectorAll("[data-exp-filter]");
  const expCards = document.querySelectorAll("[data-exp-category]");

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.getAttribute("data-exp-filter");

      filterButtons.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      expCards.forEach(function (card) {
        const category = card.getAttribute("data-exp-category");
        const visible = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  /* 5. Copy Email Button */
  const copyBtn = document.getElementById("copy-email-btn");
  const copyLabel = document.getElementById("copy-email-label");
  const emailAddress = "jianweichuah@gmail.com";

  if (copyBtn && copyLabel) {
    let resetTimer;
    copyBtn.addEventListener("click", function () {
      const done = function () {
        copyLabel.textContent = "Copied!";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyLabel.textContent = "Copy Email";
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(emailAddress).then(done).catch(function () {
          window.location.href = "mailto:" + emailAddress;
        });
      } else {
        const area = document.createElement("textarea");
        area.value = emailAddress;
        area.setAttribute("readonly", "");
        area.style.position = "absolute";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
          done();
        } catch (_) {
          window.location.href = "mailto:" + emailAddress;
        }
        document.body.removeChild(area);
      }
    });
  }

  /* 6. Active Navigation Scroll-Spy */
  const navLinks = Array.from(document.querySelectorAll(".nav-link[href^='#']"));
  const sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function clearActiveNav() {
    navLinks.forEach(function (link) {
      link.classList.remove("is-active");
    });
  }

  window.addEventListener(
    "scroll",
    function () {
      if (window.scrollY < 180) {
        clearActiveNav();
      }
    },
    { passive: true }
  );

  if (sections.length && "IntersectionObserver" in window) {
    const spyObserver = new IntersectionObserver(
      function (entries) {
        if (window.scrollY < 180) {
          clearActiveNav();
          return;
        }
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      spyObserver.observe(section);
    });
  }

  /* 7. Gentle Scroll Reveal */
  const revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px 100px 0px", threshold: 0.01 }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* 8. Footer Year */
  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
