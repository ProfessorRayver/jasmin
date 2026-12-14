(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Sticky nav shadow ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("nav-menu");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  }
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    // small stagger for siblings in grids
    reveals.forEach((el) => {
      const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal"));
      const i = siblings.indexOf(el);
      if (siblings.length > 1 && i > 0 && !el.classList.contains("reveal--delay")) {
        el.style.transitionDelay = Math.min(i, 5) * 80 + "ms";
      }
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Active nav link ---------- */
  const links = Array.from(document.querySelectorAll(".nav__menu a[href^='#']"));
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Certificate modal ---------- */
  const modal = document.getElementById("modal");
  const modalTitle = modal.querySelector(".modal__title");
  const modalContent = modal.querySelector(".modal__content");
  const modalOpen = modal.querySelector(".modal__open");
  let lastFocus = null;

  function openModal({ title, image, pdf }) {
    lastFocus = document.activeElement;
    modalTitle.textContent = title;
    modalContent.innerHTML = "";
    const src = image || pdf;
    if (image) {
      const img = document.createElement("img");
      img.src = image;
      img.alt = title + " certificate";
      modalContent.appendChild(img);
    } else {
      const frame = document.createElement("iframe");
      frame.src = pdf + "#view=FitH&toolbar=0";
      frame.title = title + " certificate (PDF)";
      modalContent.appendChild(frame);
    }
    modalOpen.href = src;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal__close").focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    modalContent.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll("[data-modal-image], [data-modal-pdf]").forEach((btn) => {
    btn.addEventListener("click", () => {
      // phones can't render PDFs inside an iframe, so open them directly
      if (btn.dataset.modalPdf && window.matchMedia("(max-width: 860px)").matches) {
        window.open(btn.dataset.modalPdf, "_blank", "noopener");
        return;
      }
      openModal({
        title: btn.dataset.modalTitle,
        image: btn.dataset.modalImage,
        pdf: btn.dataset.modalPdf,
      });
    });
  });
  modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      if (menu.classList.contains("is-open")) setMenu(false);
    }
    // keep focus inside the modal
    if (e.key === "Tab" && !modal.hidden) {
      const focusables = modal.querySelectorAll("a[href], button, iframe");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Copy email ---------- */
  const toast = document.querySelector(".toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-on"), 2200);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast("Email copied. Talk soon!");
    });
  });

  /* ---------- Year ---------- */
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
