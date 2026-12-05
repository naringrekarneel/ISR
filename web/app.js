(() => {
  "use strict";

  const KEYS = {
    DONE: "isr_docs_done_v1",
    LAST: "isr_docs_last_v1",
    FONT: "isr_docs_font_v1",
    THEME: "isr_docs_theme_v1",
  };

  const THEMES = ["dark", "oled", "warm", "light"];
  const THEME_LABELS = { dark: "Dark", oled: "OLED", warm: "Warm", light: "Light" };
  const FONT_MIN = 13.5;
  const FONT_MAX = 23;

  const state = {
    units: [],
    flatTopics: [],
    topicMap: new Map(),
    currentIdx: 0,
    doneSet: new Set(),
    expandedUnits: new Set(),
    searchQuery: "",
    fontSize: 17,
    theme: "dark",
  };

  // DOM References
  const elSidebar = document.getElementById("sidebar");
  const elBackdrop = document.getElementById("sidebarBackdrop");
  const elSidebarToggle = document.getElementById("sidebarToggleBtn");
  const elMobileClose = document.getElementById("mobileCloseBtn");
  const elUnitNav = document.getElementById("unitNav");
  const elProgressText = document.getElementById("progressText");
  const elProgressFill = document.getElementById("progressFill");
  const elResetProgressBtn = document.getElementById("resetProgressBtn");
  const elResetConfirmBar = document.getElementById("resetConfirmBar");
  const elResetConfirmMsg = document.getElementById("resetConfirmMsg");
  const elResetUnitBtn = document.getElementById("resetUnitBtn");
  const elResetAllBtn = document.getElementById("resetAllBtn");
  const elResetCancelBtn = document.getElementById("resetCancelBtn");
  const elSearchInput = document.getElementById("searchInput");
  const elSearchKbd = document.getElementById("searchKbd");
  const elSearchStatus = document.getElementById("searchStatus");
  const elBreadcrumb = document.getElementById("breadcrumb");
  const elFontDec = document.getElementById("fontDecBtn");
  const elFontInc = document.getElementById("fontIncBtn");
  const elThemeBtn = document.getElementById("themeToggleBtn");
  const elPrevBtn = document.getElementById("prevBtn");
  const elNextBtn = document.getElementById("nextBtn");
  const elMainScroll = document.getElementById("mainScroll");
  const elReader = document.getElementById("readerContainer");
  const elMiniTocList = document.getElementById("miniTocList");
  const elLightbox = document.getElementById("lightbox");
  const elLightboxImg = document.getElementById("lightboxImg");
  const elLightboxCaption = document.getElementById("lightboxCaption");
  const elLightboxClose = document.getElementById("lightboxClose");

  function hexToRgba(hex, alpha) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function loadPreferences() {
    try {
      const savedDone = JSON.parse(localStorage.getItem(KEYS.DONE) || "[]");
      if (Array.isArray(savedDone)) {
        state.doneSet = new Set(savedDone);
      }
    } catch {
      state.doneSet = new Set();
    }

    const savedFont = parseFloat(localStorage.getItem(KEYS.FONT) || "17");
    if (!Number.isNaN(savedFont)) {
      state.fontSize = Math.min(FONT_MAX, Math.max(FONT_MIN, savedFont));
    }
    applyFontSize();

    const savedTheme = localStorage.getItem(KEYS.THEME) || "dark";
    state.theme = THEMES.includes(savedTheme) ? savedTheme : "dark";
    applyTheme();
  }

  function applyFontSize() {
    document.documentElement.style.setProperty("--font-size-base", `${state.fontSize}px`);
    localStorage.setItem(KEYS.FONT, String(state.fontSize));
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    elThemeBtn.textContent = THEME_LABELS[state.theme] || "Dark";
    localStorage.setItem(KEYS.THEME, state.theme);
  }

  function saveDone() {
    localStorage.setItem(KEYS.DONE, JSON.stringify([...state.doneSet]));
  }

  function updateProgressUI() {
    const total = state.flatTopics.length;
    const done = [...state.doneSet].filter((id) => state.topicMap.has(id)).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    elProgressText.textContent = `${done} / ${total} done`;
    elProgressFill.style.width = `${pct}%`;
    const track = elProgressFill.parentElement;
    if (track) track.setAttribute("aria-valuenow", String(pct));

    if (elResetProgressBtn) {
      elResetProgressBtn.disabled = done === 0;
    }
    if (done === 0 && elResetConfirmBar) {
      elResetConfirmBar.hidden = true;
    }
  }

  function openResetConfirm() {
    const done = [...state.doneSet].filter((id) => state.topicMap.has(id)).length;
    if (done === 0) return;

    if (!elResetConfirmBar.hidden) {
      elResetConfirmBar.hidden = true;
      return;
    }

    const activeTopic = state.flatTopics[state.currentIdx];
    const currentUnit = activeTopic ? state.units.find((u) => u.id === activeTopic.unitId) : null;
    const doneInCurrentUnit = currentUnit
      ? currentUnit.topics.filter((t) => state.doneSet.has(t.id)).length
      : 0;

    elResetConfirmMsg.textContent = `Refresh checklist (${done} completed)?`;
    if (currentUnit) {
      elResetUnitBtn.textContent = `${currentUnit.roman} (${doneInCurrentUnit})`;
      elResetUnitBtn.disabled = doneInCurrentUnit === 0;
    } else {
      elResetUnitBtn.disabled = true;
    }
    elResetConfirmBar.hidden = false;
  }

  function resetCurrentUnitChecklist() {
    const activeTopic = state.flatTopics[state.currentIdx];
    const currentUnit = activeTopic ? state.units.find((u) => u.id === activeTopic.unitId) : null;
    if (!currentUnit) return;
    currentUnit.topics.forEach((t) => state.doneSet.delete(t.id));
    saveDone();
    elResetConfirmBar.hidden = true;
    renderSidebar();
    updateFooterButtons();
  }

  function resetAllChecklist() {
    state.doneSet.clear();
    saveDone();
    elResetConfirmBar.hidden = true;
    renderSidebar();
    updateFooterButtons();
  }

  function matchesSearch(topic, tokens) {
    if (!tokens.length) return true;
    const hay = `${topic.title} ${topic.unitRoman} ${topic.unitTitle} ${topic.plain}`.toLowerCase();
    return tokens.every((tok) => hay.includes(tok));
  }

  function renderSidebar() {
    const q = state.searchQuery.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const activeTopic = state.flatTopics[state.currentIdx];

    elUnitNav.innerHTML = "";
    let matchCount = 0;
    let unitMatchCount = 0;

    state.units.forEach((unit) => {
      const visibleTopics = unit.topics.filter((t) => matchesSearch(t, tokens));
      if (tokens.length && visibleTopics.length === 0) return;

      if (tokens.length) {
        matchCount += visibleTopics.length;
        unitMatchCount += 1;
      }

      const isOpen = tokens.length > 0 || state.expandedUnits.has(unit.id);
      const doneInUnit = unit.topics.filter((t) => state.doneSet.has(t.id)).length;

      const groupEl = document.createElement("div");
      groupEl.className = `unit-group${isOpen ? " open" : ""}`;
      groupEl.style.setProperty("--u-color", unit.accent);

      const headerBtn = document.createElement("button");
      headerBtn.type = "button";
      headerBtn.className = "unit-header";
      headerBtn.innerHTML = `
        <div class="unit-header-left">
          <span class="unit-roman">${unit.roman}</span>
          <span class="unit-name">${escapeHtml(unit.title)}</span>
        </div>
        <div class="unit-header-right">
          <span class="unit-pill">${doneInUnit}/${unit.topics.length}</span>
          <span class="unit-chevron" aria-hidden="true">&#9656;</span>
        </div>
      `;
      headerBtn.addEventListener("click", () => {
        if (state.expandedUnits.has(unit.id)) {
          state.expandedUnits.delete(unit.id);
        } else {
          state.expandedUnits.add(unit.id);
        }
        groupEl.classList.toggle("open");
      });

      const topicsWrap = document.createElement("div");
      topicsWrap.className = "unit-topics";

      visibleTopics.forEach((topic) => {
        const isActive = activeTopic && activeTopic.id === topic.id;
        const isChecked = state.doneSet.has(topic.id);

        const row = document.createElement("div");
        row.className = `topic-item${isActive ? " active" : ""}`;
        if (isActive) row.id = "activeSidebarItem";

        const chk = document.createElement("button");
        chk.type = "button";
        chk.className = `topic-check${isChecked ? " checked" : ""}`;
        chk.setAttribute("aria-label", `Mark ${topic.title} as complete`);
        chk.innerHTML = isChecked ? "&#10003;" : "";
        chk.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleTopicDone(topic.id);
        });

        const link = document.createElement("button");
        link.type = "button";
        link.className = "topic-link";
        link.innerHTML = `<span class="topic-num">${topic.num}</span><span>${escapeHtml(topic.title)}</span>`;
        link.addEventListener("click", () => {
          navigateToTopic(topic.id);
          closeMobileSidebar();
        });

        row.addEventListener("click", () => {
          navigateToTopic(topic.id);
          closeMobileSidebar();
        });

        row.appendChild(chk);
        row.appendChild(link);
        topicsWrap.appendChild(row);
      });

      groupEl.appendChild(headerBtn);
      groupEl.appendChild(topicsWrap);
      elUnitNav.appendChild(groupEl);
    });

    if (tokens.length) {
      elSearchStatus.hidden = false;
      elSearchStatus.textContent =
        matchCount > 0
          ? `${matchCount} matching topic${matchCount === 1 ? "" : "s"} across ${unitMatchCount} unit${unitMatchCount === 1 ? "" : "s"}`
          : `No topics found for "${state.searchQuery.trim()}"`;
    } else {
      elSearchStatus.hidden = true;
      elSearchStatus.textContent = "";
    }

    updateProgressUI();
  }

  function toggleTopicDone(topicId) {
    if (state.doneSet.has(topicId)) {
      state.doneSet.delete(topicId);
    } else {
      state.doneSet.add(topicId);
    }
    saveDone();
    renderSidebar();
    updateFooterButtons();
  }

  function updateFooterButtons() {
    const topic = state.flatTopics[state.currentIdx];
    const nextBtn = document.getElementById("footerNextBtn");
    if (!topic || !nextBtn) return;
    const isDone = state.doneSet.has(topic.id);
    const nextTopic = state.flatTopics[state.currentIdx + 1];
    const labelEl = nextBtn.querySelector(".footer-card-label");
    if (labelEl) {
      if (nextTopic) {
        labelEl.innerHTML = isDone ? "Completed &#10003; &amp; Next &rarr;" : "Mark Complete &amp; Next &rarr;";
      } else {
        labelEl.innerHTML = isDone ? "Course Completed &#10003;" : "Mark Course Complete &#10003;";
      }
    }
  }

  function renderMath() {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(elReader, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false },
        ],
        throwOnError: false,
      });
    } else {
      window.setTimeout(renderMath, 120);
    }
  }

  function renderMiniToc(toc) {
    elMiniTocList.innerHTML = "";
    if (!toc || !toc.length) {
      elMiniTocList.innerHTML = '<span style="font-size:0.75rem;color:var(--text-muted);padding-left:12px;">Overview</span>';
      return;
    }

    toc.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `toc-link${idx === 0 ? " active" : ""}`;
      btn.dataset.target = item.id;
      btn.textContent = item.text;
      btn.addEventListener("click", () => {
        const targetEl = document.getElementById(item.id);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
      elMiniTocList.appendChild(btn);
    });
  }

  function updateScrollSpy() {
    const headings = elReader.querySelectorAll(".doc-subhead");
    const links = elMiniTocList.querySelectorAll(".toc-link");
    if (!headings.length || !links.length) return;

    const scrollTop = elMainScroll.scrollTop;
    let activeId = headings[0].id;
    headings.forEach((h) => {
      if (h.offsetTop - 90 <= scrollTop) {
        activeId = h.id;
      }
    });

    links.forEach((lnk) => {
      lnk.classList.toggle("active", lnk.dataset.target === activeId);
    });
  }

  function loadTopicByIndex(idx, updateHash = true) {
    if (idx < 0 || idx >= state.flatTopics.length) return;
    state.currentIdx = idx;
    const topic = state.flatTopics[idx];
    const prevTopic = idx > 0 ? state.flatTopics[idx - 1] : null;
    const nextTopic = idx < state.flatTopics.length - 1 ? state.flatTopics[idx + 1] : null;

    state.expandedUnits.add(topic.unitId);
    localStorage.setItem(KEYS.LAST, topic.id);
    if (elResetConfirmBar) elResetConfirmBar.hidden = true;

    if (updateHash && window.location.hash !== `#${topic.id}`) {
      history.replaceState(null, "", `#${topic.id}`);
    }

    // Dynamic per-unit accent
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--unit-accent", topic.unitAccent);
    rootStyle.setProperty("--unit-accent-soft", hexToRgba(topic.unitAccent, 0.14));
    rootStyle.setProperty("--unit-accent-glow", hexToRgba(topic.unitAccent, 0.35));

    // Topbar & Title
    document.title = `${topic.title} — ISR Study Notes`;
    elBreadcrumb.innerHTML = `${escapeHtml(topic.unitRoman)} &mdash; ${escapeHtml(topic.unitTitle)} &rsaquo; <strong>${topic.num}. ${escapeHtml(topic.title)}</strong>`;
    elPrevBtn.disabled = !prevTopic;
    elNextBtn.disabled = !nextTopic;

    const isDone = state.doneSet.has(topic.id);
    const nextLabel = nextTopic
      ? isDone
        ? "Completed &#10003; &amp; Next &rarr;"
        : "Mark Complete &amp; Next &rarr;"
      : isDone
      ? "Course Completed &#10003;"
      : "Mark Course Complete &#10003;";

    const answersToolbar = topic.hasAnswers
      ? `<div class="topic-actions-bar"><button id="toggleAnswersBtn" type="button" class="action-chip">Expand All Solutions</button></div>`
      : "";

    elReader.innerHTML = `
      <header class="topic-header">
        <div class="topic-meta-row">
          <span class="topic-badge">${escapeHtml(topic.badge)}</span>
          <span class="topic-unit-label">${escapeHtml(topic.unitTitle)}</span>
        </div>
        <h1 class="topic-title">${escapeHtml(topic.title)}</h1>
        ${answersToolbar}
      </header>

      <article class="article-body">
        ${topic.html}
      </article>

      <footer class="topic-footer">
        <button id="footerPrevBtn" type="button" class="footer-card" ${prevTopic ? "" : "disabled"}>
          <span class="footer-card-label">&larr; Previous Topic</span>
          <span class="footer-card-title">${prevTopic ? `${prevTopic.num}. ${escapeHtml(prevTopic.title)}` : "Start of Course"}</span>
        </button>

        <button id="footerNextBtn" type="button" class="footer-card footer-card-next">
          <span class="footer-card-label">${nextLabel}</span>
          <span class="footer-card-title">${nextTopic ? `${nextTopic.num}. ${escapeHtml(nextTopic.title)}` : "Finish Unit VI"}</span>
        </button>
      </footer>
    `;

    // Wire expand/collapse all answers
    const toggleAnsBtn = document.getElementById("toggleAnswersBtn");
    if (toggleAnsBtn) {
      let expanded = false;
      toggleAnsBtn.addEventListener("click", () => {
        expanded = !expanded;
        elReader.querySelectorAll("details.answer-reveal").forEach((d) => {
          d.open = expanded;
        });
        toggleAnsBtn.textContent = expanded ? "Collapse All Solutions" : "Expand All Solutions";
      });
    }

    // Wire footer navigation cards
    const footerPrev = document.getElementById("footerPrevBtn");
    if (footerPrev && prevTopic) {
      footerPrev.addEventListener("click", () => loadTopicByIndex(idx - 1));
    }

    const footerNext = document.getElementById("footerNextBtn");
    if (footerNext) {
      footerNext.addEventListener("click", () => {
        state.doneSet.add(topic.id);
        saveDone();
        if (nextTopic) {
          loadTopicByIndex(idx + 1);
        } else {
          renderSidebar();
          updateFooterButtons();
        }
      });
    }

    // Wire internal roadmap links
    elReader.querySelectorAll("a.internal-topic-link").forEach((a) => {
      a.addEventListener("click", (e) => {
        const targetId = (a.getAttribute("href") || "").replace(/^#/, "");
        if (state.topicMap.has(targetId)) {
          e.preventDefault();
          navigateToTopic(targetId);
        }
      });
    });

    // Wire image lightbox
    elReader.querySelectorAll(".article-body img").forEach((img) => {
      img.style.cursor = "zoom-in";
      img.addEventListener("click", () => openLightbox(img.src, img.alt));
    });

    renderMiniToc(topic.toc);
    renderSidebar();
    elMainScroll.scrollTop = 0;

    const activeRow = document.getElementById("activeSidebarItem");
    if (activeRow) {
      activeRow.scrollIntoView({ block: "nearest" });
    }

    renderMath();
  }

  function navigateToTopic(topicId) {
    const idx = state.topicMap.get(topicId);
    if (typeof idx === "number") {
      loadTopicByIndex(idx);
    }
  }

  function openLightbox(src, alt) {
    elLightboxImg.src = src;
    elLightboxImg.alt = alt || "";
    elLightboxCaption.textContent = alt || "";
    elLightbox.hidden = false;
  }

  function closeLightbox() {
    elLightbox.hidden = true;
    elLightboxImg.src = "";
  }

  function isMobileViewport() {
    return window.matchMedia("(max-width: 780px)").matches;
  }

  function closeMobileSidebar() {
    elSidebar.classList.remove("mobile-open");
    elBackdrop.classList.remove("visible");
  }

  function toggleSidebar() {
    if (isMobileViewport()) {
      const opening = !elSidebar.classList.contains("mobile-open");
      elSidebar.classList.toggle("mobile-open", opening);
      elBackdrop.classList.toggle("visible", opening);
    } else {
      elSidebar.classList.toggle("collapsed");
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function bindEvents() {
    elSidebarToggle.addEventListener("click", toggleSidebar);
    elMobileClose.addEventListener("click", closeMobileSidebar);
    elBackdrop.addEventListener("click", closeMobileSidebar);

    if (elResetProgressBtn) elResetProgressBtn.addEventListener("click", openResetConfirm);
    if (elResetUnitBtn) elResetUnitBtn.addEventListener("click", resetCurrentUnitChecklist);
    if (elResetAllBtn) elResetAllBtn.addEventListener("click", resetAllChecklist);
    if (elResetCancelBtn) {
      elResetCancelBtn.addEventListener("click", () => {
        elResetConfirmBar.hidden = true;
      });
    }

    elFontDec.addEventListener("click", () => {
      state.fontSize = Math.max(FONT_MIN, state.fontSize - 1);
      applyFontSize();
    });
    elFontInc.addEventListener("click", () => {
      state.fontSize = Math.min(FONT_MAX, state.fontSize + 1);
      applyFontSize();
    });

    elThemeBtn.addEventListener("click", () => {
      const next = (THEMES.indexOf(state.theme) + 1) % THEMES.length;
      state.theme = THEMES[next];
      applyTheme();
    });

    elPrevBtn.addEventListener("click", () => loadTopicByIndex(state.currentIdx - 1));
    elNextBtn.addEventListener("click", () => loadTopicByIndex(state.currentIdx + 1));

    elSearchInput.addEventListener("input", () => {
      state.searchQuery = elSearchInput.value;
      elSearchKbd.style.display = state.searchQuery ? "none" : "";
      renderSidebar();
    });

    let spyQueued = false;
    elMainScroll.addEventListener("scroll", () => {
      if (!spyQueued) {
        spyQueued = true;
        requestAnimationFrame(() => {
          updateScrollSpy();
          spyQueued = false;
        });
      }
    });

    elLightboxClose.addEventListener("click", closeLightbox);
    elLightbox.addEventListener("click", (e) => {
      if (e.target === elLightbox) closeLightbox();
    });

    window.addEventListener("hashchange", () => {
      const hashId = window.location.hash.replace(/^#/, "");
      if (state.topicMap.has(hashId)) {
        loadTopicByIndex(state.topicMap.get(hashId), false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isMobileViewport()) {
          elSidebar.classList.add("mobile-open");
          elBackdrop.classList.add("visible");
        } else {
          elSidebar.classList.remove("collapsed");
        }
        elSearchInput.focus();
        elSearchInput.select();
        return;
      }

      if (e.key === "Escape") {
        if (!elLightbox.hidden) {
          closeLightbox();
        } else if (elResetConfirmBar && !elResetConfirmBar.hidden) {
          elResetConfirmBar.hidden = true;
        } else {
          closeMobileSidebar();
        }
        return;
      }

      const activeTag = (document.activeElement && document.activeElement.tagName) || "";
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;

      if (e.key === "ArrowLeft" && state.currentIdx > 0) {
        loadTopicByIndex(state.currentIdx - 1);
      } else if (e.key === "ArrowRight" && state.currentIdx < state.flatTopics.length - 1) {
        loadTopicByIndex(state.currentIdx + 1);
      }
    });
  }

  async function init() {
    loadPreferences();
    bindEvents();

    try {
      const res = await fetch("./data/units_topics.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.units = data.units || [];

      state.flatTopics = [];
      state.topicMap.clear();
      state.units.forEach((unit) => {
        unit.topics.forEach((topic) => {
          const enriched = {
            ...topic,
            unitId: unit.id,
            unitRoman: unit.roman,
            unitTitle: unit.title,
            unitAccent: unit.accent,
          };
          state.topicMap.set(enriched.id, state.flatTopics.length);
          state.flatTopics.push(enriched);
        });
      });

      const hashId = window.location.hash.replace(/^#/, "");
      const lastId = localStorage.getItem(KEYS.LAST) || "";
      let startIdx = 0;
      if (state.topicMap.has(hashId)) {
        startIdx = state.topicMap.get(hashId);
      } else if (state.topicMap.has(lastId)) {
        startIdx = state.topicMap.get(lastId);
      } else if (state.flatTopics.length > 1 && state.flatTopics[0].num === "00") {
        // Default to Unit I Topic 01 (matching dl-notes-web landing on first study topic)
        startIdx = 1;
      }

      loadTopicByIndex(startIdx, true);
    } catch (err) {
      elReader.innerHTML = `
        <div class="doc-callout">
          <strong>Failed to load study notes data.</strong><br/>
          Please serve <code>c:\\ISRNOTES\\web</code> over HTTP (e.g., <code>python -m http.server 8080</code>).<br/>
          <small>${escapeHtml(String(err))}</small>
        </div>
      `;
    }
  }

  init();
})();
