(() => {
  'use strict';
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  const form = document.getElementById('star-form');
  const words = document.getElementById('words');
  const counter = document.getElementById('counter');
  const message = document.getElementById('message');
  const download = document.getElementById('download');
  const W = canvas.width, H = canvas.height, LIMIT = 120;
  let current = null;

  // FNV-1a over UTF-8 bytes. Identical input gives the same seed and image.
  function hash(text) {
    let h = 2166136261;
    for (const byte of new TextEncoder().encode(text)) h = Math.imul(h ^ byte, 16777619);
    return h >>> 0;
  }
  function rng(seed) {
    return () => {
      let t = seed += 0x6d2b79f5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function star(x, y, radius, color, glow) {
    if (glow) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius * 6);
      g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,217,178,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, radius * 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }
  function wrapped(text, maxWidth, maxLines) {
    const lines = [];
    let line = '';
    const chars = Array.from(text.replace(/\s+/gu, ' ').trim());
    for (let i = 0; i < chars.length; i++) {
      const next = line + chars[i];
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line); line = chars[i];
        if (lines.length === maxLines - 1) {
          let rest = line + chars.slice(i + 1).join('');
          while (rest && ctx.measureText(rest + '…').width > maxWidth) rest = Array.from(rest).slice(0, -1).join('');
          lines.push(rest + (rest.length < (line + chars.slice(i + 1).join('')).length ? '…' : ''));
          return lines;
        }
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }
  function paint(text) {
    const seed = hash(text), random = rng(seed);
    ctx.clearRect(0, 0, W, H);
    let bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#111328'); bg.addColorStop(.55, '#241630'); bg.addColorStop(1, '#080e1f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const cloud = ctx.createRadialGradient(1030, 350, 10, 1030, 350, 700);
    cloud.addColorStop(0, 'rgba(117,75,130,.28)'); cloud.addColorStop(1, 'rgba(60,35,85,0)');
    ctx.fillStyle = cloud; ctx.fillRect(0, 0, W, H);

    // A stable field of distant stars for the chosen input.
    for (let i = 0; i < 510; i++) {
      const x = 55 + random() * 1490, y = 55 + random() * 815;
      const alpha = .16 + random() * .62, size = .7 + random() * 1.8;
      star(x, y, size, `rgba(255,239,220,${alpha})`, false);
    }
    ctx.strokeStyle = 'rgba(245,222,204,.28)'; ctx.lineWidth = 1;
    ctx.strokeRect(40.5, 40.5, W - 81, H - 81);
    ctx.font = '600 17px system-ui, sans-serif'; ctx.letterSpacing = '3px';
    ctx.fillStyle = '#e9c9b9'; ctx.fillText('WORD CONSTELLATION  /  PERSONAL SKY', 82, 92);
    ctx.textAlign = 'right'; ctx.fillText('✦   NIGHT STUDY', W - 82, 92); ctx.textAlign = 'left';

    const stars = [];
    const count = 10 + Math.floor(random() * 5);
    for (let i = 0; i < count; i++) {
      const x = 190 + (i / (count - 1)) * 1220 + (random() - .5) * 80;
      const y = 360 + Math.sin(i * .9 + seed % 7) * 115 + (random() - .5) * 150;
      stars.push({x, y, r: 3 + random() * 4});
    }
    ctx.strokeStyle = 'rgba(238,197,186,.63)'; ctx.lineWidth = 1.8; ctx.beginPath();
    stars.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
    for (let i = 1; i < stars.length - 1; i += 3) {
      const p = stars[i], x = p.x + (random() - .5) * 145, y = p.y + 80 + random() * 100;
      ctx.strokeStyle = 'rgba(238,197,186,.4)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x, y); ctx.stroke();
      star(x, y, 2.8, 'rgba(255,226,197,.8)', false);
    }
    stars.forEach((p, i) => {
      star(p.x, p.y, p.r, 'rgba(255,230,203,.95)', true);
      if (i % 4 === 0) {
        ctx.strokeStyle = 'rgba(255,233,207,.65)'; ctx.lineWidth = 1.2; ctx.beginPath();
        ctx.moveTo(p.x - 14, p.y); ctx.lineTo(p.x + 14, p.y); ctx.moveTo(p.x, p.y - 14); ctx.lineTo(p.x, p.y + 14); ctx.stroke();
      }
    });
    ctx.letterSpacing = '0px'; ctx.fillStyle = '#e9c9b9';
    ctx.font = '500 19px system-ui, sans-serif'; ctx.fillText('A SMALL UNIVERSE FOR', 85, 741);
    ctx.fillStyle = '#fff2e4'; ctx.font = '36px Georgia, "Microsoft YaHei", serif';
    wrapped(text, 1400, 2).forEach((line, i) => ctx.fillText(line, 85, 805 + i * 48));
    ctx.fillStyle = '#b8a6b5'; ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('IMAGINARY STARS · MADE BY OPENAI CODEX', 85, 935);
    ctx.textAlign = 'right'; ctx.fillText(seed.toString(16).toUpperCase().padStart(8, '0'), W - 85, 935); ctx.textAlign = 'left';
    current = text;
    canvas.setAttribute('aria-label', `根据文字“${text}”生成的抽象星图，不是真实星图`);
  }
  function updateCounter() {
    const count = Array.from(words.value).length;
    counter.textContent = `${count} / ${LIMIT}`;
    counter.style.color = count > LIMIT ? '#ffbe9e' : '';
  }
  function generate() {
    const value = words.value;
    if (!value.trim()) { message.textContent = '先写下一点文字，再生成星图。'; words.focus(); return; }
    if (Array.from(value).length > LIMIT) { message.textContent = `文字超过 ${LIMIT} 个 Unicode 字符，请缩短后再试。`; words.focus(); return; }
    if (!ctx) { message.textContent = '当前浏览器无法绘制星图，请尝试较新的浏览器。'; return; }
    paint(value); message.textContent = '星图已生成。保存的图片会包含你的文字。';
  }
  words.addEventListener('input', () => {
    updateCounter();
    message.textContent = words.value === current ? '' : '文字已改变；请先生成星图，再保存图片。';
  });
  form.addEventListener('submit', event => { event.preventDefault(); generate(); });
  document.querySelectorAll('[data-example]').forEach(button => button.addEventListener('click', () => {
    words.value = button.dataset.example; updateCounter(); generate();
  }));
  download.addEventListener('click', () => {
    if (!current) { message.textContent = '请先生成星图。'; return; }
    if (words.value !== current) { message.textContent = '文字已改变，请先生成星图再保存。'; return; }
    canvas.toBlob(blob => {
      if (!blob) { message.textContent = '图片保存失败，请换一个浏览器重试。'; return; }
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = '文字星空.png'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });
  updateCounter(); generate();
})();
