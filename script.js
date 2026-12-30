// Keep personal contact information here; the rest of the portfolio works without a backend.
const CONTACT_EMAIL = "";

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const backToTop = document.querySelector(".back-to-top");
const profilePhoto = document.querySelector(".profile-photo");
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

// Reveal the original portrait once the browser has loaded it.
if (profilePhoto instanceof HTMLImageElement) {
  const revealPortrait = () => {
    if (profilePhoto.naturalWidth > 0) {
      profilePhoto.classList.add("is-loaded");
    }
  };
  profilePhoto.addEventListener("load", revealPortrait);
  revealPortrait();
}

// Collapse the mobile navigation after a section is selected.
if (menuToggle instanceof HTMLButtonElement && navLinks instanceof HTMLElement) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
    navLinks.classList.toggle("is-open", !isExpanded);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      navLinks.classList.remove("is-open");
    }
  });
}

// Reveal sections as they enter view, and keep them visible when motion is reduced.
const revealItems = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Type the role once on page load; leave the complete label intact for reduced-motion users.
const typedRole = document.querySelector(".typed-text");
if (typedRole instanceof HTMLElement && !prefersReducedMotion) {
  const roleText = typedRole.textContent ?? "";
  let character = 0;
  typedRole.textContent = "";
  window.setTimeout(() => {
    const typingTimer = window.setInterval(() => {
      character += 1;
      typedRole.textContent = roleText.slice(0, character);
      if (character >= roleText.length) {
        window.clearInterval(typingTimer);
      }
    }, 65);
  }, 220);
}

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Keep the back-to-top control out of the way until the visitor scrolls down.
const updateBackToTop = () => {
  backToTop?.classList.toggle("is-visible", window.scrollY > 480);
};

window.addEventListener("scroll", updateBackToTop, { passive: true });
updateBackToTop();

const year = document.querySelector("#current-year");
if (year) {
  year.textContent = String(new Date().getFullYear());
}

// Validate locally and open a pre-filled email draft once a recipient is configured.
if (form instanceof HTMLFormElement && formStatus instanceof HTMLElement) {
  const fields = [
    {
      input: form.elements.namedItem("name"),
      error: document.querySelector("#name-error"),
      label: "Name",
      valid: (value) => value.trim().length >= 2,
      message: "Please enter at least 2 characters.",
    },
    {
      input: form.elements.namedItem("email"),
      error: document.querySelector("#email-error"),
      label: "Email",
      valid: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
      message: "Please enter a valid email address.",
    },
    {
      input: form.elements.namedItem("message"),
      error: document.querySelector("#message-error"),
      label: "Message",
      valid: (value) => value.trim().length >= 10,
      message: "Please enter at least 10 characters.",
    },
  ];

  fields.forEach(({ input, error }) => {
    if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) {
      input.addEventListener("input", () => {
        input.removeAttribute("aria-invalid");
        if (error instanceof HTMLElement) {
          error.textContent = "";
        }
        formStatus.textContent = "";
      });
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "";
    let firstInvalidField = null;
    let isValid = true;

    fields.forEach(({ input, error, label, valid, message }) => {
      if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) {
        return;
      }

      const fieldIsValid = valid(input.value);
      input.setAttribute("aria-invalid", String(!fieldIsValid));
      if (error instanceof HTMLElement) {
        error.textContent = fieldIsValid ? "" : message;
      }
      if (!fieldIsValid) {
        isValid = false;
        firstInvalidField ??= { input, label };
      }
    });

    if (!isValid) {
      formStatus.textContent = "Please check the highlighted fields.";
      firstInvalidField?.input.focus();
      return;
    }

    const name = form.elements.namedItem("name").value.trim();
    const sender = form.elements.namedItem("email").value.trim();
    const message = form.elements.namedItem("message").value.trim();
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${sender}`);

    if (CONTACT_EMAIL.trim()) {
      window.location.href = `mailto:${encodeURIComponent(CONTACT_EMAIL.trim())}?subject=${subject}&body=${body}`;
      formStatus.textContent = "Your email app is ready with the message. Please review and send it there.";
    } else {
      formStatus.textContent = "Your message is valid. Add your email address to CONTACT_EMAIL in script.js to enable delivery.";
    }
  });
}
