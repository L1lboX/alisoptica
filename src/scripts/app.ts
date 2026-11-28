import { PRODUCTS, LENS_OPTIONS, type Product } from '../data/products';

export interface CartItem {
  id: string;
  sku: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  color: string;
  lensType: string;
  lensPrice: number;
  quantity: number;
}

// Global state
let cart: CartItem[] = [];
let currentCategory = 'todos';
let searchQuery = '';

// Active selection for Quick View modal
let activeQuickViewProduct: Product | null = null;
let activeQuickViewColor = '';
let activeQuickViewImage = '';
let activeQuickViewLensName = LENS_OPTIONS[0].shortLabel;
let activeQuickViewLensPrice = LENS_OPTIONS[0].price;

function initCartFromStorage() {
  try {
    const saved = localStorage.getItem('alis_opticas_cart');
    if (saved) {
      cart = JSON.parse(saved);
    }
  } catch {
    cart = [];
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem('alis_opticas_cart', JSON.stringify(cart));
  } catch {
    // ignore
  }
}

export function initApp() {
  initCartFromStorage();
  setupCatalogInteractions();
  setupQuickViewModal();
  setupCartDrawer();
  setupMobileMenu();
  setupHeaderSearch();
  updateCartUI();
}

// ----------------------------------------------------
// CATALOG FILTERS & SEARCH
// ----------------------------------------------------
function setupCatalogInteractions() {
  const catButtons = document.querySelectorAll<HTMLButtonElement>('.filter-cat-btn');
  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-cat') || 'todos';
      currentCategory = cat;
      updateActiveCategoryButton(cat);
      applyFilters();
    });
  });

  document.getElementById('empty-reset-btn')?.addEventListener('click', resetAllFilters);
  document.getElementById('clear-filters-btn')?.addEventListener('click', resetAllFilters);

  // Swatches click & add to cart on product card
  const cards = document.querySelectorAll<HTMLElement>('.product-card');
  cards.forEach(card => {
    const swatches = card.querySelectorAll<HTMLButtonElement>('.swatch-btn');
    const colorLabel = card.querySelector<HTMLElement>('.selected-color-label');
    const addBtn = card.querySelector<HTMLButtonElement>('.add-to-cart-btn');
    const cardImg = card.querySelector<HTMLImageElement>('.product-card-img');

    swatches.forEach(sw => {
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        const colorName = sw.getAttribute('data-color-name') || '';
        const colorImg = sw.getAttribute('data-color-image') || '';

        swatches.forEach(s => {
          s.classList.remove('ring-2', 'ring-alis-dark', 'ring-offset-1', 'scale-110');
          s.classList.add('border-gray-300');
        });
        sw.classList.add('ring-2', 'ring-alis-dark', 'ring-offset-1', 'scale-110');
        sw.classList.remove('border-gray-300');

        if (colorLabel) colorLabel.textContent = colorName;
        if (cardImg && colorImg && cardImg.getAttribute('src') !== colorImg) {
          cardImg.style.opacity = '0.6';
          cardImg.src = colorImg;
          setTimeout(() => { cardImg.style.opacity = '1'; }, 120);
        }
        if (addBtn) {
          addBtn.setAttribute('data-color', colorName);
          if (colorImg) addBtn.setAttribute('data-image', colorImg);
        }
      });
    });

    addBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = addBtn.getAttribute('data-id') || '';
      const prod = PRODUCTS.find(p => p.id === id);
      if (!prod) return;

      const selectedColor = addBtn.getAttribute('data-color') || prod.colors[0].name;
      const selectedImage = addBtn.getAttribute('data-image') || prod.image;
      document.dispatchEvent(
        new CustomEvent('alis:open-quick-view', {
          detail: {
            productId: prod.id,
            startAtLenses: true,
            color: selectedColor,
            image: selectedImage
          }
        })
      );
    });
  });

  // Navbar category click shortcut
  const navCatButtons = document.querySelectorAll<HTMLElement>('.nav-cat-btn, .mobile-nav-link[data-category]');
  navCatButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-category');
      if (cat) {
        currentCategory = cat;
        updateActiveCategoryButton(cat);
        applyFilters();
        document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

function updateActiveCategoryButton(activeCat: string) {
  const catButtons = document.querySelectorAll<HTMLButtonElement>('.filter-cat-btn');
  catButtons.forEach(b => {
    const isMatch = b.getAttribute('data-cat') === activeCat;
    const isLive = b.getAttribute('data-cat') === 'live';
    if (isMatch) {
      b.className = 'filter-cat-btn whitespace-nowrap px-3.5 py-1.5 rounded-md text-xs font-bold transition-all bg-alis-teal text-white flex items-center gap-1.5 shrink-0';
    } else {
      b.className = `filter-cat-btn whitespace-nowrap px-3.5 py-1.5 rounded-md text-xs font-semibold text-alis-charcoal bg-white border border-alis-border hover:border-alis-teal transition-all ${isLive ? 'flex items-center gap-1.5' : ''} shrink-0`;
    }
  });
}

function resetAllFilters() {
  currentCategory = 'todos';
  searchQuery = '';

  const searchInput = document.getElementById('global-search-input') as HTMLInputElement | null;
  if (searchInput) searchInput.value = '';
  const mobileSearch = document.getElementById('mobile-search-input') as HTMLInputElement | null;
  if (mobileSearch) mobileSearch.value = '';

  updateActiveCategoryButton('todos');
  applyFilters();
}

function applyFilters() {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.product-card'));
  const grid = document.getElementById('products-grid');
  const countBadge = document.getElementById('catalog-count');
  const emptyState = document.getElementById('catalog-empty-state');
  const clearBtn = document.getElementById('clear-filters-btn');

  let visibleCount = 0;
  const isFiltered = currentCategory !== 'todos' || searchQuery.trim().length > 0;
  if (clearBtn) {
    clearBtn.classList.toggle('hidden', !isFiltered);
  }

  cards.forEach(card => {
    const cardCat = card.getAttribute('data-category') || '';
    const cardEconomic = card.getAttribute('data-economic') === 'true';
    const cardLive = card.getAttribute('data-live') === 'true';
    const cardName = card.getAttribute('data-name') || '';
    const cardBrand = card.getAttribute('data-brand') || '';
    const cardSku = (card.getAttribute('data-sku') || '').toLowerCase();

    let matchesCategory = true;
    if (currentCategory === 'oftalmicos') matchesCategory = cardCat === 'oftalmicos';
    else if (currentCategory === 'sol') matchesCategory = cardCat === 'sol';
    else if (currentCategory === 'economicos') matchesCategory = cardEconomic;
    else if (currentCategory === 'live') matchesCategory = cardLive;

    let matchesSearch = true;
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      matchesSearch = cardName.includes(q) || cardBrand.includes(q) || cardSku.includes(q);
    }

    if (matchesCategory && matchesSearch) {
      card.classList.remove('hidden');
      visibleCount++;
    } else {
      card.classList.add('hidden');
    }
  });

  if (countBadge) {
    countBadge.textContent = `${visibleCount} modelo${visibleCount === 1 ? '' : 's'}`;
  }

  if (visibleCount === 0) {
    grid?.classList.add('hidden');
    emptyState?.classList.remove('hidden');
  } else {
    grid?.classList.remove('hidden');
    emptyState?.classList.add('hidden');
  }
}

// ----------------------------------------------------
// HEADER SEARCH
// ----------------------------------------------------
function setupHeaderSearch() {
  const desktopSearch = document.getElementById('global-search-input') as HTMLInputElement | null;
  const mobileSearch = document.getElementById('mobile-search-input') as HTMLInputElement | null;

  const handleInput = (val: string) => {
    searchQuery = val;
    if (desktopSearch && desktopSearch.value !== val) desktopSearch.value = val;
    if (mobileSearch && mobileSearch.value !== val) mobileSearch.value = val;
    applyFilters();
  };

  desktopSearch?.addEventListener('input', (e) => {
    handleInput((e.target as HTMLInputElement).value);
  });

  mobileSearch?.addEventListener('input', (e) => {
    handleInput((e.target as HTMLInputElement).value);
  });
}

// ----------------------------------------------------
// QUICK VIEW MODAL
// ----------------------------------------------------
function setupQuickViewModal() {
  const modal = document.getElementById('quick-view-modal');
  const backdrop = document.getElementById('quick-view-backdrop');
  const closeBtn = document.getElementById('quick-view-close');
  const stepDetails = document.getElementById('qv-step-details');
  const stepLenses = document.getElementById('qv-step-lenses');
  const nextLensBtn = document.getElementById('qv-next-lens-btn');
  const backDetailsBtn = document.getElementById('qv-back-details-btn');
  const lensButtons = document.querySelectorAll<HTMLButtonElement>('.qv-lens-btn');

  const showStep = (step: 'details' | 'lenses') => {
    if (step === 'lenses') {
      stepDetails?.classList.add('hidden');
      stepDetails?.classList.remove('flex');
      stepLenses?.classList.remove('hidden');
      stepLenses?.classList.add('flex');

      const summaryFrame = document.getElementById('qv-lens-summary-frame');
      const summaryColor = document.getElementById('qv-lens-summary-color');
      if (summaryFrame && activeQuickViewProduct) summaryFrame.textContent = activeQuickViewProduct.name;
      if (summaryColor) summaryColor.textContent = activeQuickViewColor;
    } else {
      stepLenses?.classList.add('hidden');
      stepLenses?.classList.remove('flex');
      stepDetails?.classList.remove('hidden');
      stepDetails?.classList.add('flex');
    }
  };

  const updateModalPrice = () => {
    if (!activeQuickViewProduct) return;
    const priceEl = document.getElementById('qv-price');
    const lensTotalEl = document.getElementById('qv-lens-total-price');
    const total = activeQuickViewProduct.price + activeQuickViewLensPrice;

    if (priceEl) priceEl.textContent = `S/ ${activeQuickViewProduct.price.toFixed(2)}`;
    if (lensTotalEl) lensTotalEl.textContent = `S/ ${total.toFixed(2)}`;
  };

  const setActiveLensButton = (targetBtn: HTMLButtonElement) => {
    lensButtons.forEach(btn => {
      btn.classList.remove('border-alis-dark', 'bg-alis-pastelLight/40', 'ring-1', 'ring-alis-dark');
      btn.classList.add('border-alis-border', 'bg-white');
    });
    targetBtn.classList.remove('border-alis-border', 'bg-white');
    targetBtn.classList.add('border-alis-dark', 'bg-alis-pastelLight/40', 'ring-1', 'ring-alis-dark');

    activeQuickViewLensName = targetBtn.getAttribute('data-lens-name') || LENS_OPTIONS[0].shortLabel;
    activeQuickViewLensPrice = Number(targetBtn.getAttribute('data-lens-price') || 0);
    updateModalPrice();
  };

  lensButtons.forEach(btn => {
    btn.addEventListener('click', () => setActiveLensButton(btn));
  });

  nextLensBtn?.addEventListener('click', () => showStep('lenses'));
  backDetailsBtn?.addEventListener('click', () => showStep('details'));

  const openModal = (
    product: Product,
    options?: { startAtLenses?: boolean; color?: string; image?: string }
  ) => {
    activeQuickViewProduct = product;
    activeQuickViewColor = options?.color || product.colors[0].name;
    activeQuickViewImage = options?.image || product.colors[0].image || product.image;

    if (lensButtons.length > 0) {
      setActiveLensButton(lensButtons[0]);
    }

    const mainImg = document.getElementById('qv-main-image') as HTMLImageElement | null;
    const brand = document.getElementById('qv-brand');
    const sku = document.getElementById('qv-sku');
    const title = document.getElementById('qv-modal-title');
    const origPrice = document.getElementById('qv-original-price');
    const desc = document.getElementById('qv-description');
    const colorName = document.getElementById('qv-color-name');
    const swatchesContainer = document.getElementById('qv-swatches-container');
    const stockBadge = document.getElementById('qv-stock-badge');

    const specLens = document.getElementById('qv-spec-lens');
    const specBridge = document.getElementById('qv-spec-bridge');
    const specTemple = document.getElementById('qv-spec-temple');
    const specMaterial = document.getElementById('qv-spec-material');
    const specWeight = document.getElementById('qv-spec-weight');

    if (mainImg) mainImg.src = activeQuickViewImage;
    if (brand) brand.textContent = product.brand;
    if (sku) sku.textContent = product.sku;
    if (title) title.textContent = product.name;
    updateModalPrice();
    if (origPrice) {
      if (product.originalPrice) {
        origPrice.textContent = `S/ ${product.originalPrice.toFixed(2)}`;
        origPrice.classList.remove('hidden');
      } else {
        origPrice.classList.add('hidden');
      }
    }
    if (desc) desc.textContent = product.description;
    if (colorName) colorName.textContent = activeQuickViewColor;

    if (specLens) specLens.textContent = `${product.specs.lensWidth} mm`;
    if (specBridge) specBridge.textContent = `${product.specs.bridge} mm`;
    if (specTemple) specTemple.textContent = `${product.specs.temple} mm`;
    if (specMaterial) specMaterial.textContent = product.specs.material;
    if (specWeight) specWeight.textContent = product.specs.weight;

    if (stockBadge) {
      if (product.stockStatus === 'ultimas') {
        stockBadge.className = 'absolute top-3 left-3 px-2.5 py-1 rounded text-[11px] font-bold bg-alis-coral text-white';
        stockBadge.textContent = product.stockLabel;
      } else if (product.featuredInLive) {
        stockBadge.className = 'absolute top-3 left-3 px-2.5 py-1 rounded text-[11px] font-bold bg-alis-dark text-white';
        stockBadge.textContent = 'Visto en Live';
      } else {
        stockBadge.className = 'absolute top-3 left-3 px-2.5 py-1 rounded text-[11px] font-bold bg-alis-teal text-white';
        stockBadge.textContent = product.stockLabel;
      }
    }

    if (swatchesContainer) {
      swatchesContainer.innerHTML = '';
      product.colors.forEach((c) => {
        const isSelected = c.name === activeQuickViewColor;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `w-5 h-5 rounded-full border transition-all ${isSelected ? 'ring-2 ring-alis-dark ring-offset-1 scale-110' : 'border-gray-300 hover:scale-110'}`;
        btn.style.backgroundColor = c.hex;
        btn.title = c.name;
        btn.addEventListener('click', () => {
          activeQuickViewColor = c.name;
          activeQuickViewImage = c.image || product.image;
          if (colorName) colorName.textContent = c.name;
          if (mainImg && mainImg.getAttribute('src') !== activeQuickViewImage) {
            mainImg.style.opacity = '0.5';
            mainImg.src = activeQuickViewImage;
            setTimeout(() => { mainImg.style.opacity = '1'; }, 120);
          }
          swatchesContainer.querySelectorAll('button').forEach(b => {
            b.classList.remove('ring-2', 'ring-alis-dark', 'ring-offset-1', 'scale-110');
            b.classList.add('border-gray-300');
          });
          btn.classList.add('ring-2', 'ring-alis-dark', 'ring-offset-1', 'scale-110');
          btn.classList.remove('border-gray-300');
        });
        swatchesContainer.appendChild(btn);
      });
    }

    showStep(options?.startAtLenses ? 'lenses' : 'details');
    modal?.classList.remove('hidden');
    modal?.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  document.addEventListener('alis:open-quick-view', (e) => {
    const detail = (e as CustomEvent).detail as {
      productId: string;
      startAtLenses?: boolean;
      color?: string;
      image?: string;
    };
    const prod = PRODUCTS.find(p => p.id === detail.productId);
    if (prod) openModal(prod, detail);
  });

  const closeModal = () => {
    modal?.classList.add('hidden');
    modal?.classList.remove('flex');
    document.body.style.overflow = '';
  };

  backdrop?.addEventListener('click', closeModal);
  closeBtn?.addEventListener('click', closeModal);

  const qvButtons = document.querySelectorAll<HTMLButtonElement>('.quick-view-btn');
  qvButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const prod = PRODUCTS.find(p => p.id === id);
      if (prod) openModal(prod);
    });
  });

  document.getElementById('qv-add-btn')?.addEventListener('click', () => {
    if (!activeQuickViewProduct) return;
    addToCart({
      id: activeQuickViewProduct.id,
      sku: activeQuickViewProduct.sku,
      name: activeQuickViewProduct.name,
      brand: activeQuickViewProduct.brand,
      price: activeQuickViewProduct.price + activeQuickViewLensPrice,
      image: activeQuickViewImage || activeQuickViewProduct.image,
      color: activeQuickViewColor || activeQuickViewProduct.colors[0].name,
      lensType: activeQuickViewLensName,
      lensPrice: activeQuickViewLensPrice,
      quantity: 1
    });
    closeModal();
    openCartDrawer();
  });
}

// ----------------------------------------------------
// CART STATE & SLIDE-OVER DRAWER
// ----------------------------------------------------
export function addToCart(item: CartItem) {
  const existing = cart.find(
    i => i.id === item.id && i.color === item.color && (i.lensType || 'Solo montura') === item.lensType
  );
  if (existing) {
    existing.quantity += item.quantity;
  } else {
    cart.push(item);
  }
  saveCartToStorage();
  updateCartUI();
}

function updateCartQuantity(id: string, color: string, lensType: string, delta: number) {
  const item = cart.find(i => i.id === id && i.color === color && (i.lensType || 'Solo montura') === lensType);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => !(i.id === id && i.color === color && (i.lensType || 'Solo montura') === lensType));
  }
  saveCartToStorage();
  updateCartUI();
}

function removeCartItem(id: string, color: string, lensType: string) {
  cart = cart.filter(i => !(i.id === id && i.color === color && (i.lensType || 'Solo montura') === lensType));
  saveCartToStorage();
  updateCartUI();
}

export function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (!drawer || !backdrop) return;

  backdrop.classList.remove('hidden');
  setTimeout(() => {
    backdrop.classList.remove('opacity-0');
    drawer.classList.remove('translate-x-full');
  }, 10);
  document.body.style.overflow = 'hidden';
}

export function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (!drawer || !backdrop) return;

  drawer.classList.add('translate-x-full');
  backdrop.classList.add('opacity-0');
  setTimeout(() => {
    backdrop.classList.add('hidden');
    document.body.style.overflow = '';
  }, 300);
}

function updateCartUI() {
  const countBadge = document.getElementById('header-cart-count');
  const totalCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);

  if (countBadge) {
    countBadge.textContent = totalCount.toString();
    countBadge.classList.add('scale-125');
    setTimeout(() => countBadge.classList.remove('scale-125'), 200);
  }

  const itemsContainer = document.getElementById('cart-items-container');
  const emptyMsg = document.getElementById('cart-empty-message');
  const footer = document.getElementById('cart-footer');
  const subtotalEl = document.getElementById('cart-subtotal-price');
  const totalQtyEl = document.getElementById('cart-total-qty');

  const subtotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

  if (subtotalEl) subtotalEl.textContent = `S/ ${subtotal.toFixed(2)}`;
  if (totalQtyEl) totalQtyEl.textContent = `${totalCount} unidad${totalCount === 1 ? '' : 'es'}`;

  if (cart.length === 0) {
    if (emptyMsg) emptyMsg.classList.remove('hidden');
    if (itemsContainer) itemsContainer.classList.add('hidden');
    if (footer) footer.classList.add('opacity-50', 'pointer-events-none');
    return;
  }

  if (emptyMsg) emptyMsg.classList.add('hidden');
  if (itemsContainer) itemsContainer.classList.remove('hidden');
  if (footer) footer.classList.remove('opacity-50', 'pointer-events-none');

  if (itemsContainer) {
    itemsContainer.innerHTML = '';
    cart.forEach(item => {
      const itemLens = item.lensType || 'Solo montura';
      const itemEl = document.createElement('div');
      itemEl.className = 'flex items-center gap-3 p-3 rounded-lg border border-alis-border bg-white';
      itemEl.innerHTML = `
        <div class="w-16 h-12 rounded bg-alis-surface border border-alis-border flex items-center justify-center shrink-0 overflow-hidden">
          <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1">
            <span class="text-[10px] font-bold text-alis-slate uppercase tracking-wider">${item.brand}</span>
            <span class="text-[10px] text-alis-muted font-mono">${item.sku}</span>
          </div>
          <h4 class="text-xs font-bold text-alis-charcoal truncate font-heading">${item.name}</h4>
          <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-alis-muted mt-0.5">
            <span>Color: <strong class="text-alis-charcoal">${item.color}</strong></span>
            <span>•</span>
            <span class="text-alis-teal font-semibold">${itemLens}</span>
          </div>
          <div class="flex items-center justify-between mt-2">
            <span class="text-xs font-black text-alis-charcoal">S/ ${(item.price * item.quantity).toFixed(2)}</span>
            <div class="flex items-center border border-alis-border rounded bg-alis-surface">
              <button type="button" class="qty-minus-btn px-2 py-0.5 text-xs font-bold text-alis-charcoal hover:bg-white">-</button>
              <span class="px-2 text-xs font-bold text-alis-charcoal">${item.quantity}</span>
              <button type="button" class="qty-plus-btn px-2 py-0.5 text-xs font-bold text-alis-charcoal hover:bg-white">+</button>
            </div>
          </div>
        </div>
        <button type="button" class="remove-item-btn p-1.5 text-alis-muted hover:text-alis-coral transition-colors self-start" title="Eliminar del pedido">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      `;

      itemEl.querySelector('.qty-minus-btn')?.addEventListener('click', () => updateCartQuantity(item.id, item.color, itemLens, -1));
      itemEl.querySelector('.qty-plus-btn')?.addEventListener('click', () => updateCartQuantity(item.id, item.color, itemLens, 1));
      itemEl.querySelector('.remove-item-btn')?.addEventListener('click', () => removeCartItem(item.id, item.color, itemLens));

      itemsContainer.appendChild(itemEl);
    });
  }
}

function setupCartDrawer() {
  const triggerBtn = document.getElementById('cart-drawer-trigger');
  const closeBtn = document.getElementById('cart-drawer-close');
  const backdrop = document.getElementById('cart-drawer-backdrop');
  const continueBtn = document.getElementById('cart-continue-shopping');

  triggerBtn?.addEventListener('click', openCartDrawer);
  closeBtn?.addEventListener('click', closeCartDrawer);
  backdrop?.addEventListener('click', closeCartDrawer);
  continueBtn?.addEventListener('click', () => {
    closeCartDrawer();
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  });

  const buildOrderMessage = (): string => {
    const includeExam = (document.getElementById('cart-exam-checkbox') as HTMLInputElement)?.checked;
    const subtotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const totalUnits = cart.reduce((acc, curr) => acc + curr.quantity, 0);

    const lines: string[] = [
      '*ALIS ÓPTICAS — PEDIDO WEB*',
      '',
      'Hola, deseo confirmar disponibilidad y gestionar el siguiente pedido:',
      ''
    ];

    cart.forEach((item, index) => {
      const itemLens = item.lensType || 'Solo montura';
      lines.push(
        `*${index + 1}. [${item.sku}] ${item.brand} — ${item.name}*`,
        `Color: ${item.color}`,
        `Lunas: ${itemLens}`,
        `Cantidad: ${item.quantity}`,
        `Subtotal: S/ ${(item.price * item.quantity).toFixed(2)}`,
        ''
      );
    });

    lines.push(
      '*Resumen:*',
      `Artículos: ${totalUnits} ${totalUnits === 1 ? 'unidad' : 'unidades'}`,
      `Total estimado: *S/ ${subtotal.toFixed(2)}*`
    );

    if (includeExam) {
      lines.push('Atención en tienda: *Agendar examen visual gratuito*');
    }

    lines.push(
      '',
      'Quedo atento(a) para coordinar mi pedido. Gracias.'
    );

    return lines.join('\n');
  };

  const confirmBtn = document.getElementById('cart-confirm-whatsapp-btn');
  confirmBtn?.addEventListener('click', () => {
    if (cart.length === 0) return;
    const message = buildOrderMessage();
    const waLink = `https://api.whatsapp.com/send?phone=51979203137&text=${encodeURIComponent(message)}`;
    window.open(waLink, '_blank');
  });

  const copyBtn = document.getElementById('cart-copy-message-btn');
  const copyLabel = document.getElementById('cart-copy-message-label');
  copyBtn?.addEventListener('click', async () => {
    if (cart.length === 0) return;
    const message = buildOrderMessage();
    try {
      await navigator.clipboard.writeText(message);
      if (copyLabel) {
        copyLabel.textContent = '¡Mensaje copiado!';
        setTimeout(() => {
          copyLabel.textContent = 'Copiar mensaje para WhatsApp';
        }, 2000);
      }
    } catch {
      // ignore clipboard errors
    }
  });
}

// ----------------------------------------------------
// MOBILE MENU
// ----------------------------------------------------
function setupMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const menuContainer = document.getElementById('mobile-menu-container');
  const backdrop = document.getElementById('mobile-menu-backdrop');
  const iconOpen = document.getElementById('hamburger-icon-open');
  const iconClose = document.getElementById('hamburger-icon-close');

  const openMobileMenu = () => {
    menuContainer?.classList.remove('hidden');
    backdrop?.classList.remove('hidden');
    iconOpen?.classList.add('hidden');
    iconClose?.classList.remove('hidden');
    toggleBtn?.setAttribute('aria-expanded', 'true');
  };

  const closeMobileMenu = () => {
    menuContainer?.classList.add('hidden');
    backdrop?.classList.add('hidden');
    iconOpen?.classList.remove('hidden');
    iconClose?.classList.add('hidden');
    toggleBtn?.setAttribute('aria-expanded', 'false');
  };

  toggleBtn?.addEventListener('click', () => {
    const isHidden = menuContainer?.classList.contains('hidden');
    if (isHidden) {
      openMobileMenu();
    } else {
      closeMobileMenu();
    }
  });

  backdrop?.addEventListener('click', closeMobileMenu);

  const links = document.querySelectorAll<HTMLElement>('.mobile-nav-link');
  links.forEach(l => {
    l.addEventListener('click', closeMobileMenu);
  });
}
