// Pixel-art sprites, drawn from character maps. All art is original to Propillion.

const ROCKET = [
  '....N....',
  '...NNN...',
  '...WWS...',
  '..WWWSS..',
  '..WWWWS..',
  '..WBBWS..',
  '..WBBWS..',
  '..WWWWS..',
  '..WWWWS..',
  '..OOOOO..',
  '..WWWWS..',
  '..WWWWS..',
  '..WWWWS..',
  '..WWWWS..',
  '..WWWWS..',
  '..KKKKK..',
  '..WWWWS..',
  '..WWWWS..',
  '..WWWWS..',
  '.FWWWWSF.',
  'FFWWWWSFF',
  'FFWWWWSFF',
  'FF.KKK.FF',
  'F..KKK..F',
  '..KKKKK..',
];

export const ROCKET_PALETTE = {
  N: '#ff7b2e', W: '#eef1f7', S: '#b6bfd6', B: '#86dcff', O: '#ff7b2e', K: '#4a5070', F: '#d9483b',
};
export const ROCKET_GOLD = {
  N: '#fff1b0', W: '#ffd25e', S: '#c9962a', B: '#fff6d0', O: '#ffefa0', K: '#8a6418', F: '#e0a830',
};
export const ROCKET_MAP = ROCKET;
export const ROCKET_W = ROCKET[0].length;
export const ROCKET_H = ROCKET.length;

export function drawMap(ctx, map, pal, x, y, scale = 1) {
  for (let r = 0; r < map.length; r++) {
    const row = map[r];
    for (let c = 0; c < row.length; c++) {
      const col = pal[row[c]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
    }
  }
}

const cache = new Map();
export function rocketIconURL(gold = false) {
  const key = gold ? 'rocket-gold' : 'rocket';
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas');
  c.width = ROCKET_W; c.height = ROCKET_H;
  drawMap(c.getContext('2d'), ROCKET, gold ? ROCKET_GOLD : ROCKET_PALETTE, 0, 0, 1);
  const url = c.toDataURL('image/png');
  cache.set(key, url);
  return url;
}
