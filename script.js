(() => {
  const CONTACT_ENDPOINT =
    "https://xp99iv1194.execute-api.eu-north-1.amazonaws.com/contact";
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function initNavigation() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("primary-nav");
    const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));

    if (toggle && nav) {
      const closeMenu = () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      };

      toggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });

      navLinks.forEach((link) => {
        link.addEventListener("click", closeMenu);
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("is-open")) {
          closeMenu();
          toggle.focus();
        }
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 720 && nav.classList.contains("is-open")) {
          closeMenu();
        }
      });
    }

    const sectionIds = ["home", "about", "skills", "projects", "contact"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!("IntersectionObserver" in window) || sections.length === 0) return;

    const setActiveLink = (id) => {
      navLinks.forEach((link) => {
        const matches = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("is-active", matches);
        if (matches) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveLink(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  function initRevealAnimations() {
    const revealEls = Array.from(document.querySelectorAll(".reveal"));
    if (revealEls.length === 0) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("js-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -32px 0px",
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  function initArchitectureInspector() {
    const nodes = Array.from(document.querySelectorAll("[data-arch-node]"));
    const titleEl = document.getElementById("arch-detail-title");
    const textEl = document.getElementById("arch-detail-text");

    if (nodes.length === 0 || !titleEl || !textEl) return;

    nodes.forEach((node) => {
      node.addEventListener("click", () => {
        nodes.forEach((item) => item.classList.remove("is-selected"));
        node.classList.add("is-selected");
        titleEl.textContent = `${node.dataset.archTitle || ""}:`;
        textEl.textContent = node.dataset.archDetail || "";
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");
    const honeypotInput = document.getElementById("website");
    const submitBtn = document.getElementById("submit-btn");
    const btnLabel = submitBtn ? submitBtn.querySelector(".btn-label") : null;
    const statusEl = document.getElementById("form-status");

    const fieldErrors = {
      name: document.getElementById("name-error"),
      email: document.getElementById("email-error"),
      message: document.getElementById("message-error"),
    };

    let isSubmitting = false;

    function setStatus(text, type) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.classList.remove("is-success", "is-error", "is-pending");
      if (type) {
        statusEl.classList.add(type);
      }
    }

    function setFieldError(input, key, message) {
      const errorEl = fieldErrors[key];
      if (errorEl) {
        errorEl.textContent = message;
      }
      if (input) {
        if (message) {
          input.setAttribute("aria-invalid", "true");
        } else {
          input.removeAttribute("aria-invalid");
        }
      }
    }

    function clearAllFieldErrors() {
      setFieldError(nameInput, "name", "");
      setFieldError(emailInput, "email", "");
      setFieldError(messageInput, "message", "");
    }

    [
      [nameInput, "name"],
      [emailInput, "email"],
      [messageInput, "message"],
    ].forEach(([input, key]) => {
      if (!input) return;
      input.addEventListener("input", () => {
        setFieldError(input, key, "");
      });
    });

    function validateInputs() {
      clearAllFieldErrors();

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      let firstInvalid = null;

      if (!name) {
        setFieldError(nameInput, "name", "Please enter your name.");
        firstInvalid = firstInvalid || nameInput;
      }

      if (!email) {
        setFieldError(emailInput, "email", "Please enter your email address.");
        firstInvalid = firstInvalid || emailInput;
      } else if (!EMAIL_PATTERN.test(email)) {
        setFieldError(emailInput, "email", "Please enter a valid email address.");
        firstInvalid = firstInvalid || emailInput;
      }

      if (!message) {
        setFieldError(messageInput, "message", "Please enter a message.");
        firstInvalid = firstInvalid || messageInput;
      }

      if (firstInvalid) {
        setStatus("Please complete all highlighted fields before sending.", "is-error");
        firstInvalid.focus();
        return null;
      }

      return { name, email, message };
    }

    function setLoadingState(loading) {
      isSubmitting = loading;
      if (!submitBtn) return;
      submitBtn.disabled = loading;
      submitBtn.classList.toggle("is-loading", loading);
      submitBtn.setAttribute("aria-busy", String(loading));
      if (btnLabel) {
        btnLabel.textContent = loading ? "Sending..." : "Send Message";
      }
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (isSubmitting) return;

      // Client-side honeypot filter; pair with matching validation in CloudFolioContactFunction.
      if (honeypotInput && honeypotInput.value.trim() !== "") {
        clearAllFieldErrors();
        form.reset();
        setStatus("Submission blocked by spam protection.", "is-error");
        return;
      }

      const payload = validateInputs();
      if (!payload) return;

      setLoadingState(true);
      setStatus("Sending your message to AWS API Gateway...", "is-pending");

      try {
        const response = await fetch(CONTACT_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          let detail = "";
          try {
            const errorBody = await response.json();
            detail = errorBody.message || errorBody.error || "";
          } catch (_) {
            // Non-JSON or empty error payload.
          }
          const suffix = detail ? `: ${detail}` : "";
          setStatus(
            `Unable to send message (server returned ${response.status}${suffix}). Please try again or email ivybarchebo916@gmail.com.`,
            "is-error"
          );
          return;
        }

        clearAllFieldErrors();
        form.reset();
        setStatus("Thanks, message sent!", "is-success");
      } catch (error) {
        console.error("Contact API request failed:", error);
        setStatus(
          "Could not reach the contact service. Check your connection or email ivybarchebo916@gmail.com directly.",
          "is-error"
        );
      } finally {
        setLoadingState(false);
      }
    });
  }

  function init() {
    initNavigation();
    initRevealAnimations();
    initArchitectureInspector();
    initContactForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
