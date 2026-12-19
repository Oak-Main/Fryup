// Fryup.UK v2.2.0-gm Client Kitchen Runtime:
// 1. Crown-Jewel Multi-Item Fry-Up Pan & Oven Synchronizer (Reverse-Clock + Real-Clock + Timers)
// 2. Dual UK Metric / US Imperial Toggle & 0.5x–3x Scaler + Persistent Prep Checkboxes
// 3. Cook Mode (Wake Lock + WCAG AAA Dark Surface) + Web Audio Floating Step Timers
// 4. 5-Aisle Smart Grocery Aggregator (localStorage + Deduplication + Copy / Share / Print)
// 5. 18-Chip Reverse-Fridge Breakfast Matcher + Instant Search Modal (Ctrl/Cmd + K)
// 6. 8 UK-to-US Butcher & Grocer Counter Modals + Glossary Filter + [en-GB] Web Speech
// 7. Scoped AEO-Safe Offline PWA (/sw.js) + 8 Deterministic WebMCP Tools (navigator.modelContext)

(() => {
  'use strict';

  const EGG_SAFETY_RULE = 'British Lion-marked or Laid in Britain-assured hen eggs may be served runny to most diners, including pregnant people, children and older adults. People who are severely immunocompromised and on medically supervised diets should follow their medical team’s advice. For vulnerable diners, cook unassured hen eggs, including unpasteurised imported eggs, until both white and yolk are firm; use pasteurised egg products where suitable. Always cook duck, goose and quail eggs thoroughly.';
  const EGG_SAFETY_SOURCE = 'https://www.gov.uk/guidance/advice-on-safe-storage-handling-and-use-of-eggs-for-catering';

  const normalize = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  function fmtNum(val) {
    if (!Number.isFinite(val)) return '';
    if (Math.abs(val - Math.round(val)) < 0.04) return String(Math.round(val));
    const fracs = [
      [0.25, '1/4'],
      [0.33, '1/3'],
      [0.5, '1/2'],
      [0.67, '2/3'],
      [0.75, '3/4'],
    ];
    const whole = Math.floor(val);
    const rem = val - whole;
    for (const [f, label] of fracs) {
      if (Math.abs(rem - f) < 0.07) return whole > 0 ? `${whole} ${label}` : label;
    }
    return String(Math.round(val * 10) / 10);
  }

  // ---------------- Pure Deterministic Culinary Engines (UI + WebMCP) ----------------

  const SYNC_COMPONENTS = {
    sausages: {
      id: 'sausages',
      label: 'Thick Pork Sausages (Cumberland / Lincolnshire)',
      panMin: 18,
      ovenMin: 22,
      action: 'Lay sausages into a cold pan over medium-low heat (or 200 °C / 180 °C Fan oven). Never prick casings; verify 75 °C (167 °F) core for 30s.',
    },
    hashbrowns: {
      id: 'hashbrowns',
      label: 'Hash Browns / Bubble & Squeak / Tattie Scones',
      panMin: 14,
      ovenMin: 18,
      action: 'Sear crisp golden in medium oil/butter or roast on hot tray. Reheated bubble-and-squeak must hit 75 °C (167 °F) for 30s.',
    },
    bacon: {
      id: 'bacon',
      label: 'Dry-Cured British Back Bacon',
      panMin: 10,
      ovenMin: 14,
      action: 'Start dry-cured rashers in a cold zone to render the fat rim crisp before browning the loin eye; save dripping.',
    },
    mushrooms: {
      id: 'mushrooms',
      label: 'Chestnut / Field Mushrooms',
      panMin: 8,
      ovenMin: 12,
      action: 'Place halved mushrooms cut-side down in rendered dripping; leave completely undisturbed 4 min before seasoning.',
    },
    blackpudding: {
      id: 'blackpudding',
      label: 'Bury Black Pudding / White / Hog’s Pudding',
      panMin: 7,
      ovenMin: 10,
      action: 'Sear chilled 1.5–2 cm slices 3 min/side (medium-high black, medium-low hog’s pudding) to crisp crust & 75 °C core.',
    },
    tomatoes: {
      id: 'tomatoes',
      label: 'Halved Plum Tomatoes (USDA FDC 170457)',
      panMin: 6,
      ovenMin: 12,
      action: 'Sear cut-side down first to evaporate loose water, then turn skin-side down with thyme and sea salt.',
    },
    beans: {
      id: 'beans',
      label: 'British Tomato Baked Beans (USDA FDC 2707390)',
      panMin: 5,
      ovenMin: 5,
      action: 'Warm gently in a small saucepan on lowest flame with 10 g butter & black pepper; never hard-boil.',
    },
    friedbread: {
      id: 'friedbread',
      label: 'Fried Bread / Ulster Soda Farls / Toast',
      panMin: 4,
      ovenMin: 4,
      action: 'Fry day-old white bread or griddle farls 2 min/side in clear hot bacon fat (or pop toast & butter hot). Boil fresh kettle.',
    },
    eggs: {
      id: 'eggs',
      label: 'Fried / Butter-Basted / Poached / Scrambled Eggs',
      panMin: 2,
      ovenMin: 2,
      action: 'Start eggs last in hot bacon fat or foaming butter. Allow longer than the 90–120 second estimate for firm yolks and check the eggs before serving.',
    },
  };

  function synchronizeFryupPanTimeline({ items = Object.keys(SYNC_COMPONENTS), equipment = 'one-skillet-oven', serveTime = '09:30' } = {}) {
    const selected = (Array.isArray(items) && items.length ? items : Object.keys(SYNC_COMPONENTS))
      .map((k) => SYNC_COMPONENTS[k])
      .filter(Boolean);
    const useOvenForHeavy = equipment === 'sheet-pan-skillet';
    const [hh, mm] = String(serveTime || '09:30').split(':').map((n) => parseInt(n, 10));
    const serveMins = (Number.isFinite(hh) ? hh : 9) * 60 + (Number.isFinite(mm) ? mm : 30);

    const fmtClock = (mins) => {
      const m = ((mins % 1440) + 1440) % 1440;
      const h = Math.floor(m / 60);
      const r = m % 60;
      return `${String(h).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    };

    const steps = selected
      .map((c) => {
        const dur = useOvenForHeavy && ['sausages', 'hashbrowns', 'bacon', 'tomatoes'].includes(c.id) ? c.ovenMin : c.panMin;
        return {
          id: c.id,
          label: c.label,
          tMinusMinutes: dur,
          startClock: fmtClock(serveMins - dur),
          timerMinutes: dur,
          action: c.action,
        };
      })
      .sort((a, b) => b.tMinusMinutes - a.tMinusMinutes);

    const totalMinutes = steps.length ? steps[0].tMinusMinutes : 0;
    const holdAdvice =
      equipment === 'one-skillet-oven'
        ? 'Pre-warm dinner plates and rest finished sausages, bacon, and black pudding in an 80 °C (175 °F) oven while frying bread and eggs.'
        : equipment === 'two-pans'
          ? 'Run proteins (sausages, bacon, black pudding) in Pan 1 and mushrooms, tomatoes, fried bread, and eggs in Pan 2 using transferred dripping.'
          : 'Roast sausages, hash browns, bacon, and tomatoes on a 200 °C / 180 °C Fan sheet pan while using one skillet for black pudding, mushrooms, and eggs.';

    steps.push({
      id: 'plate-serve',
      label: 'T-0 Plate & Pour Builder’s Tea',
      tMinusMinutes: 0,
      startClock: fmtClock(serveMins),
      timerMinutes: 1,
      action: 'Transfer meats from warming oven onto hot plates using sausages as a bean breakwater, crown with eggs, and pour freshly steeped tea.',
    });

    return {
      equipment,
      serveTime: fmtClock(serveMins),
      totalMinutes,
      holdAdvice,
      fsaReminder: 'UK FSA Core Check: Pork sausages, Lorne sausage, puddings & reheated bubble-and-squeak must hit 75 °C (167 °F) for 30s or 70 °C (158 °F) for 2 min.' + (selected.some((c) => c.id === 'eggs') ? ` ${EGG_SAFETY_RULE}` : ''),
      timeline: steps,
    };
  }

  function checkFsaBreakfastCoreTemp({ item = 'pork-sausage', audience = 'general' } = {}) {
    const key = normalize(item);
    if (/egg|yolk|poach|scramble/.test(key)) {
      return {
        item,
        ukFsaRule: EGG_SAFETY_RULE,
        coreTempC: null,
        coreTempF: null,
        authority: 'UK Food Standards Agency',
        sourceUrl: EGG_SAFETY_SOURCE,
      };
    }
    if (/bubble|squeak|leftover|reheat/.test(key)) {
      return {
        item,
        ukFsaRule: 'Refrigerate leftovers at <=5 °C within 2 hours, use strictly within 2 days of original cooking, reheat steaming hot to 75 °C (167 °F) for 30 seconds, and reheat ONCE only.',
        coreTempC: 75,
        coreTempF: 167,
        holdSeconds: 30,
        authority: 'UK Food Standards Agency (food.gov.uk)',
      };
    }
    return {
      item,
      ukFsaRule: 'Hold thickest centre at 75 °C (167 °F) for 30 seconds OR 70 °C (158 °F) for 2 full minutes; ensure no pink minced meat remains and juices run clear.',
      coreTempC: 75,
      coreTempF: 167,
      alternativeTempC: 70,
      alternativeHoldSeconds: 120,
      authority: 'UK Food Standards Agency (food.gov.uk)',
    };
  }

  const BUTCHER_SPECS = {
    'dry-cured-back-bacon': {
      code: 'UK Back Loin + Belly Tail · 3–4 mm',
      title: 'Dry-Cured British Back Bacon',
      script: 'Could I have 6 to 8 rashers of dry-cured back bacon cut 3 to 4 mm thick — dry-cured rather than wet-brined, with both the lean pork loin eye and streaky fat tail intact?',
      avoid: 'Avoid wet-injected bacon (weeps white albumin sludge), sweet maple US streaky, or fat-stripped Canadian peameal.',
    },
    'cumberland-lincolnshire-sausages': {
      code: '>=75–85% Coarse Pork · Rusk · Natural Hog Casing',
      title: 'Cumberland & Lincolnshire Sausages',
      script: 'I need thick coarse-cut British pork breakfast sausages (Cumberland pepper or Lincolnshire sage), 75–85% pork shoulder/belly with biscuit rusk in natural hog casings — no sweet maple syrup.',
      avoid: 'Avoid emulsified hot-dog texture, sugar-heavy American maple links, or collagen skins that burst in cast iron.',
    },
    'bury-black-and-white-pudding': {
      code: 'Pearl Barley / Pinhead Oats · 1.5–2 cm Slices',
      title: 'Bury Black Pudding & Irish White Pudding',
      script: 'Could I get a whole chub or four thick 1.5–2 cm slices of Bury/Stornoway black pudding (or Irish white pudding for an Ulster fry), firm enough to sear crisp without crumbling?',
      avoid: 'Avoid thin <8 mm supermarket slices that dry out brittle.',
    },
    'scottish-lorne-square-sausage': {
      code: 'Casing-Free 60/40 Beef-Pork Loaf · Coriander & Nutmeg',
      title: 'Scottish Lorne (Square) Sausage',
      script: 'Do you carry Scottish Lorne square sausage sliced 1.5 cm thick? Abroad: ask for 60/40 minced beef and pork shoulder with fine rusk, ground coriander, and nutmeg.',
      avoid: 'Avoid flat seasoned beef burger patties lacking rusk tenderness.',
    },
    'tattie-scones-and-ulster-farls': {
      code: 'Dry-Griddled Savoury Quarters · 5 mm',
      title: 'Tattie Scones & Ulster Soda/Potato Farls',
      script: 'Do you stock Scottish tattie scones, Ulster soda farls, or Irish potato farls in the British/Irish bakery or chilled section? Unsweetened savoury griddle quarters for frying in bacon fat.',
      avoid: 'Avoid sweet American biscuits or sugar-studded tea scones.',
    },
    'welsh-laverbread-and-cockles': {
      code: 'Cooked Porphyra Seaweed Puree + Shelled Cockles',
      title: 'Welsh Laverbread (Bara Lawr) & Cockles',
      script: 'Do you have tinned or fresh Welsh laverbread (cooked Porphyra seaweed puree) and shelled cockles? Coat laverbread in Scottish medium oatmeal and flash-warm cockles under 60 seconds.',
      avoid: 'Avoid crisp dry unsoaked nori sheets or over-boiling cockles past 1 minute.',
    },
    'cornish-hogs-pudding': {
      code: 'Coarse Pork + Suet + White Pepper & Mace · 2 cm',
      title: 'Cornish Hog’s Pudding',
      script: 'Could I have a coil of traditional Cornish hog’s pudding (coarse pork, suet, white pepper & mace)? Slice fridge-cold at 2 cm; outside the West Country, firm Irish white pudding is closest.',
      avoid: 'Avoid high-heat pan searing that melts out the suet and collapses slices.',
    },
    'british-beans-and-brown-sauce': {
      code: 'Haricot Tomato Beans (Teal Tin) + Tamarind Brown Sauce',
      title: 'British Baked Beans & Brown Sauce',
      script: 'Where is the British/International aisle for UK Heinz or Branston Baked Beans in savoury tomato sauce (teal tin) and malt-vinegar tamarind brown sauce (HP/Daddies)?',
      avoid: 'Avoid syrupy sweet American molasses/BBQ baked beans.',
    },
  };

  const REGIONAL_COMPARISONS = {
    'full-english': { name: 'Full English', proteins: 'Cumberland/Lincolnshire sausages, dry-cured back bacon, Bury black pudding', starch: 'Fried bread, toast, hash browns or bubble-and-squeak', beans: 'Yes (savoury tomato haricot, FDC 2707390)', signature: 'Cold-pan fat economy + sausage breakwater' },
    'full-scottish': { name: 'Full Scottish', proteins: 'Lorne square sausage, Stornoway black pudding, haggis slice, back bacon', starch: 'Tattie scones (potato scones) fried in dripping', beans: 'Optional', signature: 'Casing-free Lorne slice + pinhead-oat Stornoway pudding' },
    'full-welsh': { name: 'Full Welsh', proteins: 'Smoked back/streaky bacon, shelled cockles, pork sausages', starch: 'Oatmeal-coated laverbread cakes & toasted bread', beans: 'Optional', signature: 'Coastal Porphyra seaweed laverbread + 45-second flash-seared cockles' },
    'ulster-fry': { name: 'Ulster Fry', proteins: 'Pork sausages, back bacon, Irish white & black pudding', starch: 'Griddled Ulster soda farls & potato farls fried golden', beans: 'Traditionally NO (dry griddle canon)', signature: 'Twin buttermilk soda & potato farls crisp in bacon fat' },
    'west-country-and-cornish': { name: 'West Country & Cornish', proteins: 'Cornish hog’s pudding, back bacon, oak-smoked kippers', starch: 'Farmhouse white toast, fried bread, bubble-and-squeak cakes', beans: 'Optional', signature: 'White-pepper pork & suet hog’s pudding seared medium-low' },
    'vegetarian-vegan-and-modern-caff': { name: 'Vegetarian, Vegan & Modern Caff', proteins: 'Plant sausages, smoked tofu/halloumi, air-fryer high-protein swaps', starch: 'Air-fryer hash browns, sourdough, wilted spinach & field mushrooms', beans: 'Yes (high-fibre anchor)', signature: 'Staged 190 °C air-fryer basket + zero-water mushroom skillet' },
  };

  // ---------------- Audio Chime + Floating Step Timer ----------------

  let timerInterval = null;
  let timerRemaining = 0;
  let timerPaused = false;

  function playChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + i * 0.16 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.16);
        osc.stop(ctx.currentTime + i * 0.16 + 0.36);
      });
    } catch (_) {}
  }

  function startTimer(minutes, label) {
    const bar = document.getElementById('fu-timer-bar');
    const clock = document.getElementById('fu-timer-clock');
    const meta = document.getElementById('fu-timer-label');
    if (!bar || !clock) return;
    clearInterval(timerInterval);
    timerRemaining = Math.max(1, Math.round(minutes * 60));
    timerPaused = false;
    bar.hidden = false;
    if (meta) meta.textContent = label || 'Fry-Up Timer';
    const render = () => {
      const m = Math.floor(timerRemaining / 60);
      const s = timerRemaining % 60;
      clock.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };
    render();
    timerInterval = setInterval(() => {
      if (timerPaused) return;
      timerRemaining--;
      render();
      if (timerRemaining <= 0) {
        clearInterval(timerInterval);
        clock.textContent = 'DONE';
        playChime();
      }
    }, 1000);
  }

  document.getElementById('fu-timer-pause')?.addEventListener('click', (e) => {
    timerPaused = !timerPaused;
    e.currentTarget.textContent = timerPaused ? 'Resume' : 'Pause';
  });
  document.getElementById('fu-timer-close')?.addEventListener('click', () => {
    clearInterval(timerInterval);
    const bar = document.getElementById('fu-timer-bar');
    if (bar) bar.hidden = true;
  });

  // ---------------- Interactive Pan & Oven Synchronizer Binding ----------------

  function initPanSynchronizers() {
    document.querySelectorAll('[data-pan-synchronizer]').forEach((root) => {
      const form = root.querySelector('form[data-sync-form]') || root;
      const eqSel = root.querySelector('[data-sync-equipment]');
      const timeIn = root.querySelector('[data-sync-serve-time]');
      const listEl = root.querySelector('[data-sync-timeline]');
      const totalEl = root.querySelector('[data-sync-total]');
      const holdEl = root.querySelector('[data-sync-hold]');
      const safetyEl = root.querySelector('[data-sync-safety]');

      const compute = () => {
        const items = [...root.querySelectorAll('input[data-sync-item]:checked')].map((el) => el.dataset.syncItem);
        const equipment = eqSel?.value || 'one-skillet-oven';
        const serveTime = timeIn?.value || '09:30';
        return synchronizeFryupPanTimeline({ items, equipment, serveTime });
      };

      const render = () => {
        const res = compute();
        if (totalEl) totalEl.textContent = `${res.totalMinutes} min (Serve at ${res.serveTime})`;
        if (holdEl) holdEl.textContent = res.holdAdvice;
        if (safetyEl) safetyEl.textContent = res.fsaReminder;
        if (listEl) {
          listEl.innerHTML = res.timeline
            .map(
              (st) => `<li class="sync-step">
              <div>
                <div class="sync-step__clock tabular">${st.startClock} (T-${st.tMinusMinutes}m)</div>
              </div>
              <div>
                <strong>${st.label}</strong>
                <div class="sync-step__meta">${st.action}</div>
              </div>
              ${st.tMinusMinutes > 0 ? `<button type="button" class="pill-btn" data-start-timer="${st.timerMinutes}" data-timer-label="${st.label}">Start ${st.timerMinutes}m</button>` : '<span class="badge badge--region">Serve Hot</span>'}
            </li>`,
            )
            .join('');
        }
        try {
          localStorage.setItem('fryup_sync_state_v1', JSON.stringify({ equipment: res.equipment, serveTime: res.serveTime }));
        } catch (_) {}
        return res;
      };

      root.addEventListener('change', render);
      root.querySelector('[data-sync-print]')?.addEventListener('click', () => {
        render();
        window.print();
      });
      if (form && form.tagName === 'FORM') {
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const result = render();
          if (ev.agentInvoked && typeof ev.respondWith === 'function') {
            ev.respondWith(Promise.resolve(result));
          }
        });
      }
      render();
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-start-timer]');
    if (!btn) return;
    e.stopPropagation();
    const mins = parseFloat(btn.dataset.startTimer);
    if (mins > 0) startTimer(mins, btn.dataset.timerLabel || 'Step Timer');
  });

  // ---------------- Recipe Workspace: Scale, Dual Units, Checkboxes, Cook Mode ----------------

  const workspace = document.getElementById('fu-recipe-workspace');
  let activeScale = 1;
  let activeUnitMode = 'both';
  if (workspace) {
    const slug = workspace.dataset.recipeSlug || '';
    const baseServings = parseFloat(workspace.dataset.baseServings || '2');
    const unitLabel = workspace.dataset.unitLabel || 'servings';
    const yieldDisplay = document.getElementById('fu-yield-display');
    const advisory = document.getElementById('fu-scale-advisory');

    const updateIngredients = () => {
      workspace.querySelectorAll('[data-ing-qty]').forEach((el) => {
        const mQty = parseFloat(el.dataset.metricQty) * activeScale;
        const mUnit = el.dataset.metricUnit || '';
        const uQty = parseFloat(el.dataset.usQty) * activeScale;
        const uUnit = el.dataset.usUnit || '';
        const mStr = `${fmtNum(mQty)} ${mUnit}`.trim();
        const uStr = `${fmtNum(uQty)} ${uUnit}`.trim();
        if (activeUnitMode === 'metric') el.textContent = mStr;
        else if (activeUnitMode === 'us') el.textContent = uStr;
        else el.textContent = mStr === uStr ? mStr : `${mStr} (${uStr})`;
      });
      if (yieldDisplay) yieldDisplay.textContent = `${fmtNum(baseServings * activeScale)} ${unitLabel}`;
      if (advisory) advisory.hidden = activeScale < 2;
    };

    workspace.querySelectorAll('[data-scale]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeScale = parseFloat(btn.dataset.scale || '1');
        workspace.querySelectorAll('[data-scale]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        updateIngredients();
      });
    });

    workspace.querySelectorAll('[data-unit-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeUnitMode = btn.dataset.unitMode || 'both';
        workspace.querySelectorAll('[data-unit-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        updateIngredients();
      });
    });

    // Persistent prep checkboxes
    const storageKey = `fryup_prep_${slug}`;
    let checkedSet = new Set();
    try { checkedSet = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch (_) {}
    workspace.querySelectorAll('[data-ing-check]').forEach((cb) => {
      if (checkedSet.has(cb.dataset.ingCheck)) {
        cb.checked = true;
        cb.closest('.ing-item')?.classList.add('is-checked');
      }
      cb.addEventListener('change', () => {
        if (cb.checked) checkedSet.add(cb.dataset.ingCheck);
        else checkedSet.delete(cb.dataset.ingCheck);
        cb.closest('.ing-item')?.classList.toggle('is-checked', cb.checked);
        try { localStorage.setItem(storageKey, JSON.stringify([...checkedSet])); } catch (_) {}
      });
    });
    document.getElementById('fu-reset-prep')?.addEventListener('click', () => {
      checkedSet.clear();
      try { localStorage.removeItem(storageKey); } catch (_) {}
      workspace.querySelectorAll('[data-ing-check]').forEach((cb) => {
        cb.checked = false;
        cb.closest('.ing-item')?.classList.remove('is-checked');
      });
    });

    // Active step highlight
    workspace.querySelectorAll('.step-card').forEach((card) => {
      card.addEventListener('click', () => {
        workspace.querySelectorAll('.step-card').forEach((c) => c.classList.remove('is-active'));
        card.classList.add('is-active');
      });
    });
  }

  // Cook Mode + Wake Lock
  let wakeLock = null;
  document.getElementById('fu-cook-mode-btn')?.addEventListener('click', async (e) => {
    const active = document.documentElement.dataset.cookMode === 'true';
    const next = !active;
    document.documentElement.dataset.cookMode = String(next);
    e.currentTarget.setAttribute('aria-pressed', String(next));
    e.currentTarget.textContent = next ? 'Exit Cook Mode' : 'Cook Mode (Keep Screen Awake)';
    if (next && 'wakeLock' in navigator) {
      try { wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
    } else if (!next && wakeLock) {
      try { await wakeLock.release(); wakeLock = null; } catch (_) {}
    }
  });

  document.getElementById('fu-print-btn')?.addEventListener('click', () => {
    document.body.classList.remove('printing-grocery');
    window.print();
  });

  document.getElementById('fu-copy-link-btn')?.addEventListener('click', async (e) => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      e.currentTarget.textContent = 'Link Copied';
      setTimeout(() => { e.currentTarget.textContent = 'Copy Link'; }, 1800);
    } catch (_) {}
  });

  // 4-Slot Plate Drawer
  const plateDrawerBtn = document.getElementById('fu-plate-drawer-btn');
  const plateDrawer = document.getElementById('fu-plate-drawer');
  plateDrawerBtn?.addEventListener('click', () => {
    if (!plateDrawer) return;
    const open = plateDrawer.hidden;
    plateDrawer.hidden = !open;
    plateDrawerBtn.setAttribute('aria-expanded', String(open));
  });

  // Hosting Blueprint Clocks
  document.querySelectorAll('[data-blueprint-card]').forEach((card) => {
    const input = card.querySelector('[data-serve-time-input]');
    const update = () => {
      const [h, m] = String(input?.value || '09:30').split(':').map((n) => parseInt(n, 10));
      const base = (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 30);
      card.querySelectorAll('[data-offset-min]').forEach((el) => {
        const off = parseInt(el.dataset.offsetMin || '0', 10);
        const tot = ((base + off) % 1440 + 1440) % 1440;
        const hh = Math.floor(tot / 60);
        const mm = tot % 60;
        const ampm = hh >= 12 ? 'PM' : 'AM';
        const h12 = hh % 12 === 0 ? 12 : hh % 12;
        el.textContent = `${h12}:${String(mm).padStart(2, '0')} ${ampm}`;
      });
    };
    input?.addEventListener('change', update);
    update();
  });

  // Web Speech Pronunciation Pills (0 KB network cost)
  if (!('speechSynthesis' in window)) {
    document.querySelectorAll('[data-speak-text]').forEach((b) => { b.hidden = true; });
  } else {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-speak-text]');
      if (!btn) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(btn.dataset.speakText || '');
        u.lang = btn.dataset.speakLang || 'en-GB';
        u.rate = 0.94;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    });
  }

  // ---------------- Butcher & Grocer Counter Modal ----------------

  const counterModal = document.getElementById('fu-counter-modal');
  let lastTrigger = null;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-butcher-modal]');
    if (!btn || !counterModal) return;
    const spec = BUTCHER_SPECS[btn.dataset.openButcherModal];
    if (!spec) return;
    lastTrigger = btn;
    document.getElementById('fu-counter-code').textContent = spec.code;
    document.getElementById('fu-counter-title').textContent = spec.title;
    document.getElementById('fu-counter-script').textContent = spec.script;
    document.getElementById('fu-counter-avoid').textContent = spec.avoid;
    counterModal.showModal();
  });
  document.getElementById('fu-counter-close')?.addEventListener('click', () => {
    counterModal?.close();
    lastTrigger?.focus();
  });

  // ---------------- 5-Aisle Smart Grocery Aggregator ----------------

  const GROCERY_KEY = 'fryup_grocery_v1';
  const AISLE_ORDER = [
    ['butcher', 'Butcher Counter, Sausages, Bacon & Puddings'],
    ['dairy', 'Eggs, Butter & Dairy'],
    ['bakery', 'Bakery, Griddle Breads & Farls'],
    ['produce', 'Produce, Potatoes & Mushrooms'],
    ['pantry', 'British Grocer, Beans, Sauces & Tea'],
  ];
  let groceryIndexCache = null;

  async function loadGroceryIndex() {
    if (groceryIndexCache) return groceryIndexCache;
    const r = await fetch('/grocery-index.json');
    groceryIndexCache = await r.json();
    return groceryIndexCache;
  }

  function readGroceryState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(GROCERY_KEY) || '{}');
      return { recipes: parsed.recipes || {}, checked: parsed.checked || {} };
    } catch (_) {
      return { recipes: {}, checked: {} };
    }
  }
  function writeGroceryState(st) {
    try { localStorage.setItem(GROCERY_KEY, JSON.stringify(st)); } catch (_) {}
    updateGroceryBadge(st);
  }
  function updateGroceryBadge(st = readGroceryState()) {
    const badge = document.getElementById('fu-grocery-badge');
    if (badge) badge.textContent = String(Object.keys(st.recipes).length);
  }

  async function renderGroceryDrawer() {
    const body = document.getElementById('fu-grocery-body');
    if (!body) return;
    const st = readGroceryState();
    const slugs = Object.keys(st.recipes);
    if (!slugs.length) {
      body.innerHTML = '<p style="color:var(--ink-secondary)">Your Fry-Up Grocery List is empty. Tap <strong>+ Add to Grocery List</strong> on any recipe, 4-part plate, or hosting blueprint.</p>';
      return;
    }
    const idx = await loadGroceryIndex();
    const agg = new Map();
    const pillsHtml = slugs
      .map((s) => {
        const rec = idx[s];
        const mult = st.recipes[s] || 1;
        return `<span class="grocery-recipe-pill">${rec ? rec.titleEn : s} (${mult}x) <button type="button" data-remove-grocery-slug="${s}" aria-label="Remove ${s}">&times;</button></span>`;
      })
      .join('');

    for (const s of slugs) {
      const rec = idx[s];
      if (!rec) continue;
      const mult = st.recipes[s] || 1;
      for (const it of rec.items || []) {
        const factor = it.scalable === false ? 1 : mult;
        const cur = agg.get(it.key);
        if (!cur) {
          agg.set(it.key, {
            key: it.key,
            label: it.label,
            aisle: it.aisle || 'pantry',
            pantryKey: it.pantryKey || '',
            butcherSpecKey: it.butcherSpecKey || '',
            metricQty: it.metricQty * factor,
            metricUnit: it.metricUnit,
            usQty: it.usQty * factor,
            usUnit: it.usUnit,
          });
        } else if (cur.metricUnit === it.metricUnit) {
          cur.metricQty += it.metricQty * factor;
          if (cur.usUnit === it.usUnit) cur.usQty += it.usQty * factor;
        }
      }
    }

    let aislesHtml = '';
    for (const [aisleId, aisleLabel] of AISLE_ORDER) {
      const items = [...agg.values()].filter((x) => x.aisle === aisleId);
      if (!items.length) continue;
      aislesHtml += `<section class="grocery-aisle"><h3>${aisleLabel}</h3><ul class="ing-list">${items
        .map((it) => {
          const checked = !!st.checked[it.key];
          const qty = `${fmtNum(it.metricQty)} ${it.metricUnit} (${fmtNum(it.usQty)} ${it.usUnit})`;
          const badge = it.butcherSpecKey
            ? ` <button type="button" class="pill-btn" style="padding:2px 8px;font-size:11px" data-open-butcher-modal="${it.butcherSpecKey}">Butcher Spec</button>`
            : it.pantryKey
              ? ` <a href="/pantry/#${it.pantryKey}" style="font-size:12px">Pantry Sub</a>`
              : '';
          return `<li class="ing-item${checked ? ' is-checked' : ''}"><input type="checkbox" data-grocery-check="${it.key}"${checked ? ' checked' : ''}><span><strong class="tabular">${qty}</strong> ${it.label}${badge}</span></li>`;
        })
        .join('')}</ul></section>`;
    }

    body.innerHTML = `<div class="grocery-recipe-pills">${pillsHtml}</div>${aislesHtml}`;
  }

  const groceryDrawer = document.getElementById('fu-grocery-drawer');
  const drawerBackdrop = document.getElementById('fu-drawer-backdrop');
  const groceryTrigger = document.getElementById('fu-grocery-trigger');

  function openGroceryDrawer() {
    if (!groceryDrawer || !drawerBackdrop) return;
    groceryDrawer.hidden = false;
    drawerBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    groceryTrigger?.setAttribute('aria-expanded', 'true');
    renderGroceryDrawer();
  }
  function closeGroceryDrawer() {
    if (!groceryDrawer || !drawerBackdrop) return;
    groceryDrawer.hidden = true;
    drawerBackdrop.hidden = true;
    document.body.style.overflow = '';
    groceryTrigger?.setAttribute('aria-expanded', 'false');
    groceryTrigger?.focus();
  }

  groceryTrigger?.addEventListener('click', openGroceryDrawer);
  document.getElementById('fu-grocery-close')?.addEventListener('click', closeGroceryDrawer);
  drawerBackdrop?.addEventListener('click', closeGroceryDrawer);

  document.addEventListener('click', async (e) => {
    const singleBtn = e.target.closest('[data-add-recipe-grocery]');
    if (singleBtn) {
      const st = readGroceryState();
      st.recipes[singleBtn.dataset.addRecipeGrocery] = activeScale || 1;
      writeGroceryState(st);
      openGroceryDrawer();
      return;
    }
    const multiBtn = e.target.closest('[data-add-plate-grocery]');
    if (multiBtn) {
      const st = readGroceryState();
      for (const s of multiBtn.dataset.addPlateGrocery.split(',').filter(Boolean)) st.recipes[s] = st.recipes[s] || 1;
      writeGroceryState(st);
      openGroceryDrawer();
      return;
    }
    const remBtn = e.target.closest('[data-remove-grocery-slug]');
    if (remBtn) {
      const st = readGroceryState();
      delete st.recipes[remBtn.dataset.removeGrocerySlug];
      writeGroceryState(st);
      renderGroceryDrawer();
    }
  });

  document.getElementById('fu-grocery-body')?.addEventListener('change', (e) => {
    const cb = e.target.closest('[data-grocery-check]');
    if (!cb) return;
    const st = readGroceryState();
    st.checked[cb.dataset.groceryCheck] = cb.checked;
    writeGroceryState(st);
    cb.closest('.ing-item')?.classList.toggle('is-checked', cb.checked);
  });

  document.getElementById('fu-grocery-clear-checked')?.addEventListener('click', () => {
    const st = readGroceryState();
    st.checked = {};
    writeGroceryState(st);
    renderGroceryDrawer();
  });

  async function buildGroceryPlainText() {
    const body = document.getElementById('fu-grocery-body');
    const lines = ['FRYUP.UK — 5-AISLE BREAKFAST GROCERY LIST', ''];
    body?.querySelectorAll('.grocery-aisle').forEach((sec) => {
      lines.push(sec.querySelector('h3')?.textContent?.toUpperCase() || '');
      sec.querySelectorAll('.ing-item').forEach((li) => {
        const done = li.querySelector('input')?.checked ? '[x]' : '[ ]';
        lines.push(`${done} ${li.querySelector('span')?.textContent?.replace(/Butcher Spec|Pantry Sub/g, '').trim()}`);
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  document.getElementById('fu-grocery-copy')?.addEventListener('click', async () => {
    const fb = document.getElementById('fu-grocery-feedback');
    try {
      await navigator.clipboard.writeText(await buildGroceryPlainText());
      if (fb) fb.textContent = 'Copied clean aisle list to clipboard.';
    } catch (_) {}
  });
  document.getElementById('fu-grocery-share')?.addEventListener('click', async () => {
    const txt = await buildGroceryPlainText();
    if (navigator.share) {
      try { await navigator.share({ title: 'Fryup.UK Grocery List', text: txt }); } catch (_) {}
    } else {
      try { await navigator.clipboard.writeText(txt); } catch (_) {}
    }
  });
  document.getElementById('fu-grocery-print')?.addEventListener('click', () => {
    document.body.classList.add('printing-grocery');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-grocery'), 500);
  });

  // ---------------- Instant Search, Reverse-Fridge Matcher & Glossary ----------------

  let searchIndexCache = null;
  let glossaryCache = null;

  async function loadSearchIndex() {
    if (searchIndexCache) return searchIndexCache;
    const r = await fetch('/search-index.json');
    searchIndexCache = await r.json();
    return searchIndexCache;
  }

  async function loadGlossaryIndex() {
    if (glossaryCache) return glossaryCache;
    const r = await fetch('/glossary-index.json');
    glossaryCache = await r.json();
    return glossaryCache;
  }

  function matchRecipesByFridge(index, { availableIngredients = [], maxMinutes = 999, dietaryTag = '' } = {}) {
    const wanted = availableIngredients.map(normalize).filter(Boolean);
    const ready = [];
    const oneAway = [];
    for (const r of index) {
      if (maxMinutes && r.totalMinutes > maxMinutes) continue;
      if (dietaryTag && !r.dietaryTags.map(normalize).includes(normalize(dietaryTag))) continue;
      const keys = r.coreIngredientKeys || [];
      if (!wanted.length) continue;
      const matched = wanted.filter((w) => keys.includes(w) || (r.ingredientBlob || '').includes(w));
      if (!matched.length) continue;
      const missing = keys.filter((k) => !wanted.includes(k));
      if (matched.length === wanted.length && missing.length === 0) ready.push({ ...r, missingKeys: [] });
      else if (matched.length >= Math.max(1, wanted.length - 1)) oneAway.push({ ...r, missingKeys: missing.slice(0, 2) });
    }
    return { ready: ready.slice(0, 12), oneAway: oneAway.slice(0, 12) };
  }

  // Home instant search
  const homeSearch = document.getElementById('fu-home-search');
  const homeSearchOut = document.getElementById('fu-home-search-results');
  homeSearch?.addEventListener('input', async () => {
    const q = normalize(homeSearch.value.trim());
    if (!q) {
      if (homeSearchOut) { homeSearchOut.innerHTML = ''; homeSearchOut.hidden = true; }
      return;
    }
    const idx = await loadSearchIndex();
    const hits = idx.filter((r) => r.searchBlob.includes(q) || (r.ingredientBlob || '').includes(q)).slice(0, 8);
    if (homeSearchOut) {
      homeSearchOut.hidden = false;
      homeSearchOut.innerHTML = hits.length
        ? hits.map((h) => `<li><a href="/recipes/${h.slug}/"><strong>${h.titleEn}</strong><span class="tabular" style="font-size:12.5px;color:var(--ink-secondary)">${h.regionLabel} · ${h.totalMinutes} min</span></a></li>`).join('')
        : '<li style="padding:10px;color:var(--ink-secondary)">No matching fry-up recipes found.</li>';
    }
  });

  // Global Ctrl+K Search Modal
  const searchModal = document.getElementById('fu-search-modal');
  const searchInput = document.getElementById('fu-search-input');
  const searchResults = document.getElementById('fu-search-results');

  const openSearch = async () => {
    if (!searchModal) return;
    searchModal.showModal();
    searchInput?.focus();
    await loadSearchIndex();
  };
  document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', openSearch));
  document.getElementById('fu-search-close')?.addEventListener('click', () => searchModal?.close());
  searchInput?.addEventListener('input', async () => {
    const q = normalize(searchInput.value.trim());
    const idx = await loadSearchIndex();
    const hits = (q ? idx.filter((r) => r.searchBlob.includes(q) || (r.ingredientBlob || '').includes(q)) : idx).slice(0, 12);
    if (searchResults) {
      searchResults.innerHTML = hits
        .map((h) => `<li><a href="/recipes/${h.slug}/"><strong>${h.titleEn}</strong><span style="font-size:12.5px;color:var(--ink-secondary)">${h.courseEn} · ${h.totalMinutes}m</span></a></li>`)
        .join('');
    }
  });

  // Reverse-Fridge Matcher UI
  document.querySelectorAll('[data-pantry-matcher]').forEach((root) => {
    const selected = new Set();
    const readyList = root.querySelector('[data-pantry-ready-list]');
    const oneAwayList = root.querySelector('[data-pantry-oneaway-list]');
    const update = async () => {
      const idx = await loadSearchIndex();
      const { ready, oneAway } = matchRecipesByFridge(idx, { availableIngredients: [...selected] });
      if (readyList) {
        readyList.innerHTML = ready.length
          ? ready.map((r) => `<li><a href="/recipes/${r.slug}/"><strong>${r.titleEn}</strong></a> (${r.totalMinutes} min)</li>`).join('')
          : '<li style="color:var(--ink-secondary)">Select fridge staples above to reveal Ready-to-Cook matches.</li>';
      }
      if (oneAwayList) {
        oneAwayList.innerHTML = oneAway.length
          ? oneAway.map((r) => `<li><a href="/recipes/${r.slug}/"><strong>${r.titleEn}</strong></a>${r.missingKeys.length ? ` — add ${r.missingKeys.join(', ')}` : ''}</li>`).join('')
          : '<li style="color:var(--ink-secondary)">Near matches will appear here.</li>';
      }
    };
    root.querySelectorAll('[data-pantry-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.pantryChip;
        if (selected.has(key)) selected.delete(key);
        else selected.add(key);
        btn.setAttribute('aria-pressed', String(selected.has(key)));
        update();
      });
    });
  });

  // Recipe Index Facet Filters
  const filterWrap = document.getElementById('fu-recipe-filters');
  if (filterWrap) {
    const cards = [...document.querySelectorAll('[data-recipe-card]')];
    const searchEl = document.getElementById('fu-filter-search');
    const courseEl = document.getElementById('fu-filter-course');
    const regionEl = document.getElementById('fu-filter-region');
    const timeEl = document.getElementById('fu-filter-time');
    const countEl = document.getElementById('fu-filter-count');
    const runFilter = () => {
      const q = normalize(searchEl?.value || '');
      const c = courseEl?.value || '';
      const r = regionEl?.value || '';
      const maxT = parseInt(timeEl?.value || '999', 10);
      let shown = 0;
      for (const card of cards) {
        const ok =
          (!q || (card.dataset.search || '').includes(q)) &&
          (!c || card.dataset.course === c) &&
          (!r || card.dataset.region === r) &&
          parseInt(card.dataset.minutes || '0', 10) <= maxT;
        card.hidden = !ok;
        if (ok) shown++;
      }
      if (countEl) countEl.textContent = `${shown} of ${cards.length} recipes`;
    };
    [searchEl, courseEl, regionEl, timeEl].forEach((el) => el?.addEventListener('input', runFilter));
    [courseEl, regionEl, timeEl].forEach((el) => el?.addEventListener('change', runFilter));
  }

  // Glossary Live Search & Tabs
  const glossSearch = document.getElementById('fu-glossary-search');
  if (glossSearch) {
    const cards = [...document.querySelectorAll('[data-glossary-card]')];
    let activeCat = 'all';
    const filterGloss = () => {
      const q = normalize(glossSearch.value.trim());
      for (const c of cards) {
        const okCat = activeCat === 'all' || c.dataset.glossaryCat === activeCat;
        const okQ = !q || (c.dataset.glossarySearch || '').includes(q);
        c.hidden = !(okCat && okQ);
      }
    };
    glossSearch.addEventListener('input', filterGloss);
    document.querySelectorAll('[data-glossary-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeCat = tab.dataset.glossaryTab || 'all';
        document.querySelectorAll('[data-glossary-tab]').forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
        filterGloss();
      });
    });
  }

  // Global Keyboard Shortcuts (Ctrl/Cmd+K & Escape Cleanup)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      if (groceryDrawer && !groceryDrawer.hidden) closeGroceryDrawer();
      if (counterModal?.open) { counterModal.close(); lastTrigger?.focus(); }
      if (searchModal?.open) searchModal.close();
    }
  });

  // ---------------- 8 Deterministic WebMCP Tools (navigator.modelContext) ----------------

  window.__fryupTools = {
    synchronizeFryupPanTimeline,
    checkFsaBreakfastCoreTemp,
    compareRegionalIslesFryups: ({ region = '' } = {}) =>
      region && REGIONAL_COMPARISONS[region] ? REGIONAL_COMPARISONS[region] : REGIONAL_COMPARISONS,
    lookupBritishButcherOrExpatSubstitute: ({ item = '' } = {}) => {
      const q = normalize(item);
      for (const [k, v] of Object.entries(BUTCHER_SPECS)) {
        if (k.includes(q) || normalize(v.title).includes(q)) return { key: k, ...v };
      }
      return { matches: Object.values(BUTCHER_SPECS) };
    },
  };

  function registerWebMcpTools() {
    if (!navigator.modelContext || typeof navigator.modelContext.registerTool !== 'function') return;
    const tools = [
      {
        name: 'search_fryup_recipes',
        description: 'Search all 84 Fryup.UK British & Irish Isles breakfast recipes by keyword, region, course, or max cook time.',
        execute: async ({ query = '', region = '', course = '', maxMinutes = 999 } = {}) => {
          const idx = await loadSearchIndex();
          const q = normalize(query);
          return idx
            .filter((r) => (!q || r.searchBlob.includes(q)) && (!region || r.region === region) && (!course || r.course === course) && r.totalMinutes <= maxMinutes)
            .slice(0, 15);
        },
      },
      {
        name: 'scale_fryup_recipe',
        description: 'Scale dual UK Metric and US Imperial ingredients for any Fryup.UK recipe slug by multiplier (0.5x to 3x).',
        execute: async ({ slug = 'classic-full-english-breakfast', multiplier = 1 } = {}) => {
          const idx = await loadGroceryIndex();
          const rec = idx[slug];
          if (!rec) return { error: `Unknown slug: ${slug}` };
          const mult = Math.max(0.5, Math.min(3, Number(multiplier) || 1));
          return {
            slug,
            title: rec.titleEn,
            servings: rec.baseServings * mult,
            items: rec.items.map((it) => ({
              item: it.label,
              metric: `${fmtNum(it.metricQty * (it.scalable === false ? 1 : mult))} ${it.metricUnit}`,
              us: `${fmtNum(it.usQty * (it.scalable === false ? 1 : mult))} ${it.usUnit}`,
            })),
          };
        },
      },
      {
        name: 'synchronize_fryup_pan_timeline',
        description: 'Generate a deterministic reverse-clock T-minus & real-clock cooking schedule so every Full English component lands hot at T-0.',
        execute: async (args) => synchronizeFryupPanTimeline(args),
      },
      {
        name: 'lookup_british_butcher_or_expat_substitute',
        description: 'Retrieve UK-to-US/Expat butcher and British grocer counter specifications (back bacon, Cumberland sausages, black/white/hog pudding, Lorne, farls, laverbread, baked beans).',
        execute: async (args) => window.__fryupTools.lookupBritishButcherOrExpatSubstitute(args),
      },
      {
        name: 'check_fsa_breakfast_core_temp',
        description: 'Return verified UK Food Standards Agency (FSA) thermal safety rules for pork sausages, puddings, reheated bubble-and-squeak, and British Lion eggs.',
        execute: async (args) => checkFsaBreakfastCoreTemp(args),
      },
      {
        name: 'compare_regional_isles_fryups',
        description: 'Compare the 6 British & Irish Isles breakfast traditions (Full English, Full Scottish, Full Welsh, Ulster Fry, West Country & Cornish, Modern Caff).',
        execute: async (args) => window.__fryupTools.compareRegionalIslesFryups(args),
      },
      {
        name: 'match_fryup_by_fridge',
        description: 'Match Fryup.UK breakfast recipes against available fridge and pantry ingredients into Ready to Cook Now vs One Ingredient Away tiers.',
        execute: async (args) => matchRecipesByFridge(await loadSearchIndex(), args),
      },
      {
        name: 'define_british_breakfast_term',
        description: 'Look up authoritative definitions, pronunciation, and expat takeaways from the 54-term Fryup.UK Culinary Glossary.',
        execute: async ({ term = '' } = {}) => {
          const list = await loadGlossaryIndex();
          const q = normalize(term);
          return list.filter((t) => t.searchBlob.includes(q)).slice(0, 5);
        },
      },
    ];
    for (const tool of tools) {
      try { navigator.modelContext.registerTool(tool); } catch (_) {}
    }
  }

  // Scoped Offline Kitchen Service Worker Registration
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  initPanSynchronizers();
  updateGroceryBadge();
  registerWebMcpTools();
})();
