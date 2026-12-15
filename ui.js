// Everything the browser receives: page shell, hero, bento grid, navbar, footer, and the per-tile
// video player (WebGL curved-edge shader). Pure template functions, no dependencies.

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const LIVE_RELOAD = !process.env.VERCEL && process.env.NODE_ENV !== 'production';
const LIVE_RELOAD_SCRIPT = LIVE_RELOAD
  ? `<script>
(function(){
  let boot = null;
  const es = new EventSource('/__livereload');
  es.onmessage = (e) => {
    if (boot === null) boot = e.data;
    else if (e.data !== boot) location.reload();
  };
})();
</script>`
  : '';


// Brand mark: ring + P on a coin, with a second coin offset down-left as the shadow.
// Halftone dots and a rough print edge at large sizes; solid ink when small.
function logoSvg({ size = 32, halftone = false, uid = 'lg', cls = '' } = {}) {
  const ink = halftone ? `url(#${uid}-ht)` : '#161616';
  const defs = halftone
    ? `<defs><pattern id="${uid}-ht" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.4" height="2.4" fill="#1a1a1a"/><circle cx="1.2" cy="1.2" r="0.45" fill="#ffffff"/></pattern><filter id="${uid}-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter></defs>`
    : '';
  return `<svg class="${cls}" viewBox="-2 12 110 109" width="${size}" height="${size}" aria-hidden="true" focusable="false">${defs}<g${halftone ? ` filter="url(#${uid}-rough)"` : ''}><circle cx="40" cy="78.6" r="40" fill="${ink}"/><circle cx="66" cy="54" r="40" fill="${ink}"/><circle cx="66" cy="54" r="33" fill="#ffffff"/><path fill="${ink}" d="M48 70V38h7.5L66 55.5 76.5 38H84v32h-7.5V50.5L66 67 55.5 50.5V70Z"/></g></svg>`;
}
const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(logoSvg({ size: 64 }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));

// ---------------- Footer ----------------
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'mansib@mihirstudio.net';
const AURA = ['#f2cf4f', '#f08a3c', '#e5484d', '#a9a6e0'];

const esc = escapeHtml;

const FOOTER_CSS = `
    :root { --snap: cubic-bezier(.34,1.56,.64,1); --whip: cubic-bezier(.16,1,.3,1); --ink: #111111; --mute: #8a8a8a; }
    .ft { padding: clamp(40px, 6vw, 96px) 20px 20px; }
    @media (min-width: 640px) { .ft { padding-left: 40px; padding-right: 40px; } }
    @media (min-width: 1024px) { .ft { padding-left: 56px; padding-right: 56px; } }
    .ft-card {
      position: relative; max-width: 1488px; margin: 0 auto; overflow: hidden; isolation: isolate;
      border-radius: clamp(22px, 2.8vw, 34px); background: #120e0c;
      transform: translateY(90px) scale(.94); opacity: 0;
      transition: transform .95s var(--snap), opacity .45s ease;
    }
    .ft.in .ft-card { transform: none; opacity: 1; }

    /* Aura: dark base, glowing horizon, four drifting blobs blended with screen */
    .ft-aura { position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
    .ft-aura i { position: absolute; display: block; border-radius: 50%; mix-blend-mode: screen; will-change: transform; }
    .ft-aura .hz { left: -25%; right: -25%; top: 6%; height: 70%;
      background: radial-gradient(50% 50% at 50% 100%, rgba(255,176,120,.95), rgba(229,72,77,.7) 38%, rgba(120,86,200,.4) 62%, rgba(0,0,0,0) 78%);
      animation: ft-breathe 9s ease-in-out infinite alternate; }
    .ft-aura .b { width: 62%; aspect-ratio: 1; }
    .ft-aura .b1 { left: -14%; top: -38%; background: radial-gradient(circle, ${AURA[0]} 0%, rgba(242,207,79,0) 66%); animation: ft-d1 19s ease-in-out infinite alternate; }
    .ft-aura .b2 { left: 16%; top: -46%; background: radial-gradient(circle, ${AURA[1]} 0%, rgba(240,138,60,0) 66%); animation: ft-d2 23s ease-in-out infinite alternate; }
    .ft-aura .b3 { left: 42%; top: -34%; background: radial-gradient(circle, ${AURA[2]} 0%, rgba(229,72,77,0) 66%); animation: ft-d3 17s ease-in-out infinite alternate; }
    .ft-aura .b4 { left: 66%; top: -24%; background: radial-gradient(circle, ${AURA[3]} 0%, rgba(169,166,224,0) 66%); animation: ft-d4 21s ease-in-out infinite alternate; }
    .ft-aura .b5 { left: -32%; top: 38%; width: 70%; background: radial-gradient(circle, #f2b38a 0%, rgba(242,179,138,0) 64%); animation: ft-d2 25s ease-in-out infinite alternate; }
    .ft-aura .b6 { left: 70%; top: 34%; width: 66%; background: radial-gradient(circle, #a9a6e0 0%, rgba(169,166,224,0) 64%); animation: ft-d4 20s ease-in-out infinite alternate; }
    .ft-aura .bp { width: 34%; aspect-ratio: 1; left: 0; top: 0; opacity: 0;
      background: radial-gradient(circle, rgba(255,226,190,.85) 0%, rgba(255,226,190,0) 64%);
      transition: opacity .4s ease; }
    .ft-card:hover .ft-aura .bp { opacity: 1; }
    .ft:not(.live) .ft-aura i { animation-play-state: paused; }
    @keyframes ft-breathe { from { transform: scale(1); } to { transform: scale(1.08) translateY(-3%); } }
    @keyframes ft-d1 { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(14%,10%) scale(1.15); } 100% { transform: translate(-4%,18%) scale(.92); } }
    @keyframes ft-d2 { 0% { transform: translate(0,0) scale(1.05); } 50% { transform: translate(-10%,16%) scale(.9); } 100% { transform: translate(12%,6%) scale(1.12); } }
    @keyframes ft-d3 { 0% { transform: translate(0,0) scale(.95); } 50% { transform: translate(8%,-6%) scale(1.18); } 100% { transform: translate(-14%,12%) scale(1); } }
    @keyframes ft-d4 { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(-16%,10%) scale(1.1); } 100% { transform: translate(6%,20%) scale(.94); } }

    /* Sheet */
    .ft-sheet {
      position: relative; z-index: 1; overflow: hidden; background: #ffffff; color: var(--ink);
      margin: clamp(150px, 22vw, 280px) clamp(8px, 1vw, 12px) 0;
      border-radius: clamp(14px, 1.8vw, 22px) clamp(14px, 1.8vw, 22px) 0 0;
      padding: clamp(22px, 3.2vw, 44px) clamp(20px, 3.2vw, 44px) 0;
      transform: translateY(60px); transition: transform 1.05s var(--snap) .1s;
    }
    .ft.in .ft-sheet { transform: none; }
    .ft-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; flex-wrap: wrap; }
    .ft-ask { font-size: clamp(22px, 2.6vw, 42px); line-height: 1.12; letter-spacing: -0.025em; font-weight: 450; }
    .ft-ask .ln { display: block; overflow: hidden; padding-bottom: .08em; }
    .ft-ask .ln:first-child { color: var(--mute); }
    .ft-ask .w { display: inline-block; transform: translateY(115%) rotate(7deg); transform-origin: 0 100%; }
    .ft.in .ft-ask .w { animation: ft-rise .8s var(--snap) both; animation-delay: calc(.3s + var(--i) * 55ms); }
    @keyframes ft-rise { from { transform: translateY(115%) rotate(7deg); } to { transform: none; } }

    .ft-mag { display: inline-block; transition: transform .55s var(--snap); }
    .ft-mag.tracking { transition: transform .12s linear; }
    .ft-mail { position: relative; display: inline-block; color: var(--ink); text-decoration: none;
      font-size: clamp(18px, 2.3vw, 34px); letter-spacing: -0.02em; padding-bottom: 4px; border-radius: 4px; }
    .ft-mail .c { display: inline-block; opacity: 0; transform: translateY(60%); }
    .ft.in .ft-mail .c { animation: ft-pop .55s var(--snap) both; animation-delay: calc(.5s + var(--i) * 16ms); }
    .ft-mail .c > span { display: inline-block; }
    .ft-mail:hover .c > span, .ft-mail:focus-visible .c > span { animation: ft-hop .5s var(--snap) both; animation-delay: calc(var(--i) * 18ms); }
    .ft-mail .ul { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--ink);
      transform: scaleX(0); transform-origin: 0 50%; transition: transform .9s var(--whip) .85s; }
    .ft.in .ft-mail .ul { transform: scaleX(1); }
    .ft-mail:hover .ul { animation: ft-swipe .6s var(--whip); }
    .ft-mail:focus-visible { outline: 2px solid var(--ink); outline-offset: 6px; }
    @keyframes ft-pop { from { opacity: 0; transform: translateY(60%); } to { opacity: 1; transform: none; } }
    @keyframes ft-hop { 0% { transform: none; } 40% { transform: translateY(-.32em) rotate(-5deg); } 100% { transform: none; } }
    @keyframes ft-swipe { 0% { transform: scaleX(1); transform-origin: 100% 50%; } 45% { transform: scaleX(0); transform-origin: 100% 50%; }
      46% { transform: scaleX(0); transform-origin: 0 50%; } 100% { transform: scaleX(1); transform-origin: 0 50%; } }

    .ft-cols { display: flex; gap: clamp(40px, 8vw, 116px); margin-top: clamp(56px, 9vw, 120px); }
    .ft-col h3 { font-size: 13px; font-weight: 450; color: var(--mute); margin-bottom: 8px; letter-spacing: 0; }
    .ft-col ul { list-style: none; }
    .ft-col li { font-size: 15px; line-height: 1.55; opacity: 0; transform: translateY(14px); font-variant-numeric: tabular-nums; }
    .ft.in .ft-col li { animation: ft-pop .6s var(--snap) both; animation-delay: calc(.6s + var(--i) * 45ms); }
    .ft-col a { position: relative; display: inline-block; color: var(--ink); text-decoration: none; transition: transform .35s var(--snap); }
    .ft-col a::before { content: "\\2192"; position: absolute; left: -1.15em; opacity: 0; transform: translateX(-8px); transition: transform .35s var(--snap), opacity .2s ease; }
    .ft-col a:hover, .ft-col a:focus-visible { transform: translateX(1.15em); }
    .ft-col a:hover::before, .ft-col a:focus-visible::before { opacity: 1; transform: none; }
    .ft-col a:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; border-radius: 2px; }

    .ft-base { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
      margin-top: clamp(40px, 6vw, 76px); font-size: 13px; color: var(--mute); }
    .ft-brand { display: inline-flex; align-items: center; gap: 12px; }
    .ft-logo { flex: none; width: 38px; height: 38px; border-radius: 8px; padding: 3px; background: #ffffff; border: 1px solid #e6e6e6; object-fit: contain; transition: transform .7s cubic-bezier(.34,1.56,.64,1); }
    .ft-brand:hover .ft-logo { transform: rotate(-18deg) scale(1.12); }
    .ft-up { font: inherit; color: var(--ink); background: #ffffff; border: 1px solid #e6e6e6; border-radius: 999px;
      padding: 8px 14px; cursor: pointer; display: inline-flex; gap: 6px; align-items: center; overflow: hidden;
      transition: transform .35s var(--snap), background-color .2s ease, color .2s ease, border-color .2s ease; touch-action: manipulation; }
    .ft-up:hover { background: var(--ink); color: #ffffff; border-color: var(--ink); transform: translateY(-2px); }
    .ft-up:active { transform: scale(.96); }
    .ft-up:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
    .ft-up .arr { display: inline-block; }
    .ft-up.launch .arr { animation: ft-launch .7s var(--whip); }
    @keyframes ft-launch { 0% { transform: none; } 45% { transform: translateY(-160%); opacity: 0; } 46% { transform: translateY(160%); opacity: 0; } 100% { transform: none; opacity: 1; } }

    /* Giant wordmark, bleeding off the bottom edge */
    .ft-mark { display: block; white-space: nowrap; font-size: clamp(64px, 16vw, 210px); font-weight: 500; letter-spacing: -0.065em;
      line-height: .8; margin: clamp(14px, 2.6vw, 30px) 0 -0.17em; color: var(--ink); user-select: none; -webkit-user-select: none; }
    .ft-mark-in { display: inline-block; }
    .ft-mark .l { display: inline-block; transform: translateY(110%); }
    .ft.in .ft-mark .l { animation: ft-bounce .95s var(--snap) both; animation-delay: calc(.4s + var(--i) * 52ms); }
    .ft-mark .l > span { display: inline-block; transform-origin: 50% 100%; transition: transform .45s var(--snap), color .25s ease; }
    .ft-mark .l:hover > span { transform: translateY(-9%) scaleY(1.08) scaleX(.95); color: var(--c); }
    .ft-mark .sp { display: inline-block; width: .26em; }
    @keyframes ft-bounce { 0% { transform: translateY(110%) rotate(9deg) scaleY(1.3); } 58% { transform: translateY(-7%) rotate(-2deg) scaleY(.9); }
      78% { transform: translateY(2%) scaleY(1.04); } 100% { transform: none; } }

    .ft-toast { position: fixed; left: 50%; bottom: 28px; z-index: 50; transform: translate(-50%, 140%) scale(.9); opacity: 0;
      background: var(--ink); color: #ffffff; font-size: 13px; padding: 10px 16px; border-radius: 999px; pointer-events: none;
      box-shadow: 0 18px 40px -12px rgba(17,17,17,.45); transition: transform .5s var(--snap), opacity .25s ease; }
    .ft-toast.show { transform: translate(-50%, 0) scale(1); opacity: 1; }
    .ft-spark { position: fixed; z-index: 51; width: 14px; height: 14px; margin: -7px 0 0 -7px; pointer-events: none;
      clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); }

    @media (max-width: 640px) {
      .ft-top { flex-direction: column; }
      .ft-cols { gap: 48px; }
    }
`;

const SHARE_TEXT = 'Mansib Mazumder, video editing portfolio';

function renderFooter(data) {
  const videos = data?.videos || [];
  const site = data?.cms?.site || {};
  const email = site.contactEmail || CONTACT_EMAIL;
  const brand = site.brandName || 'Mansib Mazumder';
  const shareUrl = (data?.origin || '') + (data?.page === 'about' ? '/about' : '/');
  const p = data?.page === 'about' ? '/' : '';
  const folders = data?.totalFolders || 0;
  const words = (line, start) =>
    line.split(' ').map((w, i) => `<span class="w" style="--i:${start + i}">${esc(w)}</span>`).join(' ');
  const line1 = site.footerLine1 || 'Have a cut in mind?';
  const line2 = site.footerLine2 || "Let's put it together.";
  const mailChars = [...email].map((ch, i) => `<span class="c" style="--i:${i}"><span>${esc(ch)}</span></span>`).join('');
  let li = 0;
  const item = (inner) => `<li style="--i:${li++}">${inner}</li>`;
  let n = 0;
  const mark = [...brand]
    .map((ch) =>
      ch === ' '
        ? '<span class="sp"></span>'
        : `<span class="l" style="--i:${n};--c:${AURA[n++ % AURA.length]}"><span>${esc(ch)}</span></span>`
    )
    .join('');

  return `
  <footer class="ft" id="contact">
    <div class="ft-card">
      <div class="ft-aura" aria-hidden="true">
        <i class="hz"></i><i class="b b1"></i><i class="b b2"></i><i class="b b3"></i><i class="b b4"></i><i class="b b5"></i><i class="b b6"></i><i class="bp"></i>
      </div>
      <div class="ft-sheet">
        <div class="ft-top">
          <p class="ft-ask"><span class="ln">${words(line1, 0)}</span><span class="ln">${words(line2, line1.split(' ').length)}</span></p>
          <span class="ft-mag"><a class="ft-mail" href="mailto:${esc(email)}" data-email="${esc(email)}" aria-label="Email ${esc(email)}">${mailChars}<i class="ul" aria-hidden="true"></i></a></span>
        </div>
        <nav class="ft-cols" aria-label="Footer">
          <div class="ft-col">
            <h3>Journey</h3>
            <ul>
              ${item(`<a href="${p}#creative">Creative works</a>`)}
              ${item(`<a href="${p}#work">Selected work</a>`)}
              ${item(`<a href="${p}#collaborations">Collaborations</a>`)}
              ${item(`<a href="${p}#motion-core">Motion core</a>`)}
              ${item('<a href="/about">About me</a>')}
            </ul>
          </div>
          <div class="ft-col">
            <h3>Share</h3>
            <ul>
              ${item(`<a href="https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&amp;text=${encodeURIComponent(SHARE_TEXT)}" target="_blank" rel="noopener">X</a>`)}
              ${item(`<a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener">LinkedIn</a>`)}
              ${item(`<a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener">Facebook</a>`)}
              ${item(`<a href="https://wa.me/?text=${encodeURIComponent(SHARE_TEXT + ' ' + shareUrl)}" target="_blank" rel="noopener">WhatsApp</a>`)}
              ${item(`<a href="${escapeHtml(shareUrl)}" data-copy-link>Copy link</a>`)}
              ${item(`<a href="${escapeHtml(shareUrl)}" data-native-share hidden>More&hellip;</a>`)}
            </ul>
          </div>
          <div class="ft-col">
            <h3>Archive</h3>
            <ul>
              ${item(`${videos.length} works`)}
              ${item(`${folders} categories`)}
              ${item('Original cuts')}
            </ul>
          </div>
        </nav>
        <div class="ft-base">
          <span class="ft-brand"><img class="ft-logo" src="/logo.png${site.logoVersion ? '?v=' + encodeURIComponent(site.logoVersion) : ''}" width="38" height="38" alt="" /><span>&copy; ${new Date().getFullYear()} ${esc(brand)}</span></span>
          <button class="ft-up" type="button">Back to top <span class="arr" aria-hidden="true">&uarr;</span></button>
        </div>
        <div class="ft-mark" aria-hidden="true"><span class="ft-mark-in">${mark}</span></div>
      </div>
    </div>
    <div class="ft-toast" role="status" aria-live="polite"></div>
  </footer>`;
}

const FOOTER_JS = `
    (function footer() {
      const ft = document.querySelector('.ft');
      if (!ft) return;
      const card = ft.querySelector('.ft-card');
      const sheet = ft.querySelector('.ft-sheet');
      const mark = ft.querySelector('.ft-mark');
      const mag = ft.querySelector('.ft-mag');
      const mail = ft.querySelector('.ft-mail');
      const top = ft.querySelector('.ft-top');
      const blob = ft.querySelector('.bp');
      const toast = ft.querySelector('.ft-toast');
      const up = ft.querySelector('.ft-up');
      const AURA = ${JSON.stringify(AURA)};

      // One-shot reveal + live flag that pauses the aura offscreen
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) ft.classList.add('in');
      }, { threshold: 0.12 }).observe(ft);
      new IntersectionObserver(([e]) => {
        ft.classList.toggle('live', e.isIntersecting);
      }, { rootMargin: '120px 0px' }).observe(ft);

      // Wordmark fills the sheet width exactly
      const markIn = mark.querySelector('.ft-mark-in');
      function fit() {
        mark.style.fontSize = '100px';
        const cs = getComputedStyle(sheet);
        const avail = sheet.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const w = markIn.getBoundingClientRect().width;
        if (w > 0) mark.style.fontSize = Math.max(24, (avail / w) * 100 * 0.99) + 'px';
      }
      const fitSoon = () => requestAnimationFrame(fit);
      fitSoon();
      new ResizeObserver(fitSoon).observe(sheet);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);

      // Cursor glow blob follows the pointer with a little lag
      let tx = 0, ty = 0, bx = 0, by = 0, raf = 0;
      function chase() {
        bx += (tx - bx) * 0.14; by += (ty - by) * 0.14;
        blob.style.transform = 'translate(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px)';
        raf = Math.abs(tx - bx) + Math.abs(ty - by) > 0.5 ? requestAnimationFrame(chase) : 0;
      }
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        tx = e.clientX - r.left - blob.offsetWidth / 2;
        ty = e.clientY - r.top - blob.offsetHeight / 2;
        if (!raf) raf = requestAnimationFrame(chase);
      });

      // Magnetic email: leans toward the cursor, snaps back on leave
      top.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = mag.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const k = Math.max(0, 1 - Math.hypot(dx, dy) / 320);
        mag.classList.add('tracking');
        mag.style.transform = 'translate(' + (dx * 0.18 * k).toFixed(1) + 'px,' + (dy * 0.28 * k).toFixed(1) + 'px)';
      });
      top.addEventListener('pointerleave', () => {
        mag.classList.remove('tracking');
        mag.style.transform = '';
      });

      // Click email: copy it, sparkle burst, toast (mailto still opens)
      let toastTimer = 0;
      function say(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 1700);
      }
      function burst(x, y) {
        for (let i = 0; i < 12; i++) {
          const s = document.createElement('span');
          s.className = 'ft-spark';
          s.style.left = x + 'px'; s.style.top = y + 'px';
          s.style.background = AURA[i % AURA.length];
          document.body.appendChild(s);
          const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.5;
          const d = 46 + Math.random() * 54;
          const sc = 0.6 + Math.random() * 0.9;
          s.animate([
            { transform: 'translate(0,0) scale(0) rotate(0deg)', opacity: 1 },
            { transform: 'translate(' + (Math.cos(a) * d * 0.7) + 'px,' + (Math.sin(a) * d * 0.7) + 'px) scale(' + sc + ') rotate(90deg)', opacity: 1, offset: 0.55 },
            { transform: 'translate(' + (Math.cos(a) * d) + 'px,' + (Math.sin(a) * d + 18) + 'px) scale(0) rotate(180deg)', opacity: 0 },
          ], { duration: 720 + Math.random() * 200, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => s.remove();
        }
      }
      mail.addEventListener('click', (e) => {
        const email = mail.dataset.email;
        burst(e.clientX || mail.getBoundingClientRect().left + 20, e.clientY || mail.getBoundingClientRect().top + 10);
        if (navigator.clipboard) navigator.clipboard.writeText(email).then(() => say('Email copied'), () => {});
      });

      // Share: copy the link, or open the phone's own share sheet where there is one
      const copyLink = ft.querySelector('[data-copy-link]');
      if (copyLink) copyLink.addEventListener('click', (e) => {
        e.preventDefault();
        const href = copyLink.href;
        if (navigator.clipboard) navigator.clipboard.writeText(href).then(() => say('Link copied'), () => {});
      });
      const nativeShare = ft.querySelector('[data-native-share]');
      if (nativeShare && navigator.share) {
        nativeShare.hidden = false;
        nativeShare.addEventListener('click', (e) => {
          e.preventDefault();
          navigator.share({ title: document.title, url: nativeShare.href }).catch(() => {});
        });
      }

      // Back to top: arrow launches, page glides up
      up.addEventListener('click', () => {
        up.classList.remove('launch'); void up.offsetWidth; up.classList.add('launch');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    })();
`;


// ---------------- Navbar ----------------
const NAV_CSS = `
    .nv { position: fixed; top: 14px; left: 50%; z-index: 40; max-width: calc(100vw - 24px); transform: translate(-50%, -160%);
      animation: nv-in .8s cubic-bezier(.34,1.56,.64,1) .15s forwards; }
    @keyframes nv-in { to { transform: translate(-50%, 0); } }
    .nv-bar { display: flex; align-items: center; gap: clamp(14px, 2.2vw, 28px); height: 52px; padding: 0 6px;
      background: rgba(14, 13, 11, .86); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, .16); border-radius: 12px;
      box-shadow: 0 18px 36px -12px rgba(0, 0, 0, .65), inset 0 1px 0 rgba(255, 255, 255, .08); }
    .nv-logo { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 8px; background: #ffffff; padding: 3px; overflow: hidden; }
    .nv-logo:focus-visible { outline: 2px solid #d4f665; outline-offset: 2px; }
    .nv-mark { display: block; width: 100%; height: 100%; object-fit: contain; transition: transform .8s cubic-bezier(.34,1.56,.64,1); }
    .nv-logo:hover .nv-mark, .nv-logo:focus-visible .nv-mark { transform: rotate(360deg) scale(1.06); }

    .nv-links { display: flex; align-items: center; flex-wrap: nowrap; gap: clamp(14px, 2vw, 26px); list-style: none; }
    .nv-link { position: relative; display: inline-flex; align-items: center; height: 1.45em; line-height: 1.45; overflow: hidden; white-space: nowrap; flex-shrink: 0;
      color: #f2efe9; text-decoration: none; font-size: 14px; font-weight: 500; letter-spacing: -0.01em; }
    .nv-link .ch { display: inline-block; text-shadow: 0 1.45em 0 #d4f665;
      transition: transform .42s cubic-bezier(.65,0,.25,1); transition-delay: calc(var(--i) * 16ms); }
    .nv-link:hover .ch, .nv-link:focus-visible .ch { transform: translateY(-1.45em); }
    .nv-link[aria-current="page"] { color: #d4f665; }
    .nv-link:focus-visible { outline: 2px solid #d4f665; outline-offset: 4px; border-radius: 3px; }
    .nv-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

    .nv-mail { flex: none; position: relative; height: 40px; padding: 0 16px; border: 0; border-radius: 8px; overflow: hidden;
      background: #f2efe9; color: #0b0a09; font: inherit; font-size: 13.5px; font-weight: 600; letter-spacing: -0.01em; cursor: pointer;
      white-space: nowrap; touch-action: manipulation; transition: background-color .2s ease, transform .25s cubic-bezier(.34,1.56,.64,1); }
    .nv-mail:hover { background: #d4f665; }
    .nv-mail:active { transform: scale(.97); }
    .nv-mail:focus-visible { outline: 2px solid #d4f665; outline-offset: 2px; }
    .nv-stack { display: grid; grid-auto-rows: 40px; transition: transform .45s cubic-bezier(.65,0,.25,1); }
    .nv-stack > span { display: flex; align-items: center; justify-content: center; gap: 6px; height: 40px; white-space: nowrap; }
    .nv-mail[data-s="1"] .nv-stack { transform: translateY(-40px); }
    .nv-mail[data-s="2"] .nv-stack { transform: translateY(-80px); }
    .nv-check { width: 14px; height: 14px; flex: none; }

    #creative, #work, #collaborations, #motion-core, #about, #contact { scroll-margin-top: 88px; }
    @media (max-width: 920px) and (min-width: 721px) {
      .nv-bar { gap: 12px; }
      .nv-links { gap: 12px; }
      .nv-link { font-size: 13px; }
      .nv-mail { padding: 0 12px; font-size: 12.5px; }
    }
    @media (max-width: 720px) {
      .nv-links { display: none; }
      .nv-bar { gap: 10px; }
      .nv-mail { font-size: clamp(12px, 3.2vw, 13.5px); padding: 0 14px; }
    }
`;

function rollLetters(label) {
  return [...label].map((ch, i) => `<span class="ch" style="--i:${i}">${esc(ch)}</span>`).join('');
}

function renderNav(page = 'home', site = {}) {
  const p = page === 'about' ? '/' : '';
  const email = site?.contactEmail || CONTACT_EMAIL;
  const brand = site?.brandName || 'Mansib Mazumder';
  const links = [
    ['About', '/about', page === 'about' ? ' aria-current="page"' : ''],
    ['Work', `${p}#work`, ''],
    ['Collaborations', `${p}#collaborations`, ''],
    ['Contact', '#contact', ''],
  ];
  return `
  <nav class="nv" aria-label="Main">
    <div class="nv-bar">
      <a class="nv-logo" href="${page === 'about' ? '/' : '#top'}" aria-label="${esc(brand)}, ${page === 'about' ? 'home' : 'back to top'}"><img class="nv-mark" src="/logo.png${site?.logoVersion ? '?v=' + encodeURIComponent(site.logoVersion) : ''}" width="34" height="34" alt="" /></a>
      <ul class="nv-links">
        ${links.map(([label, href, extra]) => `<li><a class="nv-link" href="${esc(href)}"${extra}><span class="nv-sr">${esc(label)}</span><span aria-hidden="true">${rollLetters(label)}</span></a></li>`).join('')}
      </ul>
      <button class="nv-mail" type="button" data-s="0" data-email="${esc(email)}" aria-label="Copy email address ${esc(email)}">
        <span class="nv-stack" aria-hidden="true">
          <span>${esc(email)}</span>
          <span>Copy this email</span>
          <span><svg class="nv-check" viewBox="0 0 16 16" fill="none" stroke="#166534" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 5"/></svg>Copied</span>
        </span>
      </button>
      <span class="nv-sr" role="status" aria-live="polite"></span>
    </div>
  </nav>`;
}

const NAV_JS = `
    (function nav() {
      const btn = document.querySelector('.nv-mail');
      if (!btn) return;
      const live = document.querySelector('.nv [role="status"]');
      let hovering = false, resetTimer = 0;
      const fitMail = () => { btn.style.minWidth = Math.ceil(btn.scrollWidth) + 'px'; };
      fitMail();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMail);
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        hovering = true;
        if (btn.dataset.s === '0') btn.dataset.s = '1';
      });
      btn.addEventListener('pointerleave', () => {
        hovering = false;
        clearTimeout(resetTimer);
        btn.dataset.s = '0';
      });
      btn.addEventListener('focus', () => { if (btn.dataset.s === '0') btn.dataset.s = '1'; });
      btn.addEventListener('blur', () => { if (!hovering) btn.dataset.s = '0'; });
      btn.addEventListener('click', () => {
        const email = btn.dataset.email;
        const done = () => {
          btn.dataset.s = '2';
          live.textContent = 'Email copied';
          clearTimeout(resetTimer);
          // Touch has no hover-out, so roll back on a timer there
          if (!hovering) resetTimer = setTimeout(() => { btn.dataset.s = '0'; }, 1600);
        };
        if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, done);
        else done();
      });
    })();
`;


// ---------------- Player + page ----------------
// Instant responsive video player (prefers YouTube embed; Drive video fallback when no ytId)
function renderEmbedPlayer(id, name, f = '', ytId = '', bw = false) {
  const safeId = encodeURIComponent(id);
  const safeTitle = escapeHtml(name || 'Video');
  if (ytId) {
    const safeYt = encodeURIComponent(ytId);
    const ytSrc = `https://www.youtube.com/embed/${safeYt}?autoplay=1&mute=0&loop=1&playlist=${safeYt}&playsinline=1&rel=0&modestbranding=1`;
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeTitle} | Mansib Mazumder</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:100%;height:100%;background:#0b0a09;overflow:hidden}
  iframe{width:100%;height:100%;border:0;display:block;${bw ? 'filter:grayscale(1) contrast(1.06);' : ''}}
</style>
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"Mansib Mazumder","alternateName":"Mihir Studio","url":"https://mihirstudio.net","email":"mailto:mansib@mihirstudio.net","jobTitle":"Video Editor & Visual Storyteller","sameAs":["https://www.instagram.com/mihirizz/","https://www.instagram.com/mnsb.drafts/","https://www.facebook.com/mihirizz","https://wa.me/mihirizz?s=p","https://discord.com/users/442748792828067841"]}</script>
</head>
<body>
<iframe src="${ytSrc}" title="${safeTitle}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
</body>
</html>`;
  }
  const posterAttr = ` poster="/thumb/${safeId}"`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeTitle} | Mansib Mazumder</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:100%;height:100%;background:#f4f5f7;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
  .stage{position:relative;width:100%;height:100%;overflow:hidden;background:#e9ecef}
  video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
  /* 2.5D curved edge: one WebGL pass bends + lights the whole frame (single texture, no seam, no lag).
     The video stays underneath as fallback if WebGL is unavailable. */
  canvas.screen{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;pointer-events:none}
  .sound-btn{
    position:absolute;right:14px;bottom:14px;z-index:5;
    cursor:pointer;border:none;
    background:rgba(255,255,255,.88);
    color:#111827;
    border-radius:999px;
    padding:7px 14px;
    font-size:12px;font-weight:600;
    letter-spacing:-0.01em;
    box-shadow:0 6px 20px rgba(0,0,0,.16);
    backdrop-filter:blur(10px);
    -webkit-backdrop-filter:blur(10px);
    opacity:0;
    transform:translateY(4px);
    transition:opacity .18s ease, transform .18s ease, background .15s ease;
  }
  .stage:hover .sound-btn,.sound-btn.active{opacity:1;transform:translateY(0)}
  .sound-btn:hover{background:#ffffff}
</style>
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"Mansib Mazumder","alternateName":"Mihir Studio","url":"https://mihirstudio.net","email":"mailto:mansib@mihirstudio.net","jobTitle":"Video Editor & Visual Storyteller","sameAs":["https://www.instagram.com/mihirizz/","https://www.instagram.com/mnsb.drafts/","https://www.facebook.com/mihirizz","https://wa.me/mihirizz?s=p","https://discord.com/users/442748792828067841"]}</script>
</head>
<body>
<div class="stage" id="stage">
  <video id="v" src="/media/${safeId}${f ? `?f=${encodeURIComponent(f)}` : ''}"${posterAttr} muted loop playsinline preload="metadata"></video>
  <audio id="a" src="/audio/${safeId}" preload="none" loop></audio>
  <canvas id="screen" class="screen" aria-hidden="true"></canvas>
  <button id="sound" class="sound-btn" type="button">Sound Off</button>
</div>
<script>
(function(){
  const v = document.getElementById('v');
  const stage = document.getElementById('stage');
  const soundBtn = document.getElementById('sound');
  const a = document.getElementById('a');
  // Inside the grid the parent decides when to play; opened on its own it plays right away
  let desiredPlay = window.parent === window;
  let soundOn = false;

  function tryPlay() {
    if (!desiredPlay) return;
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
    }
  }

  v.addEventListener('loadeddata', () => { tryPlay(); }, { once: true });
  v.addEventListener('canplay', () => { tryPlay(); });

  // The 720p stream is video-only; sound comes from a separate audio stream kept in sync
  function syncAudio() {
    if (ownSound) return;
    if (!soundOn || v.paused) { a.pause(); return; }
    if (Math.abs(a.currentTime - v.currentTime) > 0.2) a.currentTime = v.currentTime;
    if (a.paused) a.play().catch(() => {});
  }
  v.addEventListener('playing', syncAudio);
  v.addEventListener('pause', () => a.pause());
  v.addEventListener('seeked', syncAudio);
  setInterval(() => { if (soundOn) syncAudio(); }, 1500);
  a.addEventListener('error', () => { soundOn = false; soundBtn.textContent = 'No audio'; });

  // The original upload carries its own sound; the transcode needs the separate audio stream
  const ownSound = ${JSON.stringify(f === 'orig')};
  function toggleSound(e) {
    e.stopPropagation();
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? 'Sound On' : 'Sound Off';
    soundBtn.classList.toggle('active', soundOn);
    if (ownSound) { v.muted = !soundOn; if (soundOn) { v.volume = 1; desiredPlay = true; tryPlay(); } return; }
    if (soundOn) { a.preload = 'auto'; a.volume = 1; desiredPlay = true; tryPlay(); }
    syncAudio();
  }

  // ---- Curved edge shader ----
  // Cylinder projection at each side: theta 0 at the inner seam -> TH at the rim.
  // Screen offset d = R sin(t), picture offset = R t, so the rim squeezes ~1.4x picture in.
  // Lighting terms are all 0 at the seam: glass lift, a soft specular band, gentle rim falloff.
  const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform sampler2D t;uniform vec2 res;uniform vec2 vid;uniform float E;varying vec2 uv;',
    'const float TH=1.40;',
    'void main(){',
    ' vec2 px=uv*res;float x=px.x;float R=E/sin(TH);float ang=0.;',
    ' if(x<E){ang=asin(min((E-x)/R,1.));x=E-R*ang;}',
    ' else if(x>res.x-E){ang=asin(min((x-(res.x-E))/R,1.));x=res.x-E+R*ang;}',
    ' float s=max(res.x/vid.x,res.y/vid.y);vec2 off=(res-vid*s)*.5;',
    ' vec2 st=clamp((vec2(x,px.y)-off)/s/vid,0.,1.);',
    ' vec3 c=texture2D(t,st).rgb;',
    ' float a=ang/TH;',
    ' c=c*(1.-.18*a)+.18*a;',
    ' float q=(a-.42)/.20;float spec=a>0.?exp(-q*q)*.30:0.;',
    ' float fall=smoothstep(.55,1.,a)*.28;',
    ' c=c*(1.-fall)+spec;',
    ' gl_FragColor=vec4(c,1.);',
    '}'
  ].join('\\n');

  let canvas = document.getElementById('screen');
  let gl = null, prog = null, tex = null, uRes, uVid, uE, glDead = false;

  function initGL() {
    if (gl || glDead) return !!gl;
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) { glDead = true; canvas.style.display = 'none'; return false; }
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glDead = true; gl = null; canvas.style.display = 'none'; return false; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    uRes = gl.getUniformLocation(prog, 'res');
    uVid = gl.getUniformLocation(prog, 'vid');
    uE = gl.getUniformLocation(prog, 'E');
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); releaseGL(); }, { once: true });
    sizeGL();
    return true;
  }

  function sizeGL() {
    if (!gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(stage.clientWidth * dpr));
    const h = Math.max(1, Math.round(stage.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
  }

  function drawGL() {
    if (!gl || v.readyState < 2 || !v.videoWidth) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uVid, v.videoWidth, v.videoHeight);
    gl.uniform1f(uE, canvas.width * 0.075);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.style.visibility = 'visible';
  }

  // Free the GPU context while paused/offscreen so many tiles never hit the browser's context cap
  function releaseGL() {
    if (!gl) return;
    const ext = gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    gl = null;
    const fresh = document.createElement('canvas');
    fresh.id = 'screen'; fresh.className = 'screen'; fresh.setAttribute('aria-hidden', 'true');
    fresh.style.visibility = 'hidden';
    canvas.replaceWith(fresh);
    canvas = fresh;
  }

  const hasRVFC = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
  let rafId = 0, running = false;
  function tick() {
    if (!running) return;
    drawGL();
    if (hasRVFC) rafId = v.requestVideoFrameCallback(tick);
    else rafId = requestAnimationFrame(tick);
  }
  function startRender() {
    if (running || !initGL()) return;
    running = true;
    drawGL();
    tick();
  }
  function stopRender() {
    running = false;
    if (hasRVFC && rafId) v.cancelVideoFrameCallback(rafId);
    else if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }
  canvas.style.visibility = 'hidden';
  v.addEventListener('playing', startRender);
  v.addEventListener('pause', () => { stopRender(); releaseGL(); });
  v.addEventListener('seeked', drawGL);
  new ResizeObserver(() => { sizeGL(); drawGL(); }).observe(stage);

  soundBtn.addEventListener('click', toggleSound);
  stage.addEventListener('click', toggleSound);

  window.addEventListener('message', (e) => {
    const msg = e.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'play') {
      desiredPlay = true;
      tryPlay();
    } else if (msg.type === 'pause') {
      desiredPlay = false;
      v.pause();
    }
  });

  tryPlay();
})();
</script>
</body>
</html>`;
}

// Page layout: hero with carousel, dots band, work rows, editing desk, footer.
// Curated portfolio works: YouTube-backed cuts across 9 categories.
const SITE_WORKS = [
  // Creative Works
  { id: '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj', ytId: 'MPplJHgwbBk', name: 'Bengal 12 FPS', folderPath: 'Creative Works', aspect: '4 / 3', ar: 4 / 3, wide: true },
  { id: '1KS1y58XZ8jU7D1podRyaUuhzmkQtZNRJ', ytId: 'UttqiX-zsJY', name: 'Sir Roger Rahman', folderPath: 'Creative Works', aspect: '4 / 3', ar: 4 / 3, wide: true },
  { id: '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY', ytId: 'KkdJlqMPhlY', bw: true, name: 'Bugh Balobasha', folderPath: 'Creative Works', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: 'yt-rd29p9d-GlE', ytId: 'rd29p9d-GlE', name: 'Fly to Live', folderPath: 'Creative Works', aspect: '9 / 16', ar: 9 / 16, wide: false, extUrl: 'https://www.facebook.com/share/r/1A4oSQsq5b/' },
  { id: '1IXvkD2OQkrxCgX2q-u2fH4Ryqv7PpOs1', ytId: 'tl1pqoMIxEU', name: 'Bugh Remastered', folderPath: 'Creative Works', aspect: '16 / 9', ar: 16 / 9, wide: true },
  { id: '1qcqwhBuiHEVm9ZqtICMT7ddbnJN9uG5U', ytId: 'giJ4CmGsMjc', name: 'Shomudro Coded', folderPath: 'Creative Works', aspect: '9 / 16', ar: 9 / 16, wide: false },
  // Chinese Time Luca Maxim
  { id: '1oXMcQeOnEExu7Q6sXImAzW0kKwyjttSP', ytId: '2rcMS19X-zA', name: 'Guangdong Tour', folderPath: 'Chinese Time Luca Maxim', aspect: '4 / 3', ar: 4 / 3, wide: true },
  { id: '196SHQ_RlV-f29xZxIzo9_QxpHkKn1bjG', ytId: 'E8V0jredeUs', name: 'The Year Is 2004', folderPath: 'Chinese Time Luca Maxim', aspect: '4 / 3', ar: 480 / 357, wide: true },
  { id: 'yt-uP1VIT2YIDA', ytId: 'uP1VIT2YIDA', name: 'Whiteboy Skyrim', folderPath: 'Chinese Time Luca Maxim', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: 'yt-cNFjw5YBouA', ytId: 'cNFjw5YBouA', name: 'Baku Athletics', folderPath: 'Chinese Time Luca Maxim', aspect: '4 / 3', ar: 4 / 3, wide: true },
  // Nadir OTG
  { id: '1wf2YoLhG6la2QdgSAKlVJ5B343476XGp', ytId: 'XUAMufwAGjc', name: 'Nadir OTG', folderPath: 'Nadir OTG', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: '1ArkGFKROUf6uXTXPQmxC0nmLxMklfHoR', ytId: 'wJwd4RR-qZs', name: 'Nadir Cinematic 1st', folderPath: 'Nadir OTG', aspect: '9 / 16', ar: 9 / 16, wide: false },
  // Talking Head
  { id: '1gwgLMRdlg2imMxY5yhKvekNuH_V1458r', ytId: 'nKzC-u8Dg28', name: '3 Secrets Big Brands Never Share', folderPath: 'Talking Head', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: '1A_vjtWT8cUEozSxpaeX8E3waUmwP7xmw', ytId: 'UkEXsYm1urQ', name: 'Will Your Startup Survive (Algrowvert)', folderPath: 'Talking Head', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: '1tMJ2Uy40ikYi5asEPcQAK6PYjXrFUyCT', ytId: 'P5cYmulxqk8', name: 'Why Apple Feels Different (Algrowvert)', folderPath: 'Talking Head', aspect: '9 / 16', ar: 9 / 16, wide: false },
  // Videos for Touchable AI
  { id: '1eWI7Mfxd17LWA9pV3O-OGgHqI99Y2_we', ytId: '1Hba7YXi2_s', name: 'Touchable AI Final', folderPath: 'Videos for Touchable AI', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: '1MitEQLi62ZBiF99d3woo6xmW1-zktf-P', ytId: 'ffi2NuEe8ks', name: 'Touchable AI 6th', folderPath: 'Videos for Touchable AI', aspect: '9 / 16', ar: 9 / 16, wide: false },
  // Somerset/Kwerk Furniture
  { id: '12b9trZg5Ps8hVglZpAn9pHnluvG6UBUf', ytId: '--_LSoDU2Ro', name: 'Meet the Maker - KWERK Furniture', folderPath: 'Somerset/Kwerk Furniture', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: '1At6BzN8qxq4k8sPig8fRr_rj2bBhgCMM', ytId: 'xEmef5yt2sE', name: 'Hudson Kwerk 2', folderPath: 'Somerset/Kwerk Furniture', aspect: '9 / 16', ar: 9 / 16, wide: false },
  // The Edit || Interior Designer
  { id: '1_HAnXpox1bUCQlkmKmaY3Dzj8WXDYgix', ytId: 'CarfxtAnLRY', name: 'The Edit African Mask', folderPath: 'The Edit || Interior Designer', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: '1cbBb0jbkfYeKYfv4eMn_58-CL2VtwYpe', ytId: 'J09gdnIn7sg', name: 'The Edit 1st Short Final', folderPath: 'The Edit || Interior Designer', aspect: '9 / 16', ar: 9 / 16, wide: false },
  // BlackHarbor Real Estate Agent
  { id: '1PLx5wiWxIXn-jblwweAHuTwrWyX2DlpI', ytId: 'PXsGwZ4yl-s', name: 'Web 1 Script 6', folderPath: 'BlackHarbor Real Estate Agent', aspect: '9 / 16', ar: 9 / 16, wide: false },
  { id: '1ULR1sdLti8DcbcOKrnMjpzUwjYvnG0Lo', ytId: 'v2PcbWpHSIo', name: 'Web 2 Script 6 Final', folderPath: 'BlackHarbor Real Estate Agent', aspect: '9 / 16', ar: 9 / 16, wide: false },
  // AI Ad for QuickHealthDoctor (A Telemedicine Company)
  { id: '12mzF7IjXyf8TnfjLSC61k7fYLFIq96rI', ytId: 'WDf2Y4pduKs', name: 'QuickDoctor 2nd', folderPath: 'AI Ad for QuickHealthDoctor (A Telemedicine Company)', aspect: '9 / 16', ar: 9 / 16, wide: false },
].map((w) => ({
  ...w,
  embedUrl: `https://www.youtube.com/embed/${w.ytId}`,
  viewUrl: w.id.startsWith('yt-') ? `https://youtu.be/${w.ytId}` : `https://drive.google.com/file/d/${w.id}/view`,
}));

// Dedicated homepage showcase items (including clips shown only in the Hero Showreel)
const SHOWCASE_META = {
  '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj': {
    id: '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj',
    ytId: 'MPplJHgwbBk',
    name: 'Bengal',
    aspect: '4 / 3',
    ar: 4 / 3,
    wide: true,
    bw: false,
    focus: [0.5, 0.5],
    viewUrl: 'https://youtu.be/MPplJHgwbBk',
  },
  '1y9l1kJqQ4ZeCnCx8Fdda-6tTYa0OmP85': {
    id: '1y9l1kJqQ4ZeCnCx8Fdda-6tTYa0OmP85',
    ytId: 'cf9VxETqjyk',
    name: 'Roger Edit',
    aspect: '4 / 3',
    ar: 4 / 3,
    wide: true,
    bw: false,
    focus: [0.5, 0.5],
    viewUrl: 'https://youtu.be/cf9VxETqjyk',
  },
  '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY': {
    id: '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY',
    ytId: 'j50IopC6Gac',
    name: 'Bugh B&W',
    aspect: '9 / 16',
    ar: 9 / 16,
    wide: false,
    bw: true,
    focus: [0.5, 0.5],
    viewUrl: 'https://youtu.be/j50IopC6Gac',
  },
  'yt-j50IopC6Gac': {
    id: 'yt-j50IopC6Gac',
    ytId: 'j50IopC6Gac',
    name: 'Bugh B&W',
    aspect: '16 / 9',
    ar: 16 / 9,
    wide: true,
    bw: true,
    focus: [0.5, 0.5],
    viewUrl: 'https://youtu.be/j50IopC6Gac',
  },
};

const SITE_WORK_MAP = new Map([
  ...SITE_WORKS.map((w) => [w.id, w]),
  ...Object.values(SHOWCASE_META).map((w) => [w.id, w]),
]);

const PICKS = {
  heroBg: '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj', // Bengal
  // Hero Showreel: Bengal, Sir Roger Rahman 2 (showcase only), Bugh B&W (centered + B&W)
  reel: [
    '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj', // Bengal
    '1y9l1kJqQ4ZeCnCx8Fdda-6tTYa0OmP85', // Sir Roger Rahman 2 (homepage showcase only)
    '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY', // Bugh B&W
  ],
};
// Marquee: skills (with app logos) & craft disciplines carrying Creative Works into client work
const SKILL_LOGOS = {
  pr: '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="14" fill="#00005B"/><rect x="1.5" y="1.5" width="61" height="61" rx="12.5" stroke="#9999FF" stroke-opacity=".35" stroke-width="3"/><text x="32" y="42" text-anchor="middle" fill="#9999FF" font-family="system-ui,-apple-system,sans-serif" font-weight="800" font-size="28" letter-spacing="-1">Pr</text></svg>',
  ae: '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="14" fill="#00005B"/><rect x="1.5" y="1.5" width="61" height="61" rx="12.5" stroke="#9999FF" stroke-opacity=".35" stroke-width="3"/><text x="32" y="42" text-anchor="middle" fill="#9999FF" font-family="system-ui,-apple-system,sans-serif" font-weight="800" font-size="28" letter-spacing="-1">Ae</text></svg>',
  capcut: '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="14" fill="#F5F5F5"/><path d="M16 20.5C16 18.57 17.57 17 19.5 17H35L48 25.5V29L35 21.5H20.5V27.5L48 41V43.5C48 45.43 46.43 47 44.5 47H29L16 38.5V35L29 42.5H43.5V36.5L16 23V20.5Z" fill="#111111"/></svg>',
};
const SERVICES = [
  ['Adobe Premiere Pro', null, 'pr'],
  ['Adobe After Effects', null, 'ae'],
  ['CapCut', null, 'capcut'],
];
// Statement capsules: both frames pulled straight from Creative Works
const FEAT_CAPS = ['1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY', '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj'];
// MY WORK: each letter is filled with a frame (leading with Creative Works, hover swaps it)
const OW_FILLS = [
  '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY', // Bugh Balobasha
  '1IXvkD2OQkrxCgX2q-u2fH4Ryqv7PpOs1', // Bugh Remastered
  '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj', // Bengal 12 FPS
  '1KS1y58XZ8jU7D1podRyaUuhzmkQtZNRJ', // Sir Roger Rahman
  '1qcqwhBuiHEVm9ZqtICMT7ddbnJN9uG5U', // Shomudro Coded
  '1ArkGFKROUf6uXTXPQmxC0nmLxMklfHoR', // Nadir Cinematic 1st
];
// Strictly curated works, in display order (overridden by CMS when present)
function homeVideos(data) {
  const cms = data?.cms?.works ?? data?.cmsWorks?.works ?? data?.cmsWorks;
  if (Array.isArray(cms) && cms.length > 0) return cms;
  return SITE_WORKS;
}

// Who I work with & have worked for: 4-act career journey (Luca Maxim & Nadir OTG prioritized).
const JOURNEY_ACTS = [
  {
    step: '01',
    label: 'Luca Maxim',
    kicker: 'Current Team · Viral Scaling',
    title: 'Building momentum on Luca Maxim’s content team.',
    story: 'Currently working on Luca Maxim’s content creator team. Before joining the core team, I ran a clipper page for him that grew to over 474k likes on TikTok in just two months—generating 400k+ views on one cut and 100k+ views across multiple videos.',
    metrics: ['474k+ TikTok likes in 2 months', '400k+ views on one video', '100k+ views on multiple cuts'],
    items: [
      {
        name: 'Luca Maxim',
        role: 'Content Creator Team & Clipper Scaling',
        links: [
          ['TikTok @santeluca', 'https://www.tiktok.com/@santeluca'],
          ['Instagram @lucamaxiim', 'https://www.instagram.com/lucamaxiim/'],
        ],
        chapter: 'Chinese Time Luca Maxim',
      },
    ],
  },
  {
    step: '02',
    label: 'Nadir OTG',
    kicker: 'Turning Point · Choosing Independence',
    title: 'Qualifying for Nadir OTG—and choosing the independent path.',
    story: 'Qualified to work as an intern video editor for Nadir OTG. Rather than taking an internship track, I chose to resign and stay independent—taking on direct creator partnerships and full campaign ownership.',
    metrics: ['Selected from editor trials', 'Resigned internship to stay independent'],
    items: [
      {
        name: 'Nadir OTG',
        role: 'Qualified Intern Video Editor',
        links: [['YouTube @NadirOnTheGoBangla', 'https://www.youtube.com/@NadirOnTheGoBangla']],
        chapter: 'Nadir OTG',
      },
    ],
  },
  {
    step: '03',
    label: 'Studios & Brands',
    kicker: 'Cross-Industry Craft',
    title: 'One editing language across tarot AI, real estate, architecture & interiors.',
    story: 'Carried the same retention-first rhythm into four distinct industries—from 12+ product ads to long-form webinar cutdowns and architectural storytelling.',
    metrics: [],
    items: [
      {
        name: 'Touchable AI',
        role: '12+ videos for their customized AI tarot cards',
        links: [['Instagram @gettouchableai', 'https://www.instagram.com/gettouchableai/']],
        chapter: 'Videos for Touchable AI',
      },
      {
        name: 'BlackHarbor Real Estate',
        role: 'Long-form Zoom webinar distilled into social reels',
        links: [['blackharbor.us', 'https://blackharbor.us/']],
        chapter: 'BlackHarbor Real Estate Agent',
      },
      {
        name: 'THE EDIT || Interior Designer',
        role: 'Reels & stories for Charles Feuilherade',
        links: [['Instagram @charlesfeuilherade', 'https://www.instagram.com/charlesfeuilherade/']],
        chapter: 'The Edit || Interior Designer',
      },
      {
        name: 'Somerset Street',
        role: 'Multiple social videos for this architecture firm',
        links: [['Instagram @somerset_street', 'https://www.instagram.com/somerset_street/']],
        chapter: 'Somerset/Kwerk Furniture',
      },
    ],
  },
  {
    step: '04',
    label: 'AI Ads & Travel UGC',
    kicker: 'End-to-End Execution',
    title: 'From generative frames & sound to UGC travel stories.',
    story: 'Expanding beyond standard editing into full-pipeline AI ad production and creator-style travel UGC.',
    metrics: [],
    items: [
      {
        name: 'QuickHealthDoctors',
        role: 'Full AI ad: image generation, AI animation, sound design, edit & final polish',
        links: [['quickhealthdoctors.com', 'https://quickhealthdoctors.com/']],
        chapter: 'AI Ad for QuickHealthDoctor (A Telemedicine Company)',
      },
      {
        name: 'Fanfly Travel Agency',
        role: 'UGC video content created for their travel socials',
        links: [
          ['fanfly.ch', 'https://www.fanfly.ch/'],
          ['Instagram @fanflytravel', 'https://www.instagram.com/fanflytravel/'],
        ],
        chapter: '',
      },
    ],
  },
];

// Format stickers around the MY WORK heading.
const CLIENT_STICKERS = [
  // label, colour, rotation, left %, top %, parallax factor
  ['Short-Form', '#d4f665', -8, 6, 10, 1],
  ['Talking Heads', '#c4bff5', 8, 74, 4, -0.6],
  ['Product Ads', '#f6a072', -6, 1, 58, 0.8],
  ['Spatial Reels', '#9cc0f7', 11, 84, 52, -1],
  ['AI Cinema', '#f7e26b', -4, 44, -2, 0.9],
];
// Concise chapter notes shown as you scrub each category.
const GROUP_BLURBS = {
  'Creative Works': 'Where every cut starts: personal reflections on frame rate, color, texture, and kinetic type.',
  'Chinese Time Luca Maxim': 'AI-assisted historical and travel shorts edited for Luca Maxim.',
  'Nadir OTG': 'Travel reels and rhythmic on-the-go cuts.',
  'Talking Head': 'Founder and brand talking heads cut around a sharp opening hook and bold typography.',
  'Videos for Touchable AI': 'From 12+ creator-style product ads for Touchable AI’s customized tarot cards.',
  'Somerset/Kwerk Furniture': 'Architecture and furniture stories edited for Somerset Street & Kwerk.',
  'The Edit || Interior Designer': 'Editorial reels and stories for interior designer Charles Feuilherade.',
  'BlackHarbor Real Estate Agent': 'Long-form Zoom webinars cut down into social-ready shorts and reels.',
  'AI Ad for QuickHealthDoctor (A Telemedicine Company)': 'Full AI ad: image generation, AI animation, sound design, and final edit.',
};
// Quick-nav (bottom right): sections it can jump to (matches exact page scroll order)
const QN_SECTIONS = [['top', 'Showreel'], ['creative', 'Creative Works'], ['work', 'Work'], ['collaborations', 'Collaborations'], ['motion-core', 'Motion Core'], ['contact', 'Contact']];
// Dots band phrase.
const DOT_WORDS = ['Personal', 'thoughts', 'cut', 'into', 'living', 'motion'];

const PAGE_TITLE = 'Mansib Mazumder | Video Editor & Visual Storyteller';
const META_DESC = (n) => `Mansib Mazumder, video editor. Starting from personal Creative Works into collaborations with Luca Maxim, Nadir OTG, Touchable AI, BlackHarbor, Somerset Street, QuickHealthDoctors, and more (${n} selected works).`;

const DEFAULT_SITE = {
  brandName: 'Mansib Mazumder',
  heroNameTop: 'MANSIB',
  heroNameBottom: 'MAZUMDER',
  heroEyebrow: 'Mansib Mazumder · Creative Works & Visual Storytelling',
  heroLead: 'First, the',
  heroEm: 'thoughts',
  heroTail: 'behind the cut.',
  heroPrimaryCta: 'Enter Creative Works',
  heroSecondaryCta: 'Explore Work',
  creativeKicker: 'Creative Works',
  creativeSub: 'A quiet space for my own thoughts',
  creativeCta: 'Continue into work',
  workEyebrow: '02 · Selected Work',
  collabEyebrow: '03 · Who I Work With & Have Worked For',
  collabTitle: 'How the journey unfolded.',
  contactEmail: CONTACT_EMAIL,
  footerLine1: 'Have a cut in mind?',
  footerLine2: "Let's put it together.",
  pageTitle: PAGE_TITLE,
  metaDesc: '',
  services: SERVICES.map(([label, _id, logo]) => ({ label, logo })),
  stickers: CLIENT_STICKERS.map(([label, color, rot, x, y, parallax]) => ({ label, color, rot, x, y, parallax })),
  dotWords: DOT_WORDS,
};

const DEFAULT_ABOUT = {
  est: 'THE CRAFT OF THE CUT     /     EST. 2021',
  name: 'MANSIB MAJUMDER',
  roles: 'VIDEO EDITOR · MOTION GRAPHICS ARTIST · VISUAL STORYTELLER',
  quote: 'Your footage is the stone. I am the chisel.',
  captionName: 'Mansib Mazumder',
  captionSub: 'Est. 2021',
  closingLine: 'I turn scattered hours into something people cannot look away from.',
  closingCta: 'LET US CREATE BEAUTY.',
  title: 'About | Mansib Mazumder | The Craft of the Cut',
  desc: 'THE CRAFT OF THE CUT / EST. 2021 · Mansib Mazumder. Video Editor, Motion Graphics Artist, Visual Storyteller.',
  chapters: [
    {
      id: 'ch-1',
      num: '01',
      title: 'THE EYE',
      paragraphs: [
        'A niche audience of mine has come to regard me as one of the coolest video editors around. I consider that a privilege, and a responsibility to keep getting better.',
        'Since 2021, I have maintained one particular discipline: to watch until a thing reveals its joints, and to cut precisely there. I believe a film is a body, with a skeleton of time and sinews of rhythm. I study where it bends, where it breathes, and where it ought to move. I have been fortunate to develop an instinct for colour chemistry, motion and visual composition.',
        'My trade is the ordering of the unordered. Raw hours arrive like scattered stones; I return them as something coherent, deliberate and worth crossing a threshold for.',
      ],
    },
    {
      id: 'ch-2',
      num: '02',
      title: 'THE WORK',
      paragraphs: [
        'Creators with considerable audiences, among them Luca Maxim and Nadir On The Go, have entrusted me with their footage and found their own voices rendered more legibly through my work. It has been my privilege to collaborate with professionals across both short-term and long-term engagements. Beyond the creator economy, my work has extended to traders, interior designers and real estate professionals.',
        'Wherever I have been entrusted with a feed, I have sought to give it a pulse. Where reach was wanting, I worked towards generating engagement; where engagement existed, I sought to translate it into tangible commercial value and revenue.',
      ],
    },
    {
      id: 'ch-3',
      num: '03',
      title: 'THE INDEPENDENT COURSE',
      paragraphs: [
        'I was among the founders of Algrowvert, where I helped build a house of craft in the digital realm, starting from virtually bare ground. I have since departed its walls to pursue a more independent course, refining myself as a solopreneur. There is something of the wanderer in this arrangement: unhoused, unhurried, and answerable, above all, to the frame.',
        'I pursued motion graphics with an almost unreasonable intensity. There were stretches when eating and sleeping seemed incidental to the work, and I would spend two or three consecutive days immersed in the intricacies of a composition. I wanted to understand not merely how things moved, but why a particular movement felt right.',
      ],
    },
    {
      id: 'ch-4',
      num: '04',
      title: 'THE STANDARD',
      paragraphs: [
        'Over the past year, working independently has afforded me considerable growth. I have become increasingly deliberate about the relationship between a task, its intended audience and the result it ought to produce.',
        'I measure. I discard. I reconsider. I begin again.',
        'I am wary of the notion that an artist eventually arrives at a definitive peak. There is always a finer cut, a more discerning use of colour, a better rhythm, a detail previously overlooked. The artist in me remains somewhat dissatisfied, and I have learnt to regard that dissatisfaction as a useful companion.',
      ],
    },
    {
      id: 'ch-5',
      num: '05',
      title: 'THE INVITATION',
      paragraphs: [
        'My notebook remains open.',
        'Bring me what you cannot yet articulate. I believe attention is a valuable currency, and I intend to make every second of it worth spending.',
      ],
    },
  ],
};

const DEFAULT_CMS = {
  works: SITE_WORKS,
  picks: { ...PICKS, capsules: FEAT_CAPS, owFills: OW_FILLS },
  site: DEFAULT_SITE,
  journeyActs: JOURNEY_ACTS,
  about: DEFAULT_ABOUT,
  groupBlurbs: GROUP_BLURBS,
};

const LANDSCAPE_FOLDERS = new Set(['Chinese Time Luca Maxim']);
const topFolder = (v) => String(v?.folderPath || 'Other');
const cleanName = (n) => {
  const t = String(n || '')
    .replace(/\.(mp4|mov|m4v|webm|mkv|avi)$/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
};

function renderPage(data, origin = '') {
  const cms = data?.cms || {};
  const site = { ...DEFAULT_SITE, ...(cms.site || {}) };
  const picks = { ...DEFAULT_CMS.picks, ...(cms.picks || {}) };
  const blurbsMap = { ...GROUP_BLURBS, ...(cms.groupBlurbs || {}) };
  const journeyActs = Array.isArray(cms.journeyActs) && cms.journeyActs.length ? cms.journeyActs : JOURNEY_ACTS;
  const dotWords = Array.isArray(site.dotWords) && site.dotWords.length === 6 ? site.dotWords : DOT_WORDS;
  const servicesList = Array.isArray(site.services) && site.services.length ? site.services : DEFAULT_SITE.services;
  const stickersList = Array.isArray(site.stickers) && site.stickers.length ? site.stickers : DEFAULT_SITE.stickers;

  const videos = homeVideos(data);
  const byId = new Map(videos.map((v) => [v.id, v]));
  const heroBg = byId.get(picks.heroBg) || SHOWCASE_META[picks.heroBg] || videos[0];
  const reelList = (Array.isArray(picks.reel) ? picks.reel : PICKS.reel)
    .map((id) => SHOWCASE_META[id] || byId.get(id))
    .filter(Boolean);
  if (!reelList.length && heroBg) reelList.push(heroBg);
  const reelJson = JSON.stringify(reelList.map((v) => ({
    id: v.id,
    ytId: v.ytId || '',
    n: cleanName(v.name),
    bw: Boolean(v.bw),
    focus: v.focus || [0.5, 0.5],
  }))).replace(/</g, '\\u003c');
  const reel0 = reelList[0] || heroBg || { id: PICKS.heroBg, ytId: 'MPplJHgwbBk', name: 'Bengal' };

  // Opening Creative Works showcase: lead strictly with the personal Creative Works
  const featured = videos.filter((v) => topFolder(v) === 'Creative Works');
  while (featured.length < 3 && videos[featured.length]) featured.push(videos[featured.length]);
  if (!featured.length && reel0) featured.push(reel0);

  // Motion Core: 4 Creative Works frames (3 Showreel + Bugh Remastered / Shomudro)
  const coreList = [];
  const coreSeen = new Set();
  for (const v of [...reelList, ...featured]) {
    if (!v || coreSeen.has(v.id)) continue;
    coreSeen.add(v.id);
    coreList.push({ id: v.id, ytId: v.ytId || '', n: cleanName(v.name), bw: Boolean(v.bw) });
    if (coreList.length >= 4) break;
  }
  const coreJson = JSON.stringify(coreList).replace(/</g, '\\u003c');

  // All curated works remain in LIB for the viewer/editor; the Work timeline focuses on client/project chapters
  const allFoldersCount = new Set(videos.map(topFolder)).size;
  const timelineVideos = videos.filter((v) => topFolder(v) !== 'Creative Works');

  const groupMap = new Map();
  for (const v of timelineVideos) {
    const f = topFolder(v);
    if (!groupMap.has(f)) groupMap.set(f, []);
    groupMap.get(f).push(v);
  }
  const catOrder = Array.isArray(cms.categories) ? cms.categories.map((c) => c?.name).filter(Boolean) : [];
  const groupOrder = [];
  for (const name of catOrder) {
    if (groupMap.has(name) && !groupOrder.includes(name)) groupOrder.push(name);
  }
  for (const name of groupMap.keys()) {
    if (!groupOrder.includes(name)) groupOrder.push(name);
  }
  const folders = groupOrder;
  const ordered = groupOrder.flatMap((f) => groupMap.get(f));
  const libSource = [...videos];
  for (const sv of reelList) {
    if (sv && !byId.has(sv.id) && !libSource.some((x) => x.id === sv.id)) libSource.push(sv);
  }
  const lib = libSource.map((v) => ({
    id: v.id,
    ytId: v.ytId || '',
    bw: Boolean(v.bw),
    n: cleanName(v.name),
    f: topFolder(v),
    u: v.viewUrl || (v.ytId ? `https://youtu.be/${v.ytId}` : ''),
    w: v.wide ? 1 : 0,
    sq: v.sq ? 1 : 0,
    aspect: v.aspect || (v.wide ? '16 / 9' : '9 / 16'),
    ar: Number((v.ar || (v.wide ? 16 / 9 : 9 / 16)).toFixed(4)),
  }));
  const libJson = JSON.stringify(lib).replace(/</g, '\\u003c');
  const featJson = JSON.stringify(featured.map((v) => v.id));

  const thumb = (id, w) => `/thumb/${encodeURIComponent(id)}${w ? `?w=${w}` : ''}`;
  const directThumb = (v, fallbackW = 960) => {
    if (v && v.ytId) {
      if (v.ytId === 'E8V0jredeUs') return 'https://i.ytimg.com/vi/E8V0jredeUs/sddefault.jpg';
      if (!v.wide && !v.sq) return `https://i.ytimg.com/vi/${encodeURIComponent(v.ytId)}/oar2.jpg`;
      return `https://i.ytimg.com/vi/${encodeURIComponent(v.ytId)}/maxresdefault.jpg`;
    }
    return thumb(v.id, fallbackW);
  };
  const thumbFb = (v) => v && v.ytId ? ` data-ytfb="${escapeHtml(v.ytId)}" data-fbid="${escapeHtml(v.id)}" onerror="window._ytFb&&window._ytFb(this)"` : '';
  // Timeline clips: one per pick, a lime ruler tick marks where each chapter starts
  const clipsHtml = ordered.map((v, k) => {
    const f = topFolder(v), wide = Boolean(v.wide), first = groupMap.get(f)[0] === v;
    const hs = wide ? 0.68 : v.sq ? 0.8 : v.ar && v.ar > 0.7 ? 0.9 : 1;
    const arNum = Number((v.ar || (wide ? 16 / 9 : 9 / 16)).toFixed(4));
    const style = `--ar:${v.aspect || (wide ? '16 / 9' : '9 / 16')};--hs:${hs};--arn:${arNum}`;
    return `
            <li class="tl-clip${wide ? ' wide' : ''}" data-cat="${escapeHtml(f)}" data-n="${String(k + 1).padStart(2, '0')}"${first ? ' data-first' : ''}>
              <button class="tl-media wk-media" type="button" style="${style}" data-open="${escapeHtml(v.id)}"${v.bw ? ' data-bw="1"' : ''} aria-label="Open ${escapeHtml(cleanName(v.name))}"><img class="wk-img" src="${directThumb(v, wide ? 960 : 480)}"${thumbFb(v)} alt="" loading="lazy" decoding="async" /><span class="wk-play" aria-hidden="true">&#9656;</span></button>
              <p class="tl-meta"><span class="tl-name">${escapeHtml(cleanName(v.name))}</span><small>${escapeHtml(f)}</small></p>
            </li>`;
  }).join('');
  const chipsHtml = groupOrder.map((f, k) => `<button type="button" class="chip${k === 0 ? ' on' : ''}" data-jump="${escapeHtml(f)}">${escapeHtml(f)}<small>${groupMap.get(f).length}</small></button>`).join('');
  // Statement: word by word, with two clip capsules set into the line
  let wi = 0;
  const word = (w) => `<span class="w" style="--i:${wi++}">${escapeHtml(w)}</span>`;
  const capsule = (id) => {
    const cv = byId.get(id) || { id };
    return `<span class="cap w" style="--i:${wi++};--img:url('${directThumb(cv, 480)}')" aria-hidden="true"></span>`;
  };
  const caps = Array.isArray(picks.capsules) && picks.capsules.length >= 2 ? picks.capsules : FEAT_CAPS;
  const statementHtml = [word(dotWords[0]), capsule(caps[0]), word(dotWords[1]), word(dotWords[2]), word(dotWords[3]), capsule(caps[1]), word(dotWords[4]), word(`${dotWords[5]}.`)].join(' ');
  const journeyNavHtml = journeyActs.map(
    (a, idx) => `<button type="button" class="jr-pill${idx === 0 ? ' on' : ''}" data-jr-go="${idx}"><b>${escapeHtml(a.step)}</b><span>${escapeHtml(a.label)}</span></button>`
  ).join('');
  const journeyWindowsHtml = journeyActs.map(
    (a, idx) => `
        <article class="jr-panel${idx === 0 ? ' on' : ''}" data-jr-idx="${idx}">
          <header class="jr-bar">
            <span class="jr-win-title">${escapeHtml(a.step)} / ${String(journeyActs.length).padStart(2, '0')} &middot; ${escapeHtml(a.label)}</span>
            <span class="jr-kicker">${escapeHtml(a.kicker)}</span>
          </header>
          <div class="jr-body">
            <div class="jr-story-col">
              <div class="jr-step-num" aria-hidden="true">${escapeHtml(a.step)}</div>
              <h3>${escapeHtml(a.title)}</h3>
              ${a.story ? `<p class="jr-story">${escapeHtml(a.story)}</p>` : ''}
              ${Array.isArray(a.metrics) && a.metrics.length ? `<ul class="jr-metrics">${a.metrics.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>` : ''}
            </div>
            <div class="jr-work-col">
              <span class="jr-col-label">${(a.items || []).length > 1 ? `Client Roster &middot; ${a.items.length} Studios` : 'Featured Partnership'}</span>
              <div class="jr-items">
                ${(a.items || [])
        .map((it) => {
          const chapVids = it.chapter ? groupMap.get(it.chapter) || [] : [];
          const lead = chapVids[0];
          const preview = lead
            ? `<button type="button" class="jr-thumb" data-open="${escapeHtml(lead.id)}" aria-label="Play ${escapeHtml(it.name)} sample cut"><img src="${directThumb(lead, 480)}"${thumbFb(lead)} alt="" loading="lazy" decoding="async" /><span class="jr-thumb-play" aria-hidden="true">&#9656;</span></button>`
            : `<span class="jr-badge" aria-hidden="true">${escapeHtml(String(it.name || '').split(/\s+/).slice(0, 2).map((w) => w[0] || '').join(''))}</span>`;
          return `<div class="jr-item">
                    ${preview}
                    <div class="jr-item-main">
                      <div class="jr-item-copy">
                        <strong>${escapeHtml(it.name)}</strong>
                        <span>${escapeHtml(it.role)}</span>
                      </div>
                      <div class="jr-item-acts">
                        ${(it.links || []).map(([lbl, href]) => `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(lbl)} &#8599;</a>`).join('')}
                        ${it.chapter ? `<button type="button" class="jr-watch" data-jump-cat="${escapeHtml(it.chapter)}">Watch ${chapVids.length ? chapVids.length + ' ' : ''}cut${chapVids.length === 1 ? '' : 's'} &rarr;</button>` : ''}
                      </div>
                    </div>
                  </div>`;
        })
        .join('')}
              </div>
            </div>
          </div>
        </article>`
  ).join('');
  const mqHtml = servicesList.map((s) => {
    const label = Array.isArray(s) ? s[0] : s.label;
    const logoKey = Array.isArray(s) ? s[2] : s.logo;
    const logoSvgStr = SKILL_LOGOS[logoKey] || '';
    return `<span class="mq-item">${escapeHtml(label)}${logoSvgStr ? `<span class="mq-logo" aria-hidden="true">${logoSvgStr}</span>` : ''}</span>`;
  }).join('');
  const mqHalf = mqHtml + mqHtml;
  let fillK = 0;
  const owFills = Array.isArray(picks.owFills) && picks.owFills.length ? picks.owFills : OW_FILLS;
  const myWork = [...'MY WORK']
    .map((ch, i) => {
      if (ch === ' ') return '<span class="ow-sp"> </span>';
      const fid = owFills[fillK++ % owFills.length];
      const fv = byId.get(fid) || { id: fid };
      return `<span class="ow-l" data-fill="${escapeHtml(fid)}" style="--i:${i};--r0:${[-28, 18, -12, 0, 24, -20, 14, -30][i]}deg;--img:url('${directThumb(fv, 480)}')">${ch}</span>`;
    })
    .join('');
  const stickers = stickersList.map((st, k) => {
    const [label, c, r, x, y, p] = Array.isArray(st) ? st : [st.label, st.color, st.rot, st.x, st.y, st.parallax];
    const fx = Math.round((x < 50 ? -1 : 1) * (80 + k * 18));
    const fy = Math.round((y < 50 ? -1 : 1) * (60 + k * 10));
    return `<span class="ow-st" style="--x:${x}%;--y:${y}%;--r:${r}deg;--c:${c};--k:${k};--p:${p};--fx:${fx}px;--fy:${fy}px"><span class="ow-st-pop"><span class="ow-st-in">${escapeHtml(label)}</span></span></span>`;
  }).join('');

  const sparkPath = 'M73 157H77A48 45 0 0 0 125 202V206A49 57 0 0 0 76 263H72A46 43 0 0 0 26 220V216A47 59 0 0 0 73 157Z';
  const panel = (slot) => {
    const v = featured[slot % featured.length];
    const ar = v?.aspect || (v?.wide ? '16 / 9' : '9 / 16');
    const arn = Number((v?.ar || (v?.wide ? 16 / 9 : 9 / 16)).toFixed(4));
    return `<button class="spark-panel" type="button" data-slot="${slot}"${v?.bw ? ' data-bw="1"' : ''} style="--ar:${escapeHtml(ar)};--arn:${arn};clip-path:url(#spark-${slot})" aria-label="Play creative cut">
          <img class="spark-img" src="${directThumb(v, 960)}"${thumbFb(v)} alt="" loading="eager" decoding="async" />
          <span class="spark-shade" aria-hidden="true"></span>
          <span class="spark-cap"><span class="spark-play" aria-hidden="true">&#9656;</span></span>
        </button>`;
  };

  const pageTitle = site.pageTitle || PAGE_TITLE;
  const metaDesc = site.metaDesc || META_DESC(videos.length);
  const logoQ = site.logoVersion ? '?v=' + encodeURIComponent(site.logoVersion) : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="application-name" content="${escapeHtml(site.brandName)}" />
  <meta name="description" content="${escapeHtml(metaDesc)}" />
  <link rel="canonical" href="${escapeHtml(origin)}/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(metaDesc)}" />
  <meta property="og:url" content="${escapeHtml(origin)}/" />
  <meta property="og:image" content="${escapeHtml(origin)}/og-preview.jpg" />
  <meta property="og:image:width" content="1733" />
  <meta property="og:image:height" content="908" />
  <meta property="og:image:alt" content="${escapeHtml(site.brandName)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${escapeHtml(origin)}/og-preview.jpg" />
  <meta name="theme-color" content="#0b0a09" />
  <link rel="icon" href="/logo.png${logoQ}" />
  <title>${escapeHtml(pageTitle)}</title>
  <link rel="apple-touch-icon" sizes="180x180" href="/logo.png${logoQ}" />
  <link rel="preconnect" href="https://i.ytimg.com" crossorigin />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&amp;family=JetBrains+Mono:wght@400;500;600&amp;display=swap" media="print" onload="this.media='all'" /><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&amp;family=JetBrains+Mono:wght@400;500;600&amp;display=swap" /></noscript>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root { --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color-scheme: dark; }
    html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; scroll-behavior: smooth; background: #0b0a09; overflow-x: clip; }
    body { background: #0b0a09; color: #f2efe9; min-height: 100vh; overflow-x: clip;
      font-family: "Archivo", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    ::selection { background: #d4f665; color: #0b0a09; }
    :where(a, button, input, select, summary):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    /* film grain over everything: one fixed layer, moved on the compositor in steps */
    body::after { content: ""; position: fixed; inset: -60%; z-index: 60; pointer-events: none; opacity: .055;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
      animation: grain .9s steps(5) infinite; }
    @keyframes grain { 0% { transform: translate(0, 0); } 20% { transform: translate(-4%, 3%); } 40% { transform: translate(3%, -5%); }
      60% { transform: translate(-6%, -2%); } 80% { transform: translate(5%, 4%); } 100% { transform: translate(0, 0); } }
    .wrap { max-width: 1600px; margin: 0 auto; padding-left: 20px; padding-right: 20px; }
    @media (min-width: 640px) { .wrap { padding-left: 40px; padding-right: 40px; } }
    @media (min-width: 1024px) { .wrap { padding-left: 56px; padding-right: 56px; } }
    .eyebrow { font: 500 13px/1 var(--mono); text-transform: uppercase; letter-spacing: .06em; color: #a8a49c; }

    .pill { display: inline-flex; min-height: 44px; align-items: center; justify-content: center; gap: 12px; border-radius: 999px;
      padding: 0 20px; font: inherit; font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; border: 0;
      transition: background-color .2s ease, color .2s ease, transform .25s cubic-bezier(.34,1.56,.64,1); touch-action: manipulation; }
    .pill:active { transform: scale(.97); }
    .pill-light { background: #ffffff; color: #000000; }
    .pill-light:hover { background: #d9f99d; }
    .pill-outline { background: transparent; color: #ffffff; border: 1px solid rgba(255,255,255,.6); }
    .pill-outline:hover { background: rgba(255,255,255,.15); }
    .pill-dark { background: #171715; color: #ffffff; }
    .pill-dark:hover { background: #2a2a27; }
    .pill-round { width: 44px; padding: 0; }

    /* ---------- Hero: MANSIB MAZUMDER cut out of the live ASCII reel; GPU 60fps shader + scroll push-through-the-I ---------- */
    .hz { position: relative; height: 240svh; }
    @media (max-width: 767px) { .hz { height: 170svh; } }
    .fx-hero { position: sticky; top: 0; height: 100svh; min-height: 520px; isolation: isolate; overflow: hidden; background: #0b0a09; color: #ffffff; cursor: pointer; }
    .fx-bg { position: absolute; inset: 0; z-index: -4; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; }
    .fx-bg.is-bw { filter: grayscale(1) contrast(1.06); }
    .fx-bg.on { z-index: -3; }
    .fx-ascii { position: absolute; inset: 0; z-index: -2; display: block; width: 100%; height: 100%; opacity: 0; transition: opacity .65s ease; }
    .fx-ascii.on { opacity: 1; }
    .fx-ascii[hidden] { display: none; }
    @media (max-width: 767px) {
      .fx-bg { object-fit: contain; object-position: 50% 50%; }
    }
    .fx-scrim { position: absolute; inset: 0; z-index: -1; pointer-events: none;
      background: linear-gradient(0deg, rgba(11,10,9,.94) 0%, rgba(11,10,9,.16) 36%, rgba(11,10,9,0) 62%), linear-gradient(180deg, rgba(11,10,9,.6) 0%, rgba(11,10,9,0) 20%); }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .fx-name-vis { display: none; position: absolute; left: 0; right: 0; top: 40%; transform: translateY(-50%); text-align: center; pointer-events: none;
      font-size: clamp(38px, 12.5vw, 190px); font-weight: 900; font-stretch: 76%; letter-spacing: -.04em; line-height: .88; padding: 0 12px; }
    html.no-gl .fx-name-vis { display: block; }
    .fx-inner { position: relative; z-index: 2; height: 100%; display: flex; flex-direction: column; padding-top: 24px; padding-bottom: clamp(20px, 4vh, 42px); will-change: transform, opacity; }
    .fx-foot { margin-top: auto; width: 100%; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 18px 20px; }
    .fx-foot-copy { display: grid; gap: 16px; justify-items: start; }
    .fx-kicker { margin-bottom: 10px; font: 500 13px/1.2 var(--mono); color: rgba(255,255,255,.78); }
    .fx-title { max-width: 20ch; font-size: clamp(28px, 3.6vw, 56px); line-height: 1; font-weight: 700; font-stretch: 88%; letter-spacing: -.035em; }
    .fx-title em { font-style: normal; color: #d4f665; }
    .fx-ctas { display: flex; flex-wrap: wrap; gap: 10px; }
    .fx-reel-ui { display: flex; align-items: center; gap: 8px; }
    .fx-shot { display: inline-flex; align-items: center; justify-content: center; min-width: 42px; height: 36px; padding: 0 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,.24);
      background: rgba(14,13,11,.72); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); color: #c4bfb6; font: 600 12px/1 var(--mono); cursor: pointer;
      transition: border-color .2s ease, background-color .2s ease, color .2s ease, transform .2s ease; }
    .fx-shot:hover { border-color: rgba(255,255,255,.65); color: #ffffff; transform: translateY(-1px); }
    .fx-shot.on { background: #d4f665; border-color: #d4f665; color: #0b0a09; }
    @media (max-width: 640px) {
      .fx-foot { gap: 14px; }
      .fx-ctas .pill { min-height: 40px; padding: 0 15px; font-size: 13px; }
      .fx-shot { min-width: 38px; height: 34px; padding: 0 10px; }
    }

    /* ---------- Featured: the statement, and three clips that burst out of sparkles ---------- */
    .feat { position: relative; padding: clamp(96px, 13vw, 180px) 0 clamp(84px, 10vw, 144px);
      background: radial-gradient(70% 55% at 72% 48%, rgba(212,246,101,.055), rgba(11,10,9,0) 70%); }
    .feat-grid { display: grid; gap: 56px; align-items: center; }
    @media (min-width: 1024px) { .feat-grid { grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr); gap: 72px; } }
    .feat-title { font-size: clamp(46px, 6.6vw, 108px); line-height: .93; font-weight: 800; font-stretch: 78%; letter-spacing: -.04em; }
    .feat-title .w { display: inline-block; opacity: .16; }
    @supports (animation-timeline: view()) {
      .feat-title .w { animation: w-on linear both; animation-timeline: view(); animation-range: cover calc(14% + var(--i) * 2.4%) cover calc(26% + var(--i) * 2.4%); }
    }
    @supports not (animation-timeline: view()) { .feat-title .w { opacity: 1; } }
    @keyframes w-on { to { opacity: 1; } }
    /* clip capsule: a frame from one of the edits, set inline with the type and slowly panning */
    .cap { display: inline-block; width: 1.55em; height: .74em; margin: 0 .05em; border-radius: 999px; vertical-align: .02em;
      background: #1d1b19 var(--img) 50% 20% / cover no-repeat; box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); animation: cap-pan 7s ease-in-out infinite alternate; }
    @keyframes cap-pan { from { background-position: 50% 12%; } to { background-position: 50% 88%; } }
    .feat-sub { margin-top: 28px; max-width: 34rem; font-size: 17px; line-height: 1.65; color: #a8a49c; text-wrap: pretty; }
    .feat-sub b { color: #f2efe9; font-weight: 600; }
    .cw-kicker { margin-bottom: 18px; color: #d4f665; }
    .cw-flow { margin-top: 26px; display: inline-flex; align-items: center; gap: 10px; font: 500 13px/1 var(--mono); color: #f2efe9; text-decoration: none;
      opacity: .8; transition: opacity .2s ease, color .2s ease, transform .3s cubic-bezier(.34,1.56,.64,1); }
    .cw-flow:hover { opacity: 1; color: #d4f665; transform: translateX(4px); }
    .fx-portfolio { min-width: 0; color: #ffffff; }
    .fx-portfolio-head { margin-bottom: 14px; display: flex; justify-content: space-between; font: 500 12px/1 var(--mono); color: #8d8a83; letter-spacing: .04em; text-transform: uppercase; font-variant-numeric: tabular-nums; }
    .hero-row { display: flex; justify-content: space-between; gap: clamp(8px, 1.6vw, 20px); align-items: center; }
    .spark-panel { position: relative; flex: 1 1 0; max-width: 200px; aspect-ratio: 150 / 420; max-height: 440px; border: 0; padding: 0;
      background: #141210; overflow: hidden; cursor: pointer; color: #ffffff; text-align: left; font: inherit; will-change: transform; }
    .feat.sparked .spark-panel[data-slot="0"] { animation: river-bob 6.4s ease-in-out infinite alternate; }
    .feat.sparked .spark-panel[data-slot="1"] { animation: river-bob 7.2s ease-in-out -2.4s infinite alternate; }
    .feat.sparked .spark-panel[data-slot="2"] { animation: river-bob 6.8s ease-in-out -4.6s infinite alternate; }
    @keyframes river-bob { from { translate: 0 -6px; } to { translate: 0 8px; } }
    html.js .feat:not(.sparked) .spark-panel { transform: scale(.2); }
    .spark-panel img.spark-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; display: block; transition: transform .6s cubic-bezier(.16,1,.3,1); }
    .spark-panel[data-bw="1"] img.spark-img { filter: grayscale(1) contrast(1.06); }
    .spark-panel:hover img.spark-img { transform: scale(1.06); }
    .spark-shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.08) 45%, transparent 70%); }
    .spark-cap { position: absolute; left: 50%; bottom: 18%; transform: translateX(-50%); display: grid; place-items: center; }
    .spark-play { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: rgba(11,10,9,.72); border: 1px solid rgba(255,255,255,.28); font-size: 13px; color: #f2efe9;
      transition: transform .35s cubic-bezier(.34,1.56,.64,1), background-color .2s ease, color .2s ease, border-color .2s ease; }
    .spark-panel:hover .spark-play, .spark-panel:focus-visible .spark-play { transform: scale(1.16); background: #d4f665; border-color: #d4f665; color: #0b0a09; }
    .fx-controls { margin-top: 18px; display: flex; align-items: center; gap: 8px; }
    .fx-track { margin-left: 8px; height: 1px; flex: 1; background: rgba(255,255,255,.22); }
    .fx-track i { display: block; height: 1px; background: #d4f665; transition: width .45s cubic-bezier(.16,1,.3,1); }

    @media (max-width: 640px) {
      .feat-grid { gap: 36px; }
      .feat-title { font-size: clamp(36px, 10vw, 56px); }
      .hero-row { overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; gap: 12px; padding: 6px 2px; justify-content: flex-start; }
      .hero-row::-webkit-scrollbar { display: none; }
      .spark-panel { flex: 0 0 auto; width: min(76vw, calc(330px * var(--arn, 0.5625))); height: auto; max-width: calc(100vw - 56px); max-height: 340px; aspect-ratio: var(--ar, 9 / 16); clip-path: none !important; border-radius: 20px; scroll-snap-align: center; background: #141210; box-shadow: inset 0 0 0 1px rgba(255,255,255,.12); }
      .spark-panel img.spark-img { object-fit: cover; }
      .spark-cap { bottom: 14px; left: 14px; transform: none; }
      .spark-play { width: 34px; height: 34px; font-size: 12px; }
    }

    /* ---------- Collaborations Journey: pinned horizontal scroll across 4 full-stage panels ---------- */
    .collab { position: relative; border-top: 1px solid rgba(255,255,255,.08); }
    .jr-runway { position: relative; }
    .jr-pin { position: relative; overflow: hidden; padding: clamp(56px, 7vw, 84px) 0 clamp(40px, 5vw, 64px); }
    @media (min-width: 768px) {
      .jr-pin { position: sticky; top: 0; height: 100svh; display: flex; flex-direction: column; justify-content: center; padding: 72px 0 28px; }
    }
    .jr-head { width: 100%; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px; margin-bottom: clamp(22px, 3vh, 34px); }
    .collab-head { display: grid; gap: 10px; max-width: 44rem; }
    .collab-head h2 { font-size: clamp(32px, 4.4vw, 64px); line-height: .94; font-weight: 800; font-stretch: 78%; letter-spacing: -.035em; }
    .jr-ctrl { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .jr-nav { display: flex; flex-wrap: wrap; gap: 6px; }
    .jr-pill { display: inline-flex; align-items: center; gap: 7px; padding: 8px 13px; border-radius: 999px; cursor: pointer; font: inherit;
      background: #12100e; border: 1px solid rgba(255,255,255,.12); color: #a8a49c;
      font-size: 12.5px; font-weight: 600; transition: border-color .22s ease, color .22s ease, background-color .22s ease; }
    .jr-pill b { font: 600 11px/1 var(--mono); color: #6f6b64; }
    .jr-pill:hover { border-color: rgba(255,255,255,.32); color: #f2efe9; }
    .jr-pill.on { background: rgba(212,246,101,.1); border-color: rgba(212,246,101,.52); color: #f2efe9; }
    .jr-pill.on b { color: #d4f665; }
    .jr-arrows { display: inline-flex; align-items: center; gap: 8px; }
    .jr-count { font: 500 12px/1 var(--mono); color: #a8a49c; font-variant-numeric: tabular-nums; min-width: 5ch; text-align: center; }
    .jr-stage { position: relative; }
    .jr-track { display: flex; align-items: stretch; gap: clamp(20px, 2.8vw, 40px); padding: 0 calc(50vw - min(42vw, 620px));
      will-change: transform; }
    .jr-panel { position: relative; flex: none; width: min(84vw, 1240px); border-radius: 24px; overflow: hidden;
      background: radial-gradient(460px circle at var(--mx, 50%) var(--my, 15%), rgba(212,246,101,.09), transparent 72%), #12100e;
      border: 1px solid rgba(255,255,255,.12); opacity: .34; transform: scale(.94);
      transition: opacity .45s ease, transform .6s cubic-bezier(.16,1,.3,1), border-color .3s ease; }
    .jr-panel.on { opacity: 1; transform: none; border-color: rgba(212,246,101,.36); }
    .jr-bar { display: flex; align-items: center; gap: 12px; padding: 14px clamp(20px, 3vw, 36px); border-bottom: 1px solid rgba(255,255,255,.08);
      background: rgba(255,255,255,.025); }
    .jr-win-title { font: 600 12px/1 var(--mono); color: #f2efe9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .jr-kicker { margin-left: auto; font: 600 11px/1 var(--mono); text-transform: uppercase; letter-spacing: .06em; color: #d4f665; white-space: nowrap; }
    .jr-body { display: grid; grid-template-columns: 1fr; }
    @media (min-width: 920px) {
      .jr-body { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); min-height: clamp(330px, 46svh, 450px); }
    }
    .jr-story-col { position: relative; display: flex; flex-direction: column; justify-content: center; gap: 14px;
      padding: clamp(22px, 3vw, 40px); overflow: hidden; }
    .jr-step-num { font-size: clamp(46px, 5vw, 72px); font-weight: 900; font-stretch: 72%; line-height: .85; letter-spacing: -.04em;
      color: rgba(212,246,101,.2); user-select: none; }
    .jr-panel h3 { font-size: clamp(22px, 2.5vw, 34px); font-weight: 800; font-stretch: 82%; letter-spacing: -.028em; line-height: 1.07; color: #f2efe9; max-width: 24ch; }
    .jr-story { font-size: 15px; line-height: 1.6; color: #c4bfb6; max-width: 50ch; }
    .jr-metrics { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; margin-top: 2px; }
    .jr-metrics li { padding: 6px 11px; border-radius: 8px; background: rgba(212,246,101,.09); border: 1px solid rgba(212,246,101,.28);
      font: 500 11.5px/1.2 var(--mono); color: #d4f665; }
    .jr-work-col { display: flex; flex-direction: column; justify-content: center; gap: 12px;
      padding: clamp(20px, 2.8vw, 36px); border-top: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.015); }
    @media (min-width: 920px) { .jr-work-col { border-top: 0; border-left: 1px solid rgba(255,255,255,.08); } }
    .jr-col-label { font: 600 11px/1 var(--mono); text-transform: uppercase; letter-spacing: .07em; color: #7e7a72; }
    .jr-items { display: grid; gap: 9px; grid-template-columns: 1fr; }
    .jr-item { display: flex; align-items: center; gap: 13px; padding: 11px 14px; border-radius: 13px;
      background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.09); transition: border-color .2s ease, background-color .2s ease; }
    .jr-item:hover { border-color: rgba(255,255,255,.22); background: rgba(255,255,255,.045); }
    .jr-thumb { position: relative; flex: none; width: 66px; height: 48px; border-radius: 9px; overflow: hidden; border: 1px solid rgba(255,255,255,.16);
      background: #1a1815; padding: 0; cursor: pointer; }
    .jr-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .35s ease; }
    .jr-thumb:hover img { transform: scale(1.08); }
    .jr-thumb-play { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(11,10,9,.36); color: #f2efe9; font-size: 12px;
      transition: background-color .2s ease, color .2s ease; }
    .jr-thumb:hover .jr-thumb-play { background: rgba(11,10,9,.18); color: #d4f665; }
    .jr-badge { flex: none; width: 66px; height: 48px; border-radius: 9px; display: grid; place-items: center;
      background: rgba(212,246,101,.08); border: 1px solid rgba(212,246,101,.24); color: #d4f665; font: 700 13px/1 var(--mono); letter-spacing: .04em; }
    .jr-item-main { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; }
    .jr-item-copy { display: grid; gap: 3px; min-width: 0; }
    .jr-item-copy strong { font-size: 15px; font-weight: 700; color: #f2efe9; }
    .jr-item-copy span { font-size: 12.5px; line-height: 1.4; color: #9c978f; }
    .jr-item-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 11px; }
    .jr-item-acts a { font: 500 11.5px/1 var(--mono); color: #f2efe9; text-decoration: none; border-bottom: 1px solid rgba(255,255,255,.3); padding-bottom: 2px;
      transition: color .2s ease, border-color .2s ease; }
    .jr-item-acts a:hover { color: #d4f665; border-color: #d4f665; }
    .jr-watch { border: 0; background: none; padding: 0; font: 600 11.5px/1 var(--mono); color: #d4f665; cursor: pointer; }
    .jr-watch:hover { text-decoration: underline; }
    .jr-foot { width: 100%; margin-top: clamp(16px, 2.4vh, 26px); }
    .jr-progress { height: 2px; background: rgba(255,255,255,.12); border-radius: 999px; overflow: hidden; }
    .jr-progress i { display: block; height: 100%; width: 0%; background: #d4f665; }
    @media (max-width: 767px) {
      .jr-track { overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; padding: 0 20px; }
      .jr-track::-webkit-scrollbar { display: none; }
      .jr-panel { width: calc(100vw - 40px); scroll-snap-align: center; opacity: 1; transform: none; }
      .jr-foot { display: none; }
      .jr-thumb, .jr-badge { width: 54px; height: 42px; }
      .jr-kicker { display: none; }
    }

    /* ---------- Marquee: what I cut, each word followed by a frame from that kind of work; scroll pushes it ---------- */
    .mq { overflow: hidden; padding: clamp(26px, 3.6vw, 46px) 0; border-top: 1px solid rgba(255,255,255,.1); border-bottom: 1px solid rgba(255,255,255,.1); }
    .mq-track { display: flex; width: max-content; align-items: center; will-change: transform; }
    .mq-item { display: inline-flex; align-items: center; gap: .3em; padding-right: .3em; font-size: clamp(50px, 8.4vw, 136px); font-weight: 900; font-stretch: 72%;
      letter-spacing: -.025em; line-height: 1; text-transform: uppercase; white-space: nowrap; }
    .mq-item:nth-child(odd) { color: transparent; -webkit-text-stroke: 1.5px rgba(242,239,233,.9); }
    .mq-item .cap { width: 1.6em; height: .76em; }
    .mq-logo { display: inline-flex; align-items: center; justify-content: center; width: .86em; height: .86em; flex: 0 0 auto; }
    .mq-logo svg { width: 100%; height: 100%; display: block; border-radius: .18em; }

    /* ---------- Work: MY WORK, chapter chips, then the timeline ---------- */
    .works { position: relative; padding-top: clamp(80px, 11vw, 150px); }
    .ow { position: relative; padding: 0 0 8px; text-align: center; }
    .ow-title { font-size: clamp(76px, 18vw, 290px); line-height: .86; font-weight: 900; font-stretch: 76%; letter-spacing: -.035em; overflow: hidden; padding: .06em 0 .04em; }
    .ow-l { display: inline-block; transform-origin: 50% 100%; }
    @supports ((-webkit-background-clip: text) or (background-clip: text)) {
      .ow-l { background-color: #f2efe9; background-image: var(--img); background-size: 240% auto; background-position: 50% 30%;
        -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent; cursor: default; }
    }
    @keyframes ow-pan { from { background-position: 18% 12%; } to { background-position: 82% 64%; } }
    html.js .ow-l { transform: translateY(118%) rotate(var(--r0)); }
    .ow.in .ow-l { animation: ow-tumble 1.05s cubic-bezier(.34,1.56,.64,1) calc(var(--i) * 70ms) both, ow-pan 12s ease-in-out calc(var(--i) * -1.9s) infinite alternate; }
    @keyframes ow-tumble { 0% { transform: translateY(118%) rotate(var(--r0)); } 62% { transform: translateY(-7%) rotate(calc(var(--r0) * -.18)); } 100% { transform: none; } }
    .ow-sp { display: inline-block; width: .2em; }
    .ow-st { position: absolute; left: var(--x); top: var(--y); z-index: 2; }
    .ow-st-pop { display: block; }
    html.js .ow-st-pop { opacity: 0; transform: translate(var(--fx), var(--fy)) scale(.3); }
    .ow.in .ow-st-pop { animation: ow-stick .95s cubic-bezier(.34,1.56,.64,1) both; animation-delay: calc(.6s + var(--k) * 90ms); }
    @keyframes ow-stick { to { opacity: 1; transform: rotate(var(--r)) scale(1); } }
    .ow-st-in { display: inline-flex; align-items: center; padding: 9px 16px; border-radius: 999px; background: var(--c); color: #171715;
      font-size: clamp(11px, 1.05vw, 15px); font-weight: 650; white-space: nowrap; box-shadow: 0 10px 24px -10px rgba(0,0,0,.6);
      animation: ow-float 4.6s ease-in-out infinite alternate; animation-delay: calc(var(--k) * -.7s); transition: scale .3s cubic-bezier(.34,1.56,.64,1); }
    .ow-st-in:hover { scale: 1.12; }
    @keyframes ow-float { from { translate: 0 -5px; } to { translate: 0 6px; } }
    @supports (animation-timeline: view()) {
      .ow-st { animation: ow-par linear both; animation-timeline: view(); }
      @keyframes ow-par { from { transform: translateY(calc(var(--p) * 70px)); } to { transform: translateY(calc(var(--p) * -70px)); } }
    }
    .ow-lede { margin-top: 18px; font: 500 13px/1.4 var(--mono); color: #a8a49c; font-variant-numeric: tabular-nums; }
    @media (max-width: 640px) { .ow-st { display: none; } }
    .chips { margin-top: 26px; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
    .chip { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 16px; border: 1px solid rgba(255,255,255,.24); border-radius: 999px;
      background: transparent; color: #f2efe9; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; touch-action: manipulation;
      transition: background-color .2s ease, color .2s ease, border-color .2s ease; }
    .chip small { font: 500 11px/1 var(--mono); opacity: .6; }
    .chip:hover { border-color: rgba(255,255,255,.6); }
    .chip.on { background: #f2efe9; color: #0b0a09; border-color: #f2efe9; }

    /* ---------- Timeline: the picks as clips on an edit, in chapters; scrolling scrubs them under a fixed playhead ---------- */
    .tl { --h: min(52svh, 500px); position: relative; margin-top: clamp(36px, 5vw, 64px); }
    .tl-pin { position: relative; overflow: hidden; padding: 34px 0 10px; }
    @media (min-width: 768px) { .tl-pin { position: sticky; top: 0; height: 100svh; display: flex; flex-direction: column; justify-content: center; padding: 72px 0 24px; } }
    .tl-head { width: 100%; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 64px; font: 500 13px/1 var(--mono); color: #a8a49c; font-variant-numeric: tabular-nums; }
    .tl-head-info { min-width: 0; max-width: 46rem; display: grid; gap: 8px; }
    .tl-cat { font-family: "Archivo", ui-sans-serif, system-ui, sans-serif; font-size: clamp(24px, 2.6vw, 38px); font-weight: 800; font-stretch: 80%; letter-spacing: -.02em; color: #f2efe9; }
    .tl-blurb { font-family: "Archivo", ui-sans-serif, system-ui, sans-serif; font-size: 14px; line-height: 1.45; color: #a8a49c; font-weight: 400; }
    .tl-nav { flex: none; display: inline-flex; align-items: center; gap: 10px; }
    .tl-chap { display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid rgba(255,255,255,.24); border-radius: 50%; background: transparent;
      color: #f2efe9; font: inherit; font-size: 14px; cursor: pointer; touch-action: manipulation; transition: background-color .2s ease, border-color .2s ease, color .2s ease; }
    .tl-chap:hover { border-color: #d4f665; color: #d4f665; }
    .tl-chap:disabled { opacity: .3; cursor: default; }
    .tl-stage { position: relative; }
    .tl-track { position: relative; display: flex; align-items: flex-end; gap: clamp(16px, 2vw, 28px); list-style: none; margin: 0;
      padding: 0 calc(50vw - var(--h) * .28) 66px; will-change: transform; transform-origin: 50% 100%; }
    .tl-track::after { content: ""; position: absolute; left: 0; right: 0; bottom: 24px; height: 1px; background: rgba(255,255,255,.2); }
    @media (max-width: 767px) {
      .tl { --h: min(44svh, 330px); }
      .tl-head { margin-bottom: 42px; flex-wrap: wrap; }
      .tl-track { overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; padding: 0 20px 64px; }
      .tl-track::-webkit-scrollbar { display: none; }
      .tl-clip { scroll-snap-align: center; }
    }
    .tl-clip { position: relative; flex: none; opacity: .38; transform: scale(.86); transform-origin: 50% 100%;
      transition: opacity .5s ease, transform .7s cubic-bezier(.16,1,.3,1); }
    .tl-clip.on { opacity: 1; transform: none; }
    .tl-clip::before { content: attr(data-n); position: absolute; left: 0; top: calc(100% + 42px); height: 14px; padding-left: 6px; border-left: 1px solid rgba(255,255,255,.4);
      font: 500 11px/14px var(--mono); color: #6f6b64; }
    .tl-clip[data-first]::before { border-left: 2px solid #d4f665; color: #d4f665; }
    .tl-media { position: relative; display: block; height: calc(var(--h) * var(--hs, 1)); aspect-ratio: var(--ar, 9 / 16); padding: 0; border: 0; border-radius: 14px; overflow: hidden;
      background: #141210; cursor: pointer; transform: translateZ(0); }
    .tl-media img.wk-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; display: block; transition: transform .5s cubic-bezier(.16,1,.3,1); }
    .tl-media[data-bw="1"] img.wk-img { filter: grayscale(1) contrast(1.06); }
    .tl-media:hover img.wk-img { transform: scale(1.04); }
    .wk-play { position: absolute; right: 10px; bottom: 10px; z-index: 2; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center;
      background: rgba(11,10,9,.72); color: #f2efe9; font-size: 12px; border: 1px solid rgba(255,255,255,.2); transition: background-color .2s ease, color .2s ease, transform .25s ease; }
    .tl-media:hover .wk-play { background: #d4f665; color: #0b0a09; border-color: #d4f665; transform: scale(1.08); }
    @media (max-width: 767px) {
      .tl-media { height: calc(var(--h) * var(--hs, 1)); width: auto; max-width: calc(100vw - 44px); }
    }
    .tl-meta { position: absolute; left: 0; right: 0; top: calc(100% + 12px); display: flex; align-items: baseline; gap: 10px; min-width: 0; font-size: 14px; white-space: nowrap; }
    .tl-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; font-weight: 600; }
    .tl-meta small { flex: none; font: 500 11px/1 var(--mono); color: #8d8a83; }
    /* playhead: a lime marker above the clips and through the ruler, with the playing clip's real timecode */
    .tl-playhead { position: absolute; left: 50%; top: -34px; bottom: 6px; width: 2px; margin-left: -1px; z-index: 3; pointer-events: none;
      background: linear-gradient(#d4f665, #d4f665) top / 2px 24px no-repeat, linear-gradient(#d4f665, #d4f665) bottom / 2px 58px no-repeat;
      filter: drop-shadow(0 0 8px rgba(212,246,101,.55)); }
    .tl-tc { position: absolute; left: 50%; bottom: 100%; transform: translate(-50%, -6px); padding: 5px 9px; border-radius: 6px; background: #d4f665; color: #0b0a09;
      font: 600 12px/1 var(--mono); font-variant-numeric: tabular-nums; white-space: nowrap; }
    /* skimmer: drag the mouse across a clip to scrub through it */
    .wk-skim { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity .2s ease; }
    .wk-media.skim .wk-skim { opacity: 1; }
    .wk-skim i { position: absolute; top: 0; bottom: 0; left: calc(var(--sk, 0) * 100%); width: 2px; margin-left: -1px; background: #d4f665; box-shadow: 0 0 0 1px rgba(0,0,0,.35); }
    .wk-skim b { position: absolute; top: 10px; left: clamp(8px, calc(var(--sk, 0) * 100% - 36px), calc(100% - 84px)); padding: 4px 7px; border-radius: 6px;
      background: rgba(10,8,7,.78); color: #ffffff; font: 600 11px/1.2 var(--mono); font-variant-numeric: tabular-nums; }
    .empty-state { padding: 80px 0; color: #8d8a83; }

    /* ---------- Motion Core: zero-text coded Hide & Seek stage across all 4 Creative Works ---------- */
    .mc { padding: clamp(56px, 8vw, 112px) 0; border-top: 1px solid rgba(255,255,255,.08);
      background: radial-gradient(65% 55% at 50% 50%, rgba(212,246,101,.055), rgba(11,10,9,0) 75%); }
    .mc-stage { position: relative; height: clamp(280px, 60svh, 660px); border-radius: 22px; overflow: hidden; cursor: pointer;
      background: #0b0a09; border: 1px solid rgba(255,255,255,.12);
      box-shadow: 0 40px 100px -30px rgba(0,0,0,.85), 0 0 90px -32px rgba(212,246,101,.15);
      transition: border-color .3s ease; }
    .mc-stage:hover { border-color: rgba(212,246,101,.42); }
    .mc-vid { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; pointer-events: none; }
    .mc-vid.on { opacity: 1; }
    .mc-canvas { position: absolute; inset: 0; z-index: 1; display: block; width: 100%; height: 100%; opacity: 0; transition: opacity .6s ease; pointer-events: none; }
    .mc-canvas.on { opacity: 1; }

    /* ---------- Viewer: just the curved screen; Sound, Autoplay and Drive sit on its bottom-right corner ---------- */
    .vw { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; border: 0;
      background: transparent; color: #ffffff; overflow: hidden; overscroll-behavior: contain; }
    .vw::backdrop { background: rgba(8,7,6,.88); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); }
    .vw[open] { display: grid; place-items: center; }
    /* the clip's own frame, blurred huge, lights the room around the screen */
    .vw-amb { position: absolute; inset: -15%; z-index: 0; pointer-events: none; background: center / cover no-repeat; filter: blur(80px) saturate(1.5) brightness(.55); opacity: .75; }
    .vw-frame { position: relative; z-index: 1; overflow: hidden; border-radius: 18px; background: #000000; cursor: pointer;
      box-shadow: 0 50px 140px -30px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.07); animation: vw-in .55s cubic-bezier(.16,1,.3,1); }
    @keyframes vw-in { from { opacity: 0; transform: translateY(28px) scale(.94); } to { opacity: 1; transform: none; } }
    .vw-frame > img, .vw-frame > video, .vw-frame > canvas, .vw-frame > iframe { position: absolute; inset: 0; display: block; width: 100%; height: 100%; border: 0; }
    .vw-frame > [hidden] { display: none !important; }
    .vw-frame > iframe.vw-yt:not([hidden]), .vw-frame > video:not([hidden]) { z-index: 2; }
    .vw-frame > img, .vw-frame > video { object-fit: contain; background: #000000; }
    .vw-frame.is-bw > img, .vw-frame.is-bw > video, .vw-frame.is-bw > iframe { filter: grayscale(1) contrast(1.06); }
    .vw-frame > canvas { visibility: hidden; }
    .vw-frame.gl > canvas { visibility: visible; }
    .vw-note { position: absolute; left: 12px; right: 12px; top: 12px; z-index: 3; padding: 10px 12px; border-radius: 10px; background: rgba(10,8,7,.82);
      font-size: 13px; line-height: 1.4; text-align: center; }
    .vw-note a { color: #d4f665; }
    .vw-btns { position: absolute; right: 14px; bottom: 14px; z-index: 3; display: flex; gap: 8px; }
    .vw-btn { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 14px; border: 0; border-radius: 999px;
      background: rgba(255,255,255,.88); color: #111111; font: inherit; font-size: 13px; font-weight: 600; letter-spacing: -.01em; text-decoration: none;
      white-space: nowrap; cursor: pointer; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(0,0,0,.25);
      touch-action: manipulation; transition: background-color .2s ease, transform .25s cubic-bezier(.34,1.56,.64,1); }
    .vw-btn:hover { background: #ffffff; transform: translateY(-1px); }
    .vw-btn:active { transform: scale(.96); }
    .vw-btn[aria-pressed="true"] { background: #d4f665; }
    .vw-btn:focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }
    @media (max-width: 480px) { .vw-btns { right: 10px; bottom: 10px; gap: 6px; } .vw-btn { padding: 0 11px; font-size: 12px; } }
    .pill[disabled] { opacity: .5; cursor: not-allowed; }
    /* ---------- Quick-nav (short navbar, bottom right) ---------- */
    .qn { position: fixed; right: 20px; bottom: 20px; z-index: 45; width: 256px; height: 48px; border-radius: 14px; background: #ffffff; color: #111111;
      box-shadow: 0 0 0 1px rgba(17,17,17,.08), 0 14px 34px -10px rgba(17,17,17,.35); overflow: hidden;
      transition: width .55s cubic-bezier(.34,1.32,.64,1), height .55s cubic-bezier(.34,1.32,.64,1), border-radius .45s ease; }
    .qn.open { border-radius: 16px; }
    .qn-pill { position: absolute; inset: 0; display: flex; align-items: center; gap: 10px; padding: 0 14px 0 8px; border: 0; background: none; color: inherit;
      font: inherit; cursor: pointer; transition: opacity .2s ease, transform .35s cubic-bezier(.34,1.56,.64,1); }
    .qn.open .qn-pill { opacity: 0; transform: scale(.85); pointer-events: none; }
    .qn-ring { flex: none; width: 32px; height: 32px; border-radius: 9px; background: #141210; display: grid; place-items: center; }
    .qn-ring svg { width: 24px; height: 24px; transform: rotate(-90deg); }
    .qn-ring circle { fill: none; stroke-width: 3; }
    .qn-ring .bg { stroke: rgba(255,255,255,.18); }
    .qn-ring .fg { stroke: #d4f665; stroke-linecap: round; stroke-dasharray: 50.27; stroke-dashoffset: var(--qo, 50.27); transition: stroke-dashoffset .5s ease; }
    @supports (animation-timeline: scroll()) {
      .qn-ring .fg { transition: none; animation: qn-prog linear both; animation-timeline: scroll(root); }
      @keyframes qn-prog { from { stroke-dashoffset: 50.27; } to { stroke-dashoffset: 0; } }
    }
    .qn-label { position: relative; flex: 1; height: 20px; overflow: hidden; text-align: left; font-size: 13.5px; font-weight: 600; min-width: 0; }
    .qn-label span { position: absolute; left: 0; top: 0; line-height: 20px; white-space: nowrap; }
    .qn-dots { display: flex; gap: 4px; }
    .qn-dots i { width: 5px; height: 5px; border-radius: 50%; background: #d0d0d0; transition: background-color .3s ease, transform .3s cubic-bezier(.34,1.56,.64,1); }
    .qn-dots i.on { background: #111111; transform: scale(1.35); }
    .qn-chev { font-size: 11px; color: #6b6b6b; }
    .qn-card { position: absolute; left: 0; top: 0; width: min(344px, calc(100vw - 24px)); padding: 12px 14px 12px; opacity: 0; pointer-events: none; transition: opacity .2s ease; }
    .qn.open .qn-card { opacity: 1; pointer-events: auto; transition: opacity .3s ease .12s; }
    .qn-head { position: relative; text-align: center; font-size: 14px; color: #3b3b3b; padding: 2px 0 10px; }
    .qn-x { position: absolute; right: -4px; top: -4px; width: 30px; height: 30px; border: 0; border-radius: 50%; background: none; color: #8a8a8a; font-size: 16px;
      cursor: pointer; display: grid; place-items: center; }
    .qn-x:hover { background: #f1f1f1; color: #111111; }
    .qn-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .qn-tile { display: grid; gap: 2px; padding: 10px 12px; border-radius: 12px; background: #f3f3f1; color: #111111; text-decoration: none; text-align: left;
      opacity: 0; transform: scale(.7); transition: background-color .2s ease, color .2s ease; }
    .qn-tile b { font-size: 11px; font-weight: 500; color: #8a8a8a; font-variant-numeric: tabular-nums; }
    .qn-tile span { font-size: 14px; font-weight: 600; }
    .qn-tile:hover { background: #e9ecd8; }
    .qn-tile.on { background: #111111; color: #ffffff; }
    .qn-tile.on b { color: #d4f665; }
    .qn-chips { margin-top: 10px; display: flex; flex-wrap: wrap; gap: 6px; }
    .qn-chip { border: 1px solid #dcdcdc; background: #ffffff; border-radius: 999px; padding: 5px 10px; font: inherit; font-size: 12px; color: #333333; cursor: pointer;
      opacity: 0; transform: scale(.7); transition: background-color .2s ease, border-color .2s ease; }
    .qn-chip:hover { background: #111111; border-color: #111111; color: #ffffff; }
    .qn.open .qn-tile, .qn.open .qn-chip { animation: qn-pop .5s cubic-bezier(.34,1.56,.64,1) both; animation-delay: calc(.1s + var(--k) * 35ms); }
    @keyframes qn-pop { to { opacity: 1; transform: none; } }
    .qn-go { margin-top: 12px; display: block; width: 100%; min-height: 40px; border: 0; border-radius: 10px; background: #111111; color: #ffffff; font: inherit;
      font-size: 14px; font-weight: 500; cursor: pointer; transition: transform .25s cubic-bezier(.34,1.56,.64,1), background-color .2s ease; }
    .qn-go:hover { background: #2a2a2a; }
    .qn-go:active { transform: scale(.97); }
    .qn-note { margin-top: 8px; text-align: center; font-size: 11px; color: #9a9a9a; }
    @media (max-width: 640px) { .qn { right: 12px; bottom: 12px; max-width: calc(100vw - 24px); } }
${FOOTER_CSS}
${NAV_CSS}
  </style>
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"Mansib Mazumder","alternateName":"Mihir Studio","url":"https://mihirstudio.net","email":"mailto:mansib@mihirstudio.net","jobTitle":"Video Editor & Visual Storyteller","sameAs":["https://www.instagram.com/mihirizz/","https://www.instagram.com/mnsb.drafts/","https://www.facebook.com/mihirizz","https://wa.me/mihirizz?s=p","https://discord.com/users/442748792828067841"]}</script>
</head>
<body>
${renderNav('home', site)}
  <div class="hz" id="top">
  <section class="fx-hero" aria-label="Showreel">
    <video class="fx-bg on${reel0.bw ? ' is-bw' : ''}" data-id="${escapeHtml(reel0.id)}" poster="${directThumb(reel0, 1280)}" muted loop playsinline preload="none" aria-hidden="true"></video>
    <video class="fx-bg" muted loop playsinline preload="none" aria-hidden="true"></video>
    <canvas class="fx-ascii" aria-hidden="true"></canvas>
    <div class="fx-scrim" aria-hidden="true"></div>
    <h1 class="fx-name"><span class="sr">${escapeHtml(site.brandName)}, video editor</span><span class="fx-name-vis" aria-hidden="true">${escapeHtml(site.heroNameTop)}<br />${escapeHtml(site.heroNameBottom)}</span></h1>
    <div class="wrap fx-inner">
      <div class="fx-foot">
        <div class="fx-foot-copy">
          <div>
            <p class="fx-kicker">${escapeHtml(site.heroEyebrow)}</p>
            <p class="fx-title"><span class="sr">${escapeHtml(site.heroLead)} ${escapeHtml(site.heroEm)} ${escapeHtml(site.heroTail)}</span><span aria-hidden="true">${escapeHtml(site.heroLead)} {<em>${escapeHtml(site.heroEm)}</em>}<br /> ${escapeHtml(site.heroTail)}</span></p>
          </div>
          <div class="fx-ctas">
            <a href="#creative" class="pill pill-light">${escapeHtml(site.heroPrimaryCta)} &#8599;</a>
            <a href="#work" class="pill pill-outline">${escapeHtml(site.heroSecondaryCta)}</a>
          </div>
        </div>
        <div class="fx-reel-ui" role="group" aria-label="Showreel cuts">
          ${reelList.map((r, idx) => `<button type="button" class="fx-shot${idx === 0 ? ' on' : ''}" data-reel-idx="${idx}" aria-label="Showreel cut ${String(idx + 1).padStart(2, '0')}">${String(idx + 1).padStart(2, '0')}</button>`).join('')}
        </div>
      </div>
    </div>
  </section>
  </div>

  <section class="feat" id="creative" aria-labelledby="feat-title">
    <svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
      <defs>
        <clipPath id="spark-0" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
        <clipPath id="spark-1" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
        <clipPath id="spark-2" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
      </defs>
    </svg>
    <div class="wrap feat-grid">
      <div>
        <p class="eyebrow cw-kicker">${escapeHtml(site.creativeKicker)}</p>
        <h2 class="feat-title" id="feat-title" aria-label="${escapeHtml(dotWords.join(' '))}.">${statementHtml}</h2>
        <p class="feat-sub">${escapeHtml(site.creativeSub)}</p>
        <a href="#work" class="cw-flow">${escapeHtml(site.creativeCta)} &darr;</a>
      </div>
      <div class="fx-portfolio">
        <div class="hero-row">${panel(0)}${panel(1)}${panel(2)}</div>
        <div class="fx-controls">
          <button type="button" class="pill pill-outline pill-round" data-step="-1" aria-label="Previous creative work">&larr;</button>
          <button type="button" class="pill pill-outline pill-round" data-step="1" aria-label="Next creative work">&rarr;</button>
          <div class="fx-track" aria-hidden="true"><i style="width:${(100 / featured.length).toFixed(2)}%"></i></div>
        </div>
      </div>
    </div>
  </section>

  <section class="mq" aria-label="${escapeHtml(servicesList.map((s) => (Array.isArray(s) ? s[0] : s.label)).join(', '))}">
    <div class="mq-track" aria-hidden="true">${mqHalf}${mqHalf}</div>
  </section>

  <section class="works" id="work">
    <div class="wrap">
      <div class="ow">
        <p class="eyebrow" style="margin-bottom:14px">${escapeHtml(site.workEyebrow)}</p>
        <h2 class="ow-title" aria-label="My work"><span aria-hidden="true">${myWork}</span></h2>
        <div aria-hidden="true">${stickers}</div>
        <p class="ow-lede">${timelineVideos.length} cuts across ${folders.length} chapters. Pick a chapter or scroll to scrub.</p>
        <div class="chips" role="group" aria-label="Jump to a chapter">${chipsHtml}</div>
      </div>
    </div>
    ${timelineVideos.length ? `<div class="tl">
      <div class="tl-pin">
        <div class="wrap tl-head">
          <div class="tl-head-info">
            <span class="tl-cat">${escapeHtml(groupOrder[0] || '')}</span>
            <p class="tl-blurb">${escapeHtml(blurbsMap[groupOrder[0]] || '')}</p>
          </div>
          <div class="tl-nav">
            <button type="button" class="tl-chap" data-chap="-1" aria-label="Previous chapter">&larr;</button>
            <span class="tl-count">01 / ${String(timelineVideos.length).padStart(2, '0')}</span>
            <button type="button" class="tl-chap" data-chap="1" aria-label="Next chapter">&rarr;</button>
          </div>
        </div>
        <div class="tl-stage">
          <ol class="tl-track">${clipsHtml}</ol>
          <div class="tl-playhead" aria-hidden="true"><span class="tl-tc">00:00:00:00</span></div>
        </div>
      </div>
    </div>` : '<p class="wrap empty-state">No videos configured.</p>'}
  </section>

  <section class="collab" id="collaborations" aria-labelledby="collab-title">
    <div class="jr-runway">
      <div class="jr-pin">
        <div class="wrap jr-head">
          <div class="collab-head">
            <p class="eyebrow">${escapeHtml(site.collabEyebrow)}</p>
            <h2 id="collab-title">${escapeHtml(site.collabTitle)}</h2>
          </div>
          <div class="jr-ctrl">
            <nav class="jr-nav" aria-label="Jump to career chapter">${journeyNavHtml}</nav>
            <div class="jr-arrows">
              <button type="button" class="tl-chap" data-jr-step="-1" aria-label="Previous panel">&larr;</button>
              <span class="jr-count">01 / ${String(journeyActs.length).padStart(2, '0')}</span>
              <button type="button" class="tl-chap" data-jr-step="1" aria-label="Next panel">&rarr;</button>
            </div>
          </div>
        </div>
        <div class="jr-stage">
          <div class="jr-track">${journeyWindowsHtml}</div>
        </div>
        <div class="wrap jr-foot">
          <div class="jr-progress" aria-hidden="true"><i></i></div>
        </div>
      </div>
    </div>
  </section>

  <section class="mc" id="motion-core" aria-label="Creative works hide and seek visual">
    <div class="wrap">
      <div class="mc-stage" role="button" tabindex="0" aria-label="Open revealed creative work">
        <canvas class="mc-canvas" aria-hidden="true"></canvas>
      </div>
    </div>
  </section>
${renderFooter({ ...data, videos, totalFolders: allFoldersCount, origin })}

  <dialog class="vw" aria-label="Clip viewer">
    <div class="vw-amb" aria-hidden="true"></div>
    <div class="vw-frame">
      <img alt="" />
      <iframe class="vw-yt" title="Video player" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" hidden></iframe>
      <video playsinline preload="auto" disablepictureinpicture hidden></video>
      <canvas aria-hidden="true"></canvas>
      <p class="vw-note" hidden></p>
      <div class="vw-btns">
        <button type="button" class="vw-btn vw-prev" aria-label="Previous clip">&larr;</button>
        <button type="button" class="vw-btn vw-next" aria-label="Next clip">&rarr;</button>
        <button type="button" class="vw-btn vw-snd" aria-pressed="true" hidden>Sound on</button>
        <button type="button" class="vw-btn vw-auto" aria-pressed="true" hidden>Autoplay on</button>
        <a class="vw-btn vw-drive" href="#" target="_blank" rel="noopener">Open &#8599;</a>
      </div>
    </div>
  </dialog>

  <div class="qn">
    <button class="qn-pill" type="button" aria-expanded="false" aria-controls="qn-card" aria-label="Open quick navigation">
      <span class="qn-ring" aria-hidden="true"><svg viewBox="0 0 20 20"><circle class="bg" cx="10" cy="10" r="8"/><circle class="fg" cx="10" cy="10" r="8"/></svg></span>
      <span class="qn-label" aria-live="polite"><span>${QN_SECTIONS[0][1]}</span></span>
      <span class="qn-dots" aria-hidden="true">${QN_SECTIONS.map((_, k) => `<i${k === 0 ? ' class="on"' : ''}></i>`).join('')}</span>
      <span class="qn-chev" aria-hidden="true">&#8963;</span>
    </button>
    <div class="qn-card" id="qn-card" role="group" aria-label="Quick navigation">
      <div class="qn-head">Jump to<button class="qn-x" type="button" aria-label="Close quick navigation">&times;</button></div>
      <nav class="qn-tiles" aria-label="Sections">
        ${QN_SECTIONS.map(([id, label], k) => `<a class="qn-tile${k === 0 ? ' on' : ''}" href="#${id}" data-sec="${id}" style="--k:${k}"><b>${String(k + 1).padStart(2, '0')}</b><span>${escapeHtml(label)}</span></a>`).join('')}
      </nav>
      <div class="qn-chips" role="group" aria-label="Jump to a category">
        ${folders.map((f, k) => `<button class="qn-chip" type="button" data-cat="${escapeHtml(f)}" style="--k:${k + QN_SECTIONS.length}">${escapeHtml(f)}</button>`).join('')}
      </div>
      <a class="qn-go" href="/about" style="text-decoration:none;display:grid;place-items:center">Read About Me &rarr;</a>
      <p class="qn-note">Esc closes this panel.</p>
    </div>
  </div>

  <script>
    document.documentElement.classList.add('js');
    const LIB = ${libJson};
    const FEATURED = ${featJson};
    const byId = new Map(LIB.map((v) => [v.id, v]));
    const srcCache = new Map();
    function srcFor(id) {
      if (!srcCache.has(id)) {
        srcCache.set(id, fetch('/api/src/' + encodeURIComponent(id)).then((r) => r.ok ? r.json() : { f: 'none' })
          .then((j) => (!j || !j.f || j.f === 'none') ? '' : '/media/' + encodeURIComponent(id) + '?f=' + encodeURIComponent(j.f))
          .catch(() => ''));
      }
      return srcCache.get(id);
    }
    function attach(v, then) {
      const id = v.dataset.id;
      if (!id || v.dataset.loaded) { if (then) then(); return; }
      v.dataset.loaded = '1';
      srcFor(id).then((u) => {
        if (!v.dataset.loaded || v.dataset.id !== id) return;
        v.src = u || ('/media/' + encodeURIComponent(id) + '?f=orig');
        if (then) then();
      });
    }
    const play = (v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    function _thumbUrl(v, w) {
      if (!v) return '';
      if (v.ytId) {
        if (v.ytId === 'E8V0jredeUs') return 'https://i.ytimg.com/vi/E8V0jredeUs/sddefault.jpg';
        if (!v.w && !v.sq) return 'https://i.ytimg.com/vi/' + encodeURIComponent(v.ytId) + '/oar2.jpg';
        return 'https://i.ytimg.com/vi/' + encodeURIComponent(v.ytId) + '/maxresdefault.jpg';
      }
      return '/thumb/' + encodeURIComponent(v.id) + (w ? '?w=' + w : '');
    }
    window._ytFb = function (im) {
      const yt = im.dataset && im.dataset.ytfb, id = im.dataset && im.dataset.fbid;
      const step = Number(im.dataset.fbstep || '0');
      if (!yt || step >= 3) { im.onerror = null; return; }
      im.dataset.fbstep = String(step + 1);
      if (step === 0) im.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(yt) + '/maxresdefault.jpg';
      else if (step === 1) im.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(yt) + '/sddefault.jpg';
      else if (id) im.src = '/thumb/' + encodeURIComponent(id) + '?w=960';
    };
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const CORE_LIST = ${coreJson};
    const REEL = ${reelJson};
    const pad2 = (n) => String(n).padStart(2, '0');
    // SMPTE-style timecode at 25 fps: HH:MM:SS:FF (or MM:SS:FF when short)
    function timecode(s, short) {
      s = Math.max(0, s || 0);
      const f = Math.floor((s % 1) * 25), t = Math.floor(s);
      const mm = pad2(Math.floor(t / 60) % 60) + ':' + pad2(t % 60) + ':' + pad2(f);
      return short ? mm : pad2(Math.floor(t / 3600)) + ':' + mm;
    }

    // ---------- ASCII renderer (WebGL): a video or image as live coloured characters, plus a lens and a scanline wipe ----------
    // lens = [x, y, r] in CSS px shows the real picture (or ASCII when invert = 1); wipe 0..1 renders the real picture top-down;
    // kick() fires a flash frame and a short tearing glitch (used on reel cuts)
    function Ascii(canvas, opt) {
      opt = opt || {};
      let gl = null;
      try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false }); } catch (e) {}
      if (!gl) return null;
      const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
      const FS = [
        '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
        'uniform sampler2D src;uniform sampler2D atlas;uniform vec2 res;uniform vec2 size;uniform vec2 focus;uniform vec3 bg;',
        'uniform float cell;uniform float glyphs;uniform vec3 lens;uniform float wipe;uniform float invert;uniform float flash;uniform float glitch;uniform float time;uniform float dpr;',
        'uniform sampler2D mask;uniform float useMask;uniform vec3 zm;uniform float bw;',
        'varying vec2 uv;',
        'vec2 cover(vec2 q){float sCov=max(res.x/size.x,res.y/size.y);float sCon=min(res.x/size.x,res.y/size.y);float mb=res.x<res.y?smoothstep(1.3,5.5,zm.z):0.;float s=mix(sCov,sCon,mb);vec2 off=(res-size*s)*focus;return clamp((q-off)/s/size,0.,1.);}',
        'float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}',
        'void main(){',
        ' vec2 px=uv*res;',
        ' if(glitch>.001){float n=hash(vec2(floor(px.y/(cell*2.)),floor(time*30.)));px.x+=(n-.5)*glitch*res.x*.16*step(.6,n);}',
        ' vec2 cc=(floor(px/cell)+.5)*cell;',
        ' vec3 col=texture2D(src,cover(cc)).rgb;',
        ' if(bw>.5) col=vec3(dot(col,vec3(.299,.587,.114)));',
        ' float L=pow(smoothstep(.02,.78,dot(col,vec3(.299,.587,.114))),.8);',
        ' float gi=floor(L*(glyphs-1.)+.5);',
        ' vec2 f=fract(px/cell);',
        ' float a=texture2D(atlas,vec2((gi+f.x)/glyphs,f.y)).r;',
        ' vec3 hue=col/max(max(col.r,max(col.g,col.b)),.08);',
        ' vec3 asc=mix(bg,mix(hue,vec3(1.),.22)*(.38+.72*L),a);',
        ' float d=distance(px,lens.xy);',
        ' float on=step(.5,lens.z);',
        ' float inL=(1.-smoothstep(lens.z-1.5*dpr,lens.z,d))*on;',
        ' float wy=wipe*(res.y+8.*dpr)-4.*dpr;',
        ' float base=1.-smoothstep(wy-2.*dpr,wy+2.*dpr,px.y);',
        ' float mk=0.;float ed=0.;',
        ' if(useMask>.5){vec2 mt=texture2D(mask,((px-zm.xy)/zm.z+zm.xy)/res).rg;mk=mt.r;ed=mt.g;}',
        ' float sel=abs(mk-inL);',
        ' float m=max(mix(max(base,sel),base*(1.-inL),invert),flash);',
        ' float ca=(glitch*10.+smoothstep(lens.z*.55,lens.z,d)*inL*5.)*dpr/res.x;',
        ' vec2 r=cover(px);',
        ' vec3 real=vec3(texture2D(src,r+vec2(ca,0.)).r,texture2D(src,r).g,texture2D(src,r-vec2(ca,0.)).b);',
        ' if(bw>.5) real=vec3(dot(real,vec3(.299,.587,.114)));',
        ' vec3 c=mix(asc,real,m);',
        ' vec3 lime=vec3(.83,.96,.4);',
        ' c=mix(c,lime,(1.-smoothstep(0.,1.6*dpr,abs(d-lens.z)))*on*.8);',
        ' c=mix(c,lime,(1.-smoothstep(0.,2.5*dpr,abs(px.y-wy)))*step(.001,wipe)*step(wipe,.999));',
        ' c=mix(c,lime,ed*.85*(1.-smoothstep(1.2,3.,zm.z)));',
        ' c+=(hash(px+fract(time)*97.)-.5)*.05;',
        ' gl_FragColor=vec4(c,1.);',
        '}'
      ].join('\\n');
      const mk = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const prog = gl.createProgram();
      gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('ascii shader', gl.getProgramInfoLog(prog)); return null; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = {};
      ['src', 'atlas', 'res', 'size', 'focus', 'bg', 'cell', 'glyphs', 'lens', 'wipe', 'invert', 'flash', 'glitch', 'time', 'dpr', 'mask', 'useMask', 'zm', 'bw'].forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });
      function tex(unit) {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        return t;
      }
      const tSrc = tex(0), tAtlas = tex(1), tMask = tex(2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      gl.uniform1i(U.src, 0);
      gl.uniform1i(U.atlas, 1);
      gl.uniform1i(U.mask, 2);
      let hasMask = false;
      // mask: a 2D canvas the size of this one; red = show the real picture, green = outline
      function setMask(c) {
        if (dead) return;
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, tMask);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        hasMask = true;
      }
      const RAMP = opt.ramp || ' .:-=+*cox%#@';
      gl.uniform1f(U.glyphs, RAMP.length);
      const focus = opt.focus || [0.5, 0.5], bgc = opt.bg || [0, 0, 0];
      gl.uniform2f(U.focus, focus[0], focus[1]);
      gl.uniform3f(U.bg, bgc[0], bgc[1], bgc[2]);
      let dpr = 1, cellPx = 8, g = 0, srcEl = null, sw = 0, sh = 0, kickAt = -1e9, dead = false;
      const st = { lens: [0, 0, 0], wipe: 0, invert: 0, zoom: [0, 0, 1], bw: opt.bw ? 1 : 0, focus: [...focus] };
      // glyph atlas: the ramp drawn once, white on black, one square per character
      function atlas(size) {
        const c = document.createElement('canvas');
        c.width = size * RAMP.length; c.height = size;
        const x = c.getContext('2d');
        x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = '700 ' + Math.round(size * 0.92) + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        for (let i = 0; i < RAMP.length; i++) x.fillText(RAMP[i], size * i + size / 2, size * 0.55);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, tAtlas);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      }
      function resize() {
        if (dead) return;
        dpr = Math.min(window.devicePixelRatio || 1, opt.maxDpr || 1.5);
        const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w; canvas.height = h;
          gl.clearColor(bgc[0], bgc[1], bgc[2], 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
        gl.viewport(0, 0, w, h);
        cellPx = (opt.cell ? opt.cell(canvas.clientWidth) : 8) * dpr;
        const ng = Math.max(8, Math.round(cellPx));
        if (ng !== g) { g = ng; atlas(g); }
        srcEl = null; // force a re-upload on the next draw
        if (opt.onResize) opt.onResize(canvas.width, canvas.height, dpr);
      }
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; canvas.classList.remove('on'); if (opt.onLost) opt.onLost(); });
      resize();
      new ResizeObserver(resize).observe(canvas);
      function draw(el, now, fresh) {
        if (dead || !el) return false;
        const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight;
        if (!w || !h) return false;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tSrc);
        if (fresh || el !== srcEl) {
          try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, el); } catch (e) { return false; }
          srcEl = el; sw = w; sh = h;
        }
        const k = now - kickAt;
        gl.uniform2f(U.res, canvas.width, canvas.height);
        gl.uniform2f(U.size, sw, sh);
        gl.uniform1f(U.cell, cellPx);
        gl.uniform1f(U.dpr, dpr);
        gl.uniform3f(U.lens, st.lens[0] * dpr, st.lens[1] * dpr, st.lens[2] * dpr);
        gl.uniform1f(U.wipe, st.wipe);
        gl.uniform1f(U.invert, st.invert);
        gl.uniform1f(U.flash, k >= 0 && k < 90 ? 1 : 0);
        gl.uniform1f(U.glitch, k >= 0 && k < 520 ? Math.pow(1 - k / 520, 2) : 0);
        gl.uniform1f(U.time, (now / 1000) % 1000);
        gl.uniform1f(U.useMask, hasMask ? 1 : 0);
        gl.uniform3f(U.zm, st.zoom[0], st.zoom[1], st.zoom[2]);
        gl.uniform2f(U.focus, st.focus[0], st.focus[1]);
        gl.uniform1f(U.bw, st.bw ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!canvas.classList.contains('on')) canvas.classList.add('on');
        return true;
      }
      return { draw, resize, st, setMask, kick: () => { kickAt = performance.now(); }, glitching: (now) => now - kickAt < 520 };
    }

    // ---------- Sparkle panels: intro morph + carousel re-morph ----------
    const spark = (function () {
      const STAR  = { tx: 73, ty: 157, tw: 4, rx: 125, ry1: 202, ry2: 206, bx: 72, by: 263, lx: 26, ly1: 216, ly2: 220 };
      const PANEL = { tx: 70, ty: 0,   tw: 8, rx: 148, ry1: 55,  ry2: 330, bx: 72, by: 420, lx: 0,  ly1: 90,  ly2: 365 };
      const f = (n) => n.toFixed(2);
      function shape(p) {
        return 'M' + f(p.tx) + ' ' + f(p.ty) + 'H' + f(p.tx + p.tw) +
          'A' + f(p.rx - p.tx - p.tw) + ' ' + f(p.ry1 - p.ty) + ' 0 0 0 ' + f(p.rx) + ' ' + f(p.ry1) +
          'V' + f(p.ry2) +
          'A' + f(p.rx - p.bx - p.tw) + ' ' + f(p.by - p.ry2) + ' 0 0 0 ' + f(p.bx + p.tw) + ' ' + f(p.by) +
          'H' + f(p.bx) +
          'A' + f(p.bx - p.lx) + ' ' + f(p.by - p.ly2) + ' 0 0 0 ' + f(p.lx) + ' ' + f(p.ly2) +
          'V' + f(p.ly1) +
          'A' + f(p.tx - p.lx) + ' ' + f(p.ly1 - p.ty) + ' 0 0 0 ' + f(p.tx) + ' ' + f(p.ty) + 'Z';
      }
      const lerp = (a, b, t) => a + (b - a) * t;
      const mix = (t) => { const o = {}; for (const k in STAR) o[k] = lerp(STAR[k], PANEL[k], t); return o; };
      const ease = (t) => 1 - Math.pow(1 - t, 4);
      const clamp01 = (t) => Math.min(1, Math.max(0, t));
      const paths = [0, 1, 2].map((i) => document.querySelector('#spark-' + i + ' path'));
      const panels = [0, 1, 2].map((i) => document.querySelector('.spark-panel[data-slot="' + i + '"]'));
      if (paths.some((p) => !p) || panels.some((p) => !p)) return null;

      function intro(done) {
        const c = panels[1].getBoundingClientRect();
        const dx = panels.map((p) => { const r = p.getBoundingClientRect(); return (c.left + c.width / 2) - (r.left + r.width / 2); });
        const POP = 380, MORPH = 900, SPREAD = 760, SPREAD_AT = 520;
        const t0 = performance.now();
        (function frame(now) {
          const e = now - t0;
          const pop = ease(clamp01(e / POP));
          const d = shape(mix(ease(clamp01((e - POP * 0.6) / MORPH))));
          const spread = ease(clamp01((e - SPREAD_AT) / SPREAD));
          for (let i = 0; i < 3; i++) {
            paths[i].setAttribute('d', d);
            panels[i].style.transform = 'translateX(' + f(dx[i] * (1 - spread)) + 'px) scale(' + f(lerp(0.2, 1, pop)) + ')';
            panels[i].style.zIndex = i === 1 ? 2 : 1;
          }
          if (e < POP * 0.6 + MORPH || e < SPREAD_AT + SPREAD) requestAnimationFrame(frame);
          else { panels.forEach((p) => { p.style.transform = ''; p.style.willChange = 'auto'; }); done(); }
        })(t0);
      }

      // Shrink each panel back into a sparkle, swap its clip, burst back out (staggered)
      function remorph(swap) {
        const OUT = 200, IN = 420, STAGGER = 70;
        const t0 = performance.now();
        const swapped = [false, false, false];
        (function frame(now) {
          let running = false;
          for (let i = 0; i < 3; i++) {
            const e = now - t0 - i * STAGGER;
            let t;
            if (e < 0) { t = 1; running = true; }
            else if (e < OUT) { t = 1 - ease(e / OUT); running = true; }
            else {
              if (!swapped[i]) { swapped[i] = true; swap(i); }
              const k = (e - OUT) / IN;
              t = k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 4.2) * 1 : 1;
              t = Math.min(1.06, Math.max(0, t));
              if (k < 1) running = true; else t = 1;
            }
            paths[i].setAttribute('d', shape(mix(Math.min(1, t))));
            panels[i].style.transform = 'scale(' + f(0.86 + 0.14 * Math.min(1.06, t)) + ')';
          }
          if (running) requestAnimationFrame(frame);
          else panels.forEach((p) => { p.style.transform = ''; });
        })(t0);
      }
      return { intro, remorph, panels };
    })();

    // ---------- Hero carousel ----------
    (function carousel() {
      if (!spark) return;
      let index = 0;
      const count = document.querySelector('.fx-count');
      const bar = document.querySelector('.fx-track i');
      const pad = (n) => String(n).padStart(2, '0');
      function fill(slot) {
        const id = FEATURED[(index + slot) % FEATURED.length];
        const v = byId.get(id);
        const p = spark.panels[slot];
        const im = p.querySelector('img.spark-img');
        if (im) {
          delete im.dataset.fbstep;
          im.dataset.ytfb = v && v.ytId ? v.ytId : '';
          im.dataset.fbid = id;
          im.onerror = v && v.ytId ? function () { window._ytFb(this); } : null;
          im.src = _thumbUrl(v || { id }, 960);
        }
        p.style.setProperty('--ar', (v && v.aspect) || '9 / 16');
        p.style.setProperty('--arn', String((v && v.ar) || 0.5625));
        if (v && v.bw) p.setAttribute('data-bw', '1');
        else p.removeAttribute('data-bw');
        p.setAttribute('aria-label', 'Play ' + (v ? v.n : 'cut'));
        p.dataset.id = id;
      }
      spark.panels.forEach((p, slot) => { p.dataset.id = FEATURED[slot % FEATURED.length]; });
      document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
        index = (index + Number(b.dataset.step) + FEATURED.length) % FEATURED.length;
        if (count) count.textContent = pad(index + 1) + ' / ' + pad(FEATURED.length);
        if (bar) bar.style.width = ((index + 1) / FEATURED.length * 100).toFixed(2) + '%';
        spark.remorph(fill);
      }));
      spark.panels.forEach((p) => p.addEventListener('click', () => openClip(p.dataset.id)));
    })();

    function openClip(id) { if (viewer) viewer.open(id); }

    // ---------- Curved screen (WebGL): bends + lights the frame edges, same shader as the embed player ----------
    function Curved(canvas) {
      let gl = null;
      try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false }); } catch (e) {}
      if (!gl) return null;
      const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
      const FS = [
        '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
        'uniform sampler2D t;uniform vec2 res;uniform vec2 vid;uniform float E;varying vec2 uv;',
        'const float TH=1.40;',
        'void main(){',
        ' vec2 px=uv*res;float x=px.x;float R=E/sin(TH);float ang=0.;',
        ' if(x<E){ang=asin(min((E-x)/R,1.));x=E-R*ang;}',
        ' else if(x>res.x-E){ang=asin(min((x-(res.x-E))/R,1.));x=res.x-E+R*ang;}',
        ' float s=max(res.x/vid.x,res.y/vid.y);vec2 off=(res-vid*s)*.5;',
        ' vec2 st=clamp((vec2(x,px.y)-off)/s/vid,0.,1.);',
        ' vec3 c=texture2D(t,st).rgb;',
        ' float a=ang/TH;',
        ' c=c*(1.-.18*a)+.18*a;',
        ' float q=(a-.42)/.20;float spec=a>0.?exp(-q*q)*.30:0.;',
        ' float fall=smoothstep(.55,1.,a)*.28;',
        ' c=c*(1.-fall)+spec;',
        ' gl_FragColor=vec4(c,1.);',
        '}'
      ].join('\\n');
      const mk = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const prog = gl.createProgram();
      gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const uRes = gl.getUniformLocation(prog, 'res'), uVid = gl.getUniformLocation(prog, 'vid'), uE = gl.getUniformLocation(prog, 'E');
      let last = null, lw = 0, lh = 0, dead = false;
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; }, { once: true });
      function draw(el, fresh) {
        if (dead || !el) return false;
        const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight;
        if (!w || !h) return false;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cw = Math.max(1, Math.round(canvas.clientWidth * dpr)), ch = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; gl.viewport(0, 0, cw, ch); fresh = true; }
        if (fresh || el !== last) {
          try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, el); } catch (e) { return false; }
          last = el; lw = w; lh = h;
        }
        gl.uniform2f(uRes, cw, ch);
        gl.uniform2f(uVid, lw, lh);
        gl.uniform1f(uE, cw * 0.075);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        return true;
      }
      return { draw };
    }

    // ---------- Viewer: fast frameless HTML5 stream first (no YT channel chrome), seamless youtube-nocookie fallback ----------
    const viewer = (function () {
      const d = document.querySelector('.vw');
      if (!d || !LIB.length) return null;
      const amb = d.querySelector('.vw-amb'), frame = d.querySelector('.vw-frame');
      const img = frame.querySelector('img'), ytFrame = frame.querySelector('iframe.vw-yt'), video = frame.querySelector('video'), canvas = frame.querySelector('canvas'), note = frame.querySelector('.vw-note');
      const sndBtn = d.querySelector('.vw-snd'), autoBtn = d.querySelector('.vw-auto'), drive = d.querySelector('.vw-drive');
      const prevBtn = d.querySelector('.vw-prev'), nextBtn = d.querySelector('.vw-next');
      if (canvas) canvas.remove();
      let i = 0, ar = 9 / 16, mode = 'video', reqSeq = 0;

      function fit() {
        const pad = window.innerWidth < 640 ? 20 : 64;
        const mw = window.innerWidth - pad, mh = window.innerHeight - pad;
        const w = Math.min(mw, mh * ar), h = w / ar;
        frame.style.width = Math.round(w) + 'px';
        frame.style.height = Math.round(h) + 'px';
      }
      window.addEventListener('resize', () => { if (d.open) fit(); });

      function showYt(v) {
        if (!v || !v.ytId) return false;
        mode = 'yt';
        video.pause(); video.removeAttribute('src'); video.hidden = true;
        sndBtn.hidden = true; autoBtn.hidden = true;
        ytFrame.hidden = false;
        ytFrame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.ytId) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3';
        return true;
      }

      video.addEventListener('loadedmetadata', () => {
        if (mode === 'video' && video.videoWidth && video.videoHeight) { ar = video.videoWidth / video.videoHeight; fit(); }
      });
      video.addEventListener('error', () => {
        if (mode !== 'video' || !video.getAttribute('src')) return;
        const v = LIB[i];
        if (showYt(v)) return;
        note.hidden = false;
        note.innerHTML = 'This clip will not play here. <a href="' + esc(v.u || '#') + '" target="_blank" rel="noopener">Open clip</a>';
      });

      function load(k) {
        const mySeq = ++reqSeq;
        i = (k + LIB.length) % LIB.length;
        const v = LIB[i];
        d.setAttribute('aria-label', v.n);
        drive.href = v.u || '#';
        drive.textContent = 'Open \u2197';
        drive.hidden = !v.u;
        frame.classList.toggle('is-bw', Boolean(v.bw));
        const poster = _thumbUrl(v, v.w ? 1280 : 960);
        amb.style.backgroundImage = "url('" + poster + "')";
        img.src = poster;
        ar = v.ar || (v.w ? 16 / 9 : 9 / 16);
        fit();
        note.hidden = true;
        if (!v.id.startsWith('yt-')) {
          mode = 'video';
          ytFrame.src = 'about:blank'; ytFrame.hidden = true;
          sndBtn.hidden = true; autoBtn.hidden = true;
          video.hidden = false;
          video.controls = true;
          srcFor(v.id).then((u) => {
            if (!d.open || mySeq !== reqSeq) return;
            if (!u && showYt(v)) return;
            video.src = u || ('/media/' + encodeURIComponent(v.id));
            video.play().catch(() => {});
          });
        } else {
          showYt(v);
        }
      }
      function open(id) {
        const k = LIB.findIndex((v) => v.id === id);
        if (k < 0) return;
        if (heroCtrl) heroCtrl.pause();
        if (!d.open) d.showModal();
        frame.style.animation = 'none'; void frame.offsetWidth; frame.style.animation = '';
        load(k);
      }
      d.addEventListener('close', () => {
        reqSeq++;
        ytFrame.src = 'about:blank';
        video.pause(); video.removeAttribute('src'); video.load();
        if (heroCtrl) heroCtrl.resume();
      });
      d.addEventListener('click', (e) => { if (!frame.contains(e.target)) d.close(); });
      if (prevBtn) prevBtn.addEventListener('click', () => load(i - 1));
      if (nextBtn) nextBtn.addEventListener('click', () => load(i + 1));
      d.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { load(i - 1); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { load(i + 1); e.preventDefault(); }
      });
      return { open };
    })();

    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => openClip(b.dataset.open)));

    // ---------- Motion Core: 4-clip coded Hide & Seek WebGL field (zero text, contain fit on mobile) ----------
    (function motionCore() {
      const stage = document.querySelector('.mc-stage');
      const canvas = stage && stage.querySelector('.mc-canvas');
      if (!stage || !canvas || !CORE_LIST.length) return;

      let gl = null;
      try { gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false }); } catch (e) {}
      if (!gl) { canvas.remove(); return; }

      const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
      const FS = [
        '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
        'uniform sampler2D t0,t1,t2,t3;',
        'uniform vec2 res,s0,s1,s2,s3;',
        'uniform vec3 p0,p1,p2,p3,cur;',
        'uniform vec4 bwMask;',
        'uniform float time,dpr,curId;',
        'varying vec2 uv;',
        'vec2 fit(vec2 q,vec2 sz,out float inside){float s=res.x<res.y?min(res.x/sz.x,res.y/sz.y):max(res.x/sz.x,res.y/sz.y);vec2 off=(res-sz*s)*.5;vec2 p=(q-off)/s/sz;inside=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);return clamp(p,0.,1.);}',
        'vec3 sampleClip(sampler2D t,vec2 q,vec2 sz,float bw){float ins=1.;vec3 c=texture2D(t,fit(q,sz,ins)).rgb;if(bw>.5)c=vec3(dot(c,vec3(.299,.587,.114)));return mix(vec3(.043,.039,.035),c,ins);}',
        'float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}',
        'float meta(vec2 px,vec3 b){vec2 d=(px-b.xy)/max(b.z,1.);float r2=dot(d,d);return r2>9.?0.:exp(-r2*1.45);}',
        'void main(){',
        ' vec2 px=uv*res;',
        ' vec3 c0=sampleClip(t0,px,s0,bwMask.x);',
        ' vec3 c1=sampleClip(t1,px,s1,bwMask.y);',
        ' vec3 c2=sampleClip(t2,px,s2,bwMask.z);',
        ' vec3 c3=sampleClip(t3,px,s3,bwMask.w);',
        ' float f0=meta(px,p0),f1=meta(px,p1),f2=meta(px,p2),f3=meta(px,p3),fc=meta(px,cur);',
        ' if(curId<.5) f0=max(f0,fc); else if(curId<1.5) f1=max(f1,fc); else if(curId<2.5) f2=max(f2,fc); else f3=max(f3,fc);',
        ' float sum=f0+f1+f2+f3;',
        ' float mx=max(max(f0,f1),max(f2,f3));',
        ' float cell=9.*dpr;',
        ' vec2 gp=floor(px/cell);',
        ' vec2 gf=fract(px/cell)-.5;',
        ' vec3 baseSample=sampleClip(t0,(gp+.5)*cell,s0,bwMask.x);',
        ' float lum=dot(baseSample,vec3(.299,.587,.114));',
        ' float dotMask=1.-smoothstep(lum*.48,lum*.48+.12,length(gf));',
        ' float scan=.9+.1*sin(px.y/(2.2*dpr)+time*3.);',
        ' vec3 coded=mix(vec3(.043,.039,.035),vec3(.22,.25,.14)*(.35+lum),dotMask*.65)*scan;',
        ' float k0=pow(f0+.0001,4.),k1=pow(f1+.0001,4.),k2=pow(f2+.0001,4.),k3=pow(f3+.0001,4.);',
        ' vec3 clip=(c0*k0+c1*k1+c2*k2+c3*k3)/(k0+k1+k2+k3);',
        ' float reveal=smoothstep(.42,.48,mx);',
        ' float rim=smoothstep(.16,.0,abs(mx-.45))*step(.02,sum);',
        ' vec3 col=mix(coded,clip,reveal);',
        ' col=mix(col,vec3(.83,.96,.4),rim*.85);',
        ' col+=(hash(px+fract(time)*71.)-.5)*.025;',
        ' gl_FragColor=vec4(col,1.);',
        '}'
      ].join('\\n');

      const mk = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const prog = gl.createProgram();
      gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('mc shader', gl.getProgramInfoLog(prog)); canvas.remove(); return; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const U = {};
      ['t0', 't1', 't2', 't3', 'res', 's0', 's1', 's2', 's3', 'p0', 'p1', 'p2', 'p3', 'cur', 'bwMask', 'time', 'dpr', 'curId'].forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });

      const texs = [];
      for (let k = 0; k < 4; k++) {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + k);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([11, 10, 9, 255]));
        gl.uniform1i(U['t' + k], k);
        texs.push(t);
      }

      const posters = [null, null, null, null];
      let postersLoaded = false;
      function ensurePosters() {
        if (postersLoaded) return;
        postersLoaded = true;
        CORE_LIST.slice(0, 4).forEach((c, k) => {
          const im = new Image();
          im.src = '/thumb/' + encodeURIComponent(c.id) + '?w=1280';
          posters[k] = im;
        });
      }
      const lastSrc = [null, null, null, null], sizes = [[16, 9], [4, 3], [4, 5], [16, 9]];
      const bwVec = [0, 1, 2, 3].map((k) => (CORE_LIST[k % CORE_LIST.length]?.bw ? 1 : 0));

      let dpr = 1, visible = false, raf = 0, dead = false;
      function resize() {
        if (dead) return;
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      }
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; canvas.classList.remove('on'); });
      resize();
      new ResizeObserver(resize).observe(canvas);

      const mouse = { x: 0, y: 0, r: 0, tx: 0, ty: 0, on: false, id: 0 };
      stage.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = stage.getBoundingClientRect();
        mouse.tx = e.clientX - r.left;
        mouse.ty = e.clientY - r.top;
        mouse.on = true;
      });
      stage.addEventListener('pointerleave', () => { mouse.on = false; });

      function blobs(t, W, H) {
        const m = Math.min(W, H);
        return [
          [W * (0.26 + 0.19 * Math.sin(t * 0.43)), H * (0.36 + 0.24 * Math.cos(t * 0.37)), m * (0.14 + 0.17 * (0.5 + 0.5 * Math.sin(t * 0.61)))],
          [W * (0.72 + 0.18 * Math.cos(t * 0.39 + 1.4)), H * (0.38 + 0.26 * Math.sin(t * 0.48 + 0.8)), m * (0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 0.55 + 1.6)))],
          [W * (0.36 + 0.24 * Math.sin(t * 0.51 + 2.6)), H * (0.68 + 0.20 * Math.cos(t * 0.41 + 2.1)), m * (0.13 + 0.17 * (0.5 + 0.5 * Math.sin(t * 0.67 + 3.1)))],
          [W * (0.64 + 0.22 * Math.cos(t * 0.46 + 4.1)), H * (0.62 + 0.24 * Math.sin(t * 0.36 + 3.5)), m * (0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 0.59 + 4.7)))],
        ];
      }

      function upload(k) {
        const im = posters[k % posters.length];
        if (!im || !im.complete || !im.naturalWidth || im === lastSrc[k]) return;
        gl.activeTexture(gl.TEXTURE0 + k);
        gl.bindTexture(gl.TEXTURE_2D, texs[k]);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); } catch (e) { return; }
        lastSrc[k] = im;
        sizes[k] = [im.naturalWidth, im.naturalHeight];
      }

      let curBlobs = [];
      function frame(now) {
        raf = 0;
        if (!visible || dead) return;
        const t = now / 1000;
        const W = canvas.clientWidth, H = canvas.clientHeight;
        for (let k = 0; k < 4; k++) upload(k);
        curBlobs = blobs(t, W, H);
        if (!mouse.on) {
          mouse.tx = W * (0.5 + 0.3 * Math.sin(t * 0.53));
          mouse.ty = H * (0.5 + 0.28 * Math.cos(t * 0.41));
        }
        const tr = Math.min(W, H) * (mouse.on ? 0.24 : 0.18);
        if (!mouse.r) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
        mouse.x += (mouse.tx - mouse.x) * 0.13;
        mouse.y += (mouse.ty - mouse.y) * 0.13;
        mouse.r += (tr - mouse.r) * 0.1;
        mouse.id = Math.floor(t / 4.2) % 4;

        gl.uniform2f(U.res, canvas.width, canvas.height);
        for (let k = 0; k < 4; k++) {
          const b = curBlobs[k], s = sizes[k];
          gl.uniform2f(U['s' + k], s[0], s[1]);
          gl.uniform3f(U['p' + k], b[0] * dpr, b[1] * dpr, b[2] * dpr);
        }
        gl.uniform3f(U.cur, mouse.x * dpr, mouse.y * dpr, mouse.r * dpr);
        gl.uniform4f(U.bwMask, bwVec[0], bwVec[1], bwVec[2], bwVec[3]);
        gl.uniform1f(U.curId, mouse.id);
        gl.uniform1f(U.time, t % 1000);
        gl.uniform1f(U.dpr, dpr);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!canvas.classList.contains('on')) canvas.classList.add('on');
        raf = requestAnimationFrame(frame);
      }

      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) { ensurePosters(); if (!raf) raf = requestAnimationFrame(frame); }
      }, { rootMargin: '500px 0px', threshold: 0.01 }).observe(stage);

      function hitClip(x, y) {
        let best = mouse.id, bestF = 0;
        const evalF = (bx, by, br) => {
          const dx = (x - bx) / Math.max(br, 1), dy = (y - by) / Math.max(br, 1);
          const r2 = dx * dx + dy * dy;
          return r2 > 9 ? 0 : Math.exp(-r2 * 1.45);
        };
        bestF = evalF(mouse.x, mouse.y, mouse.r);
        curBlobs.forEach((b, k) => {
          const f = evalF(b[0], b[1], b[2]);
          if (f > bestF) { bestF = f; best = k; }
        });
        return CORE_LIST[best % CORE_LIST.length].id;
      }

      stage.addEventListener('click', (e) => {
        const r = stage.getBoundingClientRect();
        openClip(hitClip(e.clientX - r.left, e.clientY - r.top));
      });
      stage.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openClip(CORE_LIST[mouse.id % CORE_LIST.length].id); }
      });
    })();

    // ---------- Hero reel: 60fps GPU WebGL ASCII + MANSIB MAZUMDER cutout + push-through-the-I + centered B&W Bugh ----------
    const heroCtrl = (function heroReel() {
      const hero = document.querySelector('.fx-hero');
      const canvas = hero && hero.querySelector('.fx-ascii');
      const vids = hero ? [...hero.querySelectorAll('.fx-bg')] : [];
      const shotBtns = [...document.querySelectorAll('[data-reel-idx]')];
      if (!canvas || vids.length < 2 || !REEL.length) return null;
      const runway = hero.closest('.hz'), inner = hero.querySelector('.fx-inner');
      let maskDirty = true, zoomAt = [0, 0];
      const gfx = Ascii(canvas, {
        focus: [0.5, 0.5], bg: [0.07, 0.05, 0.04], maxDpr: 1.25, bw: Boolean(REEL[0].bw),
        cell: (w) => Math.max(7, Math.min(12, w / 150)),
        onLost: () => { canvas.hidden = true; document.documentElement.classList.add('no-gl'); },
        onResize: () => { maskDirty = true; },
      });
      if (!gfx) { canvas.hidden = true; document.documentElement.classList.add('no-gl'); }
      const maskC = document.createElement('canvas');
      function drawMask() {
        maskDirty = false;
        const W = canvas.width, H = canvas.height;
        if (!W || !H || !gfx) return;
        maskC.width = W; maskC.height = H;
        const x = maskC.getContext('2d');
        x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        const narrow = W / H < 0.85;
        const lines = ['MANSIB', 'MAZUMDER'];
        const fam = '"Archivo", "Arial Black", system-ui, sans-serif';
        x.font = '900 100px ' + fam;
        const widest = Math.max.apply(null, lines.map((l) => x.measureText(l).width));
        const CAP = 0.72;
        let F = 100 * W * (narrow ? 0.88 : 0.84) / widest;
        F = Math.min(F, H * (narrow ? 0.165 : 0.25) / CAP);
        x.font = '900 ' + F.toFixed(1) + 'px ' + fam;
        x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        const lh = F * 0.9, cy = H * (narrow ? 0.37 : 0.42), top = cy - (lines.length - 1) * lh / 2;
        const base = (k) => top + k * lh + F * CAP / 2;
        x.fillStyle = 'rgb(255,0,0)';
        lines.forEach((l, k) => x.fillText(l, W / 2, base(k)));
        x.globalCompositeOperation = 'lighter';
        x.strokeStyle = 'rgb(0,255,0)'; x.lineWidth = Math.max(1.5, W / 800);
        lines.forEach((l, k) => x.strokeText(l, W / 2, base(k)));
        x.globalCompositeOperation = 'source-over';
        const li = 0, line = lines[li], at = line.indexOf('I');
        const left = W / 2 - x.measureText(line).width / 2;
        zoomAt = [left + x.measureText(line.slice(0, at)).width + x.measureText('I').width / 2, base(li) - F * CAP / 2];
        gfx.setMask(maskC);
      }
      if (document.fonts && document.fonts.load) document.fonts.load('900 100px "Archivo"').then(() => { maskDirty = true; }, () => {});
      const SHOT = 8000, LEAD = 2600;
      let idx = 0, active = vids[0], spare = vids[1], shotAt = 0, pending = false, visible = true, started = false, modalPaused = false, raf = 0, lastT = -1;
      const posters = REEL.map((r) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.src = '/thumb/' + encodeURIComponent(r.id) + '?w=1280';
        return im;
      });
      const lens = { x: 0, y: 0, r: 0, tx: 0, ty: 0, mouse: false };
      hero.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = hero.getBoundingClientRect();
        lens.tx = e.clientX - r.left; lens.ty = e.clientY - r.top; lens.mouse = true;
      });
      hero.addEventListener('pointerleave', () => { lens.mouse = false; });

      function syncShotUi(k) {
        const r = REEL[k];
        if (gfx) gfx.st.bw = r && r.bw ? 1 : 0;
        active.classList.toggle('is-bw', Boolean(r && r.bw));
        shotBtns.forEach((b, j) => b.classList.toggle('on', j === k));
      }
      function prime(targetIdx) {
        if (REEL.length < 2) return;
        const n = typeof targetIdx === 'number' ? targetIdx : (idx + 1) % REEL.length;
        if (spare.dataset.id === REEL[n].id) return;
        spare.dataset.id = REEL[n].id;
        delete spare.dataset.loaded;
        spare.removeAttribute('src');
        spare.load();
        attach(spare, () => play(spare));
      }
      function cut(targetIdx) {
        if (REEL.length < 2) return;
        const nextIdx = typeof targetIdx === 'number' ? (targetIdx + REEL.length) % REEL.length : (idx + 1) % REEL.length;
        if (nextIdx === idx) return;
        prime(nextIdx);
        if (typeof targetIdx !== 'number' && spare.readyState < 3) { pending = true; return; }
        pending = false;
        const old = active;
        active = spare; spare = old;
        active.classList.add('on'); old.classList.remove('on');
        old.pause();
        idx = nextIdx;
        shotAt = performance.now(); lastT = -1;
        syncShotUi(idx);
        if (gfx) gfx.kick();
        if (active.readyState < 3) attach(active, () => play(active));
        else play(active);
      }
      shotBtns.forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        started = true;
        cut(Number(b.dataset.reelIdx));
      }));
      hero.addEventListener('click', (e) => {
        if (e.target.closest('a, button, .fx-foot')) return;
        started = true;
        cut();
      });

      function frame(now) {
        raf = 0;
        if (!visible || modalPaused) return;
        const ready = active.readyState >= 3 && active.videoWidth > 0 && active.currentTime > 0.15 && !active.paused;
        let p = 0;
        if (runway) {
          const r = runway.getBoundingClientRect(), run = r.height - window.innerHeight;
          p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
        }
        if (inner) {
          const o = Math.max(0, 1 - p * 3.2);
          inner.style.opacity = o.toFixed(3);
          inner.style.transform = p > 0 ? 'translateY(' + (-p * 90).toFixed(1) + 'px)' : '';
          inner.style.visibility = o < 0.01 ? 'hidden' : '';
        }
        if (gfx) {
          if (maskDirty) drawMask();
          gfx.st.zoom = [zoomAt[0], zoomAt[1], Math.pow(90, Math.pow(Math.min(1, p / 0.92), 2.4))];
          const W = canvas.clientWidth, H = canvas.clientHeight;
          if (!lens.mouse) {
            const t = now / 1000, narrow = W < 640;
            lens.tx = W * ((narrow ? 0.5 : 0.42) + Math.sin(t * 0.31) * (narrow ? 0.28 : 0.17));
            lens.ty = narrow ? 150 + Math.cos(t * 0.23) * 22 : H * (0.34 + Math.cos(t * 0.23) * 0.1);
          }
          const tr = Math.max(80, Math.min(170, W * 0.1)) * (lens.mouse ? 1.15 : 1) * Math.max(0, 1 - p * 5);
          if (!lens.r) { lens.x = lens.tx; lens.y = lens.ty; }
          lens.x += (lens.tx - lens.x) * 0.12;
          lens.y += (lens.ty - lens.y) * 0.12;
          lens.r += (tr - lens.r) * 0.08;
          gfx.st.lens = [lens.x, lens.y, lens.r];
          const curPoster = posters[idx] && posters[idx].complete && posters[idx].naturalWidth ? posters[idx] : posters[0];
          const fresh = ready && active.currentTime !== lastT;
          gfx.draw(ready ? active : curPoster, now, fresh);
          if (ready) lastT = active.currentTime;
        }
        if (ready) {
          if (!shotAt) shotAt = now;
          if (started && now - shotAt > SHOT - LEAD) prime();
          if (started && (pending || now - shotAt > SHOT)) cut();
        }
        raf = requestAnimationFrame(frame);
      }
      function go() { if (started && visible && !modalPaused) attach(active, () => play(active)); }
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !modalPaused) { go(); if (!raf) raf = requestAnimationFrame(frame); }
        else { active.pause(); spare.pause(); }
      }).observe(runway || hero);
      setTimeout(() => { started = true; go(); }, 250);
      return {
        pause() { modalPaused = true; active.pause(); spare.pause(); },
        resume() { modalPaused = false; if (visible) { go(); if (!raf) raf = requestAnimationFrame(frame); } },
      };
    })();

    // Featured: the sparkles burst into panels the first time the section comes into view
    (function featured() {
      const feat = document.querySelector('.feat');
      if (!feat) return;
      let sparked = false;
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !sparked && e.intersectionRatio >= 0.3) {
          sparked = true;
          feat.classList.add('sparked');
          if (spark) spark.intro(() => {});
        }
      }, { threshold: [0, 0.3] }).observe(feat);
    })();
    // ---------- MY WORK reveal ----------
    (function works() {
      const ow = document.querySelector('.ow');
      if (ow) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { ow.classList.add('in'); o.disconnect(); } }, { threshold: 0.25 }).observe(ow);
    })();

    // ---------- Collaborations journey: pinned horizontal scroll across 4 full-stage panels ----------
    (function journeyActs() {
      const runway = document.querySelector('.jr-runway');
      const pin = runway && runway.querySelector('.jr-pin');
      const track = runway && runway.querySelector('.jr-track');
      const panels = runway ? [...runway.querySelectorAll('.jr-panel')] : [];
      const pills = [...document.querySelectorAll('[data-jr-go]')];
      const countEl = runway && runway.querySelector('.jr-count');
      const progBar = runway && runway.querySelector('.jr-progress i');
      const prevBtn = runway && runway.querySelector('[data-jr-step="-1"]');
      const nextBtn = runway && runway.querySelector('[data-jr-step="1"]');
      if (!runway || !pin || !track || !panels.length) return;

      const wide = matchMedia('(min-width: 768px)');
      let pinned = wide.matches, centers = [], startX = 0, span = 1, vw = 0, active = -1, visible = false, raf = 0;

      function measure() {
        pinned = wide.matches;
        vw = pin.clientWidth;
        centers = panels.map((p) => p.offsetLeft + p.offsetWidth / 2);
        startX = centers[0] - vw / 2;
        const endX = centers[panels.length - 1] - vw / 2;
        span = Math.max(1, endX - startX);
        runway.style.height = pinned ? Math.round(span + window.innerHeight) + 'px' : '';
        if (!pinned) track.style.transform = '';
      }
      new ResizeObserver(measure).observe(track);
      window.addEventListener('resize', measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

      function setActive(k) {
        if (k === active) return;
        active = k;
        panels.forEach((p, j) => p.classList.toggle('on', j === k));
        pills.forEach((pl, j) => pl.classList.toggle('on', j === k));
        if (countEl) countEl.textContent = pad2(k + 1) + ' / ' + pad2(panels.length);
        if (prevBtn) prevBtn.disabled = k <= 0;
        if (nextBtn) nextBtn.disabled = k >= panels.length - 1;
      }

      function frame() {
        raf = 0;
        if (!visible) return;
        let center, p = 0;
        if (pinned) {
          const r = runway.getBoundingClientRect(), run = r.height - window.innerHeight;
          p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
          const tx = startX + p * span;
          track.style.transform = 'translate3d(' + (-tx).toFixed(1) + 'px,0,0)';
          center = tx + vw / 2;
          if (progBar) progBar.style.width = (p * 100).toFixed(2) + '%';
        } else {
          center = track.scrollLeft + track.clientWidth / 2;
        }
        let best = 0, bd = Infinity;
        for (let j = 0; j < centers.length; j++) {
          const d = Math.abs(centers[j] - center);
          if (d < bd) { bd = d; best = j; }
        }
        setActive(best);
        raf = requestAnimationFrame(frame);
      }

      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) { measure(); if (!raf) raf = requestAnimationFrame(frame); }
      }).observe(runway);

      function jumpTo(k) {
        k = Math.max(0, Math.min(panels.length - 1, k));
        measure();
        if (pinned) {
          const run = runway.offsetHeight - window.innerHeight;
          const p = Math.min(1, Math.max(0, (centers[k] - vw / 2 - startX) / span));
          window.scrollTo({ top: runway.getBoundingClientRect().top + window.scrollY + p * run + 2, behavior: 'smooth' });
        } else {
          track.scrollTo({ left: centers[k] - track.clientWidth / 2, behavior: 'smooth' });
        }
      }

      pills.forEach((b) => b.addEventListener('click', () => jumpTo(Number(b.dataset.jrGo))));
      if (prevBtn) prevBtn.addEventListener('click', () => jumpTo((active < 0 ? 0 : active) - 1));
      if (nextBtn) nextBtn.addEventListener('click', () => jumpTo((active < 0 ? 0 : active) + 1));

      panels.forEach((panel) => {
        panel.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const r = panel.getBoundingClientRect();
          panel.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
          panel.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
        });
      });

      measure();
      setActive(0);
    })();

    // ---------- Timeline: the picks as clips on an edit, in chapters; scrolling scrubs them under a fixed playhead ----------
    // desktop: the section pins and vertical scroll pans the track; phones: the track swipes natively.
    // Chapters scrub visually via crisp thumbnails and open full YouTube cuts in the viewer modal on click.
    const timeline = (function () {
      const tl = document.querySelector('.tl');
      if (!tl) return null;
      const pin = tl.querySelector('.tl-pin'), track = tl.querySelector('.tl-track');
      const clips = [...tl.querySelectorAll('.tl-clip')];
      const catEl = tl.querySelector('.tl-cat'), blurbEl = tl.querySelector('.tl-blurb'), countEl = tl.querySelector('.tl-count'), tcEl = tl.querySelector('.tl-tc');
      const prevChap = tl.querySelector('[data-chap="-1"]'), nextChap = tl.querySelector('[data-chap="1"]');
      const chips = [...document.querySelectorAll('.chip[data-jump]')];
      const blurbs = ${JSON.stringify(blurbsMap).replace(/</g, '\\u003c')};
      const chapters = chips.map((ch) => ch.dataset.jump);
      if (!clips.length) return null;
      const wide = matchMedia('(min-width: 768px)');
      let pinned = wide.matches, centers = [], trackW = 0, vw = 0, active = -1, raf = 0, visible = false, lastY = window.scrollY, skew = 0, lastTc = '';
      function measure() {
        pinned = wide.matches;
        vw = pin.clientWidth;
        trackW = track.scrollWidth;
        centers = clips.map((c) => c.offsetLeft + c.offsetWidth / 2);
        tl.style.height = pinned ? Math.round(Math.max(0, trackW - vw) + window.innerHeight) + 'px' : '';
        if (!pinned) track.style.transform = '';
      }
      new ResizeObserver(measure).observe(track);
      window.addEventListener('resize', measure);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      function setActive(k) {
        if (k === active) return;
        active = k;
        clips.forEach((c, j) => {
          c.classList.toggle('on', j === k);
        });
        const cat = clips[k].dataset.cat;
        if (catEl.textContent !== cat) {
          catEl.textContent = cat;
          if (blurbEl) blurbEl.textContent = blurbs[cat] || '';
          catEl.animate([{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
        }
        const ci = chapters.indexOf(cat);
        if (prevChap) prevChap.disabled = ci <= 0;
        if (nextChap) nextChap.disabled = ci < 0 || ci >= chapters.length - 1;
        countEl.textContent = pad2(k + 1) + ' / ' + pad2(clips.length);
        chips.forEach((ch) => ch.classList.toggle('on', ch.dataset.jump === cat));
      }
      function frame() {
        raf = 0;
        if (!visible) return;
        let center, prog = 0;
        if (pinned) {
          const r = tl.getBoundingClientRect(), run = r.height - window.innerHeight;
          prog = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
          const tx = -prog * Math.max(0, trackW - vw);
          const y = window.scrollY, dv = y - lastY;
          lastY = y;
          // the strip leans into fast scrolls, like film dragged through a gate
          skew += (Math.max(-7, Math.min(7, dv * 0.14)) - skew) * 0.14;
          track.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0) skewX(' + (-skew).toFixed(2) + 'deg)';
          center = -tx + vw / 2;
        } else {
          const span = Math.max(1, track.scrollWidth - track.clientWidth);
          prog = Math.min(1, Math.max(0, track.scrollLeft / span));
          center = track.scrollLeft + track.clientWidth / 2;
        }
        let best = 0, bd = Infinity;
        for (let j = 0; j < centers.length; j++) { const d = Math.abs(centers[j] - center); if (d < bd) { bd = d; best = j; } }
        setActive(best);
        const tc = timecode(prog * 60);
        if (tc !== lastTc) { tcEl.textContent = tc; lastTc = tc; }
        raf = requestAnimationFrame(frame);
      }
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) { measure(); lastY = window.scrollY; if (!raf) raf = requestAnimationFrame(frame); }
      }).observe(tl);
      function jumpTo(k) {
        k = Math.max(0, Math.min(clips.length - 1, k));
        if (pinned) {
          const run = tl.offsetHeight - window.innerHeight, span = Math.max(1, trackW - vw);
          const p = Math.min(1, Math.max(0, (centers[k] - vw / 2) / span));
          window.scrollTo({ top: tl.getBoundingClientRect().top + window.scrollY + p * run + 2, behavior: 'smooth' });
        } else {
          track.scrollTo({ left: centers[k] - track.clientWidth / 2, behavior: 'smooth' });
          tl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      const jumpCat = (cat) => { const k = clips.findIndex((c) => c.dataset.cat === cat); if (k >= 0) jumpTo(k); };
      chips.forEach((ch) => ch.addEventListener('click', () => jumpCat(ch.dataset.jump)));
      document.querySelectorAll('[data-jump-cat]').forEach((b) => b.addEventListener('click', () => jumpCat(b.dataset.jumpCat)));
      [prevChap, nextChap].forEach((b) => {
        if (!b) return;
        b.addEventListener('click', () => {
          const curCat = active >= 0 ? clips[active].dataset.cat : chapters[0];
          const ci = chapters.indexOf(curCat) + Number(b.dataset.chap);
          if (ci >= 0 && ci < chapters.length) jumpCat(chapters[ci]);
        });
      });
      // tabbing onto a clip brings it under the playhead
      track.addEventListener('focusin', (e) => { const c = e.target.closest('.tl-clip'); if (c && pinned) jumpTo(clips.indexOf(c)); });
      return { jumpTo, jumpCat };
    })();

    // ---------- Marquee: drifts on its own, scroll speed pushes it and scroll direction turns it around ----------
    (function marquee() {
      const band = document.querySelector('.mq');
      const track = band && band.querySelector('.mq-track');
      if (!track) return;
      let x = 0, half = 0, raf = 0, on = false, lastY = window.scrollY, boost = 0, dir = -1, last = 0;
      const measure = () => { half = track.scrollWidth / 2; };
      new ResizeObserver(measure).observe(track);
      measure();
      function frame(now) {
        raf = 0;
        if (!on) return;
        const dt = last ? Math.min(50, now - last) : 16;
        last = now;
        const y = window.scrollY, dv = y - lastY;
        lastY = y;
        if (dv) dir = dv > 0 ? -1 : 1;
        boost += (Math.min(18, Math.abs(dv) * 0.4) - boost) * 0.08;
        x += dir * (0.22 * dt + boost);
        if (half) { while (x <= -half) x += half; while (x > 0) x -= half; }
        track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
        raf = requestAnimationFrame(frame);
      }
      new IntersectionObserver(([e]) => { on = e.isIntersecting; last = 0; lastY = window.scrollY; if (on && !raf) raf = requestAnimationFrame(frame); }).observe(band);
    })();

    // ---------- Headline: the {word} decodes through the same ASCII ramp into the next thing I make ----------
    (function wordCycle() {
      const em = document.querySelector('.fx-title em');
      if (!em) return;
      const WORDS = ['thoughts', 'rhythm', 'texture', 'frame'];
      const RAMP = '.:-=+*cox%#@';
      let k = 0, busy = false;
      function decode(to) {
        busy = true;
        const len = Math.max(em.textContent.length, to.length), t0 = performance.now(), D = 720;
        (function step(now) {
          const p = Math.min(1, (now - t0) / D);
          let s = '';
          for (let i = 0; i < len; i++) {
            if (p * (len + 4) - 4 > i) s += to[i] || '';
            else s += RAMP[Math.floor(Math.random() * RAMP.length)];
          }
          em.textContent = s;
          if (p < 1) requestAnimationFrame(step);
          else { em.textContent = to; busy = false; }
        })(t0);
      }
      setInterval(() => {
        if (busy || document.hidden || window.scrollY > window.innerHeight) return;
        k = (k + 1) % WORDS.length;
        decode(WORDS[k]);
      }, 3200);
    })();

    // ---------- MY WORK: hover a letter to swap the clip showing through it ----------
    (function owFill() {
      const ids = LIB.map((v) => v.id);
      if (!ids.length) return;
      document.querySelectorAll('.ow-l').forEach((el, k) => {
        let i = Math.max(0, ids.indexOf(el.dataset.fill));
        el.addEventListener('pointerenter', () => {
          i = (i + 3 + k) % ids.length;
          el.style.setProperty('--img', "url('/thumb/" + encodeURIComponent(ids[i]) + "?w=480')");
          el.animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        });
      });
    })();

    // ---------- About: the portrait arrives as characters and renders down to pixels; afterwards a lens turns it back ----------
    (function aboutPhoto() {
      const fig = document.querySelector('.about-photo');
      const canvas = fig && fig.querySelector('.about-ascii');
      const img = fig && fig.querySelector('img');
      if (!canvas || !img) return;
      const gfx = Ascii(canvas, { focus: [0.5, 0.72], bg: [0.157, 0.196, 0.216], maxDpr: 2, cell: (w) => Math.max(6, Math.min(9, w / 52)) });
      if (!gfx) { canvas.remove(); return; }
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      let t0 = 0, raf = 0, done = false, hover = false, lx = 0, ly = 0, lr = 0;
      function frame(now) {
        raf = 0;
        let wipe = 0;
        if (t0) wipe = Math.min(1, Math.max(0, (now - t0) / 1700));
        gfx.st.wipe = done ? 1 : ease(wipe);
        gfx.st.invert = done ? 1 : 0;
        lr += ((hover ? Math.max(60, canvas.clientWidth * 0.2) : 0) - lr) * 0.18;
        gfx.st.lens = [lx, ly, lr > 1 ? lr : 0];
        gfx.draw(img, now, false);
        if (t0 && wipe >= 1 && !done) { done = true; fig.classList.add('done'); }
        if ((t0 && !done) || hover || lr > 1) raf = requestAnimationFrame(frame);
      }
      const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
      function ready(cb) { if (img.complete && img.naturalWidth) cb(); else img.addEventListener('load', cb, { once: true }); }
      new IntersectionObserver(([e], o) => {
        if (!e.isIntersecting) return;
        o.disconnect();
        ready(() => { wake(); setTimeout(() => { t0 = performance.now(); wake(); }, 450); });
      }, { threshold: 0.3 }).observe(fig);
      const frameEl = fig.querySelector('.about-frame');
      frameEl.addEventListener('pointermove', (e) => {
        if (!done || e.pointerType !== 'mouse') return;
        const r = frameEl.getBoundingClientRect();
        lx = e.clientX - r.left; ly = e.clientY - r.top;
        if (!hover) { hover = true; fig.classList.add('lensing'); }
        wake();
      });
      frameEl.addEventListener('pointerleave', () => { hover = false; fig.classList.remove('lensing'); wake(); });
    })();

    // ---------- Dots band: loops forever while visible, drifts, pans, and dodges the cursor ----------
    (function dotsBand() {
      const band = document.querySelector('.dt');
      if (!band) return;
      const stage = band.querySelector('.dt-stage');
      const pan = document.createElement('div');
      pan.className = 'dt-pan';
      stage.appendChild(pan);
      const WORDS = ${JSON.stringify(dotWords).replace(/</g, '\\u003c')};
      const WORD_AT = [[-2.6, -0.55], [0, -0.55], [2.6, -0.55], [-2.6, 0.55], [0, 0.55], [2.6, 0.55]];
      const EXTRA_AT = [[-1.3, -1.7], [1.3, -1.7], [0, -2.8], [-3.9, -1.9], [3.9, -1.9], [-1.3, -3.6], [2.4, -3.4], [-5.2, -0.2], [5.2, 0.2],
        [-3.9, 1.9], [3.9, 1.9], [-1.3, 1.7], [1.3, 1.7], [0, 2.8], [-2.6, 3.4], [2.6, 3.3], [-5.4, 2.9], [5.3, -3]];
      let seed = 7;
      const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      const dots = [];
      function make(word, at) {
        const el = document.createElement('span');
        el.className = 'dt-dot';
        el.innerHTML = '<span class="dt-rep"><span class="dt-drift"><span class="dt-pill">' + (word ? '<span class="dt-word">' + word + '</span>' : '') + '</span></span></span>';
        const dr = el.querySelector('.dt-drift');
        dr.style.setProperty('--dd', (4 + rnd() * 4).toFixed(2) + 's');
        dr.style.setProperty('--dl', (-rnd() * 6).toFixed(2) + 's');
        ['--dx1', '--dy1', '--dx2', '--dy2'].forEach((k) => dr.style.setProperty(k, ((rnd() - 0.5) * (word ? 18 : 44)).toFixed(1) + 'px'));
        el.style.setProperty('--gd', Math.round(rnd() * 360) + 'ms');
        pan.appendChild(el);
        dots.push({ el, word, at, rep: el.querySelector('.dt-rep'), pill: el.querySelector('.dt-pill') });
      }
      WORDS.forEach((w, i) => make(w, WORD_AT[i]));
      EXTRA_AT.forEach((at) => make('', at));
      dots.slice().sort(() => rnd() - 0.5).forEach((d) => pan.appendChild(d.el));

      let u = 40, timers = [], running = false, live = false, zoomScale = 1;
      function measure() {
        const W = band.clientWidth;
        u = Math.max(30, Math.min(54, W / 15));
        band.style.setProperty('--ds', Math.round(u * 0.74) + 'px');
        dots.forEach((d) => { d.cluster = [d.at[0] * u, d.at[1] * u]; });
      }
      function scatter() {
        const W = band.clientWidth, H = band.clientHeight;
        dots.forEach((d) => { d.scatter = [(rnd() - 0.5) * W * 0.94, (rnd() - 0.5) * H * 0.88]; });
      }
      function place(which) {
        dots.forEach((d) => { const p = d[which]; d.el.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; });
      }
      function zoomIn() {
        const a = dots.find((d) => d.word === 'stop'), b = dots.find((d) => d.word === 'scrolling');
        const fx = (a.cluster[0] + b.cluster[0]) / 2 + band.clientWidth / 2;
        const fy = a.cluster[1] + band.clientHeight / 2;
        zoomScale = band.clientWidth < 640 ? 1.7 : 2.3;
        stage.style.transformOrigin = fx.toFixed(0) + 'px ' + fy.toFixed(0) + 'px';
        stage.style.transform = 'scale(' + zoomScale + ')';
        band.classList.add('zoom');
      }
      function zoomOut() { zoomScale = 1; stage.style.transform = ''; band.classList.remove('zoom'); }
      const at = (ms, fn) => timers.push(setTimeout(fn, ms));
      function cycle() {
        running = true;
        at(250, () => place('cluster'));
        dots.filter((d) => d.word).forEach((d, i) => at(1450 + i * 190, () => d.el.classList.add('open')));
        const z = 1450 + WORDS.length * 190 + 800;
        at(z, zoomIn);
        at(z + 4300, () => { zoomOut(); dots.forEach((d) => d.el.classList.remove('open')); });
        at(z + 5300, () => { scatter(); place('scatter'); });
        at(z + 6900, () => { timers = []; running = false; if (live) cycle(); });
      }
      function stop() {
        timers.forEach(clearTimeout); timers = []; running = false;
        zoomOut(); dots.forEach((d) => d.el.classList.remove('open')); scatter(); place('scatter');
      }
      measure(); scatter(); place('scatter');
      new ResizeObserver(() => { measure(); if (band.classList.contains('zoom')) zoomIn(); }).observe(band);
      new IntersectionObserver(([e]) => {
        live = e.isIntersecting;
        band.classList.toggle('live', live);
        if (e.intersectionRatio >= 0.35 && !running) cycle();
        else if (!live) stop();
      }, { threshold: [0, 0.35] }).observe(band);

      // cursor repel: read every pill position first, then write offsets (no layout thrash)
      let px = 0, py = 0, raf = 0, inside = false;
      function repel() {
        raf = 0;
        const R = 150, push = 46;
        const rects = dots.map((d) => d.pill.getBoundingClientRect());
        dots.forEach((d, i) => {
          if (!inside) { d.rep.style.transform = ''; return; }
          const r = rects[i];
          const dx = r.left + r.width / 2 - px, dy = r.top + r.height / 2 - py;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist > R) { d.rep.style.transform = ''; return; }
          const f = (1 - dist / R) * push / zoomScale;
          d.rep.style.transform = 'translate(' + (dx / dist * f).toFixed(1) + 'px,' + (dy / dist * f).toFixed(1) + 'px)';
        });
      }
      band.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; inside = true; if (!raf) raf = requestAnimationFrame(repel); });
      band.addEventListener('pointerleave', () => { inside = false; if (!raf) raf = requestAnimationFrame(repel); });
    })();

    // ---------- Quick-nav: pill shows where you are, springs open into a jump panel ----------
    (function quickNav() {
      const qn = document.querySelector('.qn');
      if (!qn) return;
      const pill = qn.querySelector('.qn-pill');
      const card = qn.querySelector('.qn-card');
      const label = qn.querySelector('.qn-label');
  const dots = [...qn.querySelectorAll('.qn-dots i')];
  const tiles = [...qn.querySelectorAll('.qn-tile')];
  const ring = qn.querySelector('.qn-ring .fg');
  const SECTIONS = ${ JSON.stringify(QN_SECTIONS)
};
const scrollTimeline = CSS.supports('animation-timeline: scroll()');
const PILL = { w: 256, h: 48 };
let current = 0;
let curSpan = label.querySelector('span');
function size(open) {
  if (open) { qn.style.width = card.offsetWidth + 'px'; qn.style.height = card.offsetHeight + 'px'; }
  else { qn.style.width = PILL.w + 'px'; qn.style.height = PILL.h + 'px'; }
}
function set(open) {
  qn.classList.toggle('open', open);
  pill.setAttribute('aria-expanded', String(open));
  size(open);
  if (open) setTimeout(() => qn.querySelector('.qn-x').focus({ preventScroll: true }), 300);
}
function show(idx) {
  if (idx === current) return;
  const dir = idx > current ? 1 : -1;
  current = idx;
  // drop any label still mid-exit so two never overlap
  label.querySelectorAll('span').forEach((sp) => { if (sp !== curSpan) sp.remove(); });
  const old = curSpan;
  old.getAnimations().forEach((a) => a.cancel());
  const next = document.createElement('span');
  next.textContent = SECTIONS[idx][1];
  label.appendChild(next);
  curSpan = next;
  const ease = 'cubic-bezier(.34,1.56,.64,1)';
  old.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + (-110 * dir) + '%)', opacity: 0 }], { duration: 380, easing: ease, fill: 'forwards' }).onfinish = () => old.remove();
  next.animate([{ transform: 'translateY(' + (110 * dir) + '%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: ease });
  dots.forEach((d, k) => d.classList.toggle('on', k === idx));
  tiles.forEach((t, k) => t.classList.toggle('on', k === idx));
  if (!scrollTimeline) ring.style.setProperty('--qo', (50.27 * (1 - (idx + 1) / SECTIONS.length)).toFixed(2));
}
if (!scrollTimeline) ring.style.setProperty('--qo', (50.27 * (1 - 1 / SECTIONS.length)).toFixed(2));
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const idx = SECTIONS.findIndex(([id]) => id === e.target.id);
    if (idx >= 0) show(idx);
  });
}, { rootMargin: '-45% 0px -50% 0px' });
SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) spy.observe(el); });

pill.addEventListener('click', () => set(true));
qn.querySelector('.qn-x').addEventListener('click', () => { set(false); pill.focus({ preventScroll: true }); });
tiles.forEach((t) => t.addEventListener('click', () => set(false)));
qn.querySelectorAll('.qn-chip').forEach((c) => c.addEventListener('click', () => {
  set(false);
  if (timeline) timeline.jumpCat(c.dataset.cat);
  else document.getElementById('work').scrollIntoView({ behavior: 'smooth' });
}));
const qnGo = qn.querySelector('.qn-go');
if (qnGo) qnGo.addEventListener('click', () => set(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && qn.classList.contains('open')) set(false); });
document.addEventListener('pointerdown', (e) => { if (qn.classList.contains('open') && !qn.contains(e.target)) set(false); });
size(false);
    }) ();
${ FOOTER_JS }
${ NAV_JS }
  </script>
  ${LIVE_RELOAD_SCRIPT}
</body>
</html>`;
}

function renderAboutPage(data, origin = '') {
  const cms = data?.cms || {};
  const site = { ...DEFAULT_SITE, ...(cms.site || {}) };
  const about = { ...DEFAULT_ABOUT, ...(cms.about || {}) };
  const chapters = Array.isArray(about.chapters) && about.chapters.length ? about.chapters : DEFAULT_ABOUT.chapters;
  const videos = homeVideos(data);
  const allFoldersCount = new Set(videos.map(topFolder)).size;
  const QN_ABOUT = [
    ['top', 'The Craft'],
    ...chapters.map((c) => [c.id, `${c.num} · ${c.title}`]),
  ];
  const title = about.title || DEFAULT_ABOUT.title;
  const desc = about.desc || DEFAULT_ABOUT.desc;
  const logoQ = site.logoVersion ? '?v=' + encodeURIComponent(site.logoVersion) : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="application-name" content="${escapeHtml(site.brandName)}" />
  <meta name="description" content="${escapeHtml(desc)}" />
  <link rel="canonical" href="${escapeHtml(origin)}/about" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(desc)}" />
  <meta property="og:url" content="${escapeHtml(origin)}/about" />
  <meta property="og:image" content="${escapeHtml(origin)}/og-preview.jpg" />
  <meta property="og:image:width" content="1733" />
  <meta property="og:image:height" content="908" />
  <meta property="og:image:alt" content="${escapeHtml(site.brandName)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${escapeHtml(origin)}/og-preview.jpg" />
  <meta name="theme-color" content="#0b0a09" />
  <link rel="icon" href="/logo.png${logoQ}" />
  <title>${escapeHtml(title)}</title>
  <link rel="apple-touch-icon" sizes="180x180" href="/logo.png${logoQ}" />
  <link rel="preconnect" href="https://i.ytimg.com" crossorigin />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&amp;family=JetBrains+Mono:wght@400;500;600&amp;display=swap" media="print" onload="this.media='all'" /><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&amp;family=JetBrains+Mono:wght@400;500;600&amp;display=swap" /></noscript>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root { --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color-scheme: dark; }
    html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; scroll-behavior: smooth; background: #0b0a09; overflow-x: clip; }
    body { background: #0b0a09; color: #f2efe9; min-height: 100vh; overflow-x: clip;
      font-family: "Archivo", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    ::selection { background: #d4f665; color: #0b0a09; }
    :where(a, button):focus-visible { outline: 2px solid #d4f665; outline-offset: 2px; }
    body::after { content: ""; position: fixed; inset: -60%; z-index: 60; pointer-events: none; opacity: .055;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
      animation: grain .9s steps(5) infinite; }
    @keyframes grain { 0% { transform: translate(0, 0); } 20% { transform: translate(-4%, 3%); } 40% { transform: translate(3%, -5%); }
      60% { transform: translate(-6%, -2%); } 80% { transform: translate(5%, 4%); } 100% { transform: translate(0, 0); } }
    .wrap { max-width: 1480px; margin: 0 auto; padding-left: 20px; padding-right: 20px; }
    @media (min-width: 640px) { .wrap { padding-left: 40px; padding-right: 40px; } }
    @media (min-width: 1024px) { .wrap { padding-left: 56px; padding-right: 56px; } }
    .pill { display: inline-flex; min-height: 44px; align-items: center; justify-content: center; gap: 12px; border-radius: 999px;
      padding: 0 20px; font: inherit; font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; border: 0;
      transition: background-color .2s ease, color .2s ease, transform .25s cubic-bezier(.34,1.56,.64,1); touch-action: manipulation; }
    .pill:active { transform: scale(.97); }
    .pill-light { background: #ffffff; color: #000000; }
    .pill-light:hover { background: #d9f99d; }
    .pill-outline { background: transparent; color: #ffffff; border: 1px solid rgba(255,255,255,.5); }
    .pill-outline:hover { background: rgba(255,255,255,.12); }

    .ab-hero { padding: clamp(112px, 14vw, 180px) 0 clamp(48px, 6vw, 84px); border-bottom: 1px solid rgba(255,255,255,.1);
      background: radial-gradient(60% 50% at 20% 25%, rgba(212,246,101,.065), rgba(11,10,9,0) 72%); }
    .ab-est { font: 500 12.5px/1.4 var(--mono); letter-spacing: .16em; text-transform: uppercase; color: #d4f665; }
    .ab-name { margin-top: 18px; font-size: clamp(46px, 9.2vw, 148px); line-height: .88; font-weight: 900; font-stretch: 76%; letter-spacing: -.04em; text-transform: uppercase; }
    .ab-roles { margin-top: 22px; font: 500 clamp(11px, 1.15vw, 14px)/1.6 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: #a8a49c; }
    .ab-quote { margin-top: clamp(32px, 5vw, 60px); max-width: 24ch; font-size: clamp(26px, 3.6vw, 54px); line-height: 1.08; font-weight: 700; font-stretch: 86%;
      letter-spacing: -.03em; color: #f2efe9; border-left: 3px solid #d4f665; padding-left: clamp(16px, 2.4vw, 28px); }

    .ab-main { padding: clamp(56px, 8vw, 112px) 0; }
    .ab-layout { display: grid; gap: clamp(36px, 5vw, 72px); align-items: start; }
    @media (min-width: 960px) {
      .ab-layout { grid-template-columns: clamp(300px, 32vw, 430px) minmax(0, 1fr); column-gap: clamp(44px, 6vw, 96px); }
      .about-photo { position: sticky; top: 88px; }
    }
    .about-photo { margin: 0; min-width: 0; }
    .about-frame { position: relative; aspect-ratio: 4 / 5; border-radius: 16px; overflow: hidden; background: #283237;
      border: 1px solid rgba(255,255,255,.14); box-shadow: 0 36px 90px -28px rgba(0,0,0,.85); }
    .about-frame::after { content: ""; position: absolute; inset: 12px; border-radius: 10px; border: 1px solid rgba(212,246,101,.24); pointer-events: none; z-index: 2; }
    .about-frame img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 72%; }
    .about-ascii { position: absolute; inset: 0; display: block; width: 100%; height: 100%; pointer-events: none; transition: opacity .5s ease; z-index: 1; }
    .about-photo.done .about-ascii { opacity: 0; }
    .about-photo.done.lensing .about-ascii { opacity: 1; transition-duration: .15s; }
    .about-photo figcaption { margin-top: 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 14px; }
    .about-photo figcaption strong { font-weight: 650; color: #f2efe9; }
    .about-photo figcaption span { font: 500 12px/1.4 var(--mono); color: #d4f665; }

    .ab-chapters { display: grid; gap: clamp(44px, 6vw, 76px); }
    .ab-ch { padding-bottom: clamp(36px, 5vw, 60px); border-bottom: 1px solid rgba(255,255,255,.09); scroll-margin-top: 96px; }
    .ab-ch:last-child { border-bottom: 0; padding-bottom: 0; }
    .ab-ch-head { display: flex; align-items: baseline; gap: 16px; margin-bottom: 20px; }
    .ab-ch-num { font: 600 13px/1 var(--mono); color: #d4f665; letter-spacing: .08em; }
    .ab-ch h2 { font-size: clamp(24px, 3vw, 40px); font-weight: 800; font-stretch: 80%; letter-spacing: -.025em; color: #f2efe9; text-transform: uppercase; }
    .ab-ch-body { display: grid; gap: 18px; max-width: 60ch; }
    .ab-ch-body p { font-size: clamp(16px, 1.35vw, 19px); line-height: 1.72; color: #c4bfb6; text-wrap: pretty; }

    .ab-close { margin-top: clamp(56px, 8vw, 108px); padding: clamp(32px, 5vw, 64px); border-radius: 24px;
      background: linear-gradient(155deg, rgba(212,246,101,.1) 0%, #13110f 60%); border: 1px solid rgba(212,246,101,.34);
      display: grid; gap: 22px; }
    .ab-close-line { font-size: clamp(24px, 3.2vw, 46px); line-height: 1.12; font-weight: 750; font-stretch: 84%; letter-spacing: -.03em; max-width: 24ch; color: #f2efe9; }
    .ab-close-cta { font-size: clamp(32px, 5vw, 72px); line-height: .95; font-weight: 900; font-stretch: 76%; letter-spacing: -.035em; color: #d4f665; text-transform: uppercase; }
    .ab-close-btns { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 6px; }

    .qn { position: fixed; right: 20px; bottom: 20px; z-index: 45; width: 256px; height: 48px; border-radius: 14px; background: #ffffff; color: #111111;
      box-shadow: 0 0 0 1px rgba(17,17,17,.08), 0 14px 34px -10px rgba(17,17,17,.35); overflow: hidden;
      transition: width .55s cubic-bezier(.34,1.32,.64,1), height .55s cubic-bezier(.34,1.32,.64,1), border-radius .45s ease; }
    .qn.open { border-radius: 16px; }
    .qn-pill { position: absolute; inset: 0; display: flex; align-items: center; gap: 10px; padding: 0 14px 0 8px; border: 0; background: none; color: inherit;
      font: inherit; cursor: pointer; transition: opacity .2s ease, transform .35s cubic-bezier(.34,1.56,.64,1); }
    .qn.open .qn-pill { opacity: 0; transform: scale(.85); pointer-events: none; }
    .qn-ring { flex: none; width: 32px; height: 32px; border-radius: 9px; background: #141210; display: grid; place-items: center; }
    .qn-ring svg { width: 24px; height: 24px; transform: rotate(-90deg); }
    .qn-ring circle { fill: none; stroke-width: 3; }
    .qn-ring .bg { stroke: rgba(255,255,255,.18); }
    .qn-ring .fg { stroke: #d4f665; stroke-linecap: round; stroke-dasharray: 50.27; stroke-dashoffset: var(--qo, 50.27); transition: stroke-dashoffset .5s ease; }
    @supports (animation-timeline: scroll()) {
      .qn-ring .fg { transition: none; animation: qn-prog linear both; animation-timeline: scroll(root); }
      @keyframes qn-prog { from { stroke-dashoffset: 50.27; } to { stroke-dashoffset: 0; } }
    }
    .qn-label { position: relative; flex: 1; height: 20px; overflow: hidden; text-align: left; font-size: 13.5px; font-weight: 600; min-width: 0; }
    .qn-label span { position: absolute; left: 0; top: 0; line-height: 20px; white-space: nowrap; }
    .qn-dots { display: flex; gap: 4px; }
    .qn-dots i { width: 5px; height: 5px; border-radius: 50%; background: #d0d0d0; transition: background-color .3s ease, transform .3s cubic-bezier(.34,1.56,.64,1); }
    .qn-dots i.on { background: #111111; transform: scale(1.35); }
    .qn-chev { font-size: 11px; color: #6b6b6b; }
    .qn-card { position: absolute; left: 0; top: 0; width: min(344px, calc(100vw - 24px)); padding: 12px 14px; opacity: 0; pointer-events: none; transition: opacity .2s ease; }
    .qn.open .qn-card { opacity: 1; pointer-events: auto; transition: opacity .3s ease .12s; }
    .qn-head { position: relative; text-align: center; font-size: 14px; color: #3b3b3b; padding: 2px 0 10px; }
    .qn-x { position: absolute; right: -4px; top: -4px; width: 30px; height: 30px; border: 0; border-radius: 50%; background: none; color: #8a8a8a; font-size: 16px;
      cursor: pointer; display: grid; place-items: center; }
    .qn-x:hover { background: #f1f1f1; color: #111111; }
    .qn-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .qn-tile { display: grid; gap: 2px; padding: 10px 12px; border-radius: 12px; background: #f3f3f1; color: #111111; text-decoration: none; text-align: left;
      opacity: 0; transform: scale(.7); transition: background-color .2s ease, color .2s ease; }
    .qn-tile b { font-size: 11px; font-weight: 500; color: #8a8a8a; font-variant-numeric: tabular-nums; }
    .qn-tile span { font-size: 14px; font-weight: 600; }
    .qn-tile:hover { background: #e9ecd8; }
    .qn-tile.on { background: #111111; color: #ffffff; }
    .qn-tile.on b { color: #d4f665; }
    .qn-go { margin-top: 12px; display: grid; place-items: center; width: 100%; min-height: 40px; border: 0; border-radius: 10px; background: #111111; color: #ffffff;
      font: inherit; font-size: 14px; font-weight: 500; text-decoration: none; transition: transform .25s cubic-bezier(.34,1.56,.64,1), background-color .2s ease; }
    .qn-go:hover { background: #2a2a2a; }
    .qn-note { margin-top: 8px; text-align: center; font-size: 11px; color: #9a9a9a; }
    @media (max-width: 640px) { .qn { right: 12px; bottom: 12px; max-width: calc(100vw - 24px); } }
    ${FOOTER_CSS}
    ${NAV_CSS}
  </style>
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"Mansib Mazumder","alternateName":"Mihir Studio","url":"https://mihirstudio.net","email":"mailto:mansib@mihirstudio.net","jobTitle":"Video Editor & Visual Storyteller","sameAs":["https://www.instagram.com/mihirizz/","https://www.instagram.com/mnsb.drafts/","https://www.facebook.com/mihirizz","https://wa.me/mihirizz?s=p","https://discord.com/users/442748792828067841"]}</script>
</head>
<body>
  ${renderNav('about', site)}
  <header class="ab-hero" id="top">
    <div class="wrap">
      <p class="ab-est">${escapeHtml(about.est)}</p>
      <h1 class="ab-name">${escapeHtml(about.name)}</h1>
      <p class="ab-roles">${escapeHtml(about.roles)}</p>
      <blockquote class="ab-quote">&ldquo;${escapeHtml(about.quote)}&rdquo;</blockquote>
    </div>
  </header>

  <main class="ab-main">
    <div class="wrap">
      <div class="ab-layout">
        <figure class="about-photo">
          <div class="about-frame"><img src="/mansib.webp?v=1" width="900" height="1200" loading="eager" decoding="async" alt="Mansib Mazumder in a white shirt, paddling an inflatable boat down a tree-lined river" /><canvas class="about-ascii" aria-hidden="true"></canvas></div>
          <figcaption><strong>${escapeHtml(about.captionName)}</strong><span>${escapeHtml(about.captionSub)}</span></figcaption>
        </figure>
        <div class="ab-chapters">
          ${chapters
            .map(
              (c) => `
          <section class="ab-ch" id="${escapeHtml(c.id)}" aria-labelledby="${escapeHtml(c.id)}-h">
            <div class="ab-ch-head">
              <span class="ab-ch-num">${escapeHtml(c.num)} &nbsp;/&nbsp;</span>
              <h2 id="${escapeHtml(c.id)}-h">${escapeHtml(c.title)}</h2>
            </div>
            <div class="ab-ch-body">
              ${(c.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
            </div>
          </section>`
            )
            .join('')}
        </div>
      </div>

      <section class="ab-close" aria-label="Closing statement">
        <p class="ab-close-line">${escapeHtml(about.closingLine)}</p>
        <p class="ab-close-cta">${escapeHtml(about.closingCta)}</p>
        <div class="ab-close-btns">
          <a href="/#work" class="pill pill-light">Explore the Cuts &#8599;</a>
          <a href="#contact" class="pill pill-outline">Get in Touch</a>
        </div>
      </section>
    </div>
  </main>
  ${renderFooter({ ...data, videos, totalFolders: allFoldersCount, origin, page: 'about' })}

      <div class="qn">
        <button class="qn-pill" type="button" aria-expanded="false" aria-controls="qn-card" aria-label="Open quick navigation">
          <span class="qn-ring" aria-hidden="true"><svg viewBox="0 0 20 20"><circle class="bg" cx="10" cy="10" r="8" /><circle class="fg" cx="10" cy="10" r="8" /></svg></span>
          <span class="qn-label" aria-live="polite"><span>${escapeHtml(QN_ABOUT[0][1])}</span></span>
          <span class="qn-dots" aria-hidden="true">${QN_ABOUT.map((_, k) => `<i${k === 0 ? ' class="on"' : ''}></i>`).join('')}</span>
          <span class="qn-chev" aria-hidden="true">&#8963;</span>
        </button>
        <div class="qn-card" id="qn-card" role="group" aria-label="Quick navigation">
          <div class="qn-head">Jump to<button class="qn-x" type="button" aria-label="Close quick navigation">&times;</button></div>
          <nav class="qn-tiles" aria-label="Chapters">
            ${QN_ABOUT.map(([id, label], k) => `<a class="qn-tile${k === 0 ? ' on' : ''}" href="#${id}" data-sec="${id}" style="--k:${k}"><b>${String(k + 1).padStart(2, '0')}</b><span>${escapeHtml(label)}</span></a>`).join('')}
          </nav>
          <a class="qn-go" href="/">Back to Portfolio &larr;</a>
          <p class="qn-note">Esc closes this panel.</p>
        </div>
      </div>

      <script>
        document.documentElement.classList.add('js');
        function Ascii(canvas, opt) {
          opt = opt || {};
        let gl = null;
        try {gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false }); } catch (e) { }
        if (!gl) return null;
        const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv = vec2(p.x * .5 + .5, .5 - p.y * .5);gl_Position=vec4(p,0.,1.);}';
        const FS = [
        '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
        'uniform sampler2D src;uniform sampler2D atlas;uniform vec2 res;uniform vec2 size;uniform vec2 focus;uniform vec3 bg;',
        'uniform float cell;uniform float glyphs;uniform vec3 lens;uniform float wipe;uniform float invert;uniform float time;uniform float dpr;',
        'varying vec2 uv;',
        'vec2 cover(vec2 q){float s=max(res.x/size.x,res.y/size.y);vec2 off=(res-size*s)*focus;return clamp((q-off)/s/size,0.,1.);}',
        'float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}',
        'void main(){',
        ' vec2 px=uv*res;',
        ' vec2 cc=(floor(px/cell)+.5)*cell;',
        ' vec3 col=texture2D(src,cover(cc)).rgb;',
        ' float L=pow(smoothstep(.02,.78,dot(col,vec3(.299,.587,.114))),.8);',
        ' float gi=floor(L*(glyphs-1.)+.5);',
        ' vec2 f=fract(px/cell);',
        ' float a=texture2D(atlas,vec2((gi+f.x)/glyphs,f.y)).r;',
        ' vec3 hue=col/max(max(col.r,max(col.g,col.b)),.08);',
        ' vec3 asc=mix(bg,mix(hue,vec3(1.),.22)*(.38+.72*L),a);',
        ' float d=distance(px,lens.xy);',
        ' float on=step(.5,lens.z);',
        ' float inL=(1.-smoothstep(lens.z-1.5*dpr,lens.z,d))*on;',
        ' float wy=wipe*(res.y+8.*dpr)-4.*dpr;',
        ' float base=1.-smoothstep(wy-2.*dpr,wy+2.*dpr,px.y);',
        ' float m=mix(max(base,inL),base*(1.-inL),invert);',
        ' vec2 r=cover(px);',
        ' vec3 real=texture2D(src,r).rgb;',
        ' vec3 c=mix(asc,real,m);',
        ' vec3 lime=vec3(.83,.96,.4);',
        ' c=mix(c,lime,(1.-smoothstep(0.,1.6*dpr,abs(d-lens.z)))*on*.8);',
        ' c=mix(c,lime,(1.-smoothstep(0.,2.5*dpr,abs(px.y-wy)))*step(.001,wipe)*step(wipe,.999));',
        ' c+=(hash(px+fract(time)*97.)-.5)*.05;',
        ' gl_FragColor=vec4(c,1.);',
        '}'
        ].join('\\n');
      const mk = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; };
        const prog = gl.createProgram();
        gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS));
        gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const U = { };
      ['src', 'atlas', 'res', 'size', 'focus', 'bg', 'cell', 'glyphs', 'lens', 'wipe', 'invert', 'time', 'dpr'].forEach((k) => {U[k] = gl.getUniformLocation(prog, k); });
        function tex(unit) {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        return t;
      }
        const tSrc = tex(0), tAtlas = tex(1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        gl.uniform1i(U.src, 0); gl.uniform1i(U.atlas, 1);
        const RAMP = ' .:-=+*cox%#@';
        gl.uniform1f(U.glyphs, RAMP.length);
        const focus = opt.focus || [0.5, 0.5], bgc = opt.bg || [0, 0, 0];
        gl.uniform2f(U.focus, focus[0], focus[1]);
        gl.uniform3f(U.bg, bgc[0], bgc[1], bgc[2]);
        let dpr = 1, cellPx = 8, g = 0, srcEl = null, sw = 0, sh = 0, dead = false;
        const st = {lens: [0, 0, 0], wipe: 0, invert: 0 };
        function atlas(size) {
        const c = document.createElement('canvas'); c.width = size * RAMP.length; c.height = size;
        const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = '700 ' + Math.round(size * 0.92) + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        for (let i = 0; i < RAMP.length; i++) x.fillText(RAMP[i], size * i + size / 2, size * 0.55);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tAtlas);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      }
        function resize() {
        if (dead) return;
        dpr = Math.min(window.devicePixelRatio || 1, opt.maxDpr || 1.5);
        const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        cellPx = (opt.cell ? opt.cell(canvas.clientWidth) : 8) * dpr;
        const ng = Math.max(8, Math.round(cellPx));
        if (ng !== g) {g = ng; atlas(g); }
        srcEl = null;
      }
      canvas.addEventListener('webglcontextlost', (e) => {e.preventDefault(); dead = true; });
        resize(); new ResizeObserver(resize).observe(canvas);
        function draw(el, now) {
        if (dead || !el) return false;
        const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight;
        if (!w || !h) return false;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tSrc);
        if (el !== srcEl) { try {gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, el); } catch (e) { return false; } srcEl = el; sw = w; sh = h; }
        gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform2f(U.size, sw, sh);
        gl.uniform1f(U.cell, cellPx); gl.uniform1f(U.dpr, dpr);
        gl.uniform3f(U.lens, st.lens[0] * dpr, st.lens[1] * dpr, st.lens[2] * dpr);
        gl.uniform1f(U.wipe, st.wipe); gl.uniform1f(U.invert, st.invert); gl.uniform1f(U.time, (now / 1000) % 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        return true;
      }
        return {draw, st};
    }
        (function aboutPhoto() {
      const fig = document.querySelector('.about-photo');
        const canvas = fig && fig.querySelector('.about-ascii');
        const img = fig && fig.querySelector('img');
        if (!canvas || !img) return;
        const gfx = Ascii(canvas, {focus: [0.5, 0.72], bg: [0.157, 0.196, 0.216], maxDpr: 2, cell: (w) => Math.max(6, Math.min(9, w / 52)) });
        if (!gfx) {canvas.remove(); return; }
      const ease = (t) => 1 - Math.pow(1 - t, 3);
        let t0 = 0, raf = 0, done = false, hover = false, lx = 0, ly = 0, lr = 0;
        function frame(now) {
          raf = 0;
        let wipe = t0 ? Math.min(1, Math.max(0, (now - t0) / 1700)) : 0;
        gfx.st.wipe = done ? 1 : ease(wipe);
        gfx.st.invert = done ? 1 : 0;
        lr += ((hover ? Math.max(60, canvas.clientWidth * 0.2) : 0) - lr) * 0.18;
        gfx.st.lens = [lx, ly, lr > 1 ? lr : 0];
        gfx.draw(img, now);
        if (t0 && wipe >= 1 && !done) {done = true; fig.classList.add('done'); }
        if ((t0 && !done) || hover || lr > 1) raf = requestAnimationFrame(frame);
      }
      const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
      const ready = (cb) => { if (img.complete && img.naturalWidth) cb(); else img.addEventListener('load', cb, {once: true }); };
      ready(() => {wake(); setTimeout(() => {t0 = performance.now(); wake(); }, 300); });
        const frameEl = fig.querySelector('.about-frame');
      frameEl.addEventListener('pointermove', (e) => {
        if (!done || e.pointerType !== 'mouse') return;
        const r = frameEl.getBoundingClientRect();
        lx = e.clientX - r.left; ly = e.clientY - r.top;
        if (!hover) {hover = true; fig.classList.add('lensing'); }
        wake();
      });
      frameEl.addEventListener('pointerleave', () => {hover = false; fig.classList.remove('lensing'); wake(); });
    })();
        (function quickNav() {
      const qn = document.querySelector('.qn');
        if (!qn) return;
        const pill = qn.querySelector('.qn-pill'), card = qn.querySelector('.qn-card'), label = qn.querySelector('.qn-label');
        const dots = [...qn.querySelectorAll('.qn-dots i')], tiles = [...qn.querySelectorAll('.qn-tile')], ring = qn.querySelector('.qn-ring .fg');
        const SECTIONS = ${JSON.stringify(QN_ABOUT)}, scrollTimeline = CSS.supports('animation-timeline: scroll()'), PILL = {w: 256, h: 48 };
        let current = 0, curSpan = label.querySelector('span');
        function size(open) {
        if (open) {qn.style.width = card.offsetWidth + 'px'; qn.style.height = card.offsetHeight + 'px'; }
        else {qn.style.width = PILL.w + 'px'; qn.style.height = PILL.h + 'px'; }
      }
        function set(open) {qn.classList.toggle('open', open); pill.setAttribute('aria-expanded', String(open)); size(open); }
        function show(idx) {
        if (idx === current) return;
        const dir = idx > current ? 1 : -1; current = idx;
        label.querySelectorAll('span').forEach((sp) => { if (sp !== curSpan) sp.remove(); });
        const old = curSpan; old.getAnimations().forEach((a) => a.cancel());
        const next = document.createElement('span'); next.textContent = SECTIONS[idx][1]; label.appendChild(next); curSpan = next;
        const ease = 'cubic-bezier(.34,1.56,.64,1)';
        old.animate([{transform: 'translateY(0)', opacity: 1 }, {transform: 'translateY(' + (-110 * dir) + '%)', opacity: 0 }], {duration: 380, easing: ease, fill: 'forwards' }).onfinish = () => old.remove();
        next.animate([{transform: 'translateY(' + (110 * dir) + '%)', opacity: 0 }, {transform: 'translateY(0)', opacity: 1 }], {duration: 420, easing: ease });
        dots.forEach((d, k) => d.classList.toggle('on', k === idx));
        tiles.forEach((t, k) => t.classList.toggle('on', k === idx));
        if (!scrollTimeline) ring.style.setProperty('--qo', (50.27 * (1 - (idx + 1) / SECTIONS.length)).toFixed(2));
      }
        if (!scrollTimeline) ring.style.setProperty('--qo', (50.27 * (1 - 1 / SECTIONS.length)).toFixed(2));
      const spy = new IntersectionObserver((entries) => {
          entries.forEach((e) => { if (e.isIntersecting) { const idx = SECTIONS.findIndex(([id]) => id === e.target.id); if (idx >= 0) show(idx); } });
      }, {rootMargin: '-40% 0px -50% 0px' });
      SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) spy.observe(el); });
      pill.addEventListener('click', () => set(true));
      qn.querySelector('.qn-x').addEventListener('click', () => {set(false); pill.focus({preventScroll: true }); });
      tiles.forEach((t) => t.addEventListener('click', () => set(false)));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && qn.classList.contains('open')) set(false); });
      document.addEventListener('pointerdown', (e) => { if (qn.classList.contains('open') && !qn.contains(e.target)) set(false); });
        size(false);
    })();
        ${FOOTER_JS}
        ${NAV_JS}
      </script>
      ${LIVE_RELOAD_SCRIPT}
    </body>
  </html>`;
}

module.exports = { renderPage, renderAboutPage, renderEmbedPlayer, escapeHtml, CONTACT_EMAIL, homeVideos, topFolder, cleanName, GROUP_BLURBS, META_DESC, QN_SECTIONS, PICKS, SHOWCASE_META, SITE_WORK_MAP, DEFAULT_CMS };