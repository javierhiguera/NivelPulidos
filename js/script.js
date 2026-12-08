/* ===== MENÚ ===== */
const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.nav nav');

menuToggle?.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
    menuToggle.classList.toggle('active');
});

/* ===== DESPLEGABLES PERSONALIZADOS (FORMULARIO) - OPTIMIZADO ===== */
document.querySelectorAll('.custom-select').forEach(customSelect => {
    const trigger = customSelect.querySelector('.custom-select-trigger');
    const options = customSelect.querySelectorAll('.custom-option');
    const hiddenInput = customSelect.querySelector('input[type="hidden"]');
    const selectedText = trigger.querySelector('.selected-text');

    // ABRIR/CERRAR al hacer clic en el trigger
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Cerrar otros dropdowns abiertos
        document.querySelectorAll('.custom-select.open').forEach(select => {
            if (select !== customSelect) {
                select.classList.remove('open');
                select.querySelector('.custom-select-trigger').setAttribute('aria-expanded', 'false');
            }
        });
        
        // Toggle del actual
        const isOpen = customSelect.classList.toggle('open');
        trigger.setAttribute('aria-expanded', isOpen);
    });

    // SELECCIONAR opción
    options.forEach(option => {
        option.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Cambiar texto visual y color
            selectedText.textContent = option.textContent;
            selectedText.style.color = '#ffffff';
            
            // Guardar valor real en el input oculto
            hiddenInput.value = option.dataset.value;
            
            // Marcar clase seleccionada
            options.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            
            // CERRAR INMEDIATAMENTE EL CONTENEDOR
            customSelect.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
            
            // Forzar pérdida de foco para evitar estados "active" fantasmas
            trigger.blur();
        });
    });
});

// Cerrar al hacer clic fuera de los desplegables
document.addEventListener('click', (e) => {
    if (!e.target.closest('.custom-select')) {
        document.querySelectorAll('.custom-select.open').forEach(select => {
            select.classList.remove('open');
            const trigger = select.querySelector('.custom-select-trigger');
            if (trigger) {
                trigger.setAttribute('aria-expanded', 'false');
            }
        });
    }
});

/* ===== FORMULARIO WHATSAPP ===== */
document.querySelectorAll("#custom-superficie .custom-option").forEach((opt) =>
  opt.addEventListener("click", () =>
    document.querySelector("#custom-superficie")?.classList.remove("invalid")
  )
);

const form = document.querySelector("#quote-form");

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  const getValue = (selector) =>
    document.querySelector(selector)?.value.trim() || "";

  const nombre = getValue("#nombre");
  const telefono = getValue("#telefono");
  const localidad = getValue("#localidad");
  const superficie = getValue("#superficie");
  const servicio = getValue("#servicio");
  const metros = getValue("#metros");
  const descripcion = getValue("#descripcion");

  // El campo oculto no se valida solo: avisamos si falta la superficie
  if (!superficie) {
    const box = document.querySelector("#custom-superficie");
    box?.classList.add("invalid");
    box?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const datos = [
    `Nombre: ${nombre}`,
    `Teléfono: ${telefono}`,
    localidad && `Localidad: ${localidad}`,
    `Superficie: ${superficie}`,
    servicio && `Servicio: ${servicio}`,
    metros && `Metros cuadrados aproximados: ${metros}`,
  ].filter(Boolean).join("\n");

  const mensaje =
`Hola

Vengo de la página de Nivel Pulidos porque me encuentro interesado/a en renovar la imagen de mi piso.

¿Me pueden brindar asesoramiento y presupuesto?

${datos}${descripcion ? `\n\nDescripción:\n${descripcion}` : ""}`;

  const url =
    "https://wa.me/541125712689?text=" +
    encodeURIComponent(mensaje);

  window.open(url, "_blank");
});

/* ===== COMPARADORES (ANTES/DESPUÉS) ===== */
document.querySelectorAll("[data-comparison]").forEach((comparison) => {
  const before = comparison.querySelector(".comparison-before");
  const divider = comparison.querySelector(".comparison-divider");
  const handle = comparison.querySelector(".comparison-handle");
  const control = comparison.querySelector(".comparison-control");

  let position = 50;
  let dragging = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let horizontalConfirmed = false;

  function updateComparison(value) {
    position = Math.max(0, Math.min(100, Number(value)));
    const right = 100 - position;
    before.style.clipPath = `inset(0 ${right}% 0 0)`;
    before.style.webkitClipPath = `inset(0 ${right}% 0 0)`;
    divider.style.left = position + "%";
    handle.style.left = position + "%";
  }

  function positionFromEvent(event) {
    const rect = comparison.getBoundingClientRect();
    return ((event.clientX - rect.left) / rect.width) * 100;
  }

  comparison.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse") return;
    dragging = true;
    pointerId = event.pointerId;
    comparison.setPointerCapture?.(event.pointerId);
    updateComparison(positionFromEvent(event));
    event.preventDefault();
  });

  comparison.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== pointerId) return;
    updateComparison(positionFromEvent(event));
  });

  comparison.addEventListener("pointerup", (event) => {
    if (event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = null;
  });

  comparison.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = null;
  });

  control.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    dragging = true;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    horizontalConfirmed = false;
    control.setPointerCapture?.(event.pointerId);
  });

  control.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== pointerId) return;

    const deltaX = Math.abs(event.clientX - startX);
    const deltaY = Math.abs(event.clientY - startY);

    if (!horizontalConfirmed && deltaY > deltaX && deltaY > 8) {
      dragging = false;
      control.releasePointerCapture?.(event.pointerId);
      pointerId = null;
      return;
    }

    if (!horizontalConfirmed && deltaX > deltaY && deltaX > 5) {
      horizontalConfirmed = true;
    }

    if (!horizontalConfirmed) return;

    updateComparison(positionFromEvent(event));
    event.preventDefault();
  }, { passive: false });

  function stopMobileComparison(event) {
    if (event.pointerId !== pointerId) return;
    dragging = false;
    horizontalConfirmed = false;
    control.releasePointerCapture?.(event.pointerId);
    pointerId = null;
  }

  control.addEventListener("pointerup", stopMobileComparison);
  control.addEventListener("pointercancel", stopMobileComparison);

  updateComparison(50);
});

/* ===== GALERÍA CON BOTONES LATERALES (WEB + MÓVIL) ===== */
const gallery = document.querySelector("#gallery-track");
const prevBtn = document.querySelector(".prev-btn");
const nextBtn = document.querySelector(".next-btn");

if (gallery && prevBtn && nextBtn) {
  function getCardWidth() {
    const card = gallery.querySelector(".gallery-card");
    if (!card) return 0;
    const gap = 18;
    return card.offsetWidth + gap;
  }

  function scrollGallery(direction) {
    const cardWidth = getCardWidth();
    if (cardWidth === 0) return;
    const maxScroll = gallery.scrollWidth - gallery.clientWidth;
    const target = gallery.scrollLeft + direction * cardWidth;
    gallery.scrollTo({
      left: Math.max(0, Math.min(target, maxScroll)),
      behavior: "smooth"
    });
  }

  prevBtn.addEventListener("click", () => scrollGallery(-1));
  nextBtn.addEventListener("click", () => scrollGallery(1));

  function updateButtons() {
    const maxScroll = gallery.scrollWidth - gallery.clientWidth;
    prevBtn.style.opacity = gallery.scrollLeft <= 1 ? "0.3" : "1";
    nextBtn.style.opacity = gallery.scrollLeft >= maxScroll - 1 ? "0.3" : "1";
  }

  gallery.addEventListener("scroll", updateButtons);
  window.addEventListener("resize", updateButtons);
  setTimeout(updateButtons, 200);

  let draggingGallery = false;
  let galleryPointerId = null;
  let galleryStartX = 0;
  let galleryStartY = 0;
  let galleryStartScroll = 0;
  let galleryHorizontal = false;

  gallery.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".comparison-control")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    draggingGallery = true;
    galleryPointerId = event.pointerId;
    galleryStartX = event.clientX;
    galleryStartY = event.clientY;
    galleryStartScroll = gallery.scrollLeft;
    galleryHorizontal = event.pointerType === "mouse";

    if (event.pointerType === "mouse") {
      gallery.setPointerCapture?.(event.pointerId);
    }
  });

  gallery.addEventListener("pointermove", (event) => {
    if (!draggingGallery || event.pointerId !== galleryPointerId) return;

    const deltaX = event.clientX - galleryStartX;
    const deltaY = event.clientY - galleryStartY;

    if (event.pointerType === "touch" && !galleryHorizontal) {
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);
      
      if (absY > absX && absY > 8) {
        draggingGallery = false;
        galleryPointerId = null;
        return;
      }
      if (absX > absY && absX > 8) {
        galleryHorizontal = true;
      }
    }

    if (!galleryHorizontal) return;

    gallery.scrollLeft = galleryStartScroll - deltaX;

    if (event.pointerType === "touch") {
      event.preventDefault();
    }
  }, { passive: false });

  function stopGalleryDrag(event) {
    if (event.pointerId !== galleryPointerId) return;
    draggingGallery = false;
    galleryHorizontal = false;
    if (event.pointerType === "mouse") {
      gallery.releasePointerCapture?.(event.pointerId);
    }
    galleryPointerId = null;
  }

  gallery.addEventListener("pointerup", stopGalleryDrag);
  gallery.addEventListener("pointercancel", stopGalleryDrag);
}

/* ===== BOTÓN VOLVER ARRIBA (Solo aparece al final de la página) ===== */
const backToTopBtn = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
    backToTopBtn.style.display = "flex";
  } else {
    backToTopBtn.style.display = "none";
  }
});

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});
