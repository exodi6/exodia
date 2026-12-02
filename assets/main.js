/* ==========================================================================
   EXODIA — front-end interactivity (vanilla JS, no framework/build step)
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Reveal-on-scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Mobile nav ---------- */
  var burger = document.getElementById("navBurger");
  var mobileMenu = document.getElementById("mobileMenu");
  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* ---------- Hero stat counters (count up from 0 when scrolled into view) ---------- */
  var counters = document.querySelectorAll(".hero__stat .num[data-count-to]");
  var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (counters.length) {
    var renderCount = function (el, value) {
      var suffix = el.dataset.suffix || "";
      el.textContent = value + suffix;
    };
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) { renderCount(el, parseInt(el.dataset.countTo, 10)); });
    } else {
      var countIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseInt(el.dataset.countTo, 10);
          var duration = 1400;
          var startTime = null;
          renderCount(el, 0);
          function step(ts) {
            if (!startTime) startTime = ts;
            var progress = Math.min((ts - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            renderCount(el, Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          countIo.unobserve(el);
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { countIo.observe(el); });
    }
  }

  /* ---------- Sticky mobile CTA + WhatsApp bubble (hidden during hero to avoid
     covering the hero price tag, shown once the hero scrolls out) ---------- */
  var stickyCta = document.getElementById("stickyCta");
  var floatWa = document.querySelector(".float-wa");
  var hero = document.getElementById("hero");
  if (hero && "IntersectionObserver" in window) {
    var heroIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (stickyCta) stickyCta.classList.toggle("is-visible", !entry.isIntersecting);
          if (floatWa) floatWa.classList.toggle("is-hidden", entry.isIntersecting);
        });
      },
      { threshold: 0 }
    );
    heroIo.observe(hero);
  }
  var pricingSection = document.getElementById("pricing");
  if (pricingSection && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (stickyCta) stickyCta.classList.toggle("in-pricing", entry.isIntersecting);
        if (floatWa) floatWa.classList.toggle("is-low", entry.isIntersecting);
      });
    }, { threshold: 0 }).observe(pricingSection);
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item__q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var wasOpen = item.getAttribute("data-open") === "true";
      document.querySelectorAll(".faq-item").forEach(function (i) {
        i.setAttribute("data-open", "false");
        i.querySelector(".faq-item__q").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.setAttribute("data-open", "true");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Reviews: reveal gate + rating average from real data ---------- */
  var REVIEWS = [
    { rating: 5, votes: 48 },
    { rating: 5, votes: 62 },
    { rating: 5, votes: 85 },
    { rating: 4.9, votes: 39 },
    { rating: 4.8, votes: 31 },
    { rating: 5, votes: 44 }
  ];
  var avg = REVIEWS.reduce(function (s, r) { return s + r.rating; }, 0) / REVIEWS.length;
  var avgDisplay = avg.toFixed(1);
  document.querySelectorAll("[data-avg-rating]").forEach(function (el) { el.textContent = avgDisplay; });
  document.querySelectorAll("[data-review-count]").forEach(function (el) { el.textContent = REVIEWS.length; });

  var revealGate = document.getElementById("reviewsGate");
  var reviewsGrid = document.getElementById("reviewsGrid");
  var reviewsHideWrap = document.getElementById("reviewsHideWrap");
  var reviewsHideBtn = document.getElementById("reviewsHideBtn");
  if (revealGate && reviewsGrid) {
    revealGate.addEventListener("click", function () {
      reviewsGrid.classList.remove("is-hidden");
      revealGate.style.display = "none";
      if (reviewsHideWrap) reviewsHideWrap.classList.remove("is-hidden");
    });
  }
  if (reviewsHideBtn && reviewsGrid && revealGate) {
    reviewsHideBtn.addEventListener("click", function () {
      reviewsGrid.classList.add("is-hidden");
      reviewsHideWrap.classList.add("is-hidden");
      revealGate.style.display = "";
      revealGate.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ---------- Lightbox for review screenshots ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  if (lightbox && lightboxImg) {
    document.querySelectorAll(".review-shot").forEach(function (shot) {
      shot.addEventListener("click", function () {
        lightboxImg.src = shot.dataset.full || shot.querySelector("img").src;
        lightbox.classList.add("is-open");
      });
    });
    var closeLightbox = function () { lightbox.classList.remove("is-open"); lightboxImg.src = ""; };
    lightbox.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });
  }

  /* ---------- Library video: a button inside the bundle card, opened in a modal ---------- */
  var bundleVideoTrigger = document.getElementById("bundleVideoTrigger");
  var videoModal = document.getElementById("videoModal");
  var videoModalFrame = document.getElementById("videoModalFrame");
  if (bundleVideoTrigger && videoModal && videoModalFrame) {
    var HERO_VIDEO_SRC = "https://www.youtube-nocookie.com/embed/YtIvO2ihdX0?rel=0&modestbranding=1&autoplay=1";
    var openVideoModal = function () {
      var iframe = document.createElement("iframe");
      iframe.src = HERO_VIDEO_SRC;
      iframe.title = "شرح مكتبة EXODIA والبريفيو من داخل الموقع";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      videoModalFrame.innerHTML = "";
      videoModalFrame.appendChild(iframe);
      videoModal.classList.add("is-open");
    };
    var closeVideoModal = function () {
      videoModal.classList.remove("is-open");
      videoModalFrame.innerHTML = "";
    };
    bundleVideoTrigger.addEventListener("click", function (e) {
      e.stopPropagation();
      openVideoModal();
    });
    videoModal.addEventListener("click", function (e) {
      if (e.target === videoModal || e.target.closest(".video-modal__close")) closeVideoModal();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeVideoModal(); });
  }

  /* ---------- Extension demos: real reels, loaded and played only when the visitor asks ---------- */
  var demoModal = document.getElementById("demoModal");
  var demoVideo = document.getElementById("demoVideo");
  if (demoModal && demoVideo) {
    var closeDemo = function () {
      demoModal.classList.remove("is-open");
      demoVideo.pause();
      demoVideo.removeAttribute("src");
      demoVideo.load();
    };
    document.querySelectorAll(".demo-btn").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation(); /* watching a demo never adds/removes the product */
        var key = b.dataset.demo;
        demoVideo.poster = "assets/demos/" + key + ".jpg";
        demoVideo.src = "assets/demos/" + key + ".mp4";
        demoVideo.setAttribute("aria-label", b.dataset.demoTitle || "فيديو الأداة");
        demoModal.classList.add("is-open");
        var p = demoVideo.play();
        if (p && p.catch) p.catch(function () {});
        if (typeof gtag !== "undefined") gtag("event", "video_start", { video_title: key });
      });
    });
    demoModal.addEventListener("click", function (e) {
      if (e.target === demoModal || e.target.closest(".demo-modal__close")) closeDemo();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && demoModal.classList.contains("is-open")) closeDemo(); });
  }

  /* ---------- Library index: a button inside the bundle card, opened in a modal ---------- */
  var bundleIndexTrigger = document.getElementById("bundleIndexTrigger");
  var indexModal = document.getElementById("indexModal");
  if (bundleIndexTrigger && indexModal) {
    var closeIndexModal = function () { indexModal.classList.remove("is-open"); };
    bundleIndexTrigger.addEventListener("click", function (e) {
      e.stopPropagation();
      indexModal.classList.add("is-open");
    });
    indexModal.addEventListener("click", function (e) {
      if (e.target === indexModal || e.target.closest(".index-modal__close")) closeIndexModal();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeIndexModal(); });
  }

  /* ---------- Products + real multi-item cart ---------- */
  /* X Vision launch offer: 99 EGP until XV_LAUNCH_END, then the regular 599. */
  var XV_LAUNCH_END = new Date("2026-10-12T23:59:59+03:00").getTime();
  var XV_OFFER_PRICE = 99;
  var XV_REGULAR_PRICE = 599;
  function xvOfferActive() { return Date.now() < XV_LAUNCH_END; }

  /* Text Motion flash offer: 249 EGP for two days. The offer (and its countdown) only exists
     between TM_OFFER_START and TM_OFFER_END; before and after it the regular 499 applies. */
  var TM_OFFER_START = new Date("2026-10-24T00:00:00+03:00").getTime();
  var TM_OFFER_END = new Date("2026-10-26T00:00:00+03:00").getTime();
  var TM_OFFER_PRICE = 249;
  var TM_REGULAR_PRICE = 499;
  var TM_REGULAR_ANCHOR = 999;
  function tmOfferActive() { var n = Date.now(); return n >= TM_OFFER_START && n < TM_OFFER_END; }

  /* X LAB 24-hour flash offer: 399 EGP between XL_OFFER_START and XL_OFFER_END (one fixed window for every visitor). */
  var XL_OFFER_START = new Date("2026-11-17T04:40:00Z").getTime();
  var XL_OFFER_END = new Date("2026-11-18T04:40:00Z").getTime();
  var XL_OFFER_PRICE = 399;
  var XL_REGULAR_PRICE = 799;
  var XL_REGULAR_ANCHOR = 1599;
  function xlOfferActive() { var n = Date.now(); return n >= XL_OFFER_START && n < XL_OFFER_END; }

  var PRODUCTS = {
    everything: { name: "الباقة الكاملة: مكتبة EXODIA + الإكستنشنز الأربعة", price: 1699, anchor: 0 },
    library: { name: "مكتبة EXODIA الكاملة (+62GB)", price: 999, anchor: 2999 },
    /* name = what the shopper sees; label = what is written in the order sheet (the sheet/Apps Script
       recognise products by these keywords, so the Arabic ones stay next to the English names) */
    xvision: { name: "X Vision", label: "X Vision", price: xvOfferActive() ? XV_OFFER_PRICE : XV_REGULAR_PRICE, anchor: XV_REGULAR_PRICE },
    xlab: { name: "X LAB", label: "X LAB", price: xlOfferActive() ? XL_OFFER_PRICE : XL_REGULAR_PRICE, anchor: xlOfferActive() ? XL_REGULAR_PRICE : XL_REGULAR_ANCHOR },
    autocut: { name: "Talkcut", label: "Talkcut (الأوتوكات)", price: 699, anchor: 999 },
    textpresets: { name: "Text Motion", label: "Text Motion (التيكست بريتس)", price: tmOfferActive() ? TM_OFFER_PRICE : TM_REGULAR_PRICE, anchor: tmOfferActive() ? TM_REGULAR_PRICE : TM_REGULAR_ANCHOR }
  };
  /* The full package's "was" price = what the same items cost when bought one by one at today's prices. */
  PRODUCTS.everything.anchor = PRODUCTS.library.price + XL_REGULAR_PRICE + PRODUCTS.autocut.price +
    TM_REGULAR_PRICE + XV_REGULAR_PRICE;
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  var everythingAnchorEl = document.getElementById("everythingAnchor");
  var everythingPriceEl = document.getElementById("everythingPrice");
  var everythingRibbonEl = document.getElementById("everythingRibbon");
  if (everythingAnchorEl) everythingAnchorEl.textContent = fmt(PRODUCTS.everything.anchor) + " ج.م";
  if (everythingPriceEl) everythingPriceEl.textContent = fmt(PRODUCTS.everything.price) + " ج.م";
  if (everythingRibbonEl) {
    everythingRibbonEl.textContent = "⭐ الأكثر اختيارًا · توفير " +
      Math.floor((1 - PRODUCTS.everything.price / PRODUCTS.everything.anchor) * 100) + "%";
  }

  var cart = { everything: true };
  var productCards = document.querySelectorAll("[data-product]");
  var priceEls = document.querySelectorAll("[data-price-text]");
  var anchorEls = document.querySelectorAll("[data-cart-anchor]");
  var cartListEl = document.getElementById("cartList");
  var cartEmptyEl = document.getElementById("cartEmpty");
  var cartTotalEl = document.getElementById("cartTotalRow");

  /* ---------- Coupon verification (cart-aware) ---------- */
  var COUPONS = {
    "EX666": { type: "fixed", price: 499, exactCart: ["library"] },
    "HAMZA111": { type: "percent", value: 10 },
    "REWAN10": { type: "percent", value: 10 }
  };
  var couponInput = document.getElementById("couponCode");
  var couponCheckBtn = document.getElementById("couponCheckBtn");
  var couponFeedback = document.getElementById("couponFeedback");
  var appliedCouponCode = null;

  function cartIds() { return Object.keys(cart); }
  function cartSubtotal() {
    return cartIds().reduce(function (sum, id) { return sum + PRODUCTS[id].price; }, 0);
  }
  function cartAnchorTotal() {
    return cartIds().reduce(function (sum, id) { return sum + (PRODUCTS[id].anchor || PRODUCTS[id].price); }, 0);
  }
  function cartMatchesExactly(ids) {
    var current = cartIds();
    if (current.length !== ids.length) return false;
    return ids.every(function (id) { return !!cart[id]; });
  }

  function showCouponFeedback(msg, ok) {
    if (!couponFeedback) return;
    couponFeedback.textContent = msg;
    couponFeedback.classList.remove("is-valid", "is-invalid");
    couponFeedback.classList.add(ok ? "is-valid" : "is-invalid");
  }

  function priceForCoupon(coupon, subtotal) {
    if (coupon.type === "fixed") return coupon.price;
    /* Products on a limited offer keep their own price: percent coupons never stack on them. */
    var xv = cart.xvision ? PRODUCTS.xvision.price : 0;
    var tm = cart.textpresets && tmOfferActive() ? PRODUCTS.textpresets.price : 0;
    var xl = cart.xlab && xlOfferActive() ? PRODUCTS.xlab.price : 0;
    return Math.round((subtotal - xv - tm - xl) * (1 - coupon.value / 100)) + xv + tm + xl;
  }

  function renderCart() {
    var ids = cartIds();
    if (cartListEl) {
      cartListEl.innerHTML = "";
      ids.forEach(function (id) {
        var product = PRODUCTS[id];
        var row = document.createElement("div");
        row.className = "cart-row";
        row.innerHTML =
          '<span class="cart-row__name">' + product.name + "</span>" +
          '<span class="cart-row__price">' + fmt(product.price) + " ج.م</span>" +
          '<button type="button" class="cart-row__remove" data-remove="' + id + '" aria-label="شيل من السلة">✕</button>';
        cartListEl.appendChild(row);
      });
    }
    if (cartEmptyEl) cartEmptyEl.hidden = ids.length > 0;
    if (cartListEl) cartListEl.hidden = ids.length === 0;
    if (cartTotalEl) cartTotalEl.hidden = ids.length === 0;
  }

  function refreshPriceDisplay() {
    var subtotal = cartSubtotal();
    var finalPrice = subtotal;

    if (appliedCouponCode) {
      var coupon = COUPONS[appliedCouponCode];
      if (coupon.exactCart && !cartMatchesExactly(coupon.exactCart)) {
        appliedCouponCode = null;
        showCouponFeedback("الكود ده شغال بس لما السلة تكون فيها المنتج المخصص له بس، السعر رجع " + subtotal + " ج.م", false);
      } else {
        finalPrice = priceForCoupon(coupon, subtotal);
      }
    }

    window.__exodiaFinalPrice = finalPrice;
    window.__exodiaCartIds = cartIds();
    window.__exodiaCartLabel = cartIds().map(function (id) { return PRODUCTS[id].label || PRODUCTS[id].name; }).join(" + ") || "لا يوجد منتج مختار";

    priceEls.forEach(function (el) {
      el.textContent = el.dataset.priceText.replace("{price}", fmt(finalPrice));
    });
    anchorEls.forEach(function (el) {
      el.textContent = fmt(cartAnchorTotal());
    });
    renderCart();
  }

  function updateCardStates() {
    productCards.forEach(function (card) {
      var active = !!cart[card.dataset.product];
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-pressed", active ? "true" : "false");
      var cta = card.querySelector(".product-card__cta");
      if (cta) cta.textContent = active ? "✓ مُضافة للسلة — دوس للإزالة" : "أضف للسلة";
    });
  }

  function toggleProduct(id) {
    if (!PRODUCTS[id]) return;
    var wasSelected = !!cart[id];
    if (wasSelected) {
      delete cart[id];
    } else {
      /* The full package already contains every other product, so picking it replaces
         the cart; picking anything else while it is active drops it (no double-paying).
         The library and the extensions can be combined freely. */
      if (id === "everything") {
        cart = {};
      } else {
        delete cart.everything;
      }
      cart[id] = true;
    }
    updateCardStates();
    refreshPriceDisplay();
    /* Jump to the form only for single-intent picks; extensions are often combined,
       so for those the shopper stays on the cards and uses "كمّل للدفع" in the cart. */
    if (!wasSelected && (id === "everything" || id === "library")) {
      var orderFormEl = document.getElementById("orderForm");
      if (orderFormEl) orderFormEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  productCards.forEach(function (card) {
    card.addEventListener("click", function (e) {
      /* the trial link, the details toggle and the details area never add/remove the product */
      if (e.target.closest("a, .product-card__toggle, .product-card__details")) return;
      toggleProduct(card.dataset.product);
    });
    card.addEventListener("keydown", function (e) {
      if (e.target !== card) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleProduct(card.dataset.product);
      }
    });
  });

  /* ---------- Carousel dots (mobile): show how many cards there are and which one you are on ---------- */
  var productCardsEl = document.querySelector(".product-cards");
  /* while the X LAB flash offer is live its card leads the carousel / grid */
  if (productCardsEl && xlOfferActive()) {
    var xlCardFirst = productCardsEl.querySelector('[data-product="xlab"]');
    if (xlCardFirst && productCardsEl.firstElementChild !== xlCardFirst) productCardsEl.insertBefore(xlCardFirst, productCardsEl.firstElementChild);
  }
  var dotsEl = document.getElementById("productDots");
  if (productCardsEl && dotsEl) {
    var cardEls = Array.prototype.slice.call(productCardsEl.querySelectorAll(".product-card"));
    cardEls.forEach(function (card, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "product-dots__dot";
      dot.setAttribute("aria-label", "الكارت " + (i + 1) + " من " + cardEls.length);
      dot.addEventListener("click", function () {
        card.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      });
      dotsEl.appendChild(dot);
    });
    var updateDots = function () {
      var box = productCardsEl.getBoundingClientRect();
      var mid = box.left + box.width / 2;
      var best = 0, bestDist = Infinity;
      cardEls.forEach(function (c, i) {
        var r = c.getBoundingClientRect();
        var dist = Math.abs(r.left + r.width / 2 - mid);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      for (var i = 0; i < dotsEl.children.length; i++) dotsEl.children[i].classList.toggle("is-active", i === best);
    };
    productCardsEl.addEventListener("scroll", updateDots, { passive: true });
    window.addEventListener("resize", updateDots);
    updateDots();
  }

  /* ---------- Details toggle per card: benefits stay on top, every feature hides behind one button ---------- */
  document.querySelectorAll(".product-card__toggle").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var details = btn.nextElementSibling;
      var open = details.hidden;
      details.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      var spans = btn.querySelectorAll("span");
      spans[0].textContent = open ? "إخفاء التفاصيل" : "التفاصيل والمميزات";
      spans[1].textContent = open ? "▴" : "▾";
    });
  });

  /* ---------- "Show all features" toggle per card (keeps cards compact by default) ---------- */
  document.querySelectorAll(".product-card__more").forEach(function (btn) {
    btn.dataset.moreLabel = btn.textContent;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var list = btn.closest(".product-card").querySelector(".product-card__features");
      var expanded = list.classList.toggle("is-expanded");
      btn.textContent = expanded ? "اقفل المميزات" : btn.dataset.moreLabel;
    });
  });

  if (cartListEl) {
    cartListEl.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-remove]");
      if (!btn) return;
      delete cart[btn.dataset.remove];
      updateCardStates();
      refreshPriceDisplay();
    });
  }

  if (couponCheckBtn && couponInput && couponFeedback) {
    couponCheckBtn.addEventListener("click", function () {
      var code = couponInput.value.trim().toUpperCase();
      if (!code) {
        appliedCouponCode = null;
        refreshPriceDisplay();
        showCouponFeedback("اكتب كود الكوبون الأول", false);
        return;
      }
      var coupon = COUPONS[code];
      if (!coupon) {
        appliedCouponCode = null;
        refreshPriceDisplay();
        showCouponFeedback("الكود غير صحيح", false);
        return;
      }
      if (coupon.exactCart && !cartMatchesExactly(coupon.exactCart)) {
        appliedCouponCode = null;
        refreshPriceDisplay();
        showCouponFeedback("الكود ده شغال بس لما السلة تكون فيها المنتج المخصص له بس", false);
        return;
      }
      appliedCouponCode = code;
      refreshPriceDisplay();
      showCouponFeedback("الكود صحيح ✓ السعر بقى " + fmt(window.__exodiaFinalPrice) + " ج.م", true);
    });
    couponInput.addEventListener("input", function () {
      if (appliedCouponCode) {
        appliedCouponCode = null;
        refreshPriceDisplay();
      }
      couponFeedback.textContent = "";
      couponFeedback.classList.remove("is-valid", "is-invalid");
    });
  }

  updateCardStates();
  refreshPriceDisplay();

  /* ---------- X Vision: launch countdown + automatic switch to the regular price ---------- */
  var xvCountdownEl = document.getElementById("xvCountdown");
  var xvRibbonEl = document.getElementById("xvRibbon");
  var xvAnchorEl = document.getElementById("xvAnchor");
  var xvPriceEl = document.getElementById("xvPrice");
  var xvWasActive = null;
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function tickXvision() {
    var active = xvOfferActive();
    if (active && xvCountdownEl) {
      var left = XV_LAUNCH_END - Date.now();
      var d = Math.floor(left / 86400000);
      var h = Math.floor((left % 86400000) / 3600000);
      var m = Math.floor((left % 3600000) / 60000);
      var s = Math.floor((left % 60000) / 1000);
      xvCountdownEl.textContent = (d > 0 ? d + " يوم و " : "") + pad2(h) + ":" + pad2(m) + ":" + pad2(s);
    }
    if (active === xvWasActive) return;
    xvWasActive = active;
    PRODUCTS.xvision.price = active ? XV_OFFER_PRICE : XV_REGULAR_PRICE;
    if (xvPriceEl) xvPriceEl.textContent = PRODUCTS.xvision.price + " ج.م";
    if (xvAnchorEl) xvAnchorEl.hidden = !active;
    if (xvRibbonEl) xvRibbonEl.hidden = !active;
    refreshPriceDisplay();
  }
  if (xvPriceEl) {
    tickXvision();
    setInterval(tickXvision, 1000);
  }

  /* ---------- X LAB: 24-hour flash offer, glowing countdown + draining bar ---------- */
  var xlFlashEl = document.getElementById("xlFlash");
  var xlHEl = document.getElementById("xlH"), xlMEl = document.getElementById("xlM"), xlSEl = document.getElementById("xlS");
  var xlBarEl = document.getElementById("xlBar");
  var xlAnchorEl = document.getElementById("xlAnchor"), xlPriceEl = document.getElementById("xlPrice");
  var xlCardEl = document.querySelector('[data-product="xlab"]');
  var xlWasActive = null;
  function setFlashNum(el, text) {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    el.classList.remove("is-tick");
    void el.offsetWidth; /* restart the flip animation */
    el.classList.add("is-tick");
  }
  function tickXlab() {
    var active = xlOfferActive();
    if (active) {
      var left = XL_OFFER_END - Date.now();
      var total = XL_OFFER_END - XL_OFFER_START;
      setFlashNum(xlHEl, pad2(Math.floor(left / 3600000)));
      setFlashNum(xlMEl, pad2(Math.floor((left % 3600000) / 60000)));
      setFlashNum(xlSEl, pad2(Math.floor((left % 60000) / 1000)));
      if (xlBarEl) xlBarEl.style.width = Math.max(0, Math.min(100, (left / total) * 100)).toFixed(2) + "%";
      if (xlFlashEl) xlFlashEl.classList.toggle("is-urgent", left < 3600000);
    }
    if (active === xlWasActive) return;
    xlWasActive = active;
    PRODUCTS.xlab.price = active ? XL_OFFER_PRICE : XL_REGULAR_PRICE;
    PRODUCTS.xlab.anchor = active ? XL_REGULAR_PRICE : XL_REGULAR_ANCHOR;
    if (xlPriceEl) xlPriceEl.textContent = PRODUCTS.xlab.price + " ج.م";
    if (xlAnchorEl) xlAnchorEl.textContent = fmt(PRODUCTS.xlab.anchor) + " ج.م";
    if (xlFlashEl) xlFlashEl.hidden = !active;
    if (xlCardEl) xlCardEl.classList.toggle("product-card--flash", active);
    refreshPriceDisplay();
  }
  if (xlPriceEl) {
    tickXlab();
    setInterval(tickXlab, 1000);
  }

  /* ---------- Text Motion: 2-day flash offer with its own countdown ---------- */
  var tmCountdownEl = document.getElementById("tmCountdown");
  var tmRibbonEl = document.getElementById("tmRibbon");
  var tmAnchorEl = document.getElementById("tmAnchor");
  var tmPriceEl = document.getElementById("tmPrice");
  var tmCardEl = document.querySelector('[data-product="textpresets"]');
  var tmWasActive = null;
  function tickTextMotion() {
    var active = tmOfferActive();
    if (active && tmCountdownEl) {
      var left = TM_OFFER_END - Date.now();
      var d = Math.floor(left / 86400000);
      var h = Math.floor((left % 86400000) / 3600000);
      var mi = Math.floor((left % 3600000) / 60000);
      var s = Math.floor((left % 60000) / 1000);
      tmCountdownEl.textContent = (d > 0 ? d + " يوم و " : "") + pad2(h) + ":" + pad2(mi) + ":" + pad2(s);
    }
    if (active === tmWasActive) return;
    tmWasActive = active;
    PRODUCTS.textpresets.price = active ? TM_OFFER_PRICE : TM_REGULAR_PRICE;
    PRODUCTS.textpresets.anchor = active ? TM_REGULAR_PRICE : TM_REGULAR_ANCHOR;
    if (tmPriceEl) tmPriceEl.textContent = PRODUCTS.textpresets.price + " ج.م";
    if (tmAnchorEl) tmAnchorEl.textContent = fmt(PRODUCTS.textpresets.anchor) + " ج.م";
    if (tmRibbonEl) tmRibbonEl.hidden = !active;
    if (tmCardEl) tmCardEl.classList.toggle("product-card--launch", active);
    refreshPriceDisplay();
  }
  if (tmPriceEl) {
    tickTextMotion();
    setInterval(tickTextMotion, 1000);
  }

  /* ---------- Deep links: ex0dia.com/?go=text-motion (or #text-motion) lands on that product's card,
     puts it in the cart and gives the card a short highlight. The query form is the one to share: in-app
     browsers (Facebook/Instagram/TikTok) often drop the #fragment but keep the query string. ---------- */
  var CARD_LINKS = {
    "text-motion": "textpresets", "talkcut": "autocut", "x-vision": "xvision",
    "x-lab": "xlab", "library": "library", "full-package": "everything"
  };
  function deepLinkKey() {
    var q = "";
    try { q = new URLSearchParams(location.search).get("go") || ""; } catch (e) { q = ""; }
    var k = (q || (location.hash || "").slice(1)).toLowerCase();
    return CARD_LINKS[k] || "";
  }
  var deepLinkPrepared = false;
  function cardOnTarget(card) {
    var r = card.getBoundingClientRect();
    return r.left >= -2 && r.right <= window.innerWidth + 2 && r.top >= 0 && r.top < window.innerHeight * 0.6;
  }
  function goToCardFromLink(smooth) {
    var key = deepLinkKey();
    var card = key && document.querySelector('[data-product="' + key + '"]');
    if (!card) return;
    if (!deepLinkPrepared) {
      deepLinkPrepared = true;
      if (!cart[key]) {
        /* same rules as the card click, minus the jump to the form */
        if (key === "everything") cart = {}; else delete cart.everything;
        cart[key] = true;
        updateCardStates();
        refreshPriceDisplay();
      }
      card.classList.add("is-spotlight");
      setTimeout(function () { card.classList.remove("is-spotlight"); }, 3500);
    }
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
    /* instant (not smooth) on purpose: smooth scrolling stalls in some in-app browsers */
    if (smooth || !cardOnTarget(card)) {
      card.scrollIntoView({ behavior: "auto", block: "center", inline: "center" });
    }
  }
  /* images and trackers load late and shift the layout, so check again a few times and correct the position */
  if (deepLinkKey()) {
    setTimeout(function () { goToCardFromLink(true); }, 300);
    [1500, 3000, 5000].forEach(function (ms) { setTimeout(function () { goToCardFromLink(false); }, ms); });
  }
  window.addEventListener("hashchange", function () { deepLinkPrepared = false; goToCardFromLink(true); });

  /* ---------- Illustrated tool guides (feature pages only, shown as images; no downloadable PDF) ---------- */
  var GUIDES = {
    xvision: { title: "دليل المونتير: X Vision", count: 12, dir: "assets/guides/xvision/" },
    xlab: { title: "دليل المونتير: X LAB", count: 12, dir: "assets/guides/xlab/" },
    autocut: { title: "دليل المونتير: Talkcut", count: 8, dir: "assets/guides/autocut/" },
    textpresets: { title: "دليل المونتير: Text Motion", count: 13, dir: "assets/guides/textpresets/" }
  };
  var guideModal = document.getElementById("guideModal");
  var guidePages = document.getElementById("guidePages");
  var guideTitle = document.getElementById("guideTitle");
  var openGuideKey = null;
  if (guideModal && guidePages) {
    var openGuide = function (key) {
      var g = GUIDES[key];
      if (!g) return;
      if (openGuideKey !== key) {
        openGuideKey = key;
        guidePages.innerHTML = "";
        guideTitle.textContent = g.title;
        for (var i = 1; i <= g.count; i++) {
          var img = document.createElement("img");
          img.src = g.dir + "p" + (i < 10 ? "0" : "") + i + ".jpg";
          img.alt = g.title + "، صفحة " + i + " من " + g.count;
          img.loading = "lazy";
          guidePages.appendChild(img);
        }
      }
      guideModal.classList.add("is-open");
      guideModal.querySelector(".guide-modal__panel").scrollTop = 0;
    };
    var closeGuide = function () { guideModal.classList.remove("is-open"); };
    document.querySelectorAll("[data-guide]").forEach(function (btn) {
      btn.addEventListener("click", function (e) { e.stopPropagation(); openGuide(btn.dataset.guide); });
    });
    guideModal.addEventListener("click", function (e) {
      if (e.target === guideModal || e.target.closest(".guide-modal__close")) closeGuide();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeGuide(); });
  }

  /* ---------- Payment method selection ---------- */
  var payOptions = document.querySelectorAll(".pay-option input[type=radio]");
  payOptions.forEach(function (radio) {
    radio.addEventListener("change", function () {
      document.querySelectorAll(".pay-option").forEach(function (o) { o.classList.remove("is-selected"); });
      document.querySelectorAll(".pay-detail").forEach(function (d) { d.classList.remove("is-shown"); });
      radio.closest(".pay-option").classList.add("is-selected");
      var target = document.getElementById(radio.value);
      if (target) target.classList.add("is-shown");
    });
  });

  /* ---------- Copy-to-clipboard for payment numbers ---------- */
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var number = btn.dataset.copy;
      var reset = function () { btn.textContent = btn.dataset.label; };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(number).then(function () {
          btn.textContent = "تم النسخ ✓";
          setTimeout(reset, 1600);
        }).catch(function () {});
      }
    });
    btn.dataset.label = btn.textContent;
  });

  /* ---------- File upload preview ---------- */
  var fileInput = document.getElementById("paymentProof");
  var uploadZone = document.getElementById("uploadZone");
  var uploadPreview = document.getElementById("uploadPreview");
  var uploadPrompt = document.getElementById("uploadPrompt");
  var noProof = false;
  if (fileInput && uploadZone) {
    /* the whole zone is a <label for>, so the browser opens the picker once on its own */
    fileInput.addEventListener("change", function () {
      if (fileInput.files && fileInput.files[0]) {
        noProof = false;
        var url = URL.createObjectURL(fileInput.files[0]);
        uploadPreview.src = url;
        uploadPreview.classList.add("is-shown");
        if (uploadPrompt) uploadPrompt.textContent = fileInput.files[0].name;
        hideFieldError("proofError");
      }
    });
  }

  /* ---------- Order form validation (mirrors the exact live error copy) ---------- */
  function showFieldError(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-shown");
  }
  function hideFieldError(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("is-shown");
  }

  var orderForm = document.getElementById("orderForm");
  var noProofBtn = document.getElementById("noProofBtn");
  if (noProofBtn) {
    noProofBtn.addEventListener("click", function () {
      noProof = true;
      if (orderForm.requestSubmit) orderForm.requestSubmit();
      else orderForm.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    });
  }
  var formStep2 = document.getElementById("formStep2");
  var successPanel = document.getElementById("successPanel");
  var whatsappFollowUp = document.getElementById("whatsappFollowUp");

  if (orderForm) {
    orderForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("buyerName").value.trim();
      var phone = document.getElementById("buyerPhone").value.trim();
      var email = document.getElementById("buyerEmail").value.trim();
      var proof = fileInput && fileInput.files && fileInput.files[0];

      var valid = true;
      hideFieldError("nameError"); hideFieldError("phoneError"); hideFieldError("emailError"); hideFieldError("proofError");

      if (cartIds().length === 0) {
        showCouponFeedback("اختار منتج واحد على الأقل من فوق قبل ما تكمل", false);
        var cardsAnchor = document.getElementById("pricing");
        if (cardsAnchor) cardsAnchor.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (!name) { showFieldError("nameError", "يرجى كتابة الاسم بالكامل"); valid = false; }
      if (!phone || phone.length < 10) { showFieldError("phoneError", "يرجى كتابة رقم موبايل / واتساب صحيح للتواصل وتأكيد التفعيل"); valid = false; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { showFieldError("emailError", "يرجى كتابة البريد الإلكتروني (جيميل) لتفعيل الوصول على Google Drive"); valid = false; }
      if (!proof && !noProof) { showFieldError("proofError", "يرجى إرفاق صورة إثبات الدفع (سكرين شوت التحويل)"); valid = false; }
      if (!valid) { noProof = false; return; }

      e.__exodiaValid = true;

      /* Success screen's WhatsApp button carries the real order, so the order reaches us
         even if the sheet sync ever fails silently (it is fire-and-forget). */
      if (whatsappFollowUp) {
        var waMsg = "أنا " + name + " قمت بطلب (" + window.__exodiaCartLabel + ") بمبلغ " +
          fmt(window.__exodiaFinalPrice) + " ج.م، وإيميل التفعيل: " + email + ". ممكن أعرف هتتفعل إمتى؟";
        whatsappFollowUp.href = "https://api.whatsapp.com/send?phone=201109054862&text=" + encodeURIComponent(waMsg);
      }

      var submitBtn = document.getElementById("submitOrderBtn");
      var submitLabel = submitBtn.textContent;
      submitBtn.disabled = true;

      /* the sheet listener (index.html) compresses + uploads the proof, then posts the order;
         show the success screen only once that finished (or after a safety timeout), so a
         customer who leaves the page right away can't cancel the upload half-way */
      submitBtn.textContent = proof ? "جاري رفع الإيصال وإرسال الطلب..." : "جاري إرسال الطلب...";
      window.__exodiaOrderPromise = null;
      var minWait = new Promise(function (r) { setTimeout(r, 600); });
      var safety = new Promise(function (r) { setTimeout(r, 70000); });
      /* the sheet listener runs after this handler (event bubbling) — read its promise on the next tick */
      var sent = new Promise(function (r) { setTimeout(r, 0); }).then(function () { return window.__exodiaOrderPromise; });
      Promise.all([minWait, Promise.race([sent, safety])]).then(function () {
        var warn = document.getElementById("receiptWarn");
        if (warn) warn.hidden = !window.__exodiaReceiptFailed;
        if (window.__exodiaReceiptFailed && whatsappFollowUp) {
          whatsappFollowUp.href += encodeURIComponent(" (هبعتلكم صورة الإيصال هنا على الواتساب)");
        }
        orderForm.hidden = true;
        successPanel.hidden = false;
        submitBtn.textContent = submitLabel;
        submitBtn.disabled = false;
        noProof = false;
      });
    });
  }

  var resetOrderBtn = document.getElementById("resetOrderBtn");
  if (resetOrderBtn) {
    resetOrderBtn.addEventListener("click", function () {
      orderForm.reset();
      orderForm.hidden = false;
      successPanel.hidden = true;
      if (uploadPreview) { uploadPreview.classList.remove("is-shown"); uploadPreview.src = ""; }
      if (uploadPrompt) uploadPrompt.textContent = "إثبات الدفع (صورة التحويل) *";
      appliedCouponCode = null;
      cart = { everything: true };
      updateCardStates();
      refreshPriceDisplay();
      if (couponFeedback) { couponFeedback.textContent = ""; couponFeedback.classList.remove("is-valid", "is-invalid"); }
    });
  }

})();
