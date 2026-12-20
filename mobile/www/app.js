(function () {
  const E = window.KokleEngine;
  const STORE = "kokle-strings-archive";
  const app = document.getElementById("app");

  const state = {
    archive: loadArchive(),
    screen: "library",
    draftId: null,
    shopStatus: "",
    formError: "",
    form: {
      name: "",
      details: "",
      stringCount: "11",
      lowestNote: "A3",
      key: "e",
      longest: "54",
      shortest: "22",
      gaugeUnit: "millimetres",
      firstGauge: "",
      lastGauge: "",
    },
  };

  function loadArchive() {
    try {
      return JSON.parse(localStorage.getItem(STORE)) || { lastOpenedId: null, kokles: [] };
    } catch (error) {
      return { lastOpenedId: null, kokles: [] };
    }
  }

  function saveArchive() {
    localStorage.setItem(STORE, JSON.stringify(state.archive));
  }

  function draft() {
    return state.archive.kokles.find((item) => item.id === state.draftId) || null;
  }

  function refreshAll() {
    const saved = state.archive.kokles.slice();
    state.archive.kokles = saved.map((config) => E.refresh(structuredClone(config), saved));
    saveArchive();
  }

  function openConfig(config) {
    const refreshed = E.refresh(structuredClone(config), state.archive.kokles);
    const index = state.archive.kokles.findIndex((item) => item.id === refreshed.id);
    if (index >= 0) state.archive.kokles[index] = refreshed;
    state.archive.lastOpenedId = refreshed.id;
    state.draftId = refreshed.id;
    state.screen = "editor";
    saveArchive();
    render();
  }

  function keyOptions(selected) {
    return E.KEYS.map((key) => `<option value="${key.id}" ${key.id === selected ? "selected" : ""}>${key.title}</option>`).join("");
  }

  function renderLibrary() {
    if (!state.archive.kokles.length) {
      state.screen = "new";
      renderNew();
      return;
    }
    app.innerHTML = `
      <h1>Saved kokles</h1>
      <p>Open a saved instrument, or start a new one. Estimates for a new kokle use a saved instrument with similar string lengths when one exists.</p>
      ${state.archive.kokles.map((config) => `
        <section class="card library-item">
          <div>
            <strong>${escapeHtml(config.name)}</strong>
            <div class="muted">Key of ${E.keyById(config.key).title}, ${config.stringCount} strings from ${config.lowestNote}, ${config.longestCm.toFixed(1)}–${config.shortestCm.toFixed(1)} cm</div>
          </div>
          <button data-open="${config.id}">Open</button>
        </section>
      `).join("")}
      <button id="new">New kokle</button>
    `;
    app.querySelector("#new").onclick = () => { state.screen = "new"; state.formError = ""; render(); };
    app.querySelectorAll("[data-open]").forEach((button) => {
      button.onclick = () => openConfig(state.archive.kokles.find((item) => item.id === button.dataset.open));
    });
  }

  function renderNew() {
    const form = state.form;
    app.innerHTML = `
      <h1>New kokle</h1>
      <section class="card stack">
        <label>Name<input id="name" value="${escapeAttr(form.name)}"></label>
        <label>Description<input id="details" value="${escapeAttr(form.details)}"></label>
        <div class="row">
          <label class="grow">Number of strings<input id="count" inputmode="numeric" value="${escapeAttr(form.stringCount)}"></label>
          <label class="grow">Lowest note<input id="lowest" value="${escapeAttr(form.lowestNote)}"></label>
          <label class="grow">Key<select id="key">${keyOptions(form.key)}</select></label>
        </div>
        <div class="row">
          <label class="grow">Longest string, cm<input id="longest" inputmode="decimal" value="${escapeAttr(form.longest)}"></label>
          <label class="grow">Shortest string, cm<input id="shortest" inputmode="decimal" value="${escapeAttr(form.shortest)}"></label>
        </div>
        <p>First and last gauge are optional. Use millimetres, inches, or a D'Addario code such as PL020 or NW046. They set the tension the other strings are estimated to match. Each estimated string stays near that tension and uses the PL or NW gauge with the lower tension.</p>
        <div class="row">
          <label class="grow">Gauge unit
            <select id="unit">
              <option value="millimetres" ${form.gaugeUnit === "millimetres" ? "selected" : ""}>mm</option>
              <option value="inches" ${form.gaugeUnit === "inches" ? "selected" : ""}>in</option>
            </select>
          </label>
          <label class="grow">First gauge or PL/NW<input id="first" value="${escapeAttr(form.firstGauge)}"></label>
          <label class="grow">Last gauge or PL/NW<input id="last" value="${escapeAttr(form.lastGauge)}"></label>
        </div>
        ${state.formError ? `<p class="error">${escapeHtml(state.formError)}</p>` : ""}
        <div class="row">
          ${state.archive.kokles.length ? `<button class="secondary" id="library">Saved kokles</button>` : ""}
          <button id="build">Build string table</button>
        </div>
      </section>
    `;
    const library = app.querySelector("#library");
    if (library) library.onclick = () => { state.screen = "library"; render(); };
    app.querySelector("#build").onclick = createKokle;
  }

  function createKokle() {
    const form = {
      name: valueOf("name"),
      details: valueOf("details"),
      stringCount: valueOf("count"),
      lowestNote: valueOf("lowest"),
      key: valueOf("key"),
      longest: valueOf("longest"),
      shortest: valueOf("shortest"),
      gaugeUnit: valueOf("unit"),
      firstGauge: valueOf("first"),
      lastGauge: valueOf("last"),
    };
    state.form = form;
    const count = Number(form.stringCount);
    const longest = E.parseNumber(form.longest);
    const shortest = E.parseNumber(form.shortest);
    if (!Number.isInteger(count) || longest == null || shortest == null) {
      state.formError = "Enter the string count and both lengths.";
      render();
      return;
    }
    const first = E.optionalGauge(form.firstGauge, form.gaugeUnit);
    const last = E.optionalGauge(form.lastGauge, form.gaugeUnit);
    if (form.firstGauge.trim() && first == null) {
      state.formError = "The first gauge is not a size or a PL/NW code.";
      render();
      return;
    }
    if (form.lastGauge.trim() && last == null) {
      state.formError = "The last gauge is not a size or a PL/NW code.";
      render();
      return;
    }
    const config = E.makeConfig({
      name: form.name.trim() || "Kokle",
      details: form.details.trim(),
      stringCount: count,
      lowestNote: form.lowestNote,
      key: form.key,
      longestCm: longest,
      shortestCm: shortest,
      gaugeUnit: form.gaugeUnit,
      firstGaugeMm: first,
      lastGaugeMm: last,
    }, state.archive.kokles);
    if (!config) {
      state.formError = "Check the key, lowest note, string count, and lengths. The lowest note must belong to the key, and the longest string must be longer than the shortest.";
      render();
      return;
    }
    state.archive.kokles.push(config);
    openConfig(config);
  }

  function renderEditor() {
    const config = draft();
    if (!config) {
      state.screen = "library";
      render();
      return;
    }
    app.innerHTML = `
      <div class="row">
        <div class="grow">
          <h1>${escapeHtml(config.name)}</h1>
          ${config.details ? `<p>${escapeHtml(config.details)}</p>` : ""}
        </div>
      </div>
      <div class="row">
        <label class="grow">Key<select id="key">${keyOptions(config.key)}</select></label>
        <label class="grow">Gauge
          <select id="unit">
            <option value="millimetres" ${config.gaugeUnit === "millimetres" ? "selected" : ""}>mm</option>
            <option value="inches" ${config.gaugeUnit === "inches" ? "selected" : ""}>in</option>
          </select>
        </label>
      </div>
      <p>Edit a length, gauge, or type to match the instrument. Edited cells stay as you left them and are marked edited. Estimated strings stay near the target tension and use the PL or NW gauge with the lower tension. Break tension is shown for plain strings.</p>
      <div class="row">
        <button class="secondary" id="library">Saved kokles</button>
        <button class="secondary" id="shop">Shop list</button>
        <button class="danger" id="delete">Delete</button>
      </div>
      ${config.strings.map((string, index) => stringCard(config, string, index)).join("")}
    `;
    app.querySelector("#library").onclick = () => { state.screen = "library"; render(); };
    app.querySelector("#shop").onclick = () => {
      state.shopStatus = "";
      state.screen = "shop";
      render();
      window.scrollTo(0, 0);
    };
    app.querySelector("#delete").onclick = () => {
      if (!confirm("Delete this kokle?")) return;
      state.archive.kokles = state.archive.kokles.filter((item) => item.id !== config.id);
      state.archive.lastOpenedId = state.archive.kokles[0] ? state.archive.kokles[0].id : null;
      state.draftId = null;
      saveArchive();
      state.screen = state.archive.kokles.length ? "library" : "new";
      render();
    };
    app.querySelector("#key").onchange = (event) => {
      config.key = event.target.value;
      E.refresh(config, state.archive.kokles);
      saveArchive();
      render();
    };
    app.querySelector("#unit").onchange = (event) => {
      config.gaugeUnit = event.target.value;
      config.strings.forEach((string) => {
        string.gaugeText = E.nearest(string.gaugeMm, string.wound).itemCode;
      });
      saveArchive();
      render();
    };
    config.strings.forEach((string, index) => bindString(config, index));
  }

  function stringCard(config, string, index) {
    const tension = E.tensionKg(string);
    const match = E.nearest(string.gaugeMm, string.wound);
    const breaking = E.breakKilograms(match);
    const edited = string.lengthEdited || string.gaugeEdited || string.kindEdited;
    return `
      <section class="card string-card">
        <div class="string-top">
          <strong>${index + 1}. ${string.noteName}</strong>
          <span class="muted">${string.gaugeMm.toFixed(2)} mm · ${(string.gaugeMm / 25.4).toFixed(3)} in${edited ? " · edited" : ""}</span>
        </div>
        <div class="row">
          <label class="grow">Length cm<input data-length="${index}" inputmode="decimal" value="${escapeAttr(string.lengthText)}"></label>
          <label class="grow">String<input data-gauge="${index}" value="${escapeAttr(string.gaugeText)}"></label>
          <label class="grow">Type
            <select data-wound="${index}">
              <option value="plain" ${string.wound ? "" : "selected"}>Plain</option>
              <option value="wound" ${string.wound ? "selected" : ""}>Wound</option>
            </select>
          </label>
        </div>
        <div class="metrics">
          <div><span>Tension</span>${tension == null ? "—" : tension.toFixed(2) + " kg"}</div>
          <div><span>Break</span>${breaking == null ? "—" : breaking.toFixed(2) + " kg"}</div>
        </div>
      </section>
    `;
  }

  function bindString(config, index) {
    const length = app.querySelector(`[data-length="${index}"]`);
    const gauge = app.querySelector(`[data-gauge="${index}"]`);
    const wound = app.querySelector(`[data-wound="${index}"]`);
    length.onchange = () => {
      const text = length.value;
      if (text === config.strings[index].lengthText) return;
      config.strings[index].lengthText = text;
      config.strings[index].lengthEdited = true;
      const value = E.parseNumber(text);
      if (value > 0) {
        config.strings[index].lengthCm = value;
        E.refresh(config, state.archive.kokles);
        config.strings[index].lengthText = text;
      }
      saveArchive();
      render();
    };
    gauge.onchange = () => {
      const text = gauge.value;
      if (text === config.strings[index].gaugeText) return;
      config.strings[index].gaugeText = text;
      config.strings[index].gaugeEdited = true;
      let match = E.matchCode(text);
      if (!match) {
        const value = E.parseNumber(text);
        if (value > 0) {
          const mm = config.gaugeUnit === "inches" ? value * 25.4 : value;
          match = config.strings[index].kindEdited
            ? E.nearest(mm, config.strings[index].wound)
            : E.nearestAny(mm);
        }
      }
      if (match) {
        E.apply(match, config.strings[index], true);
        E.refresh(config, state.archive.kokles);
        config.strings[index].gaugeText = match.itemCode;
      }
      saveArchive();
      render();
    };
    wound.onchange = () => {
      const next = wound.value === "wound";
      if (next === config.strings[index].wound) return;
      config.strings[index].wound = next;
      config.strings[index].kindEdited = true;
      if (config.strings[index].gaugeEdited) {
        E.apply(E.nearest(config.strings[index].gaugeMm, next), config.strings[index], true);
        config.strings[index].kindEdited = true;
      }
      E.refresh(config, state.archive.kokles);
      saveArchive();
      render();
    };
  }

  function shopRow(string, index) {
    const match = E.nearest(string.gaugeMm, string.wound);
    const tension = E.tensionKg(string);
    const breaking = E.breakKilograms(match);
    return `
      <section class="card shop-row">
        <div class="string-top">
          <strong>${index + 1}. ${escapeHtml(string.noteName)}</strong>
          <span>${escapeHtml(match.itemCode)}</span>
        </div>
        <div class="muted">${string.lengthCm.toFixed(1)} cm · ${string.gaugeMm.toFixed(2)} mm / ${(string.gaugeMm / 25.4).toFixed(3)} in · ${string.wound ? "wound" : "plain"}</div>
        <div class="metrics">
          <div><span>Tension</span>${tension == null ? "—" : tension.toFixed(2) + " kg"}</div>
          <div><span>Break</span>${breaking == null ? "—" : breaking.toFixed(2) + " kg"}</div>
        </div>
      </section>
    `;
  }

  function renderShop() {
    const config = draft();
    if (!config) {
      state.screen = "library";
      render();
      return;
    }
    const text = E.printout(config);
    app.innerHTML = `
      <h1>Shop list</h1>
      <p>${escapeHtml(config.name)} · Key of ${E.keyById(config.key).title}, ${config.stringCount} strings from ${escapeHtml(config.lowestNote)}</p>
      <div class="row no-print">
        <button class="secondary" id="back">Back to strings</button>
        <button id="copy">Copy list</button>
        <button class="secondary" id="share">Share</button>
        <button class="secondary" id="print">Print</button>
      </div>
      ${state.shopStatus ? `<p class="shop-status">${escapeHtml(state.shopStatus)}</p>` : ""}
      ${config.strings.map((string, index) => shopRow(string, index)).join("")}
      <p class="muted">Take this list to the shop. PL is plain steel. NW is nickel wound steel. Break tension is shown for plain strings; D'Addario does not publish the core size of wound strings.</p>
      <textarea class="shop" id="shopText" readonly rows="12">${escapeHtml(text)}</textarea>
    `;
    app.querySelector("#back").onclick = () => {
      state.screen = "editor";
      state.shopStatus = "";
      render();
    };
    app.querySelector("#copy").onclick = () => copyShopList(text);
    app.querySelector("#share").onclick = () => shareShopList(config.name, text);
    app.querySelector("#print").onclick = () => window.print();
  }

  function copyShopList(text) {
    const done = (ok) => {
      state.shopStatus = ok ? "Shop list copied." : "Copy failed. The list below is selected so you can copy it.";
      render();
      if (!ok) selectShopText();
    };
    if (window.KokleAndroid && window.KokleAndroid.copy) {
      window.KokleAndroid.copy(text);
      done(true);
      return;
    }
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.copy) {
      window.webkit.messageHandlers.copy.postMessage(text);
      done(true);
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true)).catch(() => done(fallbackCopy(text)));
      return;
    }
    done(fallbackCopy(text));
  }

  function selectShopText() {
    const box = document.getElementById("shopText");
    if (!box) return;
    box.focus();
    box.select();
  }

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
    area.remove();
    return ok;
  }

  function shareShopList(title, text) {
    if (navigator.share) {
      navigator.share({ title: title || "Kokle shop list", text }).catch(() => copyShopList(text));
      return;
    }
    copyShopList(text);
  }

  function render() {
    if (state.screen === "new") renderNew();
    else if (state.screen === "editor") renderEditor();
    else if (state.screen === "shop") renderShop();
    else renderLibrary();
  }

  function valueOf(id) {
    return app.querySelector("#" + id).value;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function escapeAttr(text) {
    return escapeHtml(text);
  }

  refreshAll();
  if (state.archive.lastOpenedId && state.archive.kokles.some((item) => item.id === state.archive.lastOpenedId)) {
    state.draftId = state.archive.lastOpenedId;
    state.screen = "editor";
  } else if (!state.archive.kokles.length) {
    state.screen = "new";
  }
  render();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();
