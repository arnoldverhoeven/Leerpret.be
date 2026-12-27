'use strict';
/* Light, sky and weather: a sunny day, a golden evening, a night under the floodlights, rain (with puddles) and snow. */
const WEATHERS = {
  day: { name: 'Sunny', em: '☀️', env: { sun: [.52, .74, .46], sunC: [1.2, 1.04, .84], sky: [.43, .54, .74], gnd: [.31, .33, .23], fog: .0019, fogMin: 75, fill: .8 },
    sky: s => SKY.make([[-20, '#a5d6a0'], [-3, '#c4e4c4'], [-.5, '#e2f2ee'], [5, '#d9effa'], [16, '#a6dafd'], [38, '#62b6fa'], [70, '#3a8cf0'], [90, '#2c74e0']], g => { SKY.glow(g, skyX(s), 46, 420, 'rgba(255,238,190,.8)', .7); SKY.clouds(g, 9, 9, 27, 28, 62, '#ffffff', '#cbdcf3', 14); SKY.clouds(g, 10, 4, 8, 12, 25, '#ffffff', '#d8e8f8', 5, .95); skyline(g, ['#b9dcd6', '#93c8a6', '#74b272'], '#d8ecee'); }) },
  evening: { name: 'Evening', em: '🌇', env: { sun: [.62, .36, .5], sunC: [1.42, .86, .46], sky: [.43, .4, .58], gnd: [.33, .27, .25], fog: .0026, fogMin: 60, fill: .75, nite: .75 },
    sky: s => SKY.make([[-20, '#8a7a88'], [-2, '#d9a08a'], [0, '#ffc98a'], [6, '#ffb27a'], [16, '#f29a94'], [32, '#b48ac4'], [55, '#7a78c8'], [90, '#4a58a8']], g => { SKY.glow(g, skyX(s), 21, 620, 'rgba(255,196,96,.95)', .85); SKY.clouds(g, 9, 9, 25, 24, 58, '#ffe2c4', '#d98aa0', 14); SKY.clouds(g, 11, 3, 8, 12, 26, '#fff0d0', '#e89a8a', 5, .95); skyline(g, ['#c98f9a', '#a3748a', '#7d5f7c'], '#f0b49a'); }) },
  night: { name: 'Night', em: '🌙', env: { sun: [.42, .8, .5], sunC: [.38, .46, .74], sky: [.17, .21, .42], gnd: [.11, .12, .22], fog: .0017, fogMin: 75, fill: .5, disc: 0, stars: .9, nite: 1 }, dark: 1,
    sky: s => SKY.night(WEATHERS.day.sky(s), s, 'town') },
  rain: { name: 'Rain', em: '🌧️', env: { sun: [.4, .84, .44], sunC: [.52, .55, .6], sky: [.5, .56, .66], gnd: [.27, .29, .28], fog: .0046, fogMin: 30, fill: .8, disc: 0, wet: 1, shK: .5, nite: .45 },
    sky: () => SKY.make([[-20, '#8a9a96'], [-2, '#a9b8bc'], [3, '#b9c6ce'], [18, '#93a4b4'], [45, '#74869c'], [90, '#5c6e88']], g => { SKY.clouds(g, 13, 8, 34, 36, 78, '#c9d3de', '#76869a', 14, .95); SKY.clouds(g, 14, 4, 13, 20, 38, '#bcc8d4', '#7d8da0', 5, .95); skyline(g, ['#9fb0b4', '#83988f', '#6d8674'], '#b4c2c8'); }) },
  snow: { name: 'Snow', em: '❄️', env: { sun: [.5, .6, .5], sunC: [.98, .95, .96], sky: [.55, .63, .78], gnd: [.44, .48, .56], fog: .0038, fogMin: 40, fill: .8, disc: .3, nite: .35 }, snow: 1,
    sky: () => SKY.make([[-20, '#dfe9f4'], [-1, '#e9f1f8'], [6, '#dbe7f4'], [24, '#b7cde8'], [55, '#93b3dc'], [90, '#7a9ed0']], g => { SKY.clouds(g, 12, 8, 30, 32, 70, '#f7fbff', '#b9cbe2', 14, .95); SKY.clouds(g, 12, 3, 9, 14, 28, '#f7fbff', '#c4d4e8', 5, .95); skyline(g, ['#cbd9e8', '#b3c6d8', '#9fb6c9'], '#e4edf6'); }) }
};
// far away: hills, a row of poplars, roofs and a church tower
function skyline(g, C, haze) {
  SKY.hills(g, 1.5, 3, C[0], 3, .55); SKY.hills(g, .7, 1.8, C[1], 8, .7); const r = rng(77), y0 = SKY.y(.1);
  g.fillStyle = C[1]; for (let k = 0; k < 60; k++) { const x = (k * 34 + r() * 20) % SKY.W; if (k % 7 === 3) { const w = 12 + r() * 16, h = 6 + r() * 6; g.fillRect(x, y0 - h, w, h + 6); g.beginPath(); g.moveTo(x - 2, y0 - h); g.lineTo(x + w / 2, y0 - h - 7); g.lineTo(x + w + 2, y0 - h); g.fill(); } else { g.beginPath(); g.ellipse(x, y0 - 7 - r() * 4, 4 + r() * 3, 10 + r() * 7, 0, 0, TAU); g.fill(); } }
  for (const x of [330, 1240, 1730]) { g.fillRect(x, y0 - 30, 9, 34); g.beginPath(); g.moveTo(x - 2, y0 - 30); g.lineTo(x + 4.5, y0 - 54); g.lineTo(x + 11, y0 - 30); g.fill(); }
  g.fillStyle = C[2]; for (let k = 0; k < 130; k++) { const x = k * 16 + r() * 12; g.beginPath(); g.ellipse(x, y0 + 3 - r() * 3, 9 + r() * 7, 5 + r() * 5, 0, 0, TAU); g.fill(); } g.fillRect(0, y0 + 3, SKY.W, SKY.H); SKY.haze(g, haze, 0, -5);
}
let ENV = { ...WEATHERS.day.env }, WX = 'day', skyWX = null;
const wx = () => WEATHERS[WX];
// what is the light like now, at your place? (morning and afternoon: sun, after dinner: evening, later: night)
function clockWX() { const h = new Date().getHours(); return h >= 21 || h < 6 ? 'night' : h >= 18 ? 'evening' : 'day'; }
function setWeather(id) { WX = WEATHERS[id] ? id : 'day'; ENV = { ...WEATHERS[WX].env, cheer: 1 }; if (skyWX !== WX) { skyWX = WX; E.setSky(wx().sky(ENV.sun)); } }
// inside: soft light from the ceiling and the windows
const ROOMENV = { sun: [.35, .86, .5], sunC: [.92, .84, .72], sky: [.62, .62, .66], gnd: [.42, .38, .34], fog: 0, fogMin: 999, fill: .55, disc: 0, cheer: 0 };

/* rain and snow around the camera, splashes on the ground, leaves in the wind, dust in the sunlight */
function weatherTick(dt, eye, at_) {
  if (E.q < 1 && Math.random() < .5) return; const f = V.norm(V.sub(at_, eye)), c = [eye[0] + f[0] * 9, 0, eye[2] + f[2] * 9], n = E.q === 2 ? 1 : .55;
  const many = (k, g) => { let m = k * dt * n; while (m > 0) { if (m >= 1 || Math.random() < m) g(); m--; } };
  if (WX === 'rain') { many(300, () => PT.add({ p: [c[0] + rr(-13, 13), rr(5, 12), c[2] + rr(-13, 13)], v: [-1.6, -21, .6], k: 0, c: [.72, .82, .95], a: .42, s0: .016, s1: .016, st: 22, rot: .07, life: .5, fade: 0 })); many(110, () => PT.add({ p: [c[0] + rr(-12, 12), .1, c[2] + rr(-12, 12)], k: 8, c: [.85, .93, 1], a: .5, s0: .02, s1: .17, life: .3, st: .35, rot: 0 })); }
  else if (WX === 'snow') many(95, () => PT.add({ p: [c[0] + rr(-15, 15), rr(4, 10), c[2] + rr(-15, 15)], v: [rr(-.6, .2), rr(-1.7, -.9), rr(-.3, .3)], k: Math.random() < .25 ? 7 : 1, c: [1, 1, 1], a: .9, s0: rr(.03, .075), life: 5.5, fl: .8, w: rr(-1, 1), fade: 0 }));
  else if (WX === 'day') many(1.6, () => PT.add({ p: [c[0] + rr(-12, 12), rr(3, 6), c[2] + rr(-12, 12)], v: [rr(-1, -.3), -.5, rr(-.3, .3)], k: 9, c: [.45, .75, .25], a: .9, s0: .09, life: 6, fl: 1.4, w: 2, fade: 2, gy: .05 }));
  else if (WX === 'evening') many(5, () => PT.add({ p: [c[0] + rr(-10, 10), rr(.3, 3), c[2] + rr(-10, 10)], v: [rr(-.2, .2), rr(-.05, .2), rr(-.2, .2)], k: 5, c: [1, .8, .4], a: .5, s0: .05, life: 4, fade: 2, fl: .4 }));
  else if (WX === 'night') many(3, () => PT.add({ p: [c[0] + rr(-10, 10), rr(.3, 2), c[2] + rr(-10, 10)], v: [rr(-.3, .3), rr(-.1, .3), rr(-.3, .3)], k: 5, c: [.8, 1, .35], a: .8, s0: .06, life: 4, fade: 2, fl: .8 })); // fireflies
}
