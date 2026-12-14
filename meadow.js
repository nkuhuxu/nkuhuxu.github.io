/* Original canvas sketch. Crayon texture inspired by Koshish Shrestha's
   Leaf Shadow: https://koshish.dev/ranch/leaf-shadow */
(() => {
  const canvas = document.querySelector(".portrait-meadow");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const art = canvas.parentElement;
  const portrait = art.querySelector(".profile-photo");
  const hero = art.closest(".profile-section");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Moss, weathered rock, and highlights sampled from the portrait's hillside.
  const moss = ["#3c492e", "#48573f", "#57674a", "#5e6f4f", "#667658", "#6d7e5f", "#7c8b5e", "#8e9d6b"];
  const palette = [...moss, "#646758", "#828572", "#999a8c"];
  const gusts = [];
  const reach = 48;
  const lifetime = 690;
  let patches = [];
  let lastPoint = null;
  let frame = 0;

  function smooth(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function plant() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const photo = portrait.getBoundingClientRect();
    const photoLeft = photo.left - canvas.getBoundingClientRect().left;
    const scale = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // A seeded field keeps the texture stable while only the leaf tips move.
    let seed = 20261214;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    patches = Array.from({ length: palette.length * 3 }, () => []);
    const count = Math.round(width * height / 3.15);
    for (let i = 0; i < count; i++) {
      const x = random() * width;
      const y = random() * height;
      const u = (x - photoLeft) / photo.width;
      const v = y / height;
      const weight = smooth((x - 4) / (photoLeft + 16));
      const top = height * (0.12 + 0.34 * (1 - weight)) + 4 * Math.sin(12 * u);
      const bottom = height * (0.63 + 0.26 * weight) + 7 * Math.sin(3.9 * u) + 4 * Math.sin(13 * u);
      const edge = smooth((y - top + 3) / 13) * smooth((bottom - y) / 25);
      if (random() > edge * (0.32 + 0.68 * weight)) continue;

      const sun = Math.exp(-((u - 0.53) ** 2 / 0.21 + (v - 0.56) ** 2 / 0.23));
      const mottling = 0.12 * Math.sin(6 * u - 8 * v) + 0.08 * Math.sin(24 * u + 14 * v);
      const exposure = 0.38 + 0.28 * sun + mottling;
      const depth = Math.floor(i * 3 / count);
      const length = (3 + 15 * random() ** 1.5) * (0.71 + 0.18 * depth + 0.18 * weight);
      const lean = length * (0.54 + 0.24 * Math.sin(7 * u + 5 * v) + 0.78 * (random() - 0.5));
      const green = Math.max(0, Math.min(moss.length - 1, Math.floor(8 * exposure + 3.1 * (random() - 0.5))));
      const stone = 0.24 * (1 - smooth((v - 0.21) / 0.53));
      const color = random() < stone ? moss.length + Math.floor(3 * random()) : green;
      patches[depth * palette.length + color].push({
        x, y, length, lean, width: 0.23 + 0.75 * random() ** 1.55
      });
    }
    art.classList.add("has-meadow");
    resetGusts();
  }

  function paint(now) {
    frame = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    while (gusts.length && now - gusts[0].time >= lifetime) gusts.shift();
    for (const gust of gusts) {
      const age = Math.max(0, now - gust.time);
      gust.force = gust.speed * Math.min(1, age / 38) * (1 - age / lifetime) ** 2;
    }

    for (const [index, patch] of patches.entries()) {
      ctx.fillStyle = palette[index % palette.length];
      ctx.beginPath();
      for (const blade of patch) {
        const { x, y, length, lean, width } = blade;
        let sway = 0;
        let pressure = 0;
        for (const gust of gusts) {
          const dx = x + lean * 0.8 - gust.x;
          const dy = y - length * 0.8 - gust.y;
          const proximity = 1 - (dx * dx + 1.12 * dy * dy) / (reach * reach);
          if (proximity <= 0) continue;
          const force = gust.force * proximity ** 2;
          sway += force * gust.direction;
          pressure += force;
        }

        const bend = lean + length * Math.max(-1.35, Math.min(1.35, sway));
        const rise = length * (1 - 0.32 * Math.min(1, pressure));
        ctx.moveTo(x - width, y);
        ctx.bezierCurveTo(x - width, y - rise * 0.42, x + bend * 0.43, y - rise * 0.86, x + bend, y - rise);
        ctx.bezierCurveTo(x + bend * 0.54, y - rise * 0.73, x + width, y - rise * 0.32, x + width, y);
        ctx.closePath();
      }
      ctx.fill();
    }
    if (gusts.length) requestPaint();
  }

  function requestPaint() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function resetGusts() {
    gusts.length = 0;
    lastPoint = null;
    requestPaint();
  }

  hero.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
      lastPoint = null;
      return;
    }
    const dx = lastPoint ? x - lastPoint.x : event.movementX;
    const dy = lastPoint ? y - lastPoint.y : event.movementY;
    lastPoint = { x, y };
    const distance = Math.hypot(dx, dy);
    if (distance < 0.75) return;

    // Leave a short, fading wake so the grass behind the cursor can spring back.
    const direction = dx / distance;
    const speed = Math.min(0.8, 0.29 + distance / 60);
    const steps = Math.min(4, Math.ceil(distance / 27));
    const time = performance.now();
    for (let i = 0; i < steps; i++) {
      const trail = Math.min(95 / distance, 1) * (steps - 1 - i) / steps;
      gusts.push({ x: x - dx * trail, y: y - dy * trail, direction, speed, time });
    }
    if (gusts.length > 10) gusts.splice(0, gusts.length - 10);
    requestPaint();
  }, { passive: true });

  hero.addEventListener("pointerleave", () => { lastPoint = null; });
  reducedMotion.addEventListener("change", resetGusts);
  document.addEventListener("visibilitychange", resetGusts);
  new ResizeObserver(plant).observe(canvas);
})();
