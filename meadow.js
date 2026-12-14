/* Original canvas sketch. Crayon texture inspired by Koshish Shrestha's
   Leaf Shadow: https://koshish.dev/ranch/leaf-shadow */
(() => {
  const canvas = document.querySelector(".portrait-meadow");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const light = ["#244d39", "#2d6143", "#3b754d", "#548b56", "#729e5b", "#92af61", "#b4bf6b", "#d2ce7f", "#e8d997"];
  const dark = ["#1c3629", "#274c36", "#346141", "#48754a", "#608754", "#7e9858", "#9eac62", "#b8b66e", "#d1c484"];
  const gusts = [];
  const reach = 40;
  const lifetime = 690;
  let patches = [];
  let lastPoint = null;
  let frame = 0;

  function plant() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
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

    patches = Array.from({ length: light.length * 3 }, () => []);
    const count = Math.round(width * height / 2.35);
    for (let i = 0; i < count; i++) {
      const x = random() * width;
      const y = random() * height;
      const u = x / width;
      const v = y / height;
      const bottom = height * (0.74 + 0.17 * Math.sin(Math.PI * u) + 0.048 * Math.sin(17 * u));
      const edge = Math.min(x - 10, width - x - 18, y - 11, bottom - y);
      if (random() > Math.min(1, 0.35 + edge / 7)) continue;

      // Soft pockets of shadow and sunlight, without a filled rectangle behind them.
      const sun = Math.exp(-((u - 0.24 - 0.13 * v) ** 2 / 0.05 + (v - 0.34) ** 2 / 0.23));
      const shade = Math.exp(-((u - 0.65) ** 2 / 0.052 + (v - 0.38) ** 2 / 0.1));
      const mottling = 0.1 * Math.sin(18 * u + 12 * v) + 0.07 * Math.sin(38 * u - 15 * v);
      const exposure = 0.56 + 0.38 * sun - 0.48 * shade + mottling;
      const depth = Math.floor(i * 3 / count);
      const length = (2.8 + 13.5 * random() ** 1.65) * (0.85 + 0.1 * depth);
      const lean = length * (0.42 + 0.36 * Math.sin(9 * u + 5 * v) + 0.84 * (random() - 0.5));
      const color = Math.max(0, Math.min(light.length - 1, Math.floor(8.5 * exposure + 2.8 * (random() - 0.5))));
      patches[depth * light.length + color].push({
        x, y, length, lean, width: 0.19 + 0.61 * random() ** 1.55
      });
    }
    resetGusts();
  }

  function paint(now) {
    frame = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const palette = document.documentElement.dataset.theme === "dark" ? dark : light;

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

  canvas.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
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

  canvas.addEventListener("pointerleave", () => { lastPoint = null; });
  reducedMotion.addEventListener("change", resetGusts);
  document.addEventListener("visibilitychange", resetGusts);
  new MutationObserver(requestPaint).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  new ResizeObserver(plant).observe(canvas);
})();
