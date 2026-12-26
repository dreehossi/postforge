const $ = id => document.getElementById(id);
const canvas = $('c'), ctx = canvas.getContext('2d');
const font = (size, weight = 800) => `${weight} ${size}px system-ui, sans-serif`;

function wrap(text, maxWidth) {
  const lines = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const test = line ? line + ' ' + word : word;
      if (line && ctx.measureText(test).width > maxWidth) { lines.push(line); line = word; }
      else line = test;
    }
    lines.push(line);
  }
  return lines;
}

// Reduz a letra até o texto caber na caixa
function fit(text, maxWidth, maxHeight, start) {
  let size = start, lines;
  for (; size > 16; size -= 2) {
    ctx.font = font(size);
    lines = wrap(text, maxWidth);
    if (lines.length * size * 1.15 <= maxHeight && lines.every(l => ctx.measureText(l).width <= maxWidth)) break;
  }
  return { size, lines };
}

function draw() {
  const [w, h] = $('format').value.split('x').map(Number);
  canvas.width = w; canvas.height = h;
  const style = $('style').value, unit = Math.min(w, h), pad = unit * .09;

  let bg = '#0e0e0e', fg = '#fff', accent = '#fff';
  if (style === 'grad') {
    bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#14285a'); bg.addColorStop(.55, '#6d2e8c'); bg.addColorStop(1, '#e0526f');
  }
  if (style === 'promo') { bg = '#ffd23f'; fg = '#111'; accent = '#c1121f'; }
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const price = $('price').value.trim(), brand = $('brand').value.trim();
  const { size, lines } = fit($('title').value.trim(), w - pad * 2, h * (price ? .45 : .6), unit * .12);
  const lh = size * 1.15, priceSize = unit * .1;
  const block = lines.length * lh + (price ? priceSize * 1.8 : 0);
  let y = (h - block) / 2 + lh / 2;

  ctx.fillStyle = fg; ctx.font = font(size);
  for (const line of lines) { ctx.fillText(line, w / 2, y); y += lh; }
  if (price) {
    ctx.fillStyle = accent; ctx.font = font(priceSize);
    ctx.fillText(price, w / 2, y + priceSize * .6, w - pad * 2);
  }

  ctx.fillStyle = fg; ctx.font = font(unit * .035, 600);
  if (brand) ctx.fillText(brand, w / 2, pad, w - pad * 2);
  ctx.globalAlpha = .55; ctx.font = font(unit * .025, 500);
  ctx.fillText('Feito com PostForge', w / 2, h - pad * .6);
  ctx.globalAlpha = 1;
}

document.querySelectorAll('textarea,input,select').forEach(el => el.addEventListener('input', draw));
$('download').addEventListener('click', () => canvas.toBlob(blob => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `postforge-${$('format').value}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}));
draw();
