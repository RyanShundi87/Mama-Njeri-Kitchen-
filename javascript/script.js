document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("reservationForm");
  const feedback = document.getElementById("formFeedback");
  const submitBtn = document.getElementById("submitBtn");
  const dateInput = document.getElementById("date");
  const mealSelect = document.getElementById("meal");
  const offerReserveBtn = document.getElementById("offerReserveBtn");
  const reservationModal = document.getElementById("reservationModal");
  const reservationModalMessage = document.getElementById("reservationModalMessage");
  const reservationModalClose = document.getElementById("reservationModalClose");
  const reservationModalBar = document.getElementById("reservationModalBar");
  const MODAL_DURATION_MS = 5500;
  let modalTimer = null;
  let modalRemainingMs = MODAL_DURATION_MS;
  let modalStartedAt = 0;

  function closeSuccessModal() {
    if (!reservationModal) return;
    reservationModal.classList.remove("open");
    reservationModal.setAttribute("aria-hidden", "true");
    if (modalTimer) {
      clearTimeout(modalTimer);
      modalTimer = null;
    }
  }

  function showSuccessModal(message) {
    if (!reservationModal || !reservationModalMessage) return;
    if (modalTimer) {
      clearTimeout(modalTimer);
      modalTimer = null;
    }

    reservationModalMessage.textContent = message;
    reservationModal.classList.remove("open");
    if (reservationModalBar) {
      reservationModalBar.style.animation = "none";
      void reservationModalBar.offsetWidth;
      reservationModalBar.style.animation = "";
    }

    reservationModal.classList.add("open");
    reservationModal.setAttribute("aria-hidden", "false");
    modalRemainingMs = MODAL_DURATION_MS;
    modalStartedAt = Date.now();
    modalTimer = setTimeout(closeSuccessModal, modalRemainingMs);
  }

  if (reservationModal) {
    reservationModal.addEventListener("mouseenter", function () {
      if (!modalTimer) return;
      clearTimeout(modalTimer);
      modalTimer = null;
      const elapsed = Date.now() - modalStartedAt;
      modalRemainingMs = Math.max(800, modalRemainingMs - elapsed);
    });

    reservationModal.addEventListener("mouseleave", function () {
      if (!reservationModal.classList.contains("open") || modalTimer) return;
      modalStartedAt = Date.now();
      modalTimer = setTimeout(closeSuccessModal, modalRemainingMs);
    });
  }

  if (reservationModalClose) {
    reservationModalClose.addEventListener("click", closeSuccessModal);
  }

  // Sets the minimum reservation date to today
  function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  if (dateInput) {
    dateInput.min = getTodayISO();
  }

  // Will Point the footer to PHP link to XAMPP Apache if html/index.html was opened directly from disk or Live Server
  if (
    window.location.protocol === "file:" ||
    (window.location.port !== "" && window.location.port !== "80" && window.location.port !== "443")
  ) {
    document.querySelectorAll('a[href="../php/view_reservations.php"]').forEach(function (link) {
      link.href = "http://localhost/Mama-Njeri-Kitchen/php/view_reservations.php";
    });
  }

  // Pre-select Family Weekend Combo when clicking "Reserve Now" on the special offer
  if (offerReserveBtn && mealSelect) {
    offerReserveBtn.addEventListener("click", function () {
      mealSelect.value = offerReserveBtn.getAttribute("data-meal") || "Family Weekend Combo";
    });
  }

  // Displays the status message if redirected from standard PHP form submission
  const params = new URLSearchParams(window.location.search);
  if (params.get("status") === "success") {
    showFeedback(
      "success",
      params.get("msg") || "Asante! Your reservation has been saved successfully."
    );
    window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
  } else if (params.get("status") === "error") {
    showFeedback(
      "error",
      params.get("msg") || "Please check the reservation details and try again."
    );
    window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
  }

  function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);
    if (input) {
      if (message) {
        input.classList.add("input-invalid");
        input.setAttribute("aria-invalid", "true");
      } else {
        input.classList.remove("input-invalid");
        input.removeAttribute("aria-invalid");
      }
    }
    if (errorEl) {
      errorEl.textContent = message || "";
    }
  }

  function showFeedback(type, message) {
    if (type === "success") {
      clearFeedback();
      showSuccessModal(message);
      return;
    }
    if (!feedback) return;
    feedback.className = `form-feedback visible ${type}`;
    feedback.textContent = message;
  }

  function clearFeedback() {
    if (!feedback) return;
    feedback.className = "form-feedback";
    feedback.textContent = "";
  }

  function validateField(fieldId) {
    const input = document.getElementById(fieldId);
    if (!input) return true;
    const value = input.value.trim();

    switch (fieldId) {
      case "name": {
        if (!value) {
          setFieldError("name", "Please enter your full name.");
          return false;
        }
        if (value.length < 2 || value.length > 120) {
          setFieldError("name", "Full name must be between 2 and 120 characters.");
          return false;
        }
        if (!/^[A-Za-zÀ-ÖØ-öø-ÿ' .-]+$/.test(value)) {
          setFieldError("name", "Full name should contain letters and spaces only.");
          return false;
        }
        setFieldError("name", "");
        return true;
      }

      case "email": {
        if (!value) {
          setFieldError("email", "Please enter your email address.");
          return false;
        }
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailPattern.test(value)) {
          setFieldError("email", "Please enter a valid email address (e.g., name@example.com).");
          return false;
        }
        setFieldError("email", "");
        return true;
      }

      case "phone": {
        if (!value) {
          setFieldError("phone", "Please enter your telephone number.");
          return false;
        }
        const digitsOnly = value.replace(/[\s().-]+/g, "");
        const phonePattern = /^\+?\d{7,15}$/;
        if (!phonePattern.test(digitsOnly)) {
          setFieldError("phone", "Enter a valid phone number (e.g., 0712 345 678 or +254712345678).");
          return false;
        }
        setFieldError("phone", "");
        return true;
      }

      case "date": {
        if (!value) {
          setFieldError("date", "Please select a reservation date.");
          return false;
        }
        const today = getTodayISO();
        if (value < today) {
          setFieldError("date", "Reservation date cannot be in the past.");
          return false;
        }
        setFieldError("date", "");
        return true;
      }

      case "guests": {
        if (!value) {
          setFieldError("guests", "Please specify the number of guests.");
          return false;
        }
        const count = Number(value);
        if (!Number.isInteger(count) || count < 1 || count > 30) {
          setFieldError("guests", "Number of guests must be a whole number between 1 and 30.");
          return false;
        }
        setFieldError("guests", "");
        return true;
      }

      case "requests": {
        if (value.length > 500) {
          setFieldError("requests", "Special requests must not exceed 500 characters.");
          return false;
        }
        setFieldError("requests", "");
        return true;
      }

      default:
        return true;
    }
  }

  const trackedFields = ["name", "email", "phone", "date", "guests", "requests"];
  trackedFields.forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("blur", function () {
      validateField(id);
    });
    el.addEventListener("input", function () {
      if (el.classList.contains("input-invalid")) {
        validateField(id);
      }
    });
  });

  if (form) {
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      clearFeedback();

      let firstInvalid = null;
      let isFormValid = true;

      trackedFields.forEach(function (id) {
        const valid = validateField(id);
        if (!valid && !firstInvalid) {
          firstInvalid = document.getElementById(id);
        }
        if (!valid) {
          isFormValid = false;
        }
      });

      if (!isFormValid) {
        showFeedback("error", "Please correct the highlighted fields before submitting.");
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }


      const isDirectFileOrPreview =
        window.location.protocol === "file:" ||
        (window.location.port !== "" && window.location.port !== "80" && window.location.port !== "443");
      const endpoint = isDirectFileOrPreview
        ? "http://localhost/Mama-Njeri-Kitchen/php/reserve.php"
        : form.getAttribute("action");

      const formData = new FormData(form);
      const originalText = submitBtn ? submitBtn.textContent : "Submit Reservation";

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Saving Reservation...";
        }

        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Accept: "application/json"
          },
          body: formData
        });

        const result = await response.json();

        if (response.ok && result.success) {
          showFeedback("success", result.message);
          form.reset();
          if (dateInput) {
            dateInput.min = getTodayISO();
          }
          document.getElementById("guests").value = "2";
        } else {
          if (result.errors && typeof result.errors === "object") {
            Object.keys(result.errors).forEach(function (fieldKey) {
              setFieldError(fieldKey, result.errors[fieldKey]);
            });
          }
          showFeedback(
            "error",
            result.message || "Unable to save your reservation right now. Please try again."
          );
        }
      } catch (err) {
        showFeedback(
          "error",
          "Could not reach the PHP server. Please ensure XAMPP (Apache and MySQL) is running and open the site via http://localhost/Mama-Njeri-Kitchen/."
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  }

  // Gallery Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  document.querySelectorAll(".gallery-item").forEach(function (item) {
    item.addEventListener("click", function () {
      const img = item.querySelector("img");
      const caption = item.querySelector(".gallery-caption");
      if (!img || !lightbox) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = caption ? caption.textContent : img.alt;
      lightbox.classList.add("open");
    });
  });

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightboxImg.src = "";
  }

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (lightbox && lightbox.classList.contains("open")) {
        closeLightbox();
      }
      if (reservationModal && reservationModal.classList.contains("open")) {
        closeSuccessModal();
      }
    }
  });

  // Highlight active navigation link on scroll
  const navLinks = document.querySelectorAll('nav a[href^="#"]');
  const sections = Array.from(navLinks)
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let currentId = "home";
    sections.forEach(function (sec) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();
});
