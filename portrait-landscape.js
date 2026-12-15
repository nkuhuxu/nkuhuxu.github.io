/* A blue-grey crayon ridge behind the responsive foreground meadow. */
(() => {
  const canvas = document.querySelector(".portrait-landscape");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const art = canvas.closest(".profile-art");
  const portrait = art.querySelector(".profile-photo");
  const photoStrip = document.createElement("canvas");
  const strip = photoStrip.getContext("2d");

  function smooth(x) {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  }

  function bell(x) {
    return Math.exp(-(x * x));
  }

  function paint() {
    if (!portrait.naturalWidth || !canvas.clientWidth || !canvas.clientHeight) return;
    const area = canvas.getBoundingClientRect();
    const photo = portrait.getBoundingClientRect();
    const height = portrait.clientHeight;
    const width = portrait.clientWidth;
    const left = photo.left - area.left + portrait.clientLeft;
    const top = photo.top - area.top + portrait.clientTop;
    const right = left + width;
    const spread = Math.max(1, area.width - right);
    const scale = Math.min(1.5, window.devicePixelRatio || 1);
    const dark = document.documentElement.dataset.theme === "dark";
    canvas.width = Math.round(area.width * scale);
    canvas.height = Math.round(area.height * scale);
    photoStrip.width = canvas.width;
    photoStrip.height = canvas.height;

    let seed = 317049;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    // Continue the rock face to the right; a higher, faint echo sits to the left.
    function land(x, y) {
      const d = Math.max(-0.15, (left - x) / left, (x - right) / spread);
      const v = (y - top) / height;
      const edge = 1 - smooth((d - 0.27 + 0.025 * Math.sin(31 * v + 4 * d)) / 0.68);
      const ridge = 0.35 - 0.14 * bell((d - 0.37) / 0.19) + 0.13 * d +
        (0.017 * Math.sin(36 * d) + 0.009 * Math.sin(69 * d)) * smooth((d + 0.02) / 0.27);
      const face = smooth((v - ridge + 0.013 * Math.sin(9 * v + 14 * d)) / 0.052) *
        smooth((0.579 + 0.037 * Math.sin(4 * d) - v) / 0.109);
      const mist = 0.57 * bell((v - (0.13 + 0.15 * d + 0.034 * Math.sin(8 * d))) / 0.11) +
        0.49 * bell((v - (0.29 + 0.073 * Math.sin(5 * d + 0.5))) / 0.051) +
        0.42 * bell((v - (0.465 - 0.078 * d + 0.026 * Math.sin(10 * d))) / 0.041);
      const seams = Math.max(0, 0.42 + 0.18 * Math.sin(29 * d - 47 * v) + 0.12 * Math.sin(45 * d + 65 * v) +
        0.15 * Math.sin(9 * d + 19 * v));
      const strength = edge * (0.23 + 0.77 * smooth((x - left - 14) / (width * 0.76)));
      return [face * strength, mist * strength * smooth((v + 0.12) / 0.15), seams];
    }

    const pigment = ctx.createImageData(canvas.width, canvas.height);
    for (let py = 0; py < canvas.height; py++) {
      for (let px = 0; px < canvas.width; px++) {
        const x = px / scale;
        const y = py / scale;
        // The central part of the portrait stays photographic.
        if (x > left + 13 && x < right - 24 && y > top + 13) continue;
        const [rock, fog, seams] = land(x, y);
        const grain = random();
        const stoneAlpha = rock * (0.76 + 0.22 * grain);
        const mistAlpha = Math.min(0.91, fog * (dark ? 0.66 + 0.36 * rock : 1.17) * (0.68 + 0.29 * grain));
        const alpha = mistAlpha + stoneAlpha * (1 - mistAlpha);
        if (alpha < 0.011) continue;
        const offset = 4 * (py * canvas.width + px);
        const slate = [70 + 111 * seams, 99 + 104 * seams, 136 + 86 * seams];
        const whites = [232 + 15 * grain, 239 + 10 * grain, 246 + 6 * grain];
        for (let ch = 0; ch < 3; ch++) {
          pigment.data[offset + ch] = (slate[ch] * stoneAlpha * (1 - mistAlpha) + whites[ch] * mistAlpha) / alpha;
        }
        pigment.data[offset + 3] = 255 * alpha;
      }
    }
    ctx.putImageData(pigment, 0, 0);

    // Sparse wax marks give both the rock and the mist the texture of the grass.
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const crayons = ["#6481a2", "#99aec3", "#c1cfde", "#e0e9f1", "#f5f8fa"];
    const strokes = crayons.map(() => new Path2D());
    const count = Math.round(area.width * height * 0.32);
    for (let i = 0; i < count; i++) {
      const x = random() * (area.width - 6) + 1;
      const y = random() * (height * 0.62 + top);
      if (x > left + 13 && x < right - 24 && y > top + 13) continue;
      const [rock, fog, seams] = land(x, y);
      if (random() > 0.74 * rock + 0.46 * fog) continue;
      const airy = random() * (rock + fog) < fog;
      const ink = strokes[airy ? (random() < 0.65 ? 4 : 3) : Math.min(2, Math.floor(seams * 3.8))];
      const length = (airy ? 2.8 : 1.4) + (airy ? 9 : 6) * random() ** 1.8;
      ink.moveTo(x, y);
      ink.quadraticCurveTo(x + 0.55 * length, y - (airy ? 0.16 : 0.45) * length, x + length, y - (airy ? 0.19 : 0.66) * length);
    }
    ctx.lineWidth = 0.51;
    ctx.lineCap = "round";
    for (const [i, ink] of strokes.entries()) {
      ctx.globalAlpha = i < 3 ? 0.32 : (dark ? 0.22 : 0.39);
      ctx.strokeStyle = crayons[i];
      ctx.stroke(ink);
    }
    ctx.globalAlpha = 1;

    // Reveal the actual uncropped edge before handing off to stippled colour.
    const fit = Math.max(width / portrait.naturalWidth, height / portrait.naturalHeight);
    const imageWidth = portrait.naturalWidth * fit;
    const imageHeight = portrait.naturalHeight * fit;
    const imageLeft = left + (width - imageWidth) / 2;
    const imageTop = top + (height - imageHeight) / 2;
    const margin = (imageWidth - width) / 2;
    const fade = strip.createImageData(canvas.width, canvas.height);
    for (let py = 0; py < canvas.height; py++) {
      const y = py / scale;
      const v = (y - top) / height;
      const sky = smooth((v + 0.006) / 0.084) * smooth((0.572 - v) / 0.085);
      if (!sky) continue;
      for (let px = 0; px < canvas.width; px++) {
        const x = px / scale;
        const rightJoin = smooth((x - right + 26) / 15) * smooth((margin - (x - right)) / 17);
        const leftJoin = 0.72 * smooth((left + 14 - x) / 9) * smooth((margin * 0.72 - (left - x)) / 21);
        fade.data[4 * (py * canvas.width + px) + 3] = 255 * sky * Math.max(rightJoin, leftJoin);
      }
    }
    strip.putImageData(fade, 0, 0);
    strip.globalCompositeOperation = "source-in";
    strip.drawImage(portrait, imageLeft * scale, imageTop * scale, imageWidth * scale, imageHeight * scale);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(photoStrip, 0, 0);
    art.classList.add("has-landscape");
  }

  new ResizeObserver(paint).observe(canvas);
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  portrait.addEventListener("load", paint, { once: true });
})();
