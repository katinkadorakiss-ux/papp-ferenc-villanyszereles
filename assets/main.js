document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initAccordion();
  initFadeIn();
  initCookieConsent();
  initQuoteForm();
  initReferenceGallery();
});

function initNavbar() {
  const nav = document.getElementById("navbar");
  const toggle = document.getElementById("mobileToggle");
  const menu = document.getElementById("mobileMenu");

  const closeMenu = () => {
    if (!toggle || !menu) return;
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menü megnyitása");
  };

  if (toggle && menu) {
    toggle.setAttribute("aria-controls", "mobileMenu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menü megnyitása");

    toggle.addEventListener("click", () => {
      const open = !menu.classList.contains("open");
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Menü bezárása" : "Menü megnyitása");
    });

    menu.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", event => {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
  }

  if (nav) {
    const updateNav = () => nav.classList.toggle("scrolled", window.scrollY > 12);
    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });
  }
}

function initAccordion() {
  document.querySelectorAll(".accordion-item").forEach((item, index) => {
    const button = item.querySelector(".accordion-trigger");
    const panel = item.querySelector(".accordion-content");
    if (!button || !panel) return;

    if (!panel.id) panel.id = `accordion-panel-${index + 1}`;
    button.setAttribute("aria-controls", panel.id);
    button.setAttribute("aria-expanded", String(item.classList.contains("open")));

    button.addEventListener("click", () => {
      const open = !item.classList.contains("open");
      item.classList.toggle("open", open);
      button.setAttribute("aria-expanded", String(open));
    });
  });
}

function initFadeIn() {
  const items = document.querySelectorAll(".fade-in");
  if (!items.length || !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(item => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  items.forEach(item => observer.observe(item));
}


let cookieModalPreviousFocus = null;

function openCookieSettings() {
  const modal = document.getElementById("cookieModal");
  if (!modal) return;

  cookieModalPreviousFocus = document.activeElement;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  const firstFocusable = modal.querySelector(
    'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
  );

  firstFocusable?.focus();
}

window.openCookieSettings = openCookieSettings;


function initCookieConsent() {
  const banner = document.getElementById("cookieBanner");
  const modal = document.getElementById("cookieModal");
  const analyticsCheckbox = document.getElementById("analyticsConsent");
  const consentKey = "cookieConsent";

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  window.gtag("consent", "default", {
    analytics_storage: "denied"
  });

  const hideBanner = () => { if (banner) banner.style.display = "none"; };
  const showBanner = () => { if (banner) banner.style.display = "block"; };
  const closeModal = () => {
  if (modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  if (cookieModalPreviousFocus instanceof HTMLElement) {
    cookieModalPreviousFocus.focus();
  }

  cookieModalPreviousFocus = null;
};

  function loadGA() {
    const GA_ID = "G-GQM37WRFD0";
    if (window.gaLoaded) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
    window.gaLoaded = true;
  }

  window.acceptAllCookies = function () {
    localStorage.setItem(consentKey, "all");
    if (analyticsCheckbox) analyticsCheckbox.checked = true;
    window.gtag("consent", "update", { analytics_storage: "granted" });
    loadGA();
    hideBanner();
    closeModal();
  };

  window.acceptNecessaryCookies = function () {
    localStorage.setItem(consentKey, "necessary");
    if (analyticsCheckbox) analyticsCheckbox.checked = false;
    window.gtag("consent", "update", { analytics_storage: "denied" });
    hideBanner();
    closeModal();
  };

  window.saveCookieSettings = function () {
    const analytics = Boolean(analyticsCheckbox && analyticsCheckbox.checked);
    localStorage.setItem(consentKey, analytics ? "all" : "necessary");
    window.gtag("consent", "update", { analytics_storage: analytics ? "granted" : "denied" });
    if (analytics) loadGA();
    hideBanner();
    closeModal();
  };

  let savedConsent = null;
  try {
    savedConsent = localStorage.getItem(consentKey);
  } catch (error) {
    
  }

  if (analyticsCheckbox) analyticsCheckbox.checked = savedConsent === "all";

  if (savedConsent === "all") {
    window.gtag("consent", "update", { analytics_storage: "granted" });
    loadGA();
    hideBanner();
  } else if (savedConsent === "necessary") {
    window.gtag("consent", "update", { analytics_storage: "denied" });
    hideBanner();
  } else {
    showBanner();
  }

  if (modal) {
    modal.setAttribute("aria-hidden", modal.classList.contains("open") ? "false" : "true");
    modal.addEventListener("click", event => {
      if (event.target === modal) closeModal();
    });
    modal.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
    return;
  }

  if (event.key !== "Tab") return;

  const focusableElements = modal.querySelectorAll(
    'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
  );

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  if (!firstElement || !lastElement) return;

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
});
  }
}

function initQuoteForm() {
  const form = document.getElementById("quoteForm");
  if (!form) return;

  const submitBtn = document.getElementById("submitBtn");
  const success = document.getElementById("successMessage");
  const error = document.getElementById("errorMessage");

  if (success) success.setAttribute("role", "status");
  if (error) error.setAttribute("role", "alert");

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (success) success.style.display = "none";
    if (error) error.style.display = "none";

    const privacyAcknowledged = document.getElementById("privacyAcknowledged");
    const termsAccepted = document.getElementById("termsAccepted");
    if ((privacyAcknowledged && !privacyAcknowledged.checked) || (termsAccepted && !termsAccepted.checked)) {
      if (error) {
        error.textContent = "Kérjük, olvassa el az adatkezelési tájékoztatót, és fogadja el az ÁSZF-et.";
        error.style.display = "block";
      }
      return;
    }

    const honeypot = form.querySelector('input[name="_gotcha"]');
    if (honeypot && honeypot.value.trim() !== "") return;

    const formData = new FormData(form);
    const originalLabel = submitBtn ? submitBtn.textContent : "";

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Küldés...";
    }

    try {
      const response = await fetch("https://formspree.io/f/xqedvgrn", {
        method: "POST",
        body: formData,
        headers: { "Accept": "application/json" }
      });

      if (!response.ok) throw new Error(`Form submission failed: ${response.status}`);

      form.reset();
      if (success) {
        success.style.display = "block";
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      if (
  localStorage.getItem("cookieConsent") === "all" &&
  typeof window.gtag === "function"
) {
  window.gtag("event", "generate_lead", {
    form_name: "ajanlatkeres"
  });
}
    } catch (submissionError) {
      if (error) {
        error.textContent = "Hiba történt az elküldés során. Kérjük, próbálja újra, vagy hívjon minket telefonon.";
        error.style.display = "block";
        error.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel || "Kérem az ajánlatot";
      }
    }
  });
}


function initReferenceGallery() {
  const categories = document.getElementById("referenceCategories");
  const panel = document.getElementById("referenceGalleryPanel");
  const title = document.getElementById("referenceGalleryTitle");
  const photoGrid = document.getElementById("referencePhotoGrid");
  const back = document.getElementById("referenceBack");
  const lightbox = document.getElementById("referenceLightbox");
  if (!categories || !panel || !photoGrid) return;

  const galleries = {
    elosztok: {
      title: "Lakáselosztók és védelem",
      photos: [
        ["elosztok-es-vedelem/kesz_eloszto_01.webp", "Lakáselosztó – elkészült munka"],
        ["elosztok-es-vedelem/kesz_eloszto_02.webp", "Lakáselosztó – elkészült munka"],
        ["elosztok-es-vedelem/kesz_eloszto_03.webp", "Lakáselosztó – elkészült munka"],
        ["elosztok-es-vedelem/kesz_eloszto_belulrol_01.webp", "Elosztótábla - belső kialakítása"],
        ["elosztok-es-vedelem/kesz_eloszto_leegett.webp", "Elosztótábla - belső kialakítás"],
        ["elosztok-es-vedelem/eloszto_javitas_02.webp", "Elosztótábla - javítás előtt"],
        ["elosztok-es-vedelem/takolt_eloszto.webp", "Régi elosztótábla - javítás előtt"],
        ["elosztok-es-vedelem/takolt_eloszto_02.webp", "Régi elosztótábla - javítás előtt"],
        ["elosztok-es-vedelem/takolt_eloszto_egyben.webp", "Lakáselosztó - javítás előtt"],
        ["elosztok-es-vedelem/regi_eloszto.webp", "Régi lakáselosztó"],
        ["elosztok-es-vedelem/regi_eloszto_02.webp", "Régi elosztótábla"],
        ["elosztok-es-vedelem/regi_modi_eloszto.webp", "Régebbi típusú elosztó"],
        ["elosztok-es-vedelem/regi_mosi_eloszto_01.webp", "Régebbi elosztótábla - javítás előtt"],
        ["elosztok-es-vedelem/regebbi_eloszto.webp", "Korábbi elosztókialakítás"],
        ["elosztok-es-vedelem/elavult_eloszto.webp", "Elavult elektromos elosztó"],
        ["elosztok-es-vedelem/elavult_eloszto_02.webp", "Elavult elosztótábla – belső kialakítás"],
        ["elosztok-es-vedelem/oskovulet_eloszto.webp", "Régi elosztótábla – belső kialakítás"],
        ["elosztok-es-vedelem/rossz_eloszto.webp", "Korábbi elosztó - zsúfolt kialakítás"],
        ["elosztok-es-vedelem/rossz_eloszto_01.webp", "Régebbi elosztótábla – belső kialakítás"],
        ["elosztok-es-vedelem/kulso_elavult.webp","Kültéri elosztó – átláthatatlan kialakítás"],
        ["elosztok-es-vedelem/kezdeti_eloszto.webp", "Elosztótábla - javítás előtt"],
      ]
    },
    szerelvenyezes: {
      title: "Szerelvényezés",
      photos: [
        ["szerelvenyezes/dugaszoloaljzat_01.webp", "Bekötetlen kábel aljzatban - szerelés előtt"],
        ["szerelvenyezes/led_kesz.webp", "LED-világítás – felszerelés után"],
        ["szerelvenyezes/led_kesz_02.webp", "LED-világítás – felszerelés után"],
        ["szerelvenyezes/lampa_csatorna.webp", "Lámpa - felszerelés után"],
        ["szerelvenyezes/lampa_pacival.webp", "Lámpatest – felszerelés után"],
      ]
    },
    halozat: {
      title: "Hálózatfelújítás",
      photos: [
        ["halozatfelujitas/begyurt_kabelek.webp", "Régi vezetékek"],  
        ["halozatfelujitas/begyurt_kabelek_02.webp", "Régi vezetékek"],
        ["halozatfelujitas/leegett_kabel.webp", "Leégett elektromos vezeték"],
        ["halozatfelujitas/leegett_kabel_01.webp", "Leégett elektromos vezeték"],
        ["halozatfelujitas/leegett_kabel_02.webp", "Leégett kábel – javítás előtt"],
        ["halozatfelujitas/eloszto_vezetekek.webp", "Elektromos vezetékek az elosztóban"],
        ["halozatfelujitas/eloszto_javitas kozben_01.webp", "Elosztó - javítás közben"]
      ]
    }
  };

  const openCategory = key => {
    const gallery = galleries[key];
    if (!gallery) return;
    title.textContent = gallery.title;
    photoGrid.replaceChildren();
    gallery.photos.forEach(([filename, caption]) => {
      const figure = document.createElement("figure");
      figure.className = "reference-photo";
      const button = document.createElement("button");
      button.className = "reference-photo-button";
      button.type = "button";
      button.setAttribute("aria-label", `${caption} – nagyítás`);
      const img = document.createElement("img");
      img.src = `referenciak/kepek/${filename.split("/").map(encodeURIComponent).join("/")}`;
      img.alt = caption;
      img.loading = "lazy";
      img.addEventListener("error", () => figure.remove(), { once: true });
      button.appendChild(img);
      button.addEventListener("click", () => {
        if (!lightbox) return;
        const largeImage = lightbox.querySelector("img");
        largeImage.src = img.src;
        largeImage.alt = img.alt;
        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
      });
      const figcaption = document.createElement("figcaption");
      figcaption.textContent = caption;
      figure.append(button, figcaption);
      photoGrid.appendChild(figure);
    });
    categories.hidden = true;
    panel.hidden = false;
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  categories.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => openCategory(button.dataset.category));
  });
  back?.addEventListener("click", () => {
    panel.hidden = true;
    categories.hidden = false;
    categories.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  if (lightbox) {
    const close = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      lightbox.querySelector("img").src = "";
    };
    lightbox.querySelector(".reference-lightbox-close")?.addEventListener("click", close);
    lightbox.addEventListener("click", event => { if (event.target === lightbox) close(); });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && lightbox.classList.contains("open")) close();
    });
  }
}
