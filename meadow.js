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
    const sizing = getComputedStyle(art);
    const photoTop = photo.top - box.top;
    const photoLeft = photo.left - box.left;
    const photoRight = photo.right - box.left;
    const besideText = bio.right <= photo.left;
    const textEdge = besideText ? bio.right - box.left : -64;
    const foregroundTop = photo.bottom - box.top - parseFloat(sizing.getPropertyValue("--meadow-join"));
    const foregroundWidth = besideText ? Math.round(photoRight + parseFloat(sizing.getPropertyValue("--meadow-edge"))) : width;
    const foregroundHeight = Math.round(height - foregroundTop);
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
    function mark(depth, tone, color, x, y, length, lean, width) {
      const batch = (depth * opacities.length + tone) * palette.length + color;
      patches[batch].push({ x, y, length, lean, width });
    }

    const count = Math.round(foregroundWidth * foregroundHeight / 2.05);
    for (let i = 0; i < count; i++) {
      const x = random() * foregroundWidth;
      const y = random() * foregroundHeight;
      const u = (x - photoLeft) / photo.width;
      const v = y / foregroundHeight;
      // Follow the slope down to the left. Thin the actual marks at the edge.
      const along = Math.min(1.02, x / photoRight);
      const centre = foregroundHeight * (0.86 - 0.52 * along) - 4 * Math.sin(8 * along) + 4 * Math.sin(3 * along + 0.6);
      const span = foregroundHeight * (0.07 + 0.24 * smooth((along - 0.12) / 0.72));
      const fringe = 5 * Math.sin(27 * along + 9 * v) + 4 * Math.sin(49 * along - 13 * v);
      const hillside = smooth((span + fringe - Math.abs(y - centre)) / 21);
      const overlap = smooth((x - photoLeft + 5) / 22) * smooth((photoRight - x + 7) / 20);
      const join = 0.72 * overlap * Math.exp(-((y - 33) ** 2) / 144);
      const density = (0.09 + 0.91 * smooth((x - 12) / (photoLeft + 14))) *
        smooth((x - 9) / 55) * smooth((foregroundWidth - x - 13) / 25) * smooth((y - 8) / 15);
      if (random() > Math.max(hillside, join) * density) continue;

      // Low-frequency colour patches give short wax marks a dappled, leafy shadow.
      const sun = Math.exp(-((u - 0.22 - 0.16 * v) ** 2 / 0.115 + (v - 0.56) ** 2 / 0.14));
      const rim = Math.exp(-((u - 0.91) ** 2 / 0.03 + (v - 0.61) ** 2 / 0.078));
      const shade = Math.exp(-((u - 0.61) ** 2 / 0.058 + (v - 0.36) ** 2 / 0.095));
      const mottling = 0.12 * Math.sin(10 * u + 10 * v) + 0.09 * Math.sin(24 * u - 15 * v);
      const exposure = 0.44 + 0.35 * sun + 0.37 * rim - 0.37 * shade + mottling;
      const depth = Math.floor(i * 3 / count);
      const fleck = depth === 2 && random() < 0.24;
      const shorterEdge = 0.73 + 0.27 * smooth((foregroundWidth - x - 12) / 28);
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
      mark(depth, tone, color, x, y + foregroundTop, length, lean, fleck ? 0.27 : 0.19 + 0.72 * random() ** 1.5);
    }

    // Continue the visible ridge out of the photo; shorter marks sit higher and farther away.
    function continueRidge(side, extent) {
      const right = side === 1;
      const edgeX = right ? photoRight : photoLeft;
      const samples = Math.round((extent + 18) * photo.height / (right ? 2.24 : 3.65));
      for (let i = 0; i < samples; i++) {
        const distance = random() * (extent + 18) - 18;
        const x = edgeX + side * distance;
        const t = Math.max(0, distance / extent);
        const level = (right ? 0.48 : 0.37) + 0.81 * random();
        const y = photoTop + photo.height * level;
        const ridge = right ? 0.498 + 0.15 * t + 0.019 * Math.sin(6 * t) : 0.55 - 0.13 * t + 0.021 * Math.sin(7 * t);
        const foot = (right ? 1.22 + 0.025 * t : 1.06 - 0.12 * t) + 0.028 * Math.sin(10 * t);
        const silhouette = smooth((level - ridge + 0.015 * Math.sin(t * 42)) / 0.08) * smooth((foot - level) / 0.17);
        const fray = smooth((distance + 18) / 16) * (1 - smooth((t - 0.19) / 0.81)) * smooth(y / 9);
        const clumps = 0.7 + 0.15 * Math.sin(18 * t + 18 * level) + 0.15 * Math.sin(36 * t - 26 * level);
        if (random() > silhouette * fray * clumps * (right ? 1 : 0.68)) continue;

        const foreground = smooth((level - ridge) / (foot - ridge));
        const length = (1.25 + (3.4 + 9 * foreground) * random() ** 1.55) * (1 - 0.24 * t);
        const lean = length * (0.6 + 0.41 * Math.sin(level * 12 - t * 6) + 0.65 * (random() - 0.5));
        const sunlight = 0.44 + 0.27 * Math.sin(8 * t - 11 * level) + 0.15 * Math.sin(17 * t + 19 * level);
        const grain = Math.max(0, Math.min(crayon.length - 1, Math.floor(9.8 * sunlight + 2.8 * (random() - 0.5))));
        const fromPhoto = 0.84 * (1 - smooth((distance - 3) / 31)) * (1 - 0.56 * foreground);
        const color = random() < fromPhoto ? crayon.length + Math.floor(3 * random()) : grain;
        const tone = right ? 4 : besideText ? (x > textEdge + 16 ? 1 : 0) : 2;
        mark(Math.floor(3 * i / samples), tone, color, x, y, length, lean,
          0.15 + (0.33 + 0.36 * foreground) * random() ** 1.4);
      }
    }

    continueRidge(1, Math.max(6, width - photoRight - 8));
    continueRidge(-1, Math.min(136, photoLeft - 5));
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

  document.addEventListener("pointermove", (event) => {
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

  document.documentElement.addEventListener("pointerleave", () => { lastPoint = null; });
  reducedMotion.addEventListener("change", resetGusts);
  document.addEventListener("visibilitychange", resetGusts);
  refreshPaperInk();
  new MutationObserver(refreshPaperInk).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  new ResizeObserver(plant).observe(canvas);
})();
