// Draw the detached squares from the same responsive image as the box.
(() => {
  const canvas = document.querySelector('.hero .fragments');
  const art = canvas?.parentElement;
  const box = art?.querySelector('img');
  if (!canvas || !box) return;

  // Bounds of the gold shapes outside #box-edge in the 1254 × 1254 original.
  // Store the source rectangles so no pixel scanning is needed in the browser.
  const gold = [
    [909,155,17,18], [1038,158,10,11], [794,180,3,3], [852,181,3,2], [1127,196,9,9],
    [977,214,24,25], [779,217,12,12], [828,233,20,22], [938,234,6,6], [1049,235,10,10],
    [886,247,18,18], [1173,247,7,8], [1005,275,6,6], [838,280,12,11], [859,282,10,12],
    [824,283,5,5], [1086,285,17,17], [970,286,11,12], [884,296,5,3], [906,297,33,34],
    [861,303,12,17], [887,306,8,6], [846,309,4,6], [851,325,36,37], [957,332,13,12],
    [991,335,18,19], [895,341,7,5], [915,345,5,3], [937,346,5,4], [1182,354,6,6],
    [900,358,24,25], [937,361,14,15], [846,372,3,4], [863,372,6,4], [879,373,3,5],
    [969,373,8,9], [1060,375,29,30], [1016,381,11,11], [925,396,35,35], [890,402,2,4],
    [902,407,4,8], [990,411,4,4], [1150,419,9,8], [889,431,8,5], [895,435,19,17],
    [999,442,29,29], [937,445,5,6], [1099,451,13,13], [872,459,13,4], [955,459,21,21],
    [895,466,38,39], [879,470,4,5], [990,497,7,6], [1061,498,10,10], [895,517,3,3],
    [940,518,37,37], [1025,520,6,6], [904,527,13,14], [872,531,13,15], [1132,535,12,14],
    [866,556,42,43], [844,568,11,4], [953,571,9,9], [1008,573,27,28], [848,581,7,6],
    [981,582,5,5], [1078,582,10,10], [921,592,29,29], [817,596,59,52], [964,611,18,19],
    [1130,626,6,6], [796,632,5,6], [801,638,29,33], [897,639,23,24], [1082,644,4,5],
    [838,645,3,4], [949,649,7,6], [1017,649,19,19], [829,650,41,38], [879,656,4,3],
    [984,666,13,13], [885,668,3,2], [804,679,24,31], [925,680,32,33], [881,688,18,17],
    [1069,706,6,6], [818,713,14,17], [842,715,5,4], [979,717,12,12], [1137,718,11,11],
    [801,720,9,16], [862,720,31,34], [1029,736,21,21], [809,741,45,44], [948,748,17,17],
    [891,766,29,30], [992,778,15,16], [871,780,3,3], [940,785,4,4], [1090,789,11,11],
    [833,799,15,16], [916,812,12,13], [955,812,23,23], [853,819,32,33], [836,830,6,7],
    [1047,832,9,9], [1012,846,4,4], [893,849,21,21], [850,862,6,5], [868,862,3,3],
    [1121,865,6,6], [948,867,11,12], [859,877,23,25], [1003,892,13,13], [801,906,17,16],
    [820,906,28,31], [892,910,25,26], [939,910,8,8], [1043,945,7,7], [830,949,6,6],
    [970,949,9,9], [856,957,23,24], [922,969,10,10], [810,970,20,20], [785,1004,15,15],
    [830,1004,11,11], [900,1012,6,7], [816,1037,6,7],
  ];

  const aqua = getComputedStyle(art).getPropertyValue('--aqua').trim();
  const pixels = gold.map(([x,y,w,h], i) => {
    // The image is 95% of the overlay, offset -2% horizontally and -4% vertically.
    const scale = 646 / 1254;
    return {
      x: x * scale - 13.6, y: y * scale - 24, w: w * scale, h: h * scale,
      source: [x,y,w,h], tint: i % 7 < 2 && w <= 33,
    };
  });
  for (const rect of art.querySelectorAll('.still-pixels rect')) {
    const { fill, stroke } = getComputedStyle(rect);
    pixels.push({
      x: rect.x.baseVal.value, y: rect.y.baseVal.value,
      w: rect.width.baseVal.value, h: rect.height.baseVal.value, fill, stroke,
    });
  }

  // Each path passes through its original square at time zero. Smaller specks
  // travel farther, while the pieces closest to the cardboard move more slowly.
  const overlap = .18;
  pixels.forEach((p, i) => {
    p.phase = (i * 53 % pixels.length) / pixels.length * (1 - overlap);
    const reach = Math.max(0, Math.min(1, (p.x - 395) / 160));
    p.dx = 14 + 36 * reach + (i * 13 % 19);
    p.dy = 22 + 15 * reach + (i * 7 % 17) + Math.max(0, 12 - p.w);
  });

  // The browser may choose a different WebP at each viewport width. Draw
  // its right edge once at the source coordinate scale, independent of DPR.
  const sheet = document.createElement('canvas');
  sheet.width = 560;
  sheet.height = 900;
  const sprites = sheet.getContext('2d');
  const ctx = canvas.getContext('2d');
  if (!ctx || !sprites) return;
  // The canvas covers x=300..680 in the hero viewBox, at double resolution.
  ctx.setTransform(2, 0, 0, 2, -600, 0);
  ctx.globalCompositeOperation = 'multiply';

  function draw(p, age, alpha, renewed) {
    if (alpha <= 0) return;
    const offset = age - p.phase;
    // A slight swell midway through the flight offsets the extra overlap
    // where the larger cardboard shapes pass each other.
    const size = .64 + .36 * alpha + .07 * Math.sin(Math.PI * offset) ** 2;
    const x = p.x + offset * p.dx + p.w * (1 - size) / 2;
    const y = p.y - offset * p.dy * (1 + .26 * offset) + p.h * (1 - size) / 2;
    const w = p.w * size, h = p.h * size;
    ctx.globalAlpha = alpha;
    if (p.source && !(renewed && p.tint)) {
      const [sx, sy, sw, sh] = p.source;
      ctx.drawImage(sheet, sx - 660, sy - 150, sw, sh, x, y, w, h);
    } else if (p.stroke && p.stroke !== 'none') {
      ctx.lineWidth = 3 * size;
      ctx.strokeStyle = p.stroke;
      ctx.strokeRect(x, y, w, h);
    } else {
      ctx.fillStyle = p.fill || aqua;
      ctx.fillRect(x, y, w, h);
    }
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, elapsed = 0, previous = 0, frame = 0;

  function paint(now) {
    if (previous) elapsed += Math.min(now - previous, 80);
    previous = now;
    ctx.clearRect(300, 0, 380, 600);
    for (const p of pixels) {
      const cycle = p.phase + elapsed / 6000;
      const age = cycle % 1;
      // Crossfade each departing square with its successor to keep the
      // original density, even as individual particles shrink and vanish.
      const fade = Math.max(0, (age - (1 - overlap)) / overlap);
      draw(p, age, 1 - fade, cycle >= 1);
      if (fade) draw(p, age - 1, fade, true);
    }
    frame = requestAnimationFrame(paint);
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
    if (visible && !document.hidden && !reduce.matches && box.complete && box.naturalWidth) {
      sprites.drawImage(box, -660, -150, 1254, 1254);
      paint(performance.now());
      art.setAttribute('data-drifting', '');
    } else {
      art.removeAttribute('data-drifting');
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { rootMargin: '100px' });
  observer.observe(art);
  box.addEventListener('load', sync);
  box.addEventListener('error', sync);
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
