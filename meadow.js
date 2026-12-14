/* Original canvas sketch. Crayon texture inspired by Koshish Shrestha's
   Leaf Shadow: https://koshish.dev/ranch/leaf-shadow */
(() => {
  const canvas = document.querySelector(".portrait-meadow");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const art = canvas.parentElement;
  const portrait = art.querySelector(".profile-photo");
  const hero = art.closest(".profile-section");
  const biography = hero.querySelector(".profile-text");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const crayon = ["#165632", "#1d6c3d", "#2a8046", "#45934b", "#6ea646", "#91b74f", "#b4c65b", "#cdd368", "#e0d87e", "#eee2a4"];
  const palette = [...crayon, "#42573b", "#657953", "#86925f"];
  const opacities = [1, 0.33, 0.62, 0.85, 1];
  const gusts = [];
  const reach = 48;
  const lifetime = 690;
  let patches = [];
  let paperInk = [];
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
    const box = canvas.getBoundingClientRect();
    const bio = biography.getBoundingClientRect();
    const photoLeft = photo.left - box.left;
    const photoRight = photo.right - box.left;
    const textEdge = bio.right <= photo.left ? bio.right - box.left : -64;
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

    patches = Array.from({ length: palette.length * opacities.length * 3 }, () => []);
    const count = Math.round(width * height / 2.05);
    for (let i = 0; i < count; i++) {
      const x = random() * width;
      const y = random() * height;
      const u = (x - photoLeft) / photo.width;
      const v = y / height;
      // Follow the slope down to the left. Thin the actual marks at the edge.
      const along = Math.min(1.02, x / photoRight);
      const centre = height * (0.86 - 0.52 * along) - 4 * Math.sin(8 * along) + 4 * Math.sin(3 * along + 0.6);
      const span = height * (0.07 + 0.24 * smooth((along - 0.12) / 0.72));
      const fringe = 5 * Math.sin(27 * along + 9 * v) + 4 * Math.sin(49 * along - 13 * v);
      const hillside = smooth((span + fringe - Math.abs(y - centre)) / 21);
      const overlap = smooth((x - photoLeft + 5) / 22) * smooth((photoRight - x + 7) / 20);
      const join = 0.72 * overlap * Math.exp(-((y - 33) ** 2) / 144);
      const density = (0.09 + 0.91 * smooth((x - 12) / (photoLeft + 14))) *
        smooth((x - 9) / 55) * smooth((width - x - 13) / 25) * smooth((y - 8) / 15);
      if (random() > Math.max(hillside, join) * density) continue;

      // Low-frequency colour patches give short wax marks a dappled, leafy shadow.
      const sun = Math.exp(-((u - 0.22 - 0.16 * v) ** 2 / 0.115 + (v - 0.56) ** 2 / 0.14));
      const rim = Math.exp(-((u - 0.91) ** 2 / 0.03 + (v - 0.61) ** 2 / 0.078));
      const shade = Math.exp(-((u - 0.61) ** 2 / 0.058 + (v - 0.36) ** 2 / 0.095));
      const mottling = 0.12 * Math.sin(10 * u + 10 * v) + 0.09 * Math.sin(24 * u - 15 * v);
      const exposure = 0.44 + 0.35 * sun + 0.37 * rim - 0.37 * shade + mottling;
      const depth = Math.floor(i * 3 / count);
      const fleck = depth === 2 && random() < 0.24;
      const shorterEdge = 0.73 + 0.27 * smooth((width - x - 12) / 28);
      const length = (fleck ? 0.9 + 3.1 * random() : 2.3 + 14 * random() ** 1.55) * (0.72 + 0.39 * along) * shorterEdge;
      const lean = length * (0.77 + 0.31 * Math.sin(7 * u - 5 * v) + 0.65 * (random() - 0.5));
      const grain = Math.max(0, Math.min(crayon.length - 1,
        Math.floor(9.4 * exposure + (fleck ? 2.4 : 0) + 2.6 * (random() - 0.5))));
      const fromPhoto = 0.79 * overlap * (1 - smooth((y - 20) / 33));
      const color = random() < fromPhoto ? crayon.length + Math.floor(3 * random()) : grain;
      // Only marks close to the biography are pale; the outer contour has no opacity mask.
      const transition = 30 + 6 * Math.sin(y * 0.13) + 4 * Math.sin(y * 0.07);
      const emphasis = smooth((x - textEdge - 11) / transition);
      const tone = Math.min(opacities.length - 1, Math.floor((opacities.length - 1) * emphasis + random()));
      const batch = (depth * opacities.length + tone) * palette.length + color;
      patches[batch].push({
        x, y, length, lean, width: fleck ? 0.27 : 0.19 + 0.72 * random() ** 1.5
      });
    }
    art.classList.add("has-meadow");
    resetGusts();
  }

  function refreshPaperInk() {
    const paper = getComputedStyle(document.documentElement).getPropertyValue("--bg-color").trim();
    // Mix faint pigment with the page colour so overlapping marks cannot darken the text area.
    paperInk = palette.map((pigment) => {
      const rgb = [1, 3, 5].map((i) => {
        const background = parseInt(paper.slice(i, i + 2), 16);
        const ink = parseInt(pigment.slice(i, i + 2), 16);
        return Math.round(0.85 * background + 0.15 * ink);
      });
      return `rgb(${rgb.join(",")})`;
    });
    requestPaint();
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
      if (!patch.length) continue;
      const tone = Math.floor(index / palette.length) % opacities.length;
      ctx.fillStyle = (tone === 0 ? paperInk : palette)[index % palette.length];
      ctx.globalAlpha = opacities[tone];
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
    ctx.globalAlpha = 1;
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
  refreshPaperInk();
  new MutationObserver(refreshPaperInk).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  new ResizeObserver(plant).observe(canvas);
})();
