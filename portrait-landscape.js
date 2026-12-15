/* A blue-grey crayon ridge behind the responsive foreground meadow. */
(() => {
  const canvas = document.querySelector(".portrait-landscape");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const art = canvas.closest(".profile-art");
  const portrait = art.querySelector(".profile-photo");
  const photoStrip = document.createElement("canvas");
  const strip = photoStrip.getContext("2d");
  const [ridgeInk, fogInk, mixedFog, shiftedFog] = Array.from({ length: 4 }, () =>
    document.createElement("canvas").getContext("2d"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let air = null;
  let pointer = null;
  let gust = null;
  let frame = 0;
  let lastFrame = 0;

  function smooth(x) {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  }

  function bell(x) {
    return Math.exp(-(x * x));
  }

  function composite() {
    if (!air) return;
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(ridgeInk.canvas, 0, 0);
    if (gust) {
      const x = gust.x * air.scale;
      const y = gust.y * air.scale;
      const mask = mixedFog.createRadialGradient(x, y, 0, x, y, 67 * air.scale);
      mask.addColorStop(0, "black");
      mask.addColorStop(0.28, "rgb(0 0 0 / 86%)");
      mask.addColorStop(0.73, "rgb(0 0 0 / 20%)");
      mask.addColorStop(1, "transparent");

      // Replace just the nearby mist with a shifted copy. Add the complementary
      // masks so merging the layers doesn't darken or brighten the wax texture.
      mixedFog.globalCompositeOperation = "source-over";
      mixedFog.clearRect(0, 0, width, height);
      mixedFog.drawImage(fogInk.canvas, 0, 0);
      mixedFog.globalCompositeOperation = "destination-out";
      mixedFog.fillStyle = mask;
      mixedFog.fillRect(0, 0, width, height);

      shiftedFog.globalCompositeOperation = "source-over";
      shiftedFog.clearRect(0, 0, width, height);
      shiftedFog.drawImage(fogInk.canvas, gust.dx * air.scale, gust.dy * air.scale);
      shiftedFog.globalCompositeOperation = "destination-in";
      shiftedFog.fillStyle = mask;
      shiftedFog.fillRect(0, 0, width, height);
      mixedFog.globalCompositeOperation = "lighter";
      mixedFog.drawImage(shiftedFog.canvas, 0, 0);
      ctx.drawImage(mixedFog.canvas, 0, 0);
    } else {
      ctx.drawImage(fogInk.canvas, 0, 0);
    }
    ctx.drawImage(photoStrip, 0, 0);
  }

  function rest() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    pointer = null;
    if (gust) {
      gust = null;
      composite();
    }
  }

  function drift(now) {
    const age = now - gust.time;
    if (age > 1250) {
      rest();
      return;
    }
    const dt = lastFrame ? Math.min(48, now - lastFrame) : 16;
    lastFrame = now;
    const follow = 1 - Math.exp(-dt / 74);
    const ease = 1 - Math.exp(-dt / 105);
    const decay = Math.exp(-Math.max(0, age - 65) / 292);
    gust.x += (gust.targetX - gust.x) * follow;
    gust.y += (gust.targetY - gust.y) * follow;
    gust.dx += (gust.windX * decay - gust.dx) * ease;
    gust.dy += (gust.windY * decay - gust.dy) * ease;
    composite();
    frame = requestAnimationFrame(drift);
  }

  function paint() {
    if (!portrait.naturalWidth || !canvas.clientWidth || !canvas.clientHeight) return;
    rest();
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
    for (const layer of [photoStrip, ridgeInk.canvas, fogInk.canvas, mixedFog.canvas, shiftedFog.canvas]) {
      layer.width = canvas.width;
      layer.height = canvas.height;
    }
    air = { scale, bottom: top + 0.56 * height };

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

    const pigment = ridgeInk.createImageData(canvas.width, canvas.height);
    const mist = fogInk.createImageData(canvas.width, canvas.height);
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
        if (mistAlpha + stoneAlpha * (1 - mistAlpha) < 0.011) continue;
        const offset = 4 * (py * canvas.width + px);
        const slate = [70 + 111 * seams, 99 + 104 * seams, 136 + 86 * seams];
        const whites = [232 + 15 * grain, 239 + 10 * grain, 246 + 6 * grain];
        for (let ch = 0; ch < 3; ch++) {
          pigment.data[offset + ch] = slate[ch];
          mist.data[offset + ch] = whites[ch];
        }
        pigment.data[offset + 3] = 255 * stoneAlpha;
        mist.data[offset + 3] = 255 * mistAlpha;
      }
    }
    ridgeInk.putImageData(pigment, 0, 0);
    fogInk.putImageData(mist, 0, 0);

    // Sparse wax marks give both the rock and the mist the texture of the grass.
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
    for (const ink of [ridgeInk, fogInk]) {
      ink.setTransform(scale, 0, 0, scale, 0, 0);
      ink.lineWidth = 0.51;
      ink.lineCap = "round";
    }
    for (const [i, ink] of strokes.entries()) {
      const target = i < 3 ? ridgeInk : fogInk;
      target.globalAlpha = i < 3 ? 0.32 : (dark ? 0.22 : 0.39);
      target.strokeStyle = crayons[i];
      target.stroke(ink);
    }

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
    composite();
    art.classList.add("has-landscape");
  }

  document.addEventListener("pointermove", (event) => {
    if (!air || reducedMotion.matches || document.hidden || event.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (x < 0 || x > bounds.width || y < 0 || y > air.bottom) {
      pointer = null;
      return;
    }
    const dx = pointer ? x - pointer.x : event.movementX;
    const dy = pointer ? y - pointer.y : event.movementY;
    pointer = { x, y };
    if (Math.hypot(dx, dy) < 0.6) return;
    const windX = Math.max(-24, Math.min(24, 5.1 * dx));
    const windY = Math.max(-13, Math.min(13, 2.7 * dy));
    gust ||= { x, y, dx: 0, dy: 0 };
    Object.assign(gust, { targetX: x, targetY: y, windX, windY, time: performance.now() });
    if (!frame) frame = requestAnimationFrame(drift);
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", () => { pointer = null; });
  reducedMotion.addEventListener("change", rest);
  document.addEventListener("visibilitychange", rest);
  new ResizeObserver(paint).observe(canvas);
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  portrait.addEventListener("load", paint, { once: true });
})();
