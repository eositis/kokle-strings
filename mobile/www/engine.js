(function (root) {
  const KEYS = [
    { id: "c", title: "C", tonic: 0, flats: false },
    { id: "g", title: "G", tonic: 7, flats: false },
    { id: "d", title: "D", tonic: 2, flats: false },
    { id: "a", title: "A", tonic: 9, flats: false },
    { id: "e", title: "E", tonic: 4, flats: false },
    { id: "b", title: "B", tonic: 11, flats: false },
    { id: "fSharp", title: "F#", tonic: 6, flats: false },
    { id: "cSharp", title: "C#", tonic: 1, flats: false },
    { id: "f", title: "F", tonic: 5, flats: true },
    { id: "bFlat", title: "Bb", tonic: 10, flats: true },
    { id: "eFlat", title: "Eb", tonic: 3, flats: true },
    { id: "aFlat", title: "Ab", tonic: 8, flats: true },
    { id: "dFlat", title: "Db", tonic: 1, flats: true },
    { id: "gFlat", title: "Gb", tonic: 6, flats: true },
  ];

  const PLAIN = [
    [0.008, 0.00001418], [0.0085, 0.00001601], [0.009, 0.00001794], [0.0095, 0.00001999],
    [0.010, 0.00002215], [0.0105, 0.00002442], [0.011, 0.00002680], [0.0115, 0.00002930],
    [0.012, 0.00003190], [0.013, 0.00003744], [0.0135, 0.00004037], [0.014, 0.00004342],
    [0.015, 0.00004984], [0.016, 0.00005671], [0.017, 0.00006402], [0.018, 0.00007177],
    [0.019, 0.00007997], [0.020, 0.00008861], [0.022, 0.00010722], [0.024, 0.00012760],
    [0.026, 0.00014975],
  ];
  const WOUND = [
    [0.017, 0.00005524], [0.018, 0.00006215], [0.019, 0.00006947], [0.020, 0.00007495],
    [0.021, 0.00008293], [0.022, 0.00009184], [0.024, 0.00010857], [0.026, 0.00012671],
    [0.028, 0.00014666], [0.030, 0.00017236], [0.032, 0.00019347], [0.034, 0.00021590],
    [0.036, 0.00023964], [0.038, 0.00026471], [0.039, 0.00027932], [0.042, 0.00032279],
    [0.044, 0.00035182], [0.046, 0.00038216], [0.048, 0.00041382], [0.049, 0.00043014],
    [0.052, 0.00048109], [0.054, 0.00053838], [0.056, 0.00057598], [0.059, 0.00064191],
    [0.060, 0.00066542], [0.062, 0.00070697], [0.064, 0.00074984], [0.066, 0.00079889],
    [0.068, 0.00084614], [0.070, 0.00089304],
  ];
  const TENSILE = [
    [0.008, 399], [0.009, 393], [0.010, 387], [0.011, 382], [0.012, 377], [0.013, 373],
    [0.014, 369], [0.015, 365], [0.016, 362], [0.018, 356], [0.020, 350], [0.022, 345],
    [0.024, 341], [0.026, 337], [0.028, 333], [0.030, 330], [0.032, 327], [0.034, 324],
    [0.036, 321], [0.038, 318], [0.040, 315], [0.042, 313], [0.045, 309], [0.048, 306],
    [0.051, 303],
  ];

  const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

  function gaugeLabel(inches) {
    const tenths = Math.round(inches * 1000 * 10) / 10;
    if (Math.abs(tenths - Math.round(tenths)) < 0.001) {
      return "." + String(Math.round(tenths)).padStart(3, "0");
    }
    return "." + String(Math.round(tenths * 10)).padStart(4, "0");
  }

  function makeString(inches, unitWeight, wound) {
    const label = gaugeLabel(inches);
    return {
      gaugeInches: inches,
      unitWeight: unitWeight,
      wound: wound,
      gaugeMm: inches * 25.4,
      itemCode: (wound ? "NW" : "PL") + label.slice(1),
    };
  }

  const plainSteel = PLAIN.map((row) => makeString(row[0], row[1], false));
  const woundSteel = WOUND.map((row) => makeString(row[0], row[1], true));

  function keyById(id) {
    return KEYS.find((key) => key.id === id) || KEYS[4];
  }

  function pitchClasses(key) {
    return new Set([0, 2, 4, 5, 7, 9, 11].map((step) => (key.tonic + step) % 12));
  }

  function parsePitch(raw) {
    const text = String(raw || "").trim();
    if (!text) return null;
    const letter = text[0].toUpperCase();
    if (!(letter in LETTER)) return null;
    let index = 1;
    let accidental = 0;
    const mark = text[1];
    if (mark === "#" || mark === "♯") { accidental = 1; index = 2; }
    else if (mark === "b" || mark === "♭") { accidental = -1; index = 2; }
    const octave = Number(text.slice(index));
    if (!Number.isInteger(octave) || octave < 0 || octave > 8) return null;
    const midi = (octave + 1) * 12 + LETTER[letter] + accidental;
    const name = letter + (accidental === 1 ? "#" : accidental === -1 ? "b" : "") + octave;
    return { name, midi, frequency: 440 * Math.pow(2, (midi - 69) / 12) };
  }

  function noteName(midi, key) {
    const names = key.flats ? FLAT : SHARP;
    return names[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
  }

  function scaleNotes(lowest, count, key) {
    if (!pitchClasses(key).has(lowest.midi % 12)) return null;
    const notes = [];
    let midi = lowest.midi;
    while (notes.length < count) {
      if (pitchClasses(key).has(midi % 12)) {
        const pitch = parsePitch(noteName(midi, key));
        if (!pitch) return null;
        notes.push(pitch);
      }
      midi += 1;
    }
    return notes;
  }

  function tensionPounds(unitWeight, lengthInches, frequency) {
    const span = 2 * lengthInches * frequency;
    return unitWeight * span * span / 386.4;
  }

  function kilograms(lengthCm, frequency, string) {
    if (!(lengthCm > 0) || !(frequency > 0) || !string) return null;
    return tensionPounds(string.unitWeight, lengthCm / 2.54, frequency) * 0.45359237;
  }

  function catalog(wound) {
    return wound ? woundSteel : plainSteel;
  }

  function nearest(gaugeMm, wound) {
    return catalog(wound).reduce((best, item) =>
      Math.abs(item.gaugeMm - gaugeMm) < Math.abs(best.gaugeMm - gaugeMm) ? item : best
    );
  }

  function nearestAny(gaugeMm) {
    return plainSteel.concat(woundSteel).reduce((best, item) =>
      Math.abs(item.gaugeMm - gaugeMm) < Math.abs(best.gaugeMm - gaugeMm) ? item : best
    );
  }

  function matchCode(raw) {
    const code = String(raw || "").trim().toUpperCase();
    return plainSteel.concat(woundSteel).find((item) => item.itemCode === code) || null;
  }

  function tensileKsi(diameter) {
    if (diameter <= TENSILE[0][0]) return TENSILE[0][1];
    if (diameter >= TENSILE[TENSILE.length - 1][0]) return TENSILE[TENSILE.length - 1][1];
    for (let i = 1; i < TENSILE.length; i++) {
      if (diameter <= TENSILE[i][0]) {
        const span = TENSILE[i][0] - TENSILE[i - 1][0];
        const t = (diameter - TENSILE[i - 1][0]) / span;
        return TENSILE[i - 1][1] + t * (TENSILE[i][1] - TENSILE[i - 1][1]);
      }
    }
    return TENSILE[TENSILE.length - 1][1];
  }

  function breakKilograms(string) {
    if (!string || string.wound) return null;
    const psi = tensileKsi(string.gaugeInches) * 1000;
    const area = Math.PI * (string.gaugeInches / 2) * (string.gaugeInches / 2);
    return psi * area * 0.45359237;
  }

  function tensionKg(string) {
    const pitch = parsePitch(string.noteName);
    if (!pitch) return null;
    return kilograms(string.lengthCm, pitch.frequency, nearest(string.gaugeMm, string.wound));
  }

  function closest(targetKg, lengthCm, frequency, wound) {
    return catalog(wound).reduce((best, item) => {
      const bestKg = kilograms(lengthCm, frequency, best);
      const itemKg = kilograms(lengthCm, frequency, item);
      return Math.abs(itemKg - targetKg) < Math.abs(bestKg - targetKg) ? item : best;
    });
  }

  function leastTensionChoice(targetKg, lengthCm, frequency) {
    const plain = closest(targetKg, lengthCm, frequency, false);
    const wound = closest(targetKg, lengthCm, frequency, true);
    const plainKg = kilograms(lengthCm, frequency, plain);
    const woundKg = kilograms(lengthCm, frequency, wound);
    const plainDistance = Math.abs(plainKg - targetKg);
    const woundDistance = Math.abs(woundKg - targetKg);
    if (Math.abs(plainDistance - woundDistance) > 0.5) {
      return plainDistance < woundDistance ? plain : wound;
    }
    if (Math.abs(plainKg - woundKg) < 0.01) {
      return plainDistance <= woundDistance ? plain : wound;
    }
    return plainKg < woundKg ? plain : wound;
  }

  function interpolated(index, anchors, fallbackLast) {
    if (!anchors.length) return 0;
    if (index <= anchors[0][0]) return anchors[0][1];
    const last = anchors[anchors.length - 1];
    if (index >= last[0]) return last[1];
    for (let i = 0; i < anchors.length - 1; i++) {
      const left = anchors[i];
      const right = anchors[i + 1];
      if (index >= left[0] && index <= right[0]) {
        const span = right[0] - left[0];
        if (!(span > 0)) return left[1];
        const t = (index - left[0]) / span;
        return left[1] + (right[1] - left[1]) * t;
      }
    }
    return last[1] || fallbackLast;
  }

  function sampled(curve, position) {
    if (curve.length < 2) return curve[0];
    const scaled = position * (curve.length - 1);
    const left = Math.floor(scaled);
    const right = Math.min(curve.length - 1, left + 1);
    const t = scaled - left;
    return curve[left] + (curve[right] - curve[left]) * t;
  }

  function similarConfig(config, library) {
    const candidates = library.filter((other) =>
      other.id !== config.id &&
      other.longestCm > 0 &&
      other.shortestCm > 0 &&
      Math.abs(other.longestCm - config.longestCm) / config.longestCm <= 0.25 &&
      Math.abs(other.shortestCm - config.shortestCm) / config.shortestCm <= 0.25
    );
    if (!candidates.length) return null;
    return candidates.reduce((best, item) => {
      const bestDistance = Math.abs(best.longestCm - config.longestCm) / config.longestCm
        + Math.abs(best.shortestCm - config.shortestCm) / config.shortestCm;
      const itemDistance = Math.abs(item.longestCm - config.longestCm) / config.longestCm
        + Math.abs(item.shortestCm - config.shortestCm) / config.shortestCm;
      return itemDistance < bestDistance ? item : best;
    });
  }

  function targetTensions(config, library) {
    const count = config.strings.length;
    const anchors = [];
    config.strings.forEach((string, index) => {
      if (string.gaugeEdited) {
        const kg = tensionKg(string);
        if (kg != null) anchors.push([index, kg]);
      }
    });
    if (anchors.length) {
      return Array.from({ length: count }, (_, index) => interpolated(index, anchors, count - 1));
    }
    const similar = similarConfig(config, library);
    if (similar) {
      const curve = similar.strings.map(tensionKg).filter((kg) => kg != null);
      if (curve.length === similar.strings.length && curve.length) {
        return Array.from({ length: count }, (_, index) =>
          sampled(curve, count === 1 ? 0 : index / (count - 1))
        );
      }
    }
    return Array.from({ length: count }, (_, index) => {
      const t = count === 1 ? 0 : index / (count - 1);
      return 16 + (7 - 16) * t;
    });
  }

  function apply(choice, row, edited) {
    row.gaugeMm = choice.gaugeMm;
    row.gaugeText = choice.itemCode;
    row.wound = choice.wound;
    if (edited) {
      row.gaugeEdited = true;
      row.kindEdited = true;
    }
  }

  function blankString(pitch) {
    return {
      id: crypto.randomUUID(),
      noteName: pitch.name,
      lengthCm: 0,
      lengthText: "",
      lengthEdited: false,
      gaugeMm: 0,
      gaugeText: "",
      gaugeEdited: false,
      wound: false,
      kindEdited: false,
    };
  }

  function refresh(config, library) {
    const key = keyById(config.key);
    const lowest = parsePitch(config.lowestNote);
    const notes = lowest ? scaleNotes(lowest, config.stringCount, key) : null;
    if (notes) {
      if (config.strings.length !== notes.length) {
        config.strings = notes.map(blankString);
      }
      notes.forEach((pitch, index) => { config.strings[index].noteName = pitch.name; });
      config.stringCount = notes.length;
    }

    const anchors = [];
    config.strings.forEach((string, index) => {
      if (string.lengthEdited) anchors.push([index, string.lengthCm]);
    });
    if (!config.strings[0].lengthEdited) anchors.push([0, config.longestCm]);
    if (config.strings.length > 1 && !config.strings[config.strings.length - 1].lengthEdited) {
      anchors.push([config.strings.length - 1, config.shortestCm]);
    }
    anchors.sort((a, b) => a[0] - b[0]);
    config.strings.forEach((string, index) => {
      if (!string.lengthEdited) string.lengthCm = interpolated(index, anchors, config.strings.length - 1);
    });

    const targets = targetTensions(config, library);
    config.strings.forEach((string, index) => {
      if (string.gaugeEdited) return;
      const pitch = parsePitch(string.noteName);
      if (!pitch) return;
      const choice = string.kindEdited
        ? closest(targets[index], string.lengthCm, pitch.frequency, string.wound)
        : leastTensionChoice(targets[index], string.lengthCm, pitch.frequency);
      if (choice) apply(choice, string, false);
    });

    config.strings.forEach((string) => {
      if (!string.lengthEdited) string.lengthText = string.lengthCm.toFixed(1);
      const match = nearest(string.gaugeMm, string.wound);
      if (string.gaugeEdited) {
        string.gaugeMm = match.gaugeMm;
        string.wound = match.wound;
      }
      string.gaugeText = match.itemCode;
    });
    config.updatedAt = Date.now();
    return config;
  }

  function makeConfig(input, library) {
    const key = keyById(input.key);
    const lowest = parsePitch(input.lowestNote);
    const count = Number(input.stringCount);
    if (!lowest || count < 1 || count > 48 || !(input.longestCm > input.shortestCm) || !(input.shortestCm > 0)) {
      return null;
    }
    const notes = scaleNotes(lowest, count, key);
    if (!notes) return null;
    const strings = notes.map(blankString);
    if (input.firstGaugeMm && strings.length) {
      apply(nearestAny(input.firstGaugeMm), strings[0], true);
    }
    if (input.lastGaugeMm && strings.length > 1) {
      apply(nearestAny(input.lastGaugeMm), strings[strings.length - 1], true);
    } else if (input.lastGaugeMm && strings.length === 1 && !input.firstGaugeMm) {
      apply(nearestAny(input.lastGaugeMm), strings[0], true);
    }
    const config = {
      id: crypto.randomUUID(),
      name: input.name,
      details: input.details,
      stringCount: count,
      lowestNote: lowest.name,
      key: key.id,
      woundThrough: input.woundThrough || "",
      longestCm: input.longestCm,
      shortestCm: input.shortestCm,
      gaugeUnit: input.gaugeUnit || "millimetres",
      strings,
      updatedAt: Date.now(),
    };
    return refresh(config, library || []);
  }

  function parseNumber(text) {
    const value = Number(String(text || "").trim().replace(",", "."));
    return Number.isFinite(value) ? value : null;
  }

  function optionalGauge(text, unit) {
    const trimmed = String(text || "").trim();
    if (!trimmed) return null;
    const coded = matchCode(trimmed);
    if (coded) return coded.gaugeMm;
    const value = parseNumber(trimmed);
    if (!(value > 0)) return null;
    return unit === "inches" ? value * 25.4 : value;
  }

  function pad(text, width) {
    return text.length >= width ? text + " " : text + " ".repeat(width - text.length);
  }

  function printout(config) {
    const key = keyById(config.key);
    const lines = [
      config.name || "Kokle strings",
    ];
    if (config.details) lines.push(config.details);
    lines.push("Key of " + key.title + ", from " + config.lowestNote + ", " + config.stringCount + " strings");
    lines.push("");
    lines.push("No.  Note   Length      String    Size              Tension     Break");
    config.strings.forEach((string, index) => {
      const match = nearest(string.gaugeMm, string.wound);
      const tension = tensionKg(string);
      const breaking = breakKilograms(match);
      lines.push(
        pad(String(index + 1), 5) +
        pad(string.noteName, 7) +
        pad(string.lengthCm.toFixed(1) + " cm", 12) +
        pad(match.itemCode, 10) +
        pad(string.gaugeMm.toFixed(2) + " mm / " + (string.gaugeMm / 25.4).toFixed(3) + " in", 18) +
        pad(tension == null ? "—" : tension.toFixed(2) + " kg", 12) +
        (breaking == null ? "—" : breaking.toFixed(2) + " kg")
      );
    });
    lines.push("");
    lines.push("Take this list to the shop. PL is plain steel. NW is nickel wound steel. Break tension is shown for plain strings; D'Addario does not publish the core size of wound strings.");
    return lines.join("\n");
  }

  root.KokleEngine = {
    KEYS,
    keyById,
    parsePitch,
    parseNumber,
    optionalGauge,
    matchCode,
    nearest,
    nearestAny,
    tensionKg,
    breakKilograms,
    makeConfig,
    refresh,
    apply,
    printout,
    tensionPounds,
  };
})(typeof window !== "undefined" ? window : globalThis);
