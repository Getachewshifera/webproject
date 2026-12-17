// Home Page interactive logic

document.addEventListener('DOMContentLoaded', () => {
  window.initCommonLayout('home');

  const { defaultIn, defaultOut, todayIso } = window.getDefaultDates();
  const checkInInput = document.getElementById('home-checkin');
  const checkOutInput = document.getElementById('home-checkout');
  const adultsSelect = document.getElementById('home-adults');
  const childrenSelect = document.getElementById('home-children');

  if (checkInInput && checkOutInput) {
    checkInInput.value = defaultIn;
    checkInInput.min = todayIso;
    checkOutInput.value = defaultOut;
    checkOutInput.min = defaultIn;

    checkInInput.addEventListener('change', () => {
      const nextIn = checkInInput.value;
      checkOutInput.min = nextIn;
      if (nextIn >= checkOutInput.value) {
        const d = new Date(nextIn);
        d.setDate(d.getDate() + 1);
        checkOutInput.value = d.toISOString().split('T')[0];
      }
    });
  }

  document.getElementById('home-availability-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const qs = new URLSearchParams({
      checkIn: checkInInput.value,
      checkOut: checkOutInput.value,
      adults: adultsSelect.value,
      children: childrenSelect.value,
    }).toString();
    window.location.href = `rooms.html?${qs}`;
  });

  document.getElementById('hero-amenities-btn')?.addEventListener('click', () => {
    document.getElementById('amenities')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('hero-reserve-btn')?.addEventListener('click', () => {
    window.openReserveTableModal();
  });

  // Hero Promotional Female (Left) & Male (Right) Smooth Interchange
  const promoTrack = document.getElementById('hero-promo-track');
  const promoFemale = document.getElementById('hero-promo-female');
  const promoMale = document.getElementById('hero-promo-male');
  if (promoTrack && promoFemale && promoMale) {
    let swapped = false;
    let isHovered = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getMetrics = () => {
      const trackWidth = promoTrack.clientWidth;
      const cardWidth = promoFemale.offsetWidth || 200;
      const rightX = Math.max(0, trackWidth - cardWidth);
      const yOffset = window.innerWidth >= 1024 ? '-50%' : '0px';
      return { rightX, yOffset };
    };

    const applyPositions = (useSwap) => {
      const { rightX, yOffset } = getMetrics();
      const femaleX = useSwap ? rightX : 0;
      const maleX = useSwap ? 0 : rightX;
      promoFemale.style.transform = `translate3d(${femaleX}px, ${yOffset}, 0)`;
      promoMale.style.transform = `translate3d(${maleX}px, ${yOffset}, 0)`;
    };

    const { rightX, yOffset } = getMetrics();
    if (reducedMotion) {
      applyPositions(false);
      promoFemale.classList.add('is-ready');
      promoMale.classList.add('is-ready');
    } else {
      // Start slightly off-edge left/right, then glide smoothly into place
      promoFemale.style.transition = 'none';
      promoMale.style.transition = 'none';
      promoFemale.style.transform = `translate3d(-72px, ${yOffset}, 0)`;
      promoMale.style.transform = `translate3d(${rightX + 72}px, ${yOffset}, 0)`;
      void promoTrack.offsetWidth;
      promoFemale.style.transition = '';
      promoMale.style.transition = '';

      requestAnimationFrame(() => {
        promoFemale.classList.add('is-ready');
        promoMale.classList.add('is-ready');
        applyPositions(false);
      });

      [promoFemale, promoMale].forEach((card) => {
        card.addEventListener('mouseenter', () => {
          isHovered = true;
        });
        card.addEventListener('mouseleave', () => {
          isHovered = false;
        });
      });

      setInterval(() => {
        if (isHovered || document.hidden) return;
        swapped = !swapped;
        applyPositions(swapped);
      }, 4800);
    }

    window.addEventListener('resize', () => applyPositions(swapped), { passive: true });
  }

  // Render Listed Rooms (Smooth Horizontal Marquee)
  const roomsGrid = document.getElementById('home-rooms-grid');
  if (roomsGrid) {
    const listedRooms = (window.HOTEL_DATA.ROOM_LISTINGS || window.HOTEL_DATA.HOME_ROOMS).filter(
      (r) => r.available !== false
    );
    const sourceRooms = listedRooms.length ? listedRooms : window.HOTEL_DATA.HOME_ROOMS;

    const buildRoomCardHtml = (room, isClone) => `
      <article class="room-card-home room-card-marquee" ${isClone ? 'aria-hidden="true"' : ''}>
        <div class="js-view-room-btn" data-room-id="${room.id}" style="overflow:hidden;cursor:pointer;" title="Click to view room details &amp; photos">
          <img src="${room.image}" alt="${isClone ? '' : `${room.name} at Kenenisa Everett Hotel`}" loading="lazy" />
        </div>
        <div class="room-card-body">
          <div>
            <h3 class="font-editorial js-view-room-btn" data-room-id="${room.id}" style="font-size:22px;font-weight:700;color:#3D1F0F;cursor:pointer;">${room.name}</h3>
            <p style="margin-top:0.5rem;font-size:14px;line-height:1.6;color:rgba(10,10,10,0.7);">${room.description}</p>
            <div style="margin-top:1.25rem;">
              <p style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#3D1F0F;" data-i18n="roomAmenities">ROOM AMENITIES</p>
              <div style="margin-top:0.5rem;display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;font-size:13px;color:rgba(10,10,10,0.75);">
                <span style="display:flex;align-items:center;gap:0.375rem;">
                  <span style="color:#EBB447;">${window.ICONS.check}</span>
                  <span data-i18n="wifi">Wifi</span>
                </span>
                <span style="display:flex;align-items:center;gap:0.375rem;">
                  <span style="color:#EBB447;">${window.ICONS.check}</span>
                  <span data-i18n="breakfast">Breakfast</span>
                </span>
              </div>
            </div>
          </div>
          <div class="room-card-footer">
            <p style="font-size:20px;font-weight:700;color:#3D1F0F;">
              ${room.price} <span style="font-size:13px;font-weight:400;color:rgba(10,10,10,0.6);" data-i18n="perNight">/ night</span>
            </p>
            <button type="button" class="btn btn-cocoa js-book-room-btn" data-room-id="${room.id}" ${isClone ? 'tabindex="-1"' : ''} style="padding:0.625rem 1.25rem;font-size:13px;" data-i18n="bookNow">Book Now</button>
          </div>
        </div>
      </article>
    `;

    // Duplicate track for seamless 0 -> -50% infinite horizontal loop
    roomsGrid.innerHTML =
      sourceRooms.map((r) => buildRoomCardHtml(r, false)).join('') +
      sourceRooms.map((r) => buildRoomCardHtml(r, true)).join('');

    roomsGrid.querySelectorAll('.js-view-room-btn').forEach((el) => {
      el.addEventListener('click', () => {
        const roomId = el.getAttribute('data-room-id');
        const room = sourceRooms.find((r) => r.id === roomId);
        if (room) window.openRoomDetailsModal(room);
      });
    });

    roomsGrid.querySelectorAll('.js-book-room-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const roomId = btn.getAttribute('data-room-id');
        const room = sourceRooms.find((r) => r.id === roomId);
        if (room) window.openBookRoomModal(room);
      });
    });

    // Continuous smooth auto-animation + independent < > manual scroll
    const viewport = document.getElementById('rooms-marquee-viewport');
    const prevBtn = document.getElementById('rooms-prev-btn');
    const nextBtn = document.getElementById('rooms-next-btn');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let offsetX = 0;
    let pendingDelta = 0;
    let isViewportHovered = false;
    let isViewportFocused = false;
    let lastTs = performance.now();

    const getCardStep = () => {
      const card = roomsGrid.querySelector('.room-card-marquee');
      if (!card) return 380;
      const mr = parseFloat(window.getComputedStyle(card).marginRight) || 0;
      return card.offsetWidth + mr;
    };

    const getHalfWidth = () => roomsGrid.scrollWidth / 2 || 1;

    viewport?.addEventListener('mouseenter', () => {
      isViewportHovered = true;
    });
    viewport?.addEventListener('mouseleave', () => {
      isViewportHovered = false;
    });
    viewport?.addEventListener('focusin', () => {
      isViewportFocused = true;
    });
    viewport?.addEventListener('focusout', () => {
      isViewportFocused = false;
    });

    prevBtn?.addEventListener('click', () => {
      pendingDelta -= getCardStep();
    });

    nextBtn?.addEventListener('click', () => {
      pendingDelta += getCardStep();
    });

    const tickRoomsMarquee = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const halfWidth = getHalfWidth();
      if (!reducedMotion && !isViewportHovered && !isViewportFocused && !document.hidden) {
        offsetX += 42 * dt;
      }

      if (Math.abs(pendingDelta) > 0.25) {
        const step = pendingDelta * Math.min(1, dt * 10);
        offsetX += step;
        pendingDelta -= step;
      } else if (pendingDelta !== 0) {
        offsetX += pendingDelta;
        pendingDelta = 0;
      }

      offsetX = ((offsetX % halfWidth) + halfWidth) % halfWidth;
      roomsGrid.style.transform = `translate3d(${-offsetX}px, 0, 0)`;
      requestAnimationFrame(tickRoomsMarquee);
    };

    requestAnimationFrame(tickRoomsMarquee);
  }

  // Render Featured Menu
  const menuGrid = document.getElementById('home-menu-grid');
  if (menuGrid) {
    menuGrid.innerHTML = window.HOTEL_DATA.HOME_MENU_HIGHLIGHTS.map(
      (dish) => `
      <article class="dish-card-overlay">
        <img src="${dish.image}" alt="${dish.name}" />
        <div class="dish-card-grad" aria-hidden="true"></div>
        <div class="dish-card-text">
          <h3 class="font-editorial" style="font-size:20px;font-weight:700;line-height:1.3;">${dish.name}</h3>
          <p style="margin-top:0.25rem;font-size:13px;color:rgba(255,255,255,0.85);">${dish.ingredients}</p>
        </div>
      </article>
    `
    ).join('');
  }

  // Render Hotel Amenities
  const amenitiesGrid = document.getElementById('home-amenities-grid');
  if (amenitiesGrid) {
    const amenities = [
      { key: 'luxuryAccommodations', title: 'Luxury Accommodations', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/></svg>' },
      { key: 'fullServiceSpa', title: 'Full-Service Spa', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9c-1.5 1.5-3 3.2-3 5.5A5.5 5.5 0 0 0 7.5 20c1.96 0 3.5-1.5 4.5-3 1 1.5 2.54 3 4.5 3a5.5 5.5 0 0 0 5.5-5.5c0-2.3-1.5-4-3-5.5l-7-7-7 7Z"/><path d="M12 18v4"/></svg>' },
      { key: 'fitnessCenter', title: 'Fitness Center', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.4 14.4 9.6 9.6"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/></svg>' },
      { key: 'multipleDining', title: 'Multiple Dining Options', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>' },
      { key: 'fastingMenu', title: 'Fasting Menu', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>' },
      { key: 'eventFacilities', title: 'Event & Conference Facilities', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>' },
      { key: 'nightclubLounge', title: 'Nightclub & Lounge', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>' },
      { key: 'conciergeServices', title: 'Concierge Services', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>' },
      { key: 'airportShuttle', title: 'Airport Shuttle', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>' },
      { key: 'ethiopianCoffee', title: 'Ethiopian Coffee', svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C2D14" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg>' },
    ];
    amenitiesGrid.innerHTML = amenities
      .map(
        (a) => `
      <div class="amenity-card">
        ${a.svg}
        <h3 class="font-editorial" style="margin-top:0.75rem;font-size:15px;font-weight:700;color:#1A1A1A;" data-i18n="${a.key}">${a.title}</h3>
      </div>
    `
      )
      .join('');
  }

  // Photo Gallery Carousel
  const galleryItems = window.HOTEL_DATA.PHOTO_GALLERY_ITEMS;
  let activeGalleryIndex = 0;
  const mainImg = document.getElementById('gallery-main-img');
  const mainLabel = document.getElementById('gallery-main-label');
  const thumbsWrap = document.getElementById('gallery-thumbs');

  const renderGallery = () => {
    const active = galleryItems[activeGalleryIndex];
    if (mainImg) {
      mainImg.src = active.src;
      mainImg.alt = active.alt;
    }
    if (mainLabel) mainLabel.textContent = active.label;
    if (thumbsWrap) {
      thumbsWrap.innerHTML = galleryItems
        .map(
          (item, idx) => `
        <button type="button" class="gallery-thumb ${idx === activeGalleryIndex ? 'is-active' : ''}" data-idx="${idx}" aria-label="View ${item.label}">
          <img src="${item.src}" alt="${item.alt}" />
        </button>
      `
        )
        .join('');
      thumbsWrap.querySelectorAll('.gallery-thumb').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeGalleryIndex = Number(btn.getAttribute('data-idx'));
          renderGallery();
          window.HOTEL_I18N.apply();
        });
      });
    }
  };

  renderGallery();

  document.getElementById('gallery-prev-btn')?.addEventListener('click', () => {
    activeGalleryIndex = activeGalleryIndex === 0 ? galleryItems.length - 1 : activeGalleryIndex - 1;
    renderGallery();
  });

  document.getElementById('gallery-next-btn')?.addEventListener('click', () => {
    activeGalleryIndex = activeGalleryIndex === galleryItems.length - 1 ? 0 : activeGalleryIndex + 1;
    renderGallery();
  });

  // Contact Form
  const contactEmailEl = document.getElementById('contact-email');
  const contactPhoneEl = document.getElementById('contact-phone');
  window.HOTEL_VALIDATORS?.bindInput(contactEmailEl, 'email');
  window.HOTEL_VALIDATORS?.bindInput(contactPhoneEl, 'phone', { required: false });

  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const nameEl = document.getElementById('contact-name') || form.querySelector('input[type="text"]');
    const emailEl = contactEmailEl || form.querySelector('input[type="email"]');
    const phoneEl = contactPhoneEl || form.querySelector('input[type="tel"]');
    const subjectEl = document.getElementById('contact-subject') || form.querySelector('select');
    const messageEl = form.querySelector('textarea');

    const emailRes = window.HOTEL_VALIDATORS
      ? window.HOTEL_VALIDATORS.validateFormField(emailEl, 'email')
      : { valid: true, normalized: emailEl?.value.trim() || '' };
    if (!emailRes.valid) return;

    const phoneRes = window.HOTEL_VALIDATORS
      ? window.HOTEL_VALIDATORS.validateFormField(phoneEl, 'phone', { required: false })
      : { valid: true, normalized: phoneEl?.value.trim() || '' };
    if (!phoneRes.valid) return;

    if (window.HOTEL_STORE && nameEl && emailEl && messageEl) {
      window.HOTEL_STORE.addInquiry({
        name: nameEl.value.trim(),
        email: emailRes.normalized,
        phone: phoneRes.normalized,
        subject: subjectEl?.value || 'general',
        message: messageEl.value.trim(),
      });
    }
    form.reset();
    emailEl?.classList.remove('is-valid', 'is-invalid');
    phoneEl?.classList.remove('is-valid', 'is-invalid');
    form.querySelectorAll('.field-feedback').forEach((el) => el.classList.add('hidden'));
    document.getElementById('contact-sent-msg')?.classList.remove('hidden');
  });
});
