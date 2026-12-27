'use strict';
/* Rex Rangers: light, sky and weather of Dino Islands: sunny, a golden evening, a night full of stars, and the weather of the places
   (snow at the glacier, drizzle and mist in the swamp, ash around the volcano). */
const WEATHERS = {
  day: { name: 'Sunny', em: '☀️', env: { sun: [.52, .74, .46], sunC: [1.24, 1.08, .86], sky: [.44, .56, .76], gnd: [.33, .35, .25], fog: .00125, fogMin: 130, fill: .8 },
    sky: s => SKY.make([[-20, '#4aa0c8'], [-4, '#7cc4dc'], [-.4, '#c9ecf2'], [4, '#d3f0fa'], [14, '#a2dcfc'], [36, '#5ab4fa'], [68, '#3488ee'], [90, '#286ee0']], g => { SKY.glow(g, skyX(s), 46, 420, 'rgba(255,238,190,.8)', .7); isles(g, ['#a9d3e4', '#86bccf', '#6fae9f'], '#d6eef2'); SKY.clouds(g, 11, 8, 26, 26, 64, '#ffffff', '#c6dcf4', 14); SKY.clouds(g, 13, 3, 8, 10, 24, '#ffffff', '#d6e8f8', 5, .95); }) },
  evening: { name: 'Evening', em: '🌇', env: { sun: [.62, .36, .5], sunC: [1.45, .86, .46], sky: [.45, .41, .6], gnd: [.35, .28, .26], fog: .0014, fogMin: 110, fill: .75, nite: .7 },
    sky: s => SKY.make([[-20, '#7a5f92'], [-3, '#c98f9e'], [0, '#ffc98a'], [6, '#ffb27a'], [16, '#f29a94'], [32, '#b48ac4'], [55, '#7a78c8'], [90, '#4a58a8']], g => { SKY.glow(g, skyX(s), 21, 620, 'rgba(255,196,96,.95)', .85); isles(g, ['#d79aa2', '#b07a94', '#85607f'], '#f0b49a'); SKY.clouds(g, 10, 9, 25, 24, 60, '#ffe2c4', '#d98aa0', 14); SKY.clouds(g, 12, 3, 8, 12, 26, '#fff0d0', '#e89a8a', 5, .95); }) },
  night: { name: 'Night', em: '🌙', env: { sun: [.42, .8, .5], sunC: [.4, .48, .78], sky: [.18, .23, .45], gnd: [.12, .13, .24], fog: .0011, fogMin: 130, fill: .55, disc: 0, stars: .9, nite: 1 },
    sky: s => SKY.night(WEATHERS.day.sky(s), s, 'snow') }
};
// far away on the sea: more islands, one with a smoking volcano
function isles(g, C, haze) {
  const r = rng(31), y0 = SKY.y(-.15), hump = (x, w, h, c) => { SKY.wrap(x, w, X0 => { g.fillStyle = c; g.beginPath(); g.moveTo(X0 - w, y0 + 2); for (let k = 0; k <= 64; k++) { const u = k / 32 - 1; g.lineTo(X0 + u * w, y0 - h * Math.pow(Math.max(0, Math.cos(u * Math.PI / 2)), .9) * (.8 + .2 * Math.sin(k * .42 + x) + .13 * Math.sin(k * .91 + x * 2) + .05 * Math.sin(k * 2.3))); } g.lineTo(X0 + w, y0 + 2); g.fill(); }); };
  for (let k = 0; k < 9; k++) hump(k * 230 + r() * 90, 50 + r() * 70, 9 + r() * 12, C[0]); for (let k = 0; k < 7; k++) hump(k * 300 + 60 + r() * 120, 30 + r() * 46, 6 + r() * 9, C[1]);
  SKY.wrap(1530, 120, X0 => { g.fillStyle = C[1]; g.beginPath(); g.moveTo(X0 - 92, y0 + 2); g.quadraticCurveTo(X0 - 26, y0 - 8, X0 - 10, y0 - 44); g.lineTo(X0 + 11, y0 - 44); g.quadraticCurveTo(X0 + 28, y0 - 8, X0 + 98, y0 + 2); g.fill(); g.globalAlpha = .75; for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? '#ffffff' : haze; g.beginPath(); g.arc(X0 + k * k * .9, y0 - 48 - k * 7, 5 + k * 1.8, 0, TAU); g.fill(); } g.globalAlpha = 1; });
  SKY.haze(g, C[2] === '#85607f' ? '#a27898' : '#6cbcd8', -.2, -9);
}
let ENV = { ...WEATHERS.day.env }, WX = 'day', skyWX = null;
const wx = () => WEATHERS[WX];
// what is the light like now, at your place? (after dinner: evening, later: night)
function clockWX() { const h = new Date().getHours(); return h >= 21 || h < 6 ? 'night' : h >= 19 ? 'evening' : 'day'; }
function setWeather(id) { WX = WEATHERS[id] ? id : 'day'; ENV = { ...WEATHERS[WX].env }; if (skyWX !== WX) { skyWX = WX; E.setSky(wx().sky(ENV.sun)); } }
