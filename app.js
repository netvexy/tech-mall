/* =====================================================================
   노트북·테크 큐레이션 몰 — 화면 동작 (검색·맞춤 추천·비교·찜·공유)
   상품 데이터·제휴 링크는 같은 폴더의 products.js 에서 수정하세요.
   ===================================================================== */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : {};
  var CFG = root.TM_CONFIG || {};
  var PRODUCTS = Array.isArray(root.TM_PRODUCTS) ? root.TM_PRODUCTS : [];
  var PRESETS = Array.isArray(root.TM_PRESETS) ? root.TM_PRESETS : [];
  var MAX_CMP = Number(CFG.compareMax) > 0 ? Number(CFG.compareMax) : 3;
  var PRICE_TAG = String(CFG.priceTagText || '참고가');
  var PRICE_CHECK = String(CFG.priceCheckText || '쿠팡에서 최신가 확인');

  var CATS = ['전체', '휴대용/대학생', '사무/가성비', '게임/고성능', '주변기기'];
  var BUDGETS = [0, 500000, 1500000, 2000000, 4000000, 5000000];
  var WEIGHTS = [0, 1.3, 1.5, 2];
  var SORTS = ['rec', 'low', 'high', 'light'];
  var ICONS = ['laptop', 'air', 'office', 'gaming', 'mouse', 'ssd'];

  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var fmt = function (n) { return Number(n).toLocaleString('ko-KR'); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var ui = { cat: '전체', q: '', sort: 'rec', budget: 0, weight: 0, preset: '', onlyFav: false };

  function isFav(id) { return lsGet('fav_' + id) === '1'; }
  function isCmp(id) { return lsGet('cmp_' + id) === '1'; }
  function favMap() {
    var m = {};
    PRODUCTS.forEach(function (p) { if (isFav(p.id)) m[p.id] = true; });
    return m;
  }
  function cmpList() { return PRODUCTS.filter(function (p) { return isCmp(p.id); }); }
  function getP(id) {
    for (var i = 0; i < PRODUCTS.length; i++) { if (PRODUCTS[i].id === id) return PRODUCTS[i]; }
    return null;
  }
  function getPreset(id) {
    for (var i = 0; i < PRESETS.length; i++) { if (PRESETS[i].id === id) return PRESETS[i]; }
    return null;
  }
  function isValidHttpUrl(v) { return /^https?:\/\/[^\s]+$/i.test(String(v || '').trim()); }
  function affiliateUrl(p) {
    var v = String(p.affiliateUrl || '').trim();
    return isValidHttpUrl(v) ? v : '';
  }
  function refUrl(p) {
    var v = String(p.url || '').trim();
    return isValidHttpUrl(v) ? v : '#';
  }

  /* 가격은 확정가가 아닌 참고가로 표시합니다.
     products.js의 priceNote가 '참고가 (…)' 형태면 가격 옆 '참고가' 배지와 겹치지 않게 안쪽 안내만 뽑습니다. */
  function priceNoteText(p) {
    var note = String(p.priceNote || '').trim();
    var m = note.match(/^참고가\s*\((.+)\)$/);
    return m ? m[1].trim() : note;
  }
  function refPriceHTML(p) {
    return '<div class="price-row">' +
        '<span class="price-tag">' + esc(PRICE_TAG) + '</span>' +
        '<span class="price">' + fmt(p.price) + '<small>원</small></span>' +
      '</div>' +
      '<div class="price-live">' + glyph('info') + '<span>' + esc(PRICE_CHECK) + '</span></div>' +
      '<div class="price-note">' + esc(priceNoteText(p)) + (p.src ? ' · 출처 ' + esc(p.src) : '') + '</div>';
  }

  /* ---------- 필터·정렬 (화면 없이도 테스트할 수 있는 순수 함수) ---------- */

  function matchesPreset(p, preset) {
    if (!preset) return true;
    if (preset.kind === 'laptop' && p.kind !== 'laptop') return false;
    if (preset.cat && preset.cat !== '전체' && p.cat !== preset.cat) return false;
    if (preset.budget && p.price > Number(preset.budget)) return false;
    if (preset.weight) {
      if (p.kind !== 'laptop' || !(Number(p.weightKg) > 0) || Number(p.weightKg) > Number(preset.weight) + 0.0001) return false;
    }
    return true;
  }

  function presetState(preset) {
    return {
      cat: preset.cat || '전체', q: '', sort: 'rec',
      budget: Number(preset.budget) || 0,
      weight: Number(preset.weight) || 0,
      preset: preset.id,
      onlyFav: false
    };
  }

  function filterProducts(state, favs) {
    var preset = state.preset ? getPreset(state.preset) : null;
    var q = String(state.q || '').trim().toLowerCase();
    var words = q ? q.split(/\s+/) : [];
    return PRODUCTS.filter(function (p) {
      if (!matchesPreset(p, preset)) return false;
      if (state.onlyFav && !(favs && favs[p.id])) return false;
      if (state.cat && state.cat !== '전체' && p.cat !== state.cat) return false;
      if (state.budget && p.price > Number(state.budget)) return false;
      if (state.weight) {
        if (p.kind !== 'laptop' || !(Number(p.weightKg) > 0) || Number(p.weightKg) > Number(state.weight) + 0.0001) return false;
      }
      if (!words.length) return true;
      var hay = [p.name, p.model, p.cat, p.reason, p.chip, p.gpu, p.ram, p.ssd, p.display, p.weight, p.battery, p.extra, p.tags].join(' ').toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }

  function sortProducts(list, sort) {
    var idx = {};
    PRODUCTS.forEach(function (p, i) { idx[p.id] = i; });
    return list.slice().sort(function (a, b) {
      if (sort === 'low') return a.price - b.price;
      if (sort === 'high') return b.price - a.price;
      if (sort === 'light') {
        var aw = a.kind === 'laptop' ? Number(a.weightKg) : Infinity;
        var bw = b.kind === 'laptop' ? Number(b.weightKg) : Infinity;
        if (aw !== bw) return aw - bw;
        return idx[a.id] - idx[b.id];
      }
      return idx[a.id] - idx[b.id];
    });
  }

  function presetCount(preset) {
    return filterProducts(presetState(preset), null).length;
  }

  /* 화면(DOM)이 없는 테스트 환경에서는 순수 함수만 노출하고 종료 */
  if (typeof document === 'undefined') {
    root.TM_TEST = {
      filter: function (state, favs) { return filterProducts(state, favs).map(function (p) { return p.id; }); },
      sort: function (ids, sort) {
        var list = ids ? ids.map(getP).filter(Boolean) : PRODUCTS;
        return sortProducts(list, sort).map(function (p) { return p.id; });
      },
      presetCount: presetCount,
      presetState: presetState,
      getPreset: getPreset,
      affiliateUrl: affiliateUrl,
      priceNoteText: priceNoteText,
      refPriceHTML: refPriceHTML,
      matchesPreset: matchesPreset,
      constants: { CATS: CATS, BUDGETS: BUDGETS, WEIGHTS: WEIGHTS, SORTS: SORTS, PRICE_TAG: PRICE_TAG, PRICE_CHECK: PRICE_CHECK, MAX_CMP: MAX_CMP }
    };
    return;
  }

  /* ---------- DOM ---------- */

  var gridEl = $('#grid'), chipsEl = $('#chips'), qEl = $('#q'), sortEl = $('#sort');
  var budgetEl = $('#budget'), weightEl = $('#weight');
  var presetsEl = $('#presets'), presetNoteEl = $('#presetNote');
  var resetEl = $('#resetFilters');
  var cmpbarEl = $('#cmpbar'), overlayEl = $('#overlay'), sheetBodyEl = $('#sheetBody');
  var toastEl = $('#toast');
  var lastFocus = null;
  var toastTimer = null;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  function glyph(name) {
    return '<svg class="glyph" aria-hidden="true" focusable="false"><use href="#glyph-' + name + '"></use></svg>';
  }
  function iconSvg(name) {
    var n = ICONS.indexOf(name) !== -1 ? name : 'laptop';
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ph-' + n + '"></use></svg>';
  }
  function toneClass(t) {
    return 'tone-' + String(t || 'slate').replace(/[^a-z0-9_-]/gi, '');
  }

  function visibleProducts() {
    return sortProducts(filterProducts(ui, favMap()), ui.sort);
  }

  var SPEC_ROWS = [
    ['chip', 'CPU·칩'], ['gpu', 'GPU'], ['ram', 'RAM'], ['ssd', '저장장치'],
    ['display', '화면'], ['weight', '무게'], ['battery', '배터리'], ['extra', '특징']
  ];

  function specRows(p) {
    return SPEC_ROWS.filter(function (r) { return p[r[0]] && String(p[r[0]]).trim(); }).map(function (r) {
      return '<dt>' + r[1] + '</dt><dd>' + esc(p[r[0]]) + '</dd>';
    }).join('');
  }

  function ctaHTML(p, cls) {
    var aff = affiliateUrl(p);
    var c = 'buy' + (aff ? '' : ' ghost') + (cls ? ' ' + cls : '');
    if (aff) {
      return '<a class="' + c + '" data-buy href="' + esc(aff) + '" target="_blank" rel="sponsored noopener noreferrer"><span>쿠팡에서 최신가 보기 ↗</span><span class="buy-tag">제휴</span></a>';
    }
    return '<a class="' + c + '" data-buy href="' + esc(refUrl(p)) + '" target="_blank" rel="noopener noreferrer"><span>제품 정보·시세 보기</span></a>';
  }

  function cardHTML(p) {
    var fav = isFav(p.id), cmp = isCmp(p.id);
    var aff = affiliateUrl(p);
    return '' +
      '<article class="card" data-id="' + esc(p.id) + '">' +
        '<div class="card-top">' +
          '<span class="pic ' + toneClass(p.tone) + '" aria-hidden="true">' + iconSvg(p.icon) + '</span>' +
          '<div class="ct">' +
            '<div class="cat">' + esc(p.cat) + '</div>' +
            '<h3 class="name">' + esc(p.name) + '</h3>' +
            '<div class="model">' + esc(p.model) + '</div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          refPriceHTML(p) +
        '</div>' +
        '<p class="reason">' + esc(p.reason) + '</p>' +
        '<dl class="specs">' + specRows(p) + '</dl>' +
        '<div class="btns">' +
          '<button type="button" class="btn-sm" data-act="fav" aria-pressed="' + fav + '">' + glyph('heart') + '찜</button>' +
          '<button type="button" class="btn-sm" data-act="cmp" aria-pressed="' + cmp + '">' + glyph('plus') + '비교</button>' +
          (aff ? '<a class="btn-sm" href="' + esc(refUrl(p)) + '" target="_blank" rel="noopener noreferrer">' + glyph('link') + '제품 정보</a>' : '') +
        '</div>' +
        ctaHTML(p) +
      '</article>';
  }

  function renderPresets() {
    presetsEl.innerHTML = PRESETS.map(function (pr) {
      var n = presetCount(pr);
      var on = ui.preset === pr.id;
      return '<button type="button" class="preset" data-preset="' + esc(pr.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="pc">' + n + '종</span>' +
        '<span class="pl">' + esc(pr.label) + '</span>' +
        '<span class="pd">' + esc(pr.desc || '') + '</span>' +
        '</button>';
    }).join('');
  }

  function renderChips() {
    var favN = PRODUCTS.filter(function (p) { return isFav(p.id); }).length;
    var html = CATS.map(function (c) {
      var n = c === '전체' ? PRODUCTS.length : PRODUCTS.filter(function (p) { return p.cat === c; }).length;
      return '<button type="button" class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (ui.cat === c) + '">' + esc(c) + '<span class="n">' + n + '</span></button>';
    }).join('');
    html += '<button type="button" class="chip chip-fav" data-favonly aria-pressed="' + (ui.onlyFav ? 'true' : 'false') + '">' +
      glyph('heart') + '찜만 보기<span class="n" data-favcount>' + favN + '</span></button>';
    chipsEl.innerHTML = html;
  }

  function updateStatus() {
    var favN = PRODUCTS.filter(function (p) { return isFav(p.id); }).length;
    var cmpN = cmpList().length;
    $('#statusMini').textContent = '찜 ' + favN + ' · 비교 ' + cmpN + '/' + MAX_CMP;
    var fc = chipsEl.querySelector('[data-favcount]');
    if (fc) fc.textContent = favN;
    var fp = chipsEl.querySelector('[data-favonly]');
    if (fp) fp.setAttribute('aria-pressed', ui.onlyFav ? 'true' : 'false');
  }

  function hasActiveFilter() {
    return !!(ui.preset || ui.cat !== '전체' || ui.budget || ui.weight || ui.q.trim() || ui.onlyFav);
  }

  function emptyMessage() {
    var favN = PRODUCTS.filter(function (p) { return isFav(p.id); }).length;
    if (ui.onlyFav && favN === 0) return '찜한 상품이 아직 없어요. 상품 카드의 ‘찜’을 누르면 여기에 모아 볼 수 있어요.';
    if (ui.preset) return '이 맞춤 추천에 해당하는 상품이 없어요. 다른 추천을 골라 보세요.';
    return '조건에 맞는 상품이 없어요. 검색어나 필터를 바꿔 보세요.';
  }

  function updatePresetNote(count) {
    var pr = ui.preset ? getPreset(ui.preset) : null;
    if (!pr) {
      presetNoteEl.hidden = true;
      presetNoteEl.textContent = '';
      return;
    }
    presetNoteEl.hidden = false;
    presetNoteEl.textContent = count > 0
      ? '‘' + pr.label + '’ 추천 ' + count + '종 표시 중 — ' + (pr.desc || '') + '. 조건을 바꾸면 맞춤 추천이 해제돼요.'
      : '‘' + pr.label + '’ 추천에 맞는 상품이 없어요. 조건을 바꾸거나 다른 추천을 골라 보세요.';
  }

  function renderCards() {
    var list = visibleProducts();
    if (!list.length) {
      gridEl.innerHTML = '<div class="empty"><p>' + esc(emptyMessage()) + '</p>' +
        '<button type="button" class="pill-btn" data-act="resetall">조건 초기화</button></div>';
    } else {
      gridEl.innerHTML = list.map(cardHTML).join('');
    }
    $('#count').textContent = list.length === PRODUCTS.length
      ? list.length + '개 상품'
      : list.length + '개 표시 · 전체 ' + PRODUCTS.length + '개';
    updateStatus();
    updatePresetNote(list.length);
  }

  function renderBar() {
    var list = cmpList();
    if (!list.length) {
      cmpbarEl.hidden = true;
      return;
    }
    cmpbarEl.hidden = false;
    $('#cmpNames').textContent = list.map(function (p) { return p.short; }).join(' · ');
    $('#openCmp').textContent = '비교하기 (' + list.length + ')';
    $('#cmpMeta').textContent = list.length + '/' + MAX_CMP;
  }

  function syncControls() {
    var bv = String(ui.budget || 0);
    var wv = String(ui.weight || 0);
    if (budgetEl.value !== bv) budgetEl.value = bv;
    if (weightEl.value !== wv) weightEl.value = wv;
    if (sortEl.value !== ui.sort) sortEl.value = ui.sort;
    if (qEl.value !== ui.q) qEl.value = ui.q;
    resetEl.hidden = !hasActiveFilter();
  }

  function syncUrl() {
    try {
      if (!window.history || !window.history.replaceState) return;
      if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
      var parts = [];
      function add(k, v) { parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); }
      if (ui.preset) {
        add('preset', ui.preset);
      } else {
        if (ui.cat !== '전체') add('cat', ui.cat);
        if (ui.budget) add('budget', ui.budget);
        if (ui.weight) add('weight', ui.weight);
        if (ui.q.trim()) add('q', ui.q.trim());
        if (ui.onlyFav) add('fav', '1');
      }
      if (ui.sort !== 'rec') add('sort', ui.sort);
      var qs = parts.join('&');
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    } catch (e) {}
  }

  function renderAll() {
    renderPresets();
    renderChips();
    renderCards();
    renderBar();
    syncControls();
    syncUrl();
  }

  function resetFilters() {
    ui.cat = '전체';
    ui.q = '';
    ui.budget = 0;
    ui.weight = 0;
    ui.preset = '';
    ui.onlyFav = false;
    renderAll();
  }

  function applyPreset(id) {
    var pr = getPreset(id);
    if (!pr) return;
    var st = presetState(pr);
    ui.cat = st.cat;
    ui.q = st.q;
    ui.budget = st.budget;
    ui.weight = st.weight;
    ui.preset = pr.id;
    ui.onlyFav = false;
    renderAll();
    var nb = presetsEl.querySelector('[data-preset="' + id + '"]');
    if (nb) { try { nb.focus(); } catch (e) {} }
  }

  function parseInitialState() {
    var sp;
    try { sp = new URLSearchParams(window.location.search); } catch (e) { return; }
    var sort = sp.get('sort');
    if (sort && SORTS.indexOf(sort) !== -1) ui.sort = sort;
    var pid = sp.get('preset');
    var pr = pid ? getPreset(pid) : null;
    if (pr) {
      var st = presetState(pr);
      ui.preset = pr.id;
      ui.cat = st.cat;
      ui.budget = st.budget;
      ui.weight = st.weight;
      return;
    }
    var cat = sp.get('cat');
    if (cat && CATS.indexOf(cat) !== -1 && cat !== '전체') ui.cat = cat;
    var budget = Number(sp.get('budget') || 0);
    if (BUDGETS.indexOf(budget) !== -1) ui.budget = budget;
    var weight = Number(sp.get('weight') || 0);
    if (WEIGHTS.indexOf(weight) !== -1) ui.weight = weight;
    if (sp.get('fav') === '1') ui.onlyFav = true;
    var q = sp.get('q');
    if (q) ui.q = String(q).slice(0, 60);
  }

  function applyDisclosure() {
    var hide = CFG.showAffiliateDisclosure === false;
    var nodes = document.querySelectorAll('[data-aff-disclosure]');
    Array.prototype.forEach.call(nodes, function (el) { el.hidden = hide; });
    if (CFG.disclosureText) {
      var texts = document.querySelectorAll('[data-aff-disclosure-text]');
      Array.prototype.forEach.call(texts, function (el) { el.textContent = CFG.disclosureText; });
    }
  }

  /* ---------- 이벤트 ---------- */

  gridEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    if (act === 'resetall') { resetFilters(); return; }
    var cardEl = b.closest('.card');
    if (!cardEl) return;
    var id = cardEl.dataset.id;

    if (act === 'fav') {
      if (isFav(id)) {
        lsDel('fav_' + id);
        b.setAttribute('aria-pressed', 'false');
        toast('찜을 해제했어요');
      } else {
        lsSet('fav_' + id, '1');
        b.setAttribute('aria-pressed', 'true');
        toast('찜한 상품에 담았어요');
      }
      if (ui.onlyFav) renderCards(); else updateStatus();
      return;
    }

    if (act === 'cmp') {
      if (isCmp(id)) {
        lsDel('cmp_' + id);
        b.setAttribute('aria-pressed', 'false');
        toast('비교함에서 뺐어요');
      } else {
        var cur = cmpList();
        if (cur.length >= MAX_CMP) {
          toast('비교함은 최대 ' + MAX_CMP + '개까지 담을 수 있어요. 하나를 빼고 담아 주세요.');
          return;
        }
        lsSet('cmp_' + id, '1');
        b.setAttribute('aria-pressed', 'true');
        toast('비교함에 담았어요 (' + (cur.length + 1) + '/' + MAX_CMP + ')');
      }
      updateStatus();
      renderBar();
      if (!overlayEl.hidden) buildSheet();
      return;
    }
  });

  presetsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-preset]');
    if (!b) return;
    var id = b.dataset.preset;
    if (ui.preset === id) { resetFilters(); return; }
    applyPreset(id);
  });

  chipsEl.addEventListener('click', function (e) {
    var c = e.target.closest('.chip');
    if (!c) return;
    if (c.hasAttribute('data-favonly')) {
      ui.onlyFav = !ui.onlyFav;
      ui.preset = '';
      renderAll();
      return;
    }
    ui.cat = c.dataset.cat;
    ui.preset = '';
    renderAll();
  });

  qEl.addEventListener('input', function () {
    ui.q = qEl.value;
    ui.preset = '';
    renderAll();
  });

  budgetEl.addEventListener('change', function () {
    ui.budget = Number(budgetEl.value) || 0;
    ui.preset = '';
    renderAll();
  });

  weightEl.addEventListener('change', function () {
    ui.weight = Number(weightEl.value) || 0;
    ui.preset = '';
    renderAll();
  });

  sortEl.addEventListener('change', function () {
    ui.sort = sortEl.value;
    renderCards();
    syncUrl();
  });

  resetEl.addEventListener('click', resetFilters);

  /* ---------- 비교 시트 ---------- */

  var CMP_ROWS = [
    { label: '가격', always: true, render: function (p) {
      return '<div class="price-row cmp-price"><span class="price-tag">' + esc(PRICE_TAG) + '</span><b>' + fmt(p.price) + '원</b></div>' +
        '<div class="price-live">' + esc(PRICE_CHECK) + '</div>';
    } },
    { label: 'CPU·칩', key: 'chip' },
    { label: 'GPU', key: 'gpu' },
    { label: 'RAM', key: 'ram' },
    { label: '저장장치', key: 'ssd' },
    { label: '화면', key: 'display' },
    { label: '무게', key: 'weight' },
    { label: '배터리', key: 'battery' },
    { label: '특징', key: 'extra' },
    { label: '한 줄 추천 이유', always: true, render: function (p) { return esc(p.reason); } }
  ];

  function buildSheet() {
    var list = cmpList();
    $('#sheetCount').textContent = list.length + '/' + MAX_CMP;
    if (!list.length) {
      sheetBodyEl.innerHTML = '<p class="empty">비교함이 비어 있어요. 상품 카드의 “비교”를 눌러 담아 보세요.</p>';
      return;
    }
    var cols = '64px repeat(' + list.length + ', minmax(0, 1fr))';
    var html = '<div class="cmp-table" style="grid-template-columns:' + cols + '">';
    html += '<div></div>';
    list.forEach(function (p) {
      html += '<div class="th">' +
        '<span class="pic pic-sm ' + toneClass(p.tone) + '" aria-hidden="true">' + iconSvg(p.icon) + '</span>' +
        '<div>' + esc(p.short) + '</div>' +
        '<button type="button" class="th-x" data-act="rmcmp" data-id="' + esc(p.id) + '" aria-label="' + esc(p.short) + ' 비교함에서 빼기">' + glyph('x') + '</button>' +
        '</div>';
    });
    CMP_ROWS.forEach(function (row) {
      if (!row.always) {
        var any = list.some(function (p) { return String(p[row.key] || '').trim(); });
        if (!any) return;
      }
      html += '<div class="lab">' + row.label + '</div>';
      list.forEach(function (p) {
        var val = row.render ? row.render(p) : esc(String(p[row.key] || '').trim() || '—');
        html += '<div class="val">' + val + '</div>';
      });
    });
    html += '<div class="lab">링크</div>';
    list.forEach(function (p) { html += '<div class="val">' + ctaHTML(p, 'buy-sm') + '</div>'; });
    html += '</div>';
    html += '<p class="cmp-note">표시 가격은 ' + esc(PRICE_TAG) + '이며, 실시간 판매가·옵션·재고는 쿠팡에서 확인하세요.</p>';
    sheetBodyEl.innerHTML = html;
  }

  function openSheet() {
    lastFocus = document.activeElement;
    buildSheet();
    overlayEl.hidden = false;
    var closeBtn = $('#sheetClose');
    if (closeBtn) { try { closeBtn.focus(); } catch (e) {} }
  }
  function closeSheet() {
    overlayEl.hidden = true;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    lastFocus = null;
  }

  $('#openCmp').addEventListener('click', openSheet);
  $('#sheetClose').addEventListener('click', closeSheet);
  overlayEl.addEventListener('click', function (e) { if (e.target === overlayEl) closeSheet(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !overlayEl.hidden) closeSheet();
  });

  $('#clearCmp').addEventListener('click', function () {
    cmpList().forEach(function (p) { lsDel('cmp_' + p.id); });
    Array.prototype.forEach.call(gridEl.querySelectorAll('[data-act="cmp"]'), function (b) {
      b.setAttribute('aria-pressed', 'false');
    });
    updateStatus();
    renderBar();
    if (!overlayEl.hidden) buildSheet();
    toast('비교함을 비웠어요');
  });

  sheetBodyEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act="rmcmp"]');
    if (!b) return;
    var id = b.dataset.id;
    lsDel('cmp_' + id);
    var cardEl = gridEl.querySelector('.card[data-id="' + id + '"]');
    if (cardEl) {
      var cmpBtn = cardEl.querySelector('[data-act="cmp"]');
      if (cmpBtn) cmpBtn.setAttribute('aria-pressed', 'false');
    }
    updateStatus();
    renderBar();
    if (!cmpList().length) { closeSheet(); toast('비교함을 비웠어요'); }
    else { buildSheet(); toast('비교함에서 뺐어요'); }
  });

  /* ---------- 공유 ---------- */

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.select();
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function copyAndToast(url) {
    copyText(url).then(function (ok) {
      toast(ok ? '링크를 복사했어요. 카톡·SNS에 붙여넣어 공유해 보세요.' : '주소창의 링크를 복사해 공유해 보세요.');
    });
  }

  function sharePage() {
    var url = window.location.href;
    if (navigator.share && window.isSecureContext) {
      navigator.share({
        title: document.title,
        text: '예산·용도로 고르는 노트북·테크 8종 — 노트북·테크 큐레이션 몰',
        url: url
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyAndToast(url);
      });
      return;
    }
    copyAndToast(url);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-share]'), function (b) {
    b.addEventListener('click', sharePage);
  });

  /* ---------- 시작 ---------- */

  parseInitialState();
  applyDisclosure();
  renderPresets();
  renderChips();
  renderCards();
  renderBar();
  syncControls();
})();
