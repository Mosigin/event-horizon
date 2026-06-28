const canvas = document.querySelector('#universe');
const ctx = canvas.getContext('2d');

let width, height, dpr, cx, cy, radius;
let stars = [], diskDust = [], orbiters = [], deflected = [], horizonDust = [];
let mouse = { x: 0, y: 0, aimX: 0, aimY: 0 };

const rand = (min, max) => Math.random() * (max - min) + min;
const between = (value, min, max) => Math.max(min, Math.min(max, value));

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth;
  height = innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx = width * .5;
  cy = height * .51;
  radius = Math.min(width, height) * .19;
  buildUniverse();
}

function buildUniverse() {
  const amount = between(Math.floor(width * height / 1850), 520, 1250);
  stars = Array.from({ length: amount }, () => ({
    x: rand(0, width), y: rand(0, height), size: rand(.25, 1.45),
    opacity: rand(.12, .82), rate: rand(.3, 1.1), offset: rand(0, Math.PI * 2),
    color: Math.random() > .88 ? rand(28, 54) : rand(195, 230)
  }));
  diskDust = Array.from({ length: between(Math.floor(width * 1.85), 1800, 3600) }, () => ({
    x: rand(-width * .78, width * .78),
    lane: Math.pow(rand(-1, 1), 3) * radius * .45,
    size: rand(.25, 1.5), alpha: rand(.1, .8),
    speed: rand(.12, .8), phase: rand(0, Math.PI * 2), warm: Math.random() > .14
  }));
  orbiters = Array.from({ length: 920 }, () => ({
    angle: rand(0, Math.PI * 2), orbit: rand(radius * 1.055, radius * 1.29),
    speed: rand(.09, .23), size: rand(.5, 1.8), alpha: rand(.2, .9),
    phase: rand(0, Math.PI * 2)
  }));
  deflected = Array.from({ length: 440 }, () => ({
    progress: rand(0, 1), speed: rand(.055, .14), size: rand(.65, 2.1),
    alpha: rand(.32, .92), delay: rand(0, Math.PI * 2)
  }));
  horizonDust = Array.from({ length: 1180 }, () => ({
    angle: rand(0, Math.PI * 2), offset: rand(.012, .42), speed: rand(.035, .11),
    size: rand(.18, 1.35), alpha: rand(.05, .5), phase: rand(0, Math.PI * 2)
  }));
}

function paintBackground(t) {
  const atmosphere = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * .7);
  atmosphere.addColorStop(0, '#10152c');
  atmosphere.addColorStop(.32, '#070b1b');
  atmosphere.addColorStop(1, '#010207');
  ctx.fillStyle = atmosphere;
  ctx.fillRect(0, 0, width, height);

  for (const star of stars) {
    const flicker = .7 + Math.sin(t * star.rate + star.offset) * .3;
    ctx.fillStyle = `hsla(${star.color}, 75%, 88%, ${star.opacity * flicker})`;
    ctx.beginPath();
    ctx.arc(star.x + mouse.x * star.size * 7, star.y + mouse.y * star.size * 5, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function withDiskPlane(draw) {
  ctx.save();
  ctx.translate(cx + mouse.x * 12, cy + mouse.y * 8);
  ctx.rotate(-.115);
  ctx.scale(1, .19);
  draw();
  ctx.restore();
}

function paintFarDisk(t) {
  withDiskPlane(() => {
    const half = Math.max(width, height) * .78;
    const haze = ctx.createLinearGradient(-half, 0, half, 0);
    haze.addColorStop(0, 'rgba(98, 49, 24, 0)');
    haze.addColorStop(.14, 'rgba(201, 101, 44, .13)');
    haze.addColorStop(.45, 'rgba(255, 185, 103, .44)');
    haze.addColorStop(.55, 'rgba(255, 230, 194, .66)');
    haze.addColorStop(.82, 'rgba(201, 91, 42, .34)');
    haze.addColorStop(1, 'rgba(90, 45, 23, 0)');
    ctx.fillStyle = haze;
    ctx.filter = 'blur(26px)';
    ctx.fillRect(-half, -radius * 1.45, half * 2, radius * 2.9);
    ctx.filter = 'none';

    ctx.globalCompositeOperation = 'lighter';
    for (const grain of diskDust) {
      const flow = (t * grain.speed * 42 + grain.phase * 15) % (width * 1.6);
      const x = ((grain.x + flow + width * .8) % (width * 1.6)) - width * .8;
      const drift = Math.sin(t * .8 + grain.phase + x * .008) * radius * .035;
      const intensity = .3 + .7 * Math.min(1, Math.abs(x) / radius);
      ctx.fillStyle = grain.warm
        ? `rgba(${230 + Math.floor(intensity * 25)}, ${200 + Math.floor(intensity * 50)}, ${174 + Math.floor(intensity * 72)}, ${Math.min(1, grain.alpha * intensity * 1.45)})`
        : `rgba(210, 224, 255, ${grain.alpha * .9})`;
      ctx.fillRect(x, grain.lane + drift, grain.size * (2 + intensity * 4), grain.size);
    }
    ctx.globalCompositeOperation = 'source-over';
  });
}

function strokeLensArc(offsetY, bend, alpha, widthScale) {
  const x = cx + mouse.x * 18;
  const y = cy + mouse.y * 12;
  const top = offsetY < 0;
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 1.075, radius * 1.07, 0, top ? Math.PI : 0, top ? Math.PI * 2 : Math.PI, false);
  ctx.strokeStyle = `rgba(255, 226, 190, ${alpha})`;
  ctx.lineWidth = radius * widthScale;
  ctx.stroke();
}

function paintLensedDisk(t) {
  const x = cx + mouse.x * 18;
  const y = cy + mouse.y * 12;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.lineCap = 'round';
  ctx.filter = `blur(${radius * .14}px)`;
  strokeLensArc(-radius * 1.05, 1.08, .66, .36);
  strokeLensArc(radius * .98, 1.1, .43, .30);
  ctx.filter = `blur(${radius * .035}px)`;
  strokeLensArc(-radius * 1.05, 1.08, 1, .14);
  strokeLensArc(radius * .98, 1.1, .76, .1);
  ctx.filter = 'none';

  // Bright, thin edge of the disk that has been lifted over the event horizon.
  ctx.strokeStyle = 'rgba(255,250,232,.92)';
  ctx.lineWidth = Math.max(1, radius * .024);
  ctx.beginPath();
  ctx.ellipse(x, y, radius * 1.025, radius * 1.018, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  const rightFlare = ctx.createRadialGradient(x + radius * .97, y - radius * .06, 0, x + radius * .97, y - radius * .06, radius * .88);
  rightFlare.addColorStop(0, 'rgba(255,248,230,.98)');
  rightFlare.addColorStop(.16, 'rgba(255,213,156,.52)');
  rightFlare.addColorStop(1, 'rgba(255,180,104,0)');
  ctx.fillStyle = rightFlare;
  ctx.beginPath(); ctx.arc(x + radius * .97, y - radius * .06, radius * .88, 0, Math.PI * 2); ctx.fill();

  const leftFlare = ctx.createRadialGradient(x - radius * .99, y + radius * .09, 0, x - radius * .99, y + radius * .09, radius * .74);
  leftFlare.addColorStop(0, 'rgba(255,246,226,.86)');
  leftFlare.addColorStop(.18, 'rgba(255,214,158,.44)');
  leftFlare.addColorStop(1, 'rgba(255,181,105,0)');
  ctx.fillStyle = leftFlare;
  ctx.beginPath(); ctx.arc(x - radius * .99, y + radius * .09, radius * .74, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintLensingBands(t) {
  const x = cx + mouse.x * 18;
  const y = cy + mouse.y * 12;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 17; i++) {
    const spacing = i * .022;
    const flicker = .65 + .35 * Math.sin(t * (.45 + i * .025) + i * 1.7);
    ctx.strokeStyle = `rgba(255, ${222 + Math.floor(i * 1.6)}, ${184 + Math.floor(i * 3.5)}, ${(0.13 + (i % 3) * .035) * flicker})`;
    ctx.lineWidth = i % 5 === 0 ? 2.1 : .72;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * (1.03 + spacing), radius * (1.02 + spacing * .92), 0, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
    if (i > 4) {
      ctx.beginPath();
      ctx.ellipse(x, y, radius * (1.025 + spacing), radius * (1.015 + spacing * .91), 0, .02, Math.PI * .98);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paintAccretionContours(t) {
  const half = Math.max(width, height) * .82;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const progress = i / 25;
    const r = radius * (1.04 + progress * 3.9);
    const shimmer = .55 + .45 * Math.sin(t * .65 + i * .77);
    ctx.strokeStyle = `rgba(244, 242, 255, ${(1 - progress) * .12 * shimmer})`;
    ctx.lineWidth = progress < .22 ? 1.9 : .55;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const edgeGlow = ctx.createRadialGradient(0, 0, radius * .82, 0, 0, half);
  edgeGlow.addColorStop(0, 'rgba(255,255,255,.22)');
  edgeGlow.addColorStop(.25, 'rgba(238,239,255,.08)');
  edgeGlow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = edgeGlow;
  ctx.beginPath(); ctx.arc(0, 0, half, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function pointOnBezier(a, b, c, d, progress) {
  const reverse = 1 - progress;
  return {
    x: reverse ** 3 * a.x + 3 * reverse ** 2 * progress * b.x + 3 * reverse * progress ** 2 * c.x + progress ** 3 * d.x,
    y: reverse ** 3 * a.y + 3 * reverse ** 2 * progress * b.y + 3 * reverse * progress ** 2 * c.y + progress ** 3 * d.y
  };
}

function paintOrbitingMatter(t) {
  const x = cx + mouse.x * 18;
  const y = cy + mouse.y * 12;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const grain of orbiters) {
    const angle = grain.angle - t * grain.speed;
    const px = x + Math.cos(angle) * grain.orbit;
    const py = y + Math.sin(angle) * grain.orbit * .82;
    const onTop = Math.sin(angle) < 0;
    const alpha = grain.alpha * (onTop ? 1 : .38);
    ctx.fillStyle = `rgba(255, ${onTop ? 220 : 164}, ${onTop ? 153 : 78}, ${alpha})`;
    ctx.beginPath(); ctx.arc(px, py, grain.size, 0, Math.PI * 2); ctx.fill();
    if (onTop && grain.size > 1.1) {
      ctx.strokeStyle = `rgba(255, 218, 150, ${alpha * .46})`;
      ctx.lineWidth = grain.size * .55;
      ctx.beginPath();
      ctx.arc(x, y, grain.orbit, angle, angle + .035, false);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paintDeflectedMatter(t) {
  const x = cx + mouse.x * 18;
  const y = cy + mouse.y * 12;
  const start = { x: x - radius * 1.0, y: y - radius * .57 };
  const controlA = { x: x - radius * .32, y: y - radius * 1.48 };
  const controlB = { x: x + radius * .96, y: y - radius * .98 };
  const end = { x: x + radius * 1.18, y: y - radius * .04 };
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const grain of deflected) {
    // The visual path is travelled right-to-left, matching the counter-clockwise outer orbit.
    const flow = 1 - ((grain.progress + t * grain.speed) % 1);
    const p = pointOnBezier(start, controlA, controlB, end, flow);
    const hot = .45 + .55 * Math.sin(flow * Math.PI);
    ctx.fillStyle = `rgba(255, ${205 + Math.floor(hot * 45)}, ${135 + Math.floor(hot * 95)}, ${grain.alpha * hot})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, grain.size * hot, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function paintBlackHole() {
  const x = cx + mouse.x * 18;
  const y = cy + mouse.y * 12;
  const horizon = radius * .76;
  ctx.save();
  const voidColor = ctx.createRadialGradient(x - horizon * .16, y - horizon * .14, 0, x, y, horizon * 1.05);
  voidColor.addColorStop(0, '#000000');
  voidColor.addColorStop(.74, '#000003');
  voidColor.addColorStop(.93, 'rgba(0,0,4,.98)');
  voidColor.addColorStop(1, 'rgba(1,2,10,.28)');
  ctx.fillStyle = voidColor;
  ctx.beginPath(); ctx.arc(x, y, horizon * 1.045, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

function paintHorizonTransition(t) {
  const x = cx + mouse.x * 18;
  const y = cy + mouse.y * 12;
  const horizon = radius * .76;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const grain of horizonDust) {
    const angle = grain.angle - t * grain.speed;
    const wobble = Math.sin(t * .9 + grain.phase) * horizon * .025;
    const orbit = horizon * (1 + grain.offset) + wobble;
    const px = x + Math.cos(angle) * orbit;
    const py = y + Math.sin(angle) * orbit * .91;
    const upperLight = Math.sin(angle) < .15 ? 1 : .36;
    const fade = Math.exp(-grain.offset / .14);
    ctx.fillStyle = `rgba(255, ${190 + Math.floor(upperLight * 54)}, ${120 + Math.floor(upperLight * 100)}, ${grain.alpha * fade * upperLight})`;
    ctx.beginPath(); ctx.arc(px, py, grain.size * (1 + fade), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function paintNearDisk(t) {
  withDiskPlane(() => {
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.save();
    ctx.filter = `blur(${Math.max(16, radius * .14)}px)`;
    for (let i = 0; i < 18; i++) {
      const orbit = radius * (.72 + i * .046);
      ctx.strokeStyle = `rgba(255, ${122 + i * 5}, ${44 + i * 7}, ${.31 - i * .01})`;
      ctx.lineWidth = radius * (.17 - i * .0052);
      ctx.beginPath();
      ctx.arc(0, 0, orbit, .02, Math.PI - .02, false);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 15; i++) {
      const orbit = radius * (.74 + i * .043);
      ctx.strokeStyle = `rgba(255, ${150 + i * 5}, ${56 + i * 9}, ${.28 - i * .01})`;
      ctx.lineWidth = i < 5 ? 3.8 : 1.7;
      ctx.beginPath();
      ctx.arc(0, 0, orbit, .02, Math.PI - .02, false);
      ctx.stroke();
    }
    ctx.save();
    ctx.filter = `blur(${Math.max(8, radius * .065)}px)`;
    for (let i = 0; i < 13; i++) {
      const orbit = radius * (.75 + i * .042);
      ctx.strokeStyle = `rgba(255, 248, 235, ${.22 - i * .009})`;
      ctx.lineWidth = radius * (.09 - i * .003);
      ctx.beginPath();
      ctx.arc(0, 0, orbit, .025, Math.PI - .025, false);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 18; i++) {
      const orbit = radius * (.74 + i * .034);
      ctx.strokeStyle = `rgba(255, 255, 255, ${.52 - i * .014})`;
      ctx.lineWidth = i < 5 ? 4.4 : 1.85;
      ctx.beginPath();
      ctx.arc(0, 0, orbit, .025, Math.PI - .025, false);
      ctx.stroke();
    }
    ctx.save();
    ctx.filter = `blur(${Math.max(3, radius * .018)}px)`;
    for (let i = 0; i < 9; i++) {
      const orbit = radius * (.82 + i * .038);
      const breath = .86 + .14 * Math.sin(t * 1.6 + i * .9);
      ctx.strokeStyle = `rgba(255, 250, 224, ${(.38 - i * .026) * breath})`;
      ctx.lineWidth = i < 3 ? 7.2 : 3.4;
      ctx.beginPath();
      ctx.arc(0, 0, orbit, .04, Math.PI - .035, false);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.filter = `blur(${Math.max(4, radius * .024)}px)`;
    for (let i = 0; i < 5; i++) {
      const orbit = radius * (.98 + i * .034);
      const breath = .82 + .18 * Math.sin(t * 1.2 + i);
      ctx.strokeStyle = `rgba(255, 222, 170, ${(.42 - i * .045) * breath})`;
      ctx.lineWidth = radius * (.04 - i * .004);
      ctx.beginPath();
      ctx.arc(0, 0, orbit, .03, Math.PI - .03, false);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 72; i++) {
      const spread = i / 71;
      const orbit = radius * (.62 + spread * 3.96);
      const pulse = .55 + .45 * Math.sin(t * .45 + i * .52);
      ctx.strokeStyle = `rgba(250, 250, 255, ${(1 - spread) * .39 * pulse})`;
      ctx.lineWidth = spread < .18 ? 2.6 : 1.05;
      ctx.beginPath();
      ctx.arc(0, 0, orbit, .02, Math.PI - .02, false);
      ctx.stroke();
    }
    for (let i = 0; i < 920; i++) {
      const p = diskDust[i];
      const band = (i % 75) / 74;
      const orbit = radius * (.54 + band * 4.05);
      const angle = (p.phase - t * p.speed * .58 + Math.PI * 8) % Math.PI;
      const px = Math.cos(angle) * orbit;
      const py = Math.sin(angle) * orbit;
      const closeness = 1 - band;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, p.alpha * (.48 + closeness * .95))})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (.7 + closeness * 1.25), 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 760; i++) {
      const p = diskDust[(i * 3) % diskDust.length];
      const band = (i % 42) / 41;
      const orbit = radius * (.82 + band * .58);
      const angle = (p.phase - t * (p.speed * .86 + .32) + Math.PI * 8) % Math.PI;
      const px = Math.cos(angle) * orbit;
      const py = Math.sin(angle) * orbit + Math.sin(t * 2 + p.phase) * radius * .015;
      const hot = 1 - Math.abs(band - .33) * 1.75;
      const streak = .55 + .45 * Math.sin(t * 5.2 + p.phase * 3);
      ctx.fillStyle = `rgba(255, ${230 + Math.floor(streak * 25)}, ${190 + Math.floor(streak * 45)}, ${Math.max(0, p.alpha * (.25 + hot * .9))})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (.8 + Math.max(0, hot) * 1.8), 0, Math.PI * 2);
      ctx.fill();
      if (i % 3 === 0) {
        ctx.strokeStyle = `rgba(255, 245, 210, ${Math.max(0, p.alpha * hot * .36)})`;
        ctx.lineWidth = p.size * .7;
        ctx.beginPath();
        ctx.arc(0, 0, orbit, angle - .028, angle + .035, false);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  });
}

function render(now) {
  const t = now * .001;
  mouse.x += (mouse.aimX - mouse.x) * .022;
  mouse.y += (mouse.aimY - mouse.y) * .022;
  paintBackground(t);
  paintFarDisk(t);
  paintLensedDisk(t);
  paintLensingBands(t);
  paintOrbitingMatter(t);
  paintBlackHole();
  paintHorizonTransition(t);
  paintDeflectedMatter(t);
  paintNearDisk(t);
  requestAnimationFrame(render);
}

addEventListener('resize', resize);
addEventListener('pointermove', event => {
  mouse.aimX = (event.clientX / width - .5) * 2;
  mouse.aimY = (event.clientY / height - .5) * 2;
});
addEventListener('pointerleave', () => { mouse.aimX = 0; mouse.aimY = 0; });
resize();
requestAnimationFrame(render);
