// =========================================================================
// LÓGICA PRINCIPAL - AURENA MINIMARKET (script.js)
// =========================================================================

const EXTENSIONES_IMAGEN = [".jfif", ".webp", ".jpg", ".jpeg", ".png", ".avif", ".gif"];

function attachSmartImageLoader(imgEl, rawPath, onSuccess, onExhausted) {
  if (!imgEl || !rawPath) {
    if (typeof onExhausted === "function") onExhausted();
    return;
  }

  const cleanPath = rawPath.trim();
  const extMatch = cleanPath.match(/(\.[a-z0-9]+)$/i);
  const candidates = [];

  if (extMatch) {
    const currentExt = extMatch[1].toLowerCase();
    const baseWithoutExt = cleanPath.slice(0, -currentExt.length);
    candidates.push(cleanPath);
    EXTENSIONES_IMAGEN.forEach((ext) => {
      const alt = `${baseWithoutExt}${ext}`;
      if (!candidates.includes(alt)) candidates.push(alt);
    });
  } else {
    EXTENSIONES_IMAGEN.forEach((ext) => candidates.push(`${cleanPath}${ext}`));
  }

  let idx = 0;
  imgEl.dataset.resolvedSrc = candidates[0];

  imgEl.onload = () => {
    if (typeof onSuccess === "function") onSuccess(imgEl.dataset.resolvedSrc);
  };

  imgEl.src = candidates[0];

  imgEl.onerror = () => {
    idx += 1;
    if (idx < candidates.length) {
      imgEl.dataset.resolvedSrc = candidates[idx];
      imgEl.src = candidates[idx];
    } else {
      imgEl.onerror = null;
      imgEl.onload = null;
      if (typeof onExhausted === "function") onExhausted();
    }
  };
}

document.addEventListener("DOMContentLoaded", () => {
  const categoryTabsEl = document.getElementById("category-tabs");
  const productsGridEl = document.getElementById("products-grid");
  const emptyStateEl = document.getElementById("empty-state");
  const resultsCountEl = document.getElementById("results-count");
  const catalogHeadingEl = document.getElementById("catalog-heading");

  const searchFormEl = document.getElementById("search-form");
  const searchInputEl = document.getElementById("search-input");
  const clearSearchBtnEl = document.getElementById("clear-search-btn");
  const sortSelectEl = document.getElementById("sort-select");
  const filterOffersBtnEl = document.getElementById("filter-offers-btn");
  const resetFiltersBtnEl = document.getElementById("reset-filters-btn");

  const openCartBtnEl = document.getElementById("open-cart-btn");
  const closeCartBtnEl = document.getElementById("close-cart-btn");
  const clearCartBtnEl = document.getElementById("clear-cart-btn");
  const cartDrawerEl = document.getElementById("cart-drawer");
  const cartBackdropEl = document.getElementById("cart-backdrop");
  const cartItemsEl = document.getElementById("cart-items");
  const cartCountEl = document.getElementById("cart-count");
  const cartSubtitleEl = document.getElementById("cart-subtitle");
  const headerCartTotalEl = document.getElementById("header-cart-total");
  const cartSubtotalEl = document.getElementById("cart-subtotal");
  const cartShippingEl = document.getElementById("cart-shipping");
  const cartTotalEl = document.getElementById("cart-total");
  const sendWhatsappBtnEl = document.getElementById("send-whatsapp-btn");

  const deliveryRadios = document.querySelectorAll('input[name="delivery-type"]');
  const addressFieldEl = document.getElementById("address-field");
  const customerAddressEl = document.getElementById("customer-address");
  const gmapIframeEl = document.getElementById("gmap_canvas");
  const mapWidgetTitleEl = document.getElementById("map-widget-title");
  const gmapsLinkEl = document.getElementById("gmaps-link");

  const lightboxEl = document.getElementById("image-lightbox");
  const lightboxBackdropEl = document.getElementById("lightbox-backdrop");
  const closeLightboxBtnEl = document.getElementById("close-lightbox-btn");
  const lightboxImgEl = document.getElementById("lightbox-img");
  const lightboxCaptionEl = document.getElementById("lightbox-caption");
  const zoomInBtnEl = document.getElementById("zoom-in-btn");
  const zoomOutBtnEl = document.getElementById("zoom-out-btn");
  const zoomResetBtnEl = document.getElementById("zoom-reset-btn");
  const zoomLevelLabelEl = document.getElementById("zoom-level-label");

  let activeCategory = "todos";
  let searchQuery = "";
  let onlyOffers = false;
  let sortBy = "destacados";
  let cart = JSON.parse(localStorage.getItem("aurena_cart_v2")) || [];
  let currentZoom = 1;

  function formatMoney(amount) {
    return `${TIENDA_CONFIG.moneda}${Number(amount).toLocaleString("es-CL")}`;
  }

  function getDiscountPercent(product) {
    if (!product.precioAnterior || product.precioAnterior <= product.precio) return 0;
    return Math.round(((product.precioAnterior - product.precio) / product.precioAnterior) * 100);
  }

  function updateLightboxZoom() {
    lightboxImgEl.style.transform = `scale(${currentZoom})`;
    lightboxImgEl.style.cursor = currentZoom > 1 ? "zoom-out" : "zoom-in";
    zoomLevelLabelEl.textContent = `${Math.round(currentZoom * 100)}%`;
  }

  function openLightbox(src, altText) {
    currentZoom = 1;
    lightboxImgEl.src = src;
    lightboxImgEl.alt = altText || "Imagen ampliada";
    lightboxCaptionEl.textContent = altText || "Vista ampliada";
    updateLightboxZoom();
    lightboxEl.classList.remove("hidden");
  }

  function closeLightbox() {
    currentZoom = 1;
    updateLightboxZoom();
    lightboxEl.classList.add("hidden");
  }

  function syncFavicon(resolvedSrc) {
    const faviconEl = document.getElementById("site-favicon");
    if (!faviconEl || !resolvedSrc) return;
    faviconEl.href = resolvedSrc;
  }

  function initBrandLogo() {
    const logoImgEl = document.getElementById("brand-logo-img");
    const fallbackTextEl = document.getElementById("brand-mark-fallback");
    const brandMarkEl = document.getElementById("brand-mark");
    if (!logoImgEl || !fallbackTextEl || !brandMarkEl) return;

    const logoPath = TIENDA_CONFIG.logo || "imagenes/logo.jfif";
    logoImgEl.alt = `Logo de ${TIENDA_CONFIG.nombre}`;

    attachSmartImageLoader(
      logoImgEl,
      logoPath,
      (resolvedSrc) => {
        logoImgEl.classList.remove("hidden");
        fallbackTextEl.classList.add("hidden");
        brandMarkEl.classList.add("has-custom-logo");
        syncFavicon(resolvedSrc);
      },
      () => {
        logoImgEl.classList.add("hidden");
        fallbackTextEl.textContent = (TIENDA_CONFIG.nombre || "A").charAt(0).toUpperCase();
        fallbackTextEl.classList.remove("hidden");
        brandMarkEl.classList.remove("has-custom-logo");
      }
    );
  }

  function initMapEmbed() {
    const hasCoords =
      Array.isArray(TIENDA_CONFIG.coordenadas) &&
      TIENDA_CONFIG.coordenadas.length === 2 &&
      TIENDA_CONFIG.coordenadas.every((n) => typeof n === "number" && !Number.isNaN(n));
    const coordsStr = hasCoords ? `${TIENDA_CONFIG.coordenadas[0]},${TIENDA_CONFIG.coordenadas[1]}` : "";
    const queryText = coordsStr || TIENDA_CONFIG.direccion || "-7.149145,-78.525138";
    const zoom = TIENDA_CONFIG.zoomMapa || 16;
    const titleText = `MINIMARKET ${TIENDA_CONFIG.nombre || "AURENA"}`;

    if (mapWidgetTitleEl) {
      mapWidgetTitleEl.textContent = titleText;
    }

    if (gmapIframeEl) {
      gmapIframeEl.title = titleText;
      gmapIframeEl.src = `https://maps.google.com/maps?hl=es&q=${encodeURIComponent(queryText)}&t=m&z=${zoom}&output=embed`;
    }

    if (gmapsLinkEl) {
      gmapsLinkEl.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryText)}`;
    }
  }

  function initStoreInfo() {
    initBrandLogo();
    initMapEmbed();
    document.getElementById("brand-name").textContent = TIENDA_CONFIG.nombre;
    document.getElementById("footer-brand").textContent = `${TIENDA_CONFIG.nombre} Minimarket`;
    document.getElementById("hero-slogan").textContent = TIENDA_CONFIG.eslogan;
    document.getElementById("topbar-address").textContent = TIENDA_CONFIG.direccion;
    document.getElementById("store-address").textContent = TIENDA_CONFIG.direccion;
    document.getElementById("free-shipping-banner").textContent =
      `Despacho gratis sobre ${formatMoney(TIENDA_CONFIG.envioGratisDesde)}`;
    document.getElementById("delivery-info").textContent =
      `Retiro sin costo o despacho a domicilio (${formatMoney(TIENDA_CONFIG.costoDelivery)}; gratis desde ${formatMoney(TIENDA_CONFIG.envioGratisDesde)}).`;

    const heroImg = document.querySelector(".hero-side-img");
    if (heroImg) {
      attachSmartImageLoader(heroImg, heroImg.dataset.smartSrc || heroImg.getAttribute("src"));
      heroImg.closest(".hero-side-card")?.addEventListener("click", () => {
        openLightbox(heroImg.dataset.resolvedSrc || heroImg.src, heroImg.alt);
      });
    }

    const apertura = `${String(TIENDA_CONFIG.horarioApertura).padStart(2, "0")}:00`;
    const cierre = `${String(TIENDA_CONFIG.horarioCierre).padStart(2, "0")}:00`;
    document.getElementById("store-hours").textContent = `Lunes a Domingo: ${apertura} a ${cierre} hrs`;

    const nowHour = new Date().getHours();
    const isOpen = nowHour >= TIENDA_CONFIG.horarioApertura && nowHour < TIENDA_CONFIG.horarioCierre;
    const statusBadge = document.getElementById("store-status");
    const statusText = document.getElementById("status-text");

    if (isOpen) {
      statusBadge.classList.remove("closed");
      statusText.textContent = `Abierto · Cierra a las ${cierre}`;
    } else {
      statusBadge.classList.add("closed");
      statusText.textContent = `Cerrado · Abre a las ${apertura}`;
    }
  }

  function renderCategories() {
    categoryTabsEl.innerHTML = CATEGORIAS_AURENA.map(
      (cat) => `
      <button
        type="button"
        class="cat-btn ${cat.id === activeCategory ? "active" : ""}"
        data-category="${cat.id}"
      >
        <span>${cat.icono}</span>
        <span>${cat.nombre}</span>
      </button>
    `
    ).join("");
  }

  function getFilteredAndSortedProducts() {
    const query = searchQuery.toLowerCase();

    const filtered = PRODUCTOS_AURENA.filter((prod) => {
      if (!prod.disponible) return false;
      const matchCat = activeCategory === "todos" || prod.categoria === activeCategory;
      const matchOffer = !onlyOffers || getDiscountPercent(prod) > 0;
      const matchQuery =
        !query ||
        prod.nombre.toLowerCase().includes(query) ||
        (prod.marca && prod.marca.toLowerCase().includes(query)) ||
        prod.categoria.toLowerCase().includes(query);
      return matchCat && matchOffer && matchQuery;
    });

    if (sortBy === "precio-asc") {
      filtered.sort((a, b) => a.precio - b.precio);
    } else if (sortBy === "precio-desc") {
      filtered.sort((a, b) => b.precio - a.precio);
    } else if (sortBy === "nombre-asc") {
      filtered.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    } else {
      filtered.sort((a, b) => Number(Boolean(b.destacado)) - Number(Boolean(a.destacado)));
    }

    return filtered;
  }

  function renderCatalog() {
    const list = getFilteredAndSortedProducts();

    const activeCatObj = CATEGORIAS_AURENA.find((c) => c.id === activeCategory);
    const baseTitle = activeCatObj ? activeCatObj.nombre : "Catálogo";
    catalogHeadingEl.textContent = onlyOffers ? `${baseTitle} · Ofertas` : baseTitle;
    resultsCountEl.textContent = `Mostrando ${list.length} ${list.length === 1 ? "producto" : "productos"}`;

    productsGridEl.innerHTML = "";

    if (list.length === 0) {
      emptyStateEl.classList.remove("hidden");
      return;
    }

    emptyStateEl.classList.add("hidden");

    list.forEach((product) => {
      const discount = getDiscountPercent(product);
      const card = document.createElement("article");
      card.className = "product-card";

      card.innerHTML = `
        ${discount > 0 ? `<span class="discount-pill">-${discount}%</span>` : ""}
        <div>
          <div class="product-media" title="Pasa el cursor para zoom o haz clic para ampliar">
            <img alt="${product.nombre}" loading="lazy" />
          </div>
          <span class="product-brand">${product.marca || product.categoria}</span>
          <h3 class="product-name">${product.nombre}</h3>
          <p class="product-unit">${product.unidad}</p>
        </div>
        <div>
          <div class="product-price-block">
            ${discount > 0 ? `<span class="price-was">${formatMoney(product.precioAnterior)}</span>` : ""}
            <span class="price-now">${formatMoney(product.precio)}</span>
          </div>
          <button type="button" class="add-product-btn" data-id="${product.id}">
            Agregar al carrito
          </button>
        </div>
      `;

      const mediaWrap = card.querySelector(".product-media");
      const imgEl = card.querySelector("img");
      attachSmartImageLoader(imgEl, product.imagen);

      mediaWrap.addEventListener("mousemove", (ev) => {
        const rect = mediaWrap.getBoundingClientRect();
        const x = ((ev.clientX - rect.left) / rect.width) * 100;
        const y = ((ev.clientY - rect.top) / rect.height) * 100;
        imgEl.style.setProperty("--zoom-origin", `${x.toFixed(1)}% ${y.toFixed(1)}%`);
      });

      mediaWrap.addEventListener("mouseleave", () => {
        imgEl.style.setProperty("--zoom-origin", "50% 50%");
      });

      mediaWrap.addEventListener("click", () => {
        openLightbox(imgEl.dataset.resolvedSrc || imgEl.src, `${product.nombre} · ${product.unidad}`);
      });

      productsGridEl.appendChild(card);
    });
  }

  function addToCart(productId) {
    const product = PRODUCTOS_AURENA.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: product.id,
        nombre: product.nombre,
        unidad: product.unidad,
        precio: product.precio,
        qty: 1
      });
    }

    saveAndRenderCart();
  }

  function updateQty(productId, delta) {
    const item = cart.find((i) => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((i) => i.id !== productId);
    }
    saveAndRenderCart();
  }

  function removeItem(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveAndRenderCart();
  }

  function clearEntireCart() {
    if (cart.length === 0) return;
    cart = [];
    saveAndRenderCart();
  }

  function saveAndRenderCart() {
    localStorage.setItem("aurena_cart_v2", JSON.stringify(cart));
    renderCart();
  }

  function getDeliveryType() {
    const selected = document.querySelector('input[name="delivery-type"]:checked');
    return selected ? selected.value : "retiro";
  }

  function renderCart() {
    const totalUnits = cart.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.precio * item.qty, 0);
    const isDelivery = getDeliveryType() === "delivery";
    const freeShipping = subtotal >= TIENDA_CONFIG.envioGratisDesde;
    const shipping = isDelivery && subtotal > 0 && !freeShipping ? TIENDA_CONFIG.costoDelivery : 0;
    const total = subtotal + shipping;

    cartCountEl.textContent = totalUnits;
    cartSubtitleEl.textContent = `${totalUnits} ${totalUnits === 1 ? "producto seleccionado" : "productos seleccionados"}`;
    headerCartTotalEl.textContent = formatMoney(total);
    clearCartBtnEl.disabled = cart.length === 0;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty-box">
          <p><strong>Tu carrito está vacío</strong></p>
          <p>Agrega productos desde el catálogo para armar tu pedido.</p>
        </div>
      `;
    } else {
      cartItemsEl.innerHTML = cart
        .map(
          (item) => `
          <div class="cart-row">
            <div class="cart-row-info">
              <h4 title="${item.nombre}">${item.nombre}</h4>
              <span>${formatMoney(item.precio * item.qty)}</span>
            </div>
            <div class="cart-row-controls">
              <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Restar unidad">−</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Sumar unidad">+</button>
              <button type="button" class="remove-item-btn" data-action="remove" data-id="${item.id}" title="Quitar producto" aria-label="Quitar producto">✕</button>
            </div>
          </div>
        `
        )
        .join("");
    }

    cartSubtotalEl.textContent = formatMoney(subtotal);
    cartShippingEl.textContent = !isDelivery
      ? "Gratis"
      : subtotal === 0
      ? formatMoney(0)
      : freeShipping
      ? "Gratis"
      : formatMoney(shipping);
    cartTotalEl.textContent = formatMoney(total);
  }

  function toggleCart(open) {
    cartDrawerEl.classList.toggle("open", open);
    cartBackdropEl.classList.toggle("open", open);
  }

  function resetAllFilters() {
    activeCategory = "todos";
    searchQuery = "";
    onlyOffers = false;
    sortBy = "destacados";
    searchInputEl.value = "";
    sortSelectEl.value = "destacados";
    clearSearchBtnEl.classList.add("hidden");
    renderCategories();
    renderCatalog();
  }

  zoomInBtnEl.addEventListener("click", () => {
    currentZoom = Math.min(3, Number((currentZoom + 0.25).toFixed(2)));
    updateLightboxZoom();
  });

  zoomOutBtnEl.addEventListener("click", () => {
    currentZoom = Math.max(0.75, Number((currentZoom - 0.25).toFixed(2)));
    updateLightboxZoom();
  });

  zoomResetBtnEl.addEventListener("click", () => {
    currentZoom = 1;
    updateLightboxZoom();
  });

  lightboxImgEl.addEventListener("click", () => {
    currentZoom = currentZoom > 1 ? 1 : 1.75;
    updateLightboxZoom();
  });

  closeLightboxBtnEl.addEventListener("click", closeLightbox);
  lightboxBackdropEl.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightboxEl.classList.contains("hidden")) {
      closeLightbox();
    }
  });

  categoryTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-btn");
    if (!btn) return;
    activeCategory = btn.dataset.category;
    renderCategories();
    renderCatalog();
  });

  productsGridEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-product-btn");
    if (!btn) return;
    addToCart(Number(btn.dataset.id));
  });

  searchFormEl.addEventListener("submit", (e) => {
    e.preventDefault();
    searchQuery = searchInputEl.value.trim();
    renderCatalog();
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
  });

  searchInputEl.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    clearSearchBtnEl.classList.toggle("hidden", searchQuery.length === 0);
    renderCatalog();
  });

  clearSearchBtnEl.addEventListener("click", () => {
    searchInputEl.value = "";
    searchQuery = "";
    clearSearchBtnEl.classList.add("hidden");
    renderCatalog();
  });

  sortSelectEl.addEventListener("change", (e) => {
    sortBy = e.target.value;
    renderCatalog();
  });

  filterOffersBtnEl.addEventListener("click", () => {
    onlyOffers = !onlyOffers;
    filterOffersBtnEl.textContent = onlyOffers ? "Viendo Ofertas ✓" : "Solo Ofertas 🔥";
    renderCatalog();
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
  });

  resetFiltersBtnEl.addEventListener("click", resetAllFilters);

  openCartBtnEl.addEventListener("click", () => toggleCart(true));
  closeCartBtnEl.addEventListener("click", () => toggleCart(false));
  cartBackdropEl.addEventListener("click", () => toggleCart(false));
  clearCartBtnEl.addEventListener("click", clearEntireCart);

  cartItemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;

    if (action === "inc") updateQty(id, 1);
    else if (action === "dec") updateQty(id, -1);
    else if (action === "remove") removeItem(id);
  });

  deliveryRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      const isDelivery = getDeliveryType() === "delivery";
      addressFieldEl.classList.toggle("hidden", !isDelivery);
      renderCart();
    });
  });

  sendWhatsappBtnEl.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Tu carrito está vacío. Agrega al menos un producto.");
      return;
    }

    const deliveryType = getDeliveryType();
    const address = customerAddressEl.value.trim();

    if (deliveryType === "delivery" && !address) {
      alert("Por favor indica tu dirección para el despacho a domicilio.");
      customerAddressEl.focus();
      return;
    }

    const subtotal = cart.reduce((acc, item) => acc + item.precio * item.qty, 0);
    const freeShipping = subtotal >= TIENDA_CONFIG.envioGratisDesde;
    const shipping = deliveryType === "delivery" && !freeShipping ? TIENDA_CONFIG.costoDelivery : 0;
    const total = subtotal + shipping;

    const mensaje = [
      `Hola *${TIENDA_CONFIG.nombre} Minimarket*, quiero realizar este pedido:`,
      "",
      ...cart.map((i) => `• ${i.qty}x ${i.nombre} (${i.unidad}) — ${formatMoney(i.precio * i.qty)}`),
      "",
      `*Modalidad:* ${deliveryType === "delivery" ? `Despacho a ${address}` : "Retiro en tienda"}`,
      `*Total a pagar:* ${formatMoney(total)}`
    ].join("\n");

    const waUrl = `https://wa.me/${TIENDA_CONFIG.whatsapp}?text=${encodeURIComponent(mensaje)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  initStoreInfo();
  renderCategories();
  renderCatalog();
  renderCart();
});
