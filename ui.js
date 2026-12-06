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
  return `<svg class="${cls}" viewBox="-2 12 110 109" width="${size}" height="${size}" aria-hidden="true" focusable="false">${defs}<g${halftone ? ` filter="url(#${uid}-rough)"` : ''}><circle cx="40" cy="78.6" r="40" fill="${ink}"/><circle cx="66" cy="54" r="40" fill="${ink}"/><circle cx="66" cy="54" r="33" fill="#ffffff"/><path fill="${ink}" fill-rule="evenodd" d="M52 36H67a11 11 0 0 1 0 22H60.5V72H52Z M60.5 43V51H66.5a4 4 0 0 0 0-8Z"/></g></svg>`;
}
const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(logoSvg({ size: 64 }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));

// ---------------- Footer ----------------
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'hello@pivenllya.com';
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
    .ft-logo { flex: none; transition: transform .7s cubic-bezier(.34,1.56,.64,1); }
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

const SHARE_TEXT = 'piven llya, video editing portfolio';

function renderFooter(data) {
  const videos = data?.videos || [];
  const shareUrl = (data?.origin || '') + '/';
  const folders = data?.totalFolders || 0;
  const synced = data?.crawledAt
    ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(data.crawledAt))
    : '';
  const words = (line, start) =>
    line.split(' ').map((w, i) => `<span class="w" style="--i:${start + i}">${esc(w)}</span>`).join(' ');
  const line1 = 'Have a project in mind?';
  const line2 = "Let's make it move.";
  const mailChars = [...CONTACT_EMAIL].map((ch, i) => `<span class="c" style="--i:${i}"><span>${esc(ch)}</span></span>`).join('');
  let li = 0;
  const item = (inner) => `<li style="--i:${li++}">${inner}</li>`;
  let n = 0;
  const mark = [...'piven llya']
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
          <span class="ft-mag"><a class="ft-mail" href="mailto:${esc(CONTACT_EMAIL)}" data-email="${esc(CONTACT_EMAIL)}" aria-label="Email ${esc(CONTACT_EMAIL)}">${mailChars}<i class="ul" aria-hidden="true"></i></a></span>
        </div>
        <nav class="ft-cols" aria-label="Footer">
          <div class="ft-col">
            <h3>Watch</h3>
            <ul>
              ${item('<a href="#top">Highlights</a>')}
              ${item('<a href="#work">All videos</a>')}
              ${data?.rootFolderUrl ? item(`<a href="${esc(data.rootFolderUrl)}" target="_blank" rel="noopener">Drive folder</a>`) : ''}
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
            <h3>Library</h3>
            <ul>
              ${item(`${videos.length} videos`)}
              ${item(`${folders} folders`)}
              ${synced ? item(`Synced ${esc(synced)}`) : ''}
            </ul>
          </div>
        </nav>
        <div class="ft-base">
          <span class="ft-brand">${logoSvg({ size: 40, halftone: true, uid: 'ftlg', cls: 'ft-logo' })}<span>&copy; ${new Date().getFullYear()} piven llya</span></span>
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
        if (w > 0) mark.style.fontSize = Math.max(48, (avail / w) * 100 * 0.99) + 'px';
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
    .nv { position: fixed; top: 16px; left: 50%; z-index: 40; transform: translate(-50%, -160%);
      animation: nv-in .8s cubic-bezier(.34,1.56,.64,1) .15s forwards; }
    @keyframes nv-in { to { transform: translate(-50%, 0); } }
    .nv-bar { display: flex; align-items: center; gap: 32px; height: 60px; padding: 0 8px;
      background: #1f1f1f; border-radius: 999px;
      box-shadow: 0 0 0 1px rgba(0,0,0,.35), 0 18px 32px -10px rgba(17,17,17,.45), 0 4px 10px rgba(17,17,17,.12); }
    .nv-logo { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #ffffff;
      margin-right: -1px; }
    .nv-logo:focus-visible { outline: 2px solid #ffffff; outline-offset: 3px; }
    .nv-mark { display: block; transition: transform .8s cubic-bezier(.34,1.56,.64,1); }
    .nv-logo:hover .nv-mark, .nv-logo:focus-visible .nv-mark { transform: rotate(360deg) scale(1.08); }

    .nv-links { display: flex; gap: 32px; list-style: none; }
    .nv-link { position: relative; display: inline-flex; height: 1.3em; line-height: 1.3; overflow: hidden;
      color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 450; letter-spacing: -0.01em; }
    .nv-link .ch { display: inline-block; text-shadow: 0 1.3em 0 #ffffff;
      transition: transform .42s cubic-bezier(.65,0,.25,1); transition-delay: calc(var(--i) * 16ms); }
    .nv-link:hover .ch, .nv-link:focus-visible .ch { transform: translateY(-1.3em); }
    .nv-link:focus-visible { outline: 2px solid #ffffff; outline-offset: 4px; border-radius: 2px; }
    .nv-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

    .nv-mail { flex: none; position: relative; height: 44px; padding: 0 20px; border: 0; border-radius: 999px; overflow: hidden;
      background: #ffffff; color: #111111; font: inherit; font-size: 15px; letter-spacing: -0.01em; cursor: pointer;
      touch-action: manipulation; transition: transform .25s cubic-bezier(.34,1.56,.64,1); }
    .nv-mail:active { transform: scale(.96); }
    .nv-mail:focus-visible { outline: 2px solid #ffffff; outline-offset: 3px; }
    .nv-stack { display: grid; transition: transform .45s cubic-bezier(.65,0,.25,1); }
    .nv-stack > span { display: flex; align-items: center; justify-content: center; gap: 6px; height: 44px; white-space: nowrap; }
    .nv-mail[data-s="1"] .nv-stack { transform: translateY(-44px); }
    .nv-mail[data-s="2"] .nv-stack { transform: translateY(-88px); }
    .nv-check { width: 14px; height: 14px; flex: none; }

    #work, #services, #about, #contact { scroll-margin-top: 96px; }
    @media (max-width: 640px) {
      .nv-links { display: none; }
      .nv-bar { gap: 12px; }
    }
`;

function rollLetters(label) {
  return [...label].map((ch, i) => `<span class="ch" style="--i:${i}">${esc(ch)}</span>`).join('');
}

function renderNav(data) {
  const links = [
    ['Work', '#work', ''],
    ['About', '#about', ''],
    ['Playground', '#services', ''],
    ['Resource', data?.rootFolderUrl || '#grid', data?.rootFolderUrl ? ' target="_blank" rel="noopener"' : ''],
  ];
  return `
  <nav class="nv" aria-label="Main">
    <div class="nv-bar">
      <a class="nv-logo" href="#top" aria-label="piven llya, back to top">${logoSvg({ size: 34, cls: 'nv-mark' })}</a>
      <ul class="nv-links">
        ${links.map(([label, href, extra]) => `<li><a class="nv-link" href="${esc(href)}"${extra}><span class="nv-sr">${esc(label)}</span><span aria-hidden="true">${rollLetters(label)}</span></a></li>`).join('')}
      </ul>
      <button class="nv-mail" type="button" data-s="0" data-email="${esc(CONTACT_EMAIL)}" aria-label="Copy email address ${esc(CONTACT_EMAIL)}">
        <span class="nv-stack" aria-hidden="true">
          <span>${esc(CONTACT_EMAIL)}</span>
          <span>Copy this email</span>
          <span><svg class="nv-check" viewBox="0 0 16 16" fill="none" stroke="#22a35a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 5"/></svg>Copied</span>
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
      // Lock the pill to the email's width so the shorter states never shrink it
      btn.style.width = Math.ceil(btn.getBoundingClientRect().width) + 'px';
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
// Instant local iframe video player (~1.8 KB HTML, served from RAM in <1ms)
function renderEmbedPlayer(id, name, f = '') {
  const safeId = encodeURIComponent(id);
  const safeTitle = escapeHtml(name || 'Video');
  const posterAttr = ` poster="/thumb/${safeId}"`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeTitle} — piven llya</title>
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
const PICKS = {
  heroBg: '1-Ct8T-LX18xbWewa72xTMQ4p_GoXQLpu', // Male Quran Ad (1080p landscape)
  desk: '1jma8IrbbINlbI3Dw6zZwt0ORxRCvOONb', // Father Gould (pen on paper)
  // Hero reel: landscape shots rendered live as ASCII, glitch-cut every few seconds (first one = heroBg)
  reel: [
    '1-Ct8T-LX18xbWewa72xTMQ4p_GoXQLpu', // Quran Ad | Male Quran Ad Final
    '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY', // Creative Works | Bugh Balobasha
    '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj', // Creative Works | Bengal 12 FPS
    '1AFptQanASaGJ67zxlMgWBWbWJ0cc27q3', // Creative Works | Monorid RGY White Text
  ],
};
// Marquee: what I cut, each followed by a frame from that kind of work
const SERVICES = [
  ['Short-form', '1NV-WmoiTftmBeIluscRDPw1pEbm5_CHX'],
  ['UGC ads', '1MitEQLi62ZBiF99d3woo6xmW1-zktf-P'],
  ['Talking heads', '1tMJ2Uy40ikYi5asEPcQAK6PYjXrFUyCT'],
  ['Anime edits', '11t-neE6aTH0cTqGt5nHYI9Ar0TJOMUPZ'],
  ['Brand stories', '1_HAnXpox1bUCQlkmKmaY3Dzj8WXDYgix'],
  ['Travel ads', '18sEphoBe5Q6YhA3gGvxa96W2JJ-sbAyP'],
  ['Creative work', '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY'],
];
// Statement capsules (Gojo Complex, Short Form 11)
const FEAT_CAPS = ['1j0odb3DF6j2yL1pafrtlp0z5s9eleySH', '1iGJS7Ha4FomFnNe1th9ciK6xLMbi2_Yc'];
// MY WORK: each letter is filled with a frame from one of these clips (hover swaps it)
const OW_FILLS = [
  '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY', // Bugh Balobasha (red tiger)
  '1j0odb3DF6j2yL1pafrtlp0z5s9eleySH', // Gojo Complex
  '1tMJ2Uy40ikYi5asEPcQAK6PYjXrFUyCT', // Why Apple Feels Different
  '1AFptQanASaGJ67zxlMgWBWbWJ0cc27q3', // Monorid RGY
  '1MitEQLi62ZBiF99d3woo6xmW1-zktf-P', // Touchable 6th
  '1A_vjtWT8cUEozSxpaeX8E3waUmwP7xmw', // Will Your Startup Survive
];
// Home page selection, in display order.
const CURATED = [
  '1_HAnXpox1bUCQlkmKmaY3Dzj8WXDYgix', // The Edit Interior Designer | The Edit African Mask
  '1MitEQLi62ZBiF99d3woo6xmW1-zktf-P', // UGC Ad | Touchable 6th
  '1j0odb3DF6j2yL1pafrtlp0z5s9eleySH', // Anime Story Shorts | Gojo Complex
  '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY', // Creative Works | Bugh Balobasha
  '1tMJ2Uy40ikYi5asEPcQAK6PYjXrFUyCT', // Talking Head Video | Why Apple Feels Different Algrowvert
  '18sEphoBe5Q6YhA3gGvxa96W2JJ-sbAyP', // FanFly Ads | FanFly 3
  '1NV-WmoiTftmBeIluscRDPw1pEbm5_CHX', // Short Form for YT | 27 1 Mansib Mihir
  '17UgCcjNBfpx0v5EsqpARhqrNgfKJW8P9', // UGC Ad | Tarot, Product Demo (BeforeAfter)
  '11t-neE6aTH0cTqGt5nHYI9Ar0TJOMUPZ', // Anime Story Shorts | Gojo Six Eyes
  '1DcatFcc2EsDGleTCcPN1NC4vEP8SnkZV', // Short Form for YT | 25 1 Mansib Mihir
  '1XTrIIOVoas_88pDJJXEuxdcYORnTDA1m', // FanFly Ads | FanFly 5 Hook 2
  '1qcqwhBuiHEVm9ZqtICMT7ddbnJN9uG5U', // Creative Works | Shomudro coded
  '1hR2aCwSDTQljOFMmIxzLQNAQljt0ySab', // Anime Story Shorts | The Love Hashira 1
  '1eWI7Mfxd17LWA9pV3O-OGgHqI99Y2_we', // UGC Ad | Touchable final
  '1kFQQ859dBX5xSV2LcjPp18U8abIoUEi2', // The Edit Interior Designer | The edit 8th story
  '1A_vjtWT8cUEozSxpaeX8E3waUmwP7xmw', // Talking Head Video | Will Your Startup Survive Algrowvert
  '11xxAxwTokukeyGi8MFAbNLaJYwyoB4uV', // FanFly Ads | FanFly 2 (2)
  '1rmwhpFTW7cYMeC8fFcqeU6ATSPAHjSba', // Talking Head Video | Perfection is killing your Growth
  '1AFptQanASaGJ67zxlMgWBWbWJ0cc27q3', // Creative Works | Monorid RGY White Text
  '1iGJS7Ha4FomFnNe1th9ciK6xLMbi2_Yc', // Short Form for YT | 11 1 Mansib Mihir
  '14GnUzfFS29Fg1tYKdTM6uEFCcLapS6f9', // The Edit Interior Designer | Timelapse final
];

// The curated 21 (7 categories x 3) in display order (falls back to the whole library if none match, e.g. a new Drive folder)
function homeVideos(data) {
  const all = data?.videos || [];
  const byId = new Map(all.map((v) => [v.id, v]));
  const picked = CURATED.map((id) => byId.get(id)).filter(Boolean);
  return picked.length ? picked : all;
}

// Client stickers around the MY WORK heading.
const CLIENT_STICKERS = [
  // label, colour, rotation, left %, top %, parallax factor
  ['The Edit', '#d4f665', -10, 6, 10, 1],
  ['Touchable', '#c4bff5', 8, 74, 4, -0.6],
  ['FanFly', '#f6a072', -6, 1, 58, 0.8],
  ['Algrowvert', '#9cc0f7', 11, 84, 52, -1],
  ['Aija', '#f7e26b', -4, 44, -2, 0.9],
];
// One line per category.
const GROUP_BLURBS = {
  'The Edit Interior Designer': 'Story reels, timelapses and shorts for an interior design studio. Slow passes across art, sculpture and furniture, and a ladder-and-tape timelapse of an install.',
  'UGC Ad': 'Creator-style product ads for Touchable and Aija. Selfie-camera reactions, card tricks at the table and a POV demo that turns a photo into playing or tarot cards, cut as quick-cut and before-and-after versions.',
  'Short Form for YT': 'Skit-format shorts cut for retention, captioned line by line. Every speaker gets a role tag like Wife, Husband or Daughter, so the joke still reads with the sound off.',
  'Creative Works': 'Personal experiments with texture, glitch, frame rate and colour. A red tiger study, a coded ASCII sea and a green glitch title sequence.',
  'Talking Head Video': 'Founder-led talking heads with bold cover frames for Algrowvert. Each one opens on a single strong line, like Why Apple Feels Different or Perfection is killing your Growth, set in heavy type over a dark frame.',
  'Anime Story Shorts': 'Anime story edits with punchy, word-by-word captions. Gojo from Jujutsu Kaisen and the Love Hashira from Demon Slayer, cut to a voiceover with one big word on screen at a time.',
  'FanFly Ads': 'Travel ads for football fans, with hooks tested side by side. Stadium crowds, club shops and VIP seats, with an on-screen hook in the first second and several openings cut for the same ad.',
  'Bangla Talking Head Videos': 'Bangla explainers on tech and careers, built for the feed. A Bengali headline sits above the speaker, so each clip asks its question before the first word is spoken.',
  'Real Estate Videos': 'Webinar clips for real estate investors, one idea per cut. Each short pulls a single topic from a longer session, like cash flow or downside risk, with a teal title card over the speaker.',
  'Somerset Kwerk Furniture': 'Maker stories and product walk-throughs for a furniture brand. Close details of wood and brass, a showroom walk-through and a sit-down with the people who build the pieces.',
  'QuickDoctor Ad': 'Explainer ad for a doctor booking app. A doctor at a laptop in a bright office, cut to show how an appointment gets booked from start to finish.',
  'Long Talking Head': 'Long-form interview and podcast cuts. A full episode on what inventors should know about 3D printing, edited for pace without losing the detail.',
  'Long Videos': 'Documentary-style long edits. Personal stories told through interviews, archive footage and close handwritten detail.',
  'Quran Ad': 'Cinematic spots for a Quran learning brand. Shallow-focus close-ups of the pages, with separate cuts made for male and female voices.',
};
// Quick-nav (bottom right): sections it can jump to
const QN_SECTIONS = [['top', 'Highlights'], ['work', 'Work'], ['services', 'Editing desk'], ['contact', 'Contact']];
// Dots band phrase.
const DOT_WORDS = ['Edits', 'that', 'make', 'people', 'stop', 'scrolling'];

const PAGE_TITLE = 'piven llya | Video Editor: Short-Form, UGC Ads, Talking Heads';
const META_DESC = (n) => `piven llya, video editor. Short-form, UGC ads, talking heads, anime story shorts and brand stories: ${n} selected edits.`;

const LANDSCAPE_FOLDERS = new Set(['Long Videos', 'Quran Ad', 'Long Talking Head', 'Creative Works', 'QuickDoctor Ad']);
const FOLDER_LABELS = [[/^Doctor\b.*\bAd$/, 'QuickDoctor Ad']];
const topFolder = (v) => {
  const raw = String(v.folderPath || '').split(' / ')[0] || 'Other';
  const hit = FOLDER_LABELS.find(([re]) => re.test(raw));
  return hit ? hit[1] : raw;
};
const cleanName = (n) => {
  const t = String(n || '')
    .replace(/\.(mp4|mov|m4v|webm|mkv|avi)$/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\bai\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

function renderPage(data, origin = '') {
  const videos = homeVideos(data);
  const byId = new Map(videos.map((v) => [v.id, v]));
  // Hero background and desk clip come from the full library (they sit outside the curated 21)
  const libById = new Map((data?.videos || []).map((v) => [v.id, v]));
  const heroBg = libById.get(PICKS.heroBg) || videos[0];
  const desk = libById.get(PICKS.desk) || videos[1] || videos[0];
  const libFolders = new Set((data?.videos || []).map(topFolder)).size;
  const reelList = PICKS.reel.map((id) => libById.get(id)).filter(Boolean);
  if (!reelList.length && heroBg) reelList.push(heroBg);
  const reelJson = JSON.stringify(reelList.map((v) => ({ id: v.id, n: cleanName(v.name) }))).replace(/</g, '\\u003c');
  const reel0 = reelList[0] || heroBg;

  // Carousel: vertical clips, up to two per folder, 12 total
  const perFolder = {};
  const featured = [];
  for (const v of videos) {
    const f = topFolder(v);
    if (LANDSCAPE_FOLDERS.has(f)) continue;
    perFolder[f] = (perFolder[f] || 0) + 1;
    if (perFolder[f] <= 2 && featured.length < 12) featured.push(v);
  }
  while (featured.length < 3 && videos[featured.length]) featured.push(videos[featured.length]);

  // Filter pills: folders by size
  const counts = {};
  for (const v of videos) counts[topFolder(v)] = (counts[topFolder(v)] || 0) + 1;
  const folders = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);

  // Chapters: curated clips grouped by category, in first-appearance order (timeline + viewer both follow this)
  const groupOrder = [];
  const groupMap = new Map();
  for (const v of videos) {
    const f = topFolder(v);
    if (!groupMap.has(f)) { groupMap.set(f, []); groupOrder.push(f); }
    groupMap.get(f).push(v);
  }
  const ordered = groupOrder.flatMap((f) => groupMap.get(f));
  const lib = ordered.map((v) => ({ id: v.id, n: cleanName(v.name), f: topFolder(v), u: v.viewUrl, w: LANDSCAPE_FOLDERS.has(topFolder(v)) ? 1 : 0 }));
  const libJson = JSON.stringify(lib).replace(/</g, '\\u003c');
  const featJson = JSON.stringify(featured.map((v) => v.id));

  const thumb = (id, w) => `/thumb/${encodeURIComponent(id)}${w ? `?w=${w}` : ''}`;
  // Timeline clips: one per pick, a lime ruler tick marks where each chapter starts
  const clipsHtml = ordered.map((v, k) => {
    const f = topFolder(v), wide = LANDSCAPE_FOLDERS.has(f), first = groupMap.get(f)[0] === v;
    return `
            <li class="tl-clip${wide ? ' wide' : ''}" data-cat="${escapeHtml(f)}" data-n="${String(k + 1).padStart(2, '0')}"${first ? ' data-first' : ''}>
              <button class="tl-media wk-media" type="button" data-open="${escapeHtml(v.id)}" aria-label="Open ${escapeHtml(cleanName(v.name))}"><video class="wk-video" data-id="${escapeHtml(v.id)}" poster="${thumb(v.id, wide ? 960 : 480)}" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"></video><span class="wk-skim" aria-hidden="true"><i></i><b>00:00:00</b></span></button>
              <p class="tl-meta"><span class="tl-name">${escapeHtml(cleanName(v.name))}</span><small>${escapeHtml(f)}</small></p>
            </li>`;
  }).join('');
  const chipsHtml = groupOrder.map((f, k) => `<button type="button" class="chip${k === 0 ? ' on' : ''}" data-jump="${escapeHtml(f)}">${escapeHtml(f)}<small>${groupMap.get(f).length}</small></button>`).join('');
  // Statement: word by word, with two clip capsules set into the line
  let wi = 0;
  const word = (w) => `<span class="w" style="--i:${wi++}">${escapeHtml(w)}</span>`;
  const capsule = (id) => `<span class="cap w" style="--i:${wi++};--img:url('${thumb(id, 480)}')" aria-hidden="true"></span>`;
  const statementHtml = [word('Edits'), capsule(FEAT_CAPS[0]), word('that'), word('make'), word('people'), capsule(FEAT_CAPS[1]), word('stop'), word('scrolling.')].join(' ');
  const mqHtml = SERVICES.map(([label, id]) => `<span class="mq-item">${escapeHtml(label)}<span class="cap" style="--img:url('${thumb(id, 480)}')"></span></span>`).join('');
  let fillK = 0;
  const myWork = [...'MY WORK']
    .map((ch, i) => {
      if (ch === ' ') return '<span class="ow-sp"> </span>';
      const fid = OW_FILLS[fillK++ % OW_FILLS.length];
      return `<span class="ow-l" data-fill="${escapeHtml(fid)}" style="--i:${i};--r0:${[-28, 18, -12, 0, 24, -20, 14, -30][i]}deg;--img:url('/thumb/${encodeURIComponent(fid)}?w=480')">${ch}</span>`;
    })
    .join('');
  const stickers = CLIENT_STICKERS.map(([label, c, r, x, y, p], k) => {
    const fx = Math.round((x < 50 ? -1 : 1) * (80 + k * 18));
    const fy = Math.round((y < 50 ? -1 : 1) * (60 + k * 10));
    return `<span class="ow-st" style="--x:${x}%;--y:${y}%;--r:${r}deg;--c:${c};--k:${k};--p:${p};--fx:${fx}px;--fy:${fy}px"><span class="ow-st-pop"><span class="ow-st-in">${escapeHtml(label)}</span></span></span>`;
  }).join('');

  const sparkPath = 'M73 157H77A48 45 0 0 0 125 202V206A49 57 0 0 0 76 263H72A46 43 0 0 0 26 220V216A47 59 0 0 0 73 157Z';
  const panel = (slot) => {
    const v = featured[slot % featured.length];
    return `<button class="spark-panel" type="button" data-slot="${slot}" style="clip-path:url(#spark-${slot})" aria-label="Play ${escapeHtml(cleanName(v?.name))}">
          <video data-id="${escapeHtml(v.id)}" poster="/thumb/${encodeURIComponent(v.id)}" muted loop playsinline preload="metadata" aria-hidden="true"></video>
          <span class="spark-shade" aria-hidden="true"></span>
          <span class="spark-cap"><span class="spark-play" aria-hidden="true">&#9656;</span><span class="spark-label">${escapeHtml(cleanName(v?.name))}</span></span>
        </button>`;
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="application-name" content="piven llya" />
  <meta name="description" content="${escapeHtml(META_DESC(videos.length))}" />
  <link rel="canonical" href="${escapeHtml(origin)}/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(PAGE_TITLE)}" />
  <meta property="og:description" content="${escapeHtml(META_DESC(videos.length))}" />
  <meta property="og:url" content="${escapeHtml(origin)}/" />
  <meta property="og:image" content="${escapeHtml(origin)}/thumb/${encodeURIComponent(heroBg.id)}?w=1280" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="#0b0a09" />
  <link rel="icon" type="image/svg+xml" href="${FAVICON}" />
  <title>${escapeHtml(PAGE_TITLE)}</title>
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&amp;family=JetBrains+Mono:wght@400;500;600&amp;display=swap" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root { --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color-scheme: dark; }
    html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; scroll-behavior: smooth; background: #0b0a09; }
    body { background: #0b0a09; color: #f2efe9; min-height: 100vh;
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

    /* ---------- Hero: MANSIB cut out of the reel. Real footage inside the letters, live ASCII outside; scroll zooms through the I ---------- */
    .hz { position: relative; height: 270svh; }
    .fx-hero { position: sticky; top: 0; height: 100svh; min-height: 560px; isolation: isolate; overflow: hidden; background: #0b0a09; color: #ffffff; }
    .fx-bg { position: absolute; inset: 0; z-index: -4; width: 100%; height: 100%; object-fit: cover; object-position: 65% 45%; }
    .fx-bg.on { z-index: -3; }
    .fx-ascii { position: absolute; inset: 0; z-index: -2; display: block; width: 100%; height: 100%; opacity: 0; transition: opacity .9s ease; }
    .fx-ascii.on { opacity: 1; }
    .fx-ascii[hidden] { display: none; }
    .fx-scrim { position: absolute; inset: 0; z-index: -1; pointer-events: none;
      background: linear-gradient(0deg, rgba(11,10,9,.94) 0%, rgba(11,10,9,0) 40%), linear-gradient(180deg, rgba(11,10,9,.6) 0%, rgba(11,10,9,0) 20%); }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .fx-name-vis { display: none; position: absolute; left: 0; right: 0; top: 44%; transform: translateY(-50%); text-align: center;
      font-size: 18vw; font-weight: 900; letter-spacing: -.04em; line-height: .8; }
    html.no-gl .fx-name-vis { display: block; }
    .fx-inner { position: relative; height: 100%; display: flex; flex-direction: column; padding-top: 24px; padding-bottom: clamp(20px, 4vh, 44px); }
    .fx-hud { position: relative; align-self: flex-start; margin-top: 76px; display: inline-flex; align-items: center; gap: 12px; max-width: 100%; min-height: 36px;
      padding: 0 14px; overflow: hidden; border: 1px solid rgba(255,255,255,.22); border-radius: 999px; background: rgba(10,8,7,.5);
      -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); color: rgba(255,255,255,.75); cursor: pointer; touch-action: manipulation;
      font: 500 12px/1 var(--mono); font-variant-numeric: tabular-nums;
      transition: background-color .2s ease, border-color .2s ease, transform .25s cubic-bezier(.34,1.56,.64,1); }
    .fx-hud:hover { background: rgba(10,8,7,.75); border-color: rgba(255,255,255,.5); }
    .fx-hud:active { transform: scale(.97); }
    .fx-hud-n { min-width: 0; max-width: 24ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #ffffff; }
    .fx-hud-go { color: #d4f665; white-space: nowrap; }
    .fx-hud-bar { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: #d4f665; transform-origin: 0 50%; transform: scaleX(0); }
    @media (max-width: 480px) { .fx-hud { gap: 9px; } .fx-hud-n { max-width: 11ch; } }
    .fx-foot { margin-top: auto; display: grid; gap: 22px; justify-items: start; }
    .fx-kicker { margin-bottom: 12px; font: 500 13px/1.2 var(--mono); color: rgba(255,255,255,.72); }
    .fx-title { max-width: 20ch; font-size: clamp(30px, 3.6vw, 56px); line-height: 1; font-weight: 700; font-stretch: 88%; letter-spacing: -.035em; }
    .fx-title em { font-style: normal; color: #d4f665; }
    .fx-ctas { display: flex; flex-wrap: wrap; gap: 12px; }

    /* ---------- Featured: the statement, and three clips that burst out of sparkles ---------- */
    .feat { position: relative; padding: clamp(88px, 12vw, 168px) 0 clamp(72px, 9vw, 128px); }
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
    .feat-sub { margin-top: 28px; max-width: 34rem; font-size: 17px; line-height: 1.6; color: #a8a49c; }
    .feat-sub b { color: #f2efe9; font-weight: 600; }
    .fx-portfolio { min-width: 0; color: #ffffff; }
    .fx-portfolio-head { margin-bottom: 12px; display: flex; justify-content: space-between; font: 500 13px/1 var(--mono); color: #a8a49c; font-variant-numeric: tabular-nums; }
    .hero-row { display: flex; justify-content: space-between; gap: clamp(8px, 1.6vw, 20px); }
    .spark-panel { position: relative; flex: 1 1 0; max-width: 200px; aspect-ratio: 150 / 420; max-height: 440px; border: 0; padding: 0;
      background: #283237; overflow: hidden; cursor: pointer; color: #ffffff; text-align: left; font: inherit; will-change: transform; }
    html.js .feat:not(.sparked) .spark-panel { transform: scale(.2); }
    .spark-panel video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s cubic-bezier(.16,1,.3,1); }
    .spark-panel:hover video { transform: scale(1.06); }
    .spark-shade { position: absolute; inset: 0; background: linear-gradient(0deg, #000000 0%, rgba(0,0,0,.15) 45%, transparent 70%); }
    .spark-cap { position: absolute; left: 12%; right: 12%; top: 58%; display: grid; gap: 8px; justify-items: start; }
    .spark-play { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: rgba(0,0,0,.7); font-size: 12px;
      transition: transform .35s cubic-bezier(.34,1.56,.64,1), background-color .2s ease; }
    .spark-panel:hover .spark-play, .spark-panel:focus-visible .spark-play { transform: scale(1.15); background: #d4f665; color: #000000; }
    .spark-panel:focus-visible .spark-label { text-decoration: underline; }
    .spark-label { font-size: 13px; font-weight: 500; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .fx-controls { margin-top: 16px; display: flex; align-items: center; gap: 8px; }
    .fx-track { margin-left: 8px; height: 1px; flex: 1; background: rgba(255,255,255,.25); }
    .fx-track i { display: block; height: 1px; background: #d4f665; transition: width .45s cubic-bezier(.16,1,.3,1); }

    /* ---------- Marquee: what I cut, each word followed by a frame from that kind of work; scroll pushes it ---------- */
    .mq { overflow: hidden; padding: clamp(26px, 3.6vw, 46px) 0; border-top: 1px solid rgba(255,255,255,.1); border-bottom: 1px solid rgba(255,255,255,.1); }
    .mq-track { display: flex; width: max-content; align-items: center; will-change: transform; }
    .mq-item { display: inline-flex; align-items: center; gap: .3em; padding-right: .3em; font-size: clamp(50px, 8.4vw, 136px); font-weight: 900; font-stretch: 72%;
      letter-spacing: -.025em; line-height: 1; text-transform: uppercase; white-space: nowrap; }
    .mq-item:nth-child(odd) { color: transparent; -webkit-text-stroke: 1.5px rgba(242,239,233,.9); }
    .mq-item .cap { width: 1.6em; height: .76em; }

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
    .tl-head { width: 100%; display: flex; justify-content: space-between; align-items: baseline; gap: 16px; margin-bottom: 84px; font: 500 13px/1 var(--mono); color: #a8a49c; font-variant-numeric: tabular-nums; }
    .tl-cat { font-family: "Archivo", ui-sans-serif, system-ui, sans-serif; font-size: clamp(24px, 2.6vw, 38px); font-weight: 800; font-stretch: 80%; letter-spacing: -.02em; color: #f2efe9; }
    .tl-stage { position: relative; }
    .tl-track { position: relative; display: flex; align-items: flex-end; gap: clamp(16px, 2vw, 28px); list-style: none; margin: 0;
      padding: 0 calc(50vw - var(--h) * .28) 66px; will-change: transform; transform-origin: 50% 100%; }
    .tl-track::after { content: ""; position: absolute; left: 0; right: 0; bottom: 24px; height: 1px; background: rgba(255,255,255,.2); }
    @media (max-width: 767px) {
      .tl { --h: 60svh; }
      .tl-track { overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; }
      .tl-track::-webkit-scrollbar { display: none; }
      .tl-clip { scroll-snap-align: center; }
    }
    .tl-clip { position: relative; flex: none; opacity: .38; transform: scale(.86); transform-origin: 50% 100%;
      transition: opacity .5s ease, transform .7s cubic-bezier(.16,1,.3,1); }
    .tl-clip.on { opacity: 1; transform: none; }
    .tl-clip::before { content: attr(data-n); position: absolute; left: 0; top: calc(100% + 42px); height: 14px; padding-left: 6px; border-left: 1px solid rgba(255,255,255,.4);
      font: 500 11px/14px var(--mono); color: #6f6b64; }
    .tl-clip[data-first]::before { border-left: 2px solid #d4f665; color: #d4f665; }
    .tl-media { position: relative; display: block; height: var(--h); aspect-ratio: 9 / 16; padding: 0; border: 0; border-radius: 14px; overflow: hidden;
      background: #1a1816; cursor: pointer; transform: translateZ(0); }
    .tl-clip.wide .tl-media { height: calc(var(--h) * .62); aspect-ratio: 16 / 9; }
    .tl-media video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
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

    /* ---------- Editing desk ---------- */
    .desk { padding: clamp(80px, 10vw, 140px) 0; border-top: 1px solid rgba(255,255,255,.08); }
    .desk-grid { max-width: 1488px; margin: 0 auto; display: grid; gap: 40px; align-items: center; }
    @media (min-width: 768px) { .desk-grid { grid-template-columns: 1fr 1fr; } }
    .desk h2 { margin-top: 16px; font-size: clamp(48px, 6vw, 96px); line-height: .92; font-weight: 800; font-stretch: 78%; letter-spacing: -.04em; text-wrap: balance; }
    .desk p.lead { margin-top: 18px; max-width: 28rem; line-height: 1.6; color: #a8a49c; }
    .desk .pill-light { margin-top: 26px; }
    .desk-card { border-radius: 24px; background: #151311; padding: 12px; color: #ffffff; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
    .desk-card video { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 16px; background: #2a2622; }
    .desk-bar { margin-top: 12px; display: flex; align-items: center; gap: 12px; padding: 0 8px 8px; font: 500 12px/1 var(--mono); }
    .desk-line { position: relative; height: 12px; flex: 1; border-radius: 999px; background: #d4f665; }
    .desk-line i { position: absolute; top: -4px; bottom: -4px; width: 3px; margin-left: -1.5px; border-radius: 2px; background: #ffffff;
      left: calc(var(--p, 0) * 100%); box-shadow: 0 0 0 2px #000000; }

    /* ---------- About ---------- */
    .about { padding: clamp(80px, 10vw, 140px) 0 24px; border-top: 1px solid rgba(255,255,255,.08); }
    .about h2 { margin-top: 16px; max-width: 16ch; font-size: clamp(46px, 6vw, 96px); line-height: .92; font-weight: 800; font-stretch: 78%; letter-spacing: -.04em; text-wrap: balance; }
    .about-cols { margin-top: 40px; display: grid; gap: 24px; }
    @media (min-width: 900px) {
      .about-cols { grid-template-columns: clamp(280px, 36vw, 460px) minmax(0, 1fr); column-gap: clamp(40px, 5vw, 80px); row-gap: 20px; align-content: start; }
      .about-photo { grid-row: 1 / span 3; position: sticky; top: 96px; }
    }
    .about-cols p { font-size: 17px; line-height: 1.65; color: #bdb8af; max-width: 52ch; text-wrap: pretty; }
    .about-photo { margin: 0; min-width: 0; }
    .about-frame { position: relative; aspect-ratio: 4 / 5; border-radius: 14px; overflow: hidden; background: #283237; }
    .about-frame img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 72%; }
    .about-ascii { position: absolute; inset: 0; display: block; width: 100%; height: 100%; pointer-events: none; transition: opacity .5s ease; }
    .about-photo.done .about-ascii { opacity: 0; }
    .about-photo.done.lensing .about-ascii { opacity: 1; transition-duration: .15s; }
    .about-photo figcaption { margin-top: 12px; display: flex; justify-content: space-between; gap: 12px; font-size: 14px; }
    .about-photo figcaption strong { font-weight: 600; }
    .about-photo figcaption span { font: 500 12px/1.4 var(--mono); color: #8d8a83; }

    /* ---------- Dialog ---------- */
    .dlg { margin: auto; max-height: 90dvh; width: min(92vw, 860px); overflow: auto; overscroll-behavior: contain; border-radius: 24px;
      border: 1px solid rgba(255,255,255,.2); background: #101010; padding: 20px; color: #ffffff; }
    @media (min-width: 640px) { .dlg { padding: 32px; } }
    .dlg::backdrop { background: rgba(0,0,0,.75); }
    .dlg[open] { animation: dlg-in .45s cubic-bezier(.34,1.56,.64,1); }
    @keyframes dlg-in { from { opacity: 0; transform: translateY(24px) scale(.96); } to { opacity: 1; transform: none; } }
    .dlg-head { margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .dlg-head h2 { font-size: 24px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dlg-player { margin: 0 auto; aspect-ratio: 9 / 16; max-height: 60vh; border-radius: 12px; overflow: hidden; background: #303634; }
    .dlg-player.wide { aspect-ratio: 16 / 9; max-height: 50vh; }
    .dlg-player iframe { width: 100%; height: 100%; border: 0; display: block; }
    .dlg-meta { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; }
    .dlg-meta a { color: #ffffff; }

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
    .vw-frame > img, .vw-frame > video, .vw-frame > canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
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
    .ed-video { display: block; width: 100%; aspect-ratio: 16 / 9; max-height: 45vh; border-radius: 12px; background: #000000; }
    .ed-empty { display: grid; place-items: center; aspect-ratio: 16 / 9; max-height: 38vh; border-radius: 12px; border: 1px solid rgba(255,255,255,.25);
      background: #000000; padding: 16px; text-align: center; }
    .ed-src { margin-top: 16px; display: grid; gap: 12px; }
    @media (min-width: 640px) { .ed-src { grid-template-columns: 1fr 1fr; } }
    .ed-src label, .ed-range label { display: block; font-size: 14px; }
    .ed-src select, .ed-src input[type=file] { margin-top: 4px; display: block; width: 100%; min-height: 44px; font: inherit; font-size: 14px;
      color: #ffffff; background: #1c1c1c; border: 1px solid rgba(255,255,255,.25); border-radius: 12px; padding: 8px 12px; }
    .ed-src input[type=file]::file-selector-button { margin-right: 12px; border: 0; border-radius: 999px; background: #ffffff; color: #000000;
      padding: 6px 12px; font: inherit; font-weight: 600; cursor: pointer; }
    .ed-range { margin-top: 12px; display: grid; gap: 12px; }
    .ed-range input { display: block; width: 100%; height: 44px; accent-color: #bef264; }
    .ed-note { margin-top: 16px; font-size: 14px; color: #d4d4d8; }
    .ed-err { margin-top: 8px; color: #fca5a5; }
    .pill[disabled] { opacity: .5; cursor: not-allowed; }
    /* ---------- Quick-nav (short navbar, bottom right) ---------- */
    .qn { position: fixed; right: 20px; bottom: 20px; z-index: 45; width: 224px; height: 52px; border-radius: 999px; background: #ffffff; color: #111111;
      box-shadow: 0 0 0 1px rgba(17,17,17,.06), 0 14px 34px -10px rgba(17,17,17,.28); overflow: hidden;
      transition: width .55s cubic-bezier(.34,1.32,.64,1), height .55s cubic-bezier(.34,1.32,.64,1), border-radius .45s ease; }
    .qn.open { border-radius: 20px; }
    .qn-pill { position: absolute; inset: 0; display: flex; align-items: center; gap: 10px; padding: 0 14px 0 8px; border: 0; background: none; color: inherit;
      font: inherit; cursor: pointer; transition: opacity .2s ease, transform .35s cubic-bezier(.34,1.56,.64,1); }
    .qn.open .qn-pill { opacity: 0; transform: scale(.85); pointer-events: none; }
    .qn-ring { flex: none; width: 36px; height: 36px; border-radius: 50%; background: #1f1f1f; display: grid; place-items: center; }
    .qn-ring svg { width: 24px; height: 24px; transform: rotate(-90deg); }
    .qn-ring circle { fill: none; stroke-width: 3; }
    .qn-ring .bg { stroke: rgba(255,255,255,.18); }
    .qn-ring .fg { stroke: #d4f665; stroke-linecap: round; stroke-dasharray: 50.27; stroke-dashoffset: var(--qo, 50.27); transition: stroke-dashoffset .5s ease; }
    @supports (animation-timeline: scroll()) {
      .qn-ring .fg { transition: none; animation: qn-prog linear both; animation-timeline: scroll(root); }
      @keyframes qn-prog { from { stroke-dashoffset: 50.27; } to { stroke-dashoffset: 0; } }
    }
    .qn-label { position: relative; flex: 1; height: 20px; overflow: hidden; text-align: left; font-size: 14px; font-weight: 600; }
    .qn-label { min-width: 0; }
    .qn-label span { position: absolute; left: 0; top: 0; max-width: 100%; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .qn-dots { display: flex; gap: 4px; }
    .qn-dots i { width: 5px; height: 5px; border-radius: 50%; background: #d0d0d0; transition: background-color .3s ease, transform .3s cubic-bezier(.34,1.56,.64,1); }
    .qn-dots i.on { background: #111111; transform: scale(1.35); }
    .qn-chev { font-size: 11px; color: #6b6b6b; }
    .qn-card { position: absolute; left: 0; top: 0; width: 300px; padding: 12px 14px 12px; opacity: 0; pointer-events: none; transition: opacity .2s ease; }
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
    @media (max-width: 640px) { .qn { right: 12px; bottom: 12px; } }
${FOOTER_CSS}
${NAV_CSS}
  </style>
</head>
<body>
${renderNav(data)}
  <div class="hz" id="top">
  <section class="fx-hero" aria-label="Showreel">
    <video class="fx-bg on" data-id="${escapeHtml(reel0.id)}" poster="/thumb/${encodeURIComponent(reel0.id)}?w=1280" muted loop playsinline preload="metadata" aria-hidden="true"></video>
    <video class="fx-bg" muted loop playsinline preload="none" aria-hidden="true"></video>
    <canvas class="fx-ascii" aria-hidden="true"></canvas>
    <div class="fx-scrim" aria-hidden="true"></div>
    <h1 class="fx-name"><span class="sr">Mansib, video editor</span><span class="fx-name-vis" aria-hidden="true">MANSIB</span></h1>
    <div class="wrap fx-inner">
      <button class="fx-hud" type="button" aria-label="Cut to the next shot in the reel">
        <span class="fx-hud-i">01/${String(reelList.length).padStart(2, '0')}</span>
        <span class="fx-hud-n">${escapeHtml(cleanName(reel0.name))}</span>
        <span class="fx-hud-tc">00:00:00:00</span>
        <span class="fx-hud-go" aria-hidden="true">Cut &#8594;</span>
        <i class="fx-hud-bar" aria-hidden="true"></i>
      </button>
      <div class="fx-foot">
        <div>
          <p class="fx-kicker">Portfolio of Mansib, video editor</p>
          <p class="fx-title"><span class="sr">I create motion for modern brands.</span><span aria-hidden="true">I create {<em>motion</em>}<br /> for modern brands.</span></p>
        </div>
        <div class="fx-ctas"><a href="#contact" class="pill pill-light">Book a Call &#8599;</a><a href="#work" class="pill pill-outline">View More Work</a></div>
      </div>
    </div>
  </section>
  </div>

  <section class="feat" id="featured" aria-labelledby="feat-title">
    <svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
      <defs>
        <clipPath id="spark-0" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
        <clipPath id="spark-1" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
        <clipPath id="spark-2" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
      </defs>
    </svg>
    <div class="wrap feat-grid">
      <div>
        <h2 class="feat-title" id="feat-title" aria-label="${escapeHtml(DOT_WORDS.join(' '))}.">${statementHtml}</h2>
        <p class="feat-sub">Short-form, UGC ads, talking heads and brand stories. <b>${videos.length} picks</b> below, from a library of ${(data?.videos || []).length} edits.</p>
      </div>
      <div class="fx-portfolio">
        <div class="fx-portfolio-head"><span>Inside the portfolio</span><span class="fx-count">01 / ${String(featured.length).padStart(2, '0')}</span></div>
        <div class="hero-row">${panel(0)}${panel(1)}${panel(2)}</div>
        <div class="fx-controls">
          <button type="button" class="pill pill-outline pill-round" data-step="-1" aria-label="Previous clips">&larr;</button>
          <button type="button" class="pill pill-outline pill-round" data-step="1" aria-label="Next clips">&rarr;</button>
          <div class="fx-track" aria-hidden="true"><i style="width:${(100 / featured.length).toFixed(2)}%"></i></div>
        </div>
      </div>
    </div>
  </section>

  <section class="mq" aria-label="${escapeHtml(SERVICES.map((s) => s[0]).join(', '))}">
    <div class="mq-track" aria-hidden="true">${mqHtml}${mqHtml}</div>
  </section>

  <section class="works" id="work">
    <div class="wrap">
      <div class="ow">
        <h2 class="ow-title" aria-label="My work"><span aria-hidden="true">${myWork}</span></h2>
        <div aria-hidden="true">${stickers}</div>
        <p class="ow-lede">${videos.length} picks from ${(data?.videos || []).length} edits, in ${folders.length} chapters. Scroll to scrub.</p>
        <div class="chips" role="group" aria-label="Jump to a chapter">${chipsHtml}</div>
      </div>
    </div>
    ${videos.length ? `<div class="tl">
      <div class="tl-pin">
        <div class="wrap tl-head"><span class="tl-cat">${escapeHtml(groupOrder[0] || '')}</span><span class="tl-count">01 / ${String(videos.length).padStart(2, '0')}</span></div>
        <div class="tl-stage">
          <ol class="tl-track">${clipsHtml}</ol>
          <div class="tl-playhead" aria-hidden="true"><span class="tl-tc">00:00:00:00</span></div>
        </div>
      </div>
    </div>` : '<p class="wrap empty-state">No videos yet. The Drive folder is being indexed, refresh in a minute.</p>'}
  </section>

  <section class="desk" id="services">
    <div class="wrap"><div class="desk-grid">
      <div>
        <p class="eyebrow">The editing desk</p>
        <h2>Find the right cut.</h2>
        <p class="lead">Pick any clip from the library or bring your own footage, mark an in and out point, and preview the cut without uploading anything.</p>
        <button type="button" class="pill pill-light" data-editor>Open Editor &#8599;</button>
      </div>
      <div class="desk-card">
        <video class="desk-video" data-id="${escapeHtml(desk.id)}" poster="/thumb/${encodeURIComponent(desk.id)}?w=960" muted loop playsinline preload="metadata" aria-label="${escapeHtml(cleanName(desk.name))}"></video>
        <div class="desk-bar"><span>IN</span><div class="desk-line"><i></i></div><span>OUT</span></div>
      </div>
    </div></div>
  </section>
  <section class="about" id="about">
    <div class="wrap">
      <p class="eyebrow">About</p>
      <h2>Edits made for the feed, and for the big screen.</h2>
      <div class="about-cols">
        <figure class="about-photo">
          <div class="about-frame"><img src="/mansib.webp?v=1" width="900" height="1200" loading="lazy" decoding="async" alt="Mansib in a white shirt, paddling an inflatable boat down a tree-lined river" /><canvas class="about-ascii" aria-hidden="true"></canvas></div>
          <figcaption><strong>Mansib</strong><span>Editor behind piven llya</span></figcaption>
        </figure>
        <p>I&rsquo;m Mansib, and I edit video for brands, creators and founders. My library holds ${(data?.videos || []).length} finished edits across ${libFolders} kinds of work, from short product ads to full interviews and documentary cuts. The ${videos.length} on this page are the ones I would show first.</p>
        <p>Most of my work is vertical and made for the feed: short-form skits with a caption for every speaker, founder talking heads that open on one strong line, anime story shorts, and product ads that look like a creator filmed them on a phone. The rest is landscape: documentary edits, long interviews, cinematic spots and personal experiments with texture, glitch and frame rate.</p>
        <p>The aim is the same in every format: create motion that modern brands can actually use. Sometimes that is a hook that stops a thumb mid-scroll, sometimes a caption that lands on the beat, sometimes a slow push on a single frame. Every clip here streams from my original Drive folder, so what plays on this page is the real delivered edit.</p>
      </div>
    </div>
  </section>
${renderFooter({ ...data, videos, totalFolders: folders.length, origin })}

  <dialog class="vw" aria-label="Clip viewer">
    <div class="vw-amb" aria-hidden="true"></div>
    <div class="vw-frame">
      <img alt="" />
      <video playsinline preload="auto" disablepictureinpicture></video>
      <canvas aria-hidden="true"></canvas>
      <p class="vw-note" hidden></p>
      <div class="vw-btns">
        <button type="button" class="vw-btn vw-snd" aria-pressed="true">Sound on</button>
        <button type="button" class="vw-btn vw-auto" aria-pressed="true">Autoplay on</button>
        <a class="vw-btn vw-drive" href="#" target="_blank" rel="noopener">Drive &#8599;</a>
      </div>
    </div>
  </dialog>

  <dialog class="dlg" aria-labelledby="dlg-title">
    <div class="dlg-head"><h2 id="dlg-title">Clip a Moment</h2><button type="button" class="pill pill-outline" data-close>Close</button></div>
    <div class="dlg-body"></div>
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
        ${folders.slice(0, 6).map((f, k) => `<button class="qn-chip" type="button" data-cat="${escapeHtml(f)}" style="--k:${k + 4}">${escapeHtml(f)}</button>`).join('')}
      </div>
      <button class="qn-go" type="button" data-editor>Open Editor</button>
      <p class="qn-note">Esc closes this panel.</p>
    </div>
  </div>

  <script>
    document.documentElement.classList.add('js');
    const LIB = ${libJson};
    const FEATURED = ${featJson};
    const byId = new Map(LIB.map((v) => [v.id, v]));
    // One source decision per clip, reused by every player on the page
    const srcCache = new Map();
    function srcFor(id) {
      if (!srcCache.has(id)) {
        srcCache.set(id, fetch('/api/src/' + encodeURIComponent(id)).then((r) => r.json())
          .then((j) => '/media/' + encodeURIComponent(id) + '?f=' + encodeURIComponent(j.f || 'orig'))
          .catch(() => '/media/' + encodeURIComponent(id) + '?f=orig'));
      }
      return srcCache.get(id);
    }
    function attach(v, then) {
      const id = v.dataset.id;
      if (!id || v.dataset.loaded) { if (then) then(); return; }
      v.dataset.loaded = '1';
      srcFor(id).then((u) => { if (v.dataset.loaded && v.dataset.id === id) { v.src = u; if (then) then(); } });
    }
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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
        'uniform sampler2D mask;uniform float useMask;uniform vec3 zm;',
        'varying vec2 uv;',
        'vec2 cover(vec2 q){float s=max(res.x/size.x,res.y/size.y);vec2 off=(res-size*s)*focus;return clamp((q-off)/s/size,0.,1.);}',
        'float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}',
        'void main(){',
        ' vec2 px=uv*res;',
        ' if(glitch>.001){float n=hash(vec2(floor(px.y/(cell*2.)),floor(time*30.)));px.x+=(n-.5)*glitch*res.x*.16*step(.6,n);}',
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
        ' float mk=0.;float ed=0.;',
        ' if(useMask>.5){vec2 mt=texture2D(mask,((px-zm.xy)/zm.z+zm.xy)/res).rg;mk=mt.r;ed=mt.g;}',
        ' float sel=abs(mk-inL);',
        ' float m=max(mix(max(base,sel),base*(1.-inL),invert),flash);',
        ' float ca=(glitch*10.+smoothstep(lens.z*.55,lens.z,d)*inL*5.)*dpr/res.x;',
        ' vec2 r=cover(px);',
        ' vec3 real=vec3(texture2D(src,r+vec2(ca,0.)).r,texture2D(src,r).g,texture2D(src,r-vec2(ca,0.)).b);',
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
      ['src', 'atlas', 'res', 'size', 'focus', 'bg', 'cell', 'glyphs', 'lens', 'wipe', 'invert', 'flash', 'glitch', 'time', 'dpr', 'mask', 'useMask', 'zm'].forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });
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
      const st = { lens: [0, 0, 0], wipe: 0, invert: 0, zoom: [0, 0, 1] };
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
        const vid = p.querySelector('video');
        vid.poster = '/thumb/' + id;
        vid.dataset.id = id;
        delete vid.dataset.loaded;
        vid.removeAttribute('src');
        attach(vid, () => vid.play().catch(() => {}));
        p.querySelector('.spark-label').textContent = v ? v.n : '';
        p.setAttribute('aria-label', 'Play ' + (v ? v.n : ''));
        p.dataset.id = id;
      }
      spark.panels.forEach((p, slot) => { p.dataset.id = FEATURED[slot % FEATURED.length]; });
      document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
        index = (index + Number(b.dataset.step) + FEATURED.length) % FEATURED.length;
        count.textContent = pad(index + 1) + ' / ' + pad(FEATURED.length);
        bar.style.width = ((index + 1) / FEATURED.length * 100).toFixed(2) + '%';
        spark.remorph(fill);
      }));
      spark.panels.forEach((p) => p.addEventListener('click', () => openClip(p.dataset.id)));
    })();

    // ---------- Dialog: clip viewer + trim editor ----------
    const dlg = document.querySelector('.dlg');
    const dlgTitle = document.getElementById('dlg-title');
    const dlgBody = dlg.querySelector('.dlg-body');
    let edCleanup = null;
    dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { if (edCleanup) edCleanup(); edCleanup = null; dlgBody.innerHTML = ''; });

    function openClip(id) { if (viewer) viewer.open(id); else openClipDialog(id); }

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

    // ---------- Viewer: only the curved screen, with Sound / Autoplay / Drive on its corner ----------
    // click the screen to pause, click outside or press Esc to close, arrow keys step through the picks
    const viewer = (function () {
      const d = document.querySelector('.vw');
      if (!d || !LIB.length) return null;
      const amb = d.querySelector('.vw-amb'), frame = d.querySelector('.vw-frame');
      const img = frame.querySelector('img'), video = frame.querySelector('video'), canvas = frame.querySelector('canvas'), note = frame.querySelector('.vw-note');
      const sndBtn = d.querySelector('.vw-snd'), autoBtn = d.querySelector('.vw-auto'), drive = d.querySelector('.vw-drive');
      const screen = Curved(canvas);
      if (!screen) canvas.remove();
      const audio = new Audio();
      audio.preload = 'auto';
      let i = 0, ar = 9 / 16, own = false, snd = true, auto = true, raf = 0, slow = 0, lastT = -1;
      try { auto = localStorage.getItem('vw-auto') !== '0'; } catch (e) {}

      function fit() {
        const pad = window.innerWidth < 640 ? 24 : 64;
        const mw = window.innerWidth - pad, mh = window.innerHeight - pad;
        const w = Math.min(mw, mh * ar), h = w / ar;
        frame.style.width = Math.round(w) + 'px';
        frame.style.height = Math.round(h) + 'px';
      }
      window.addEventListener('resize', () => { if (d.open) fit(); });

      function syncAudio(start) {
        if (own || !snd || !audio.src) return;
        if (Math.abs(audio.currentTime - video.currentTime) > 0.25) audio.currentTime = video.currentTime;
        if (start && audio.paused) audio.play().catch(() => setSound(false));
      }
      function setSound(on) {
        snd = on;
        sndBtn.setAttribute('aria-pressed', String(on));
        sndBtn.textContent = on ? 'Sound on' : 'Sound off';
        if (own) { video.muted = !on; audio.pause(); return; }
        video.muted = true;
        if (on && !video.paused) syncAudio(true); else audio.pause();
      }
      function setAuto(on) {
        auto = on;
        autoBtn.setAttribute('aria-pressed', String(on));
        autoBtn.textContent = on ? 'Autoplay on' : 'Autoplay off';
        video.loop = !on;
        try { localStorage.setItem('vw-auto', on ? '1' : '0'); } catch (e) {}
      }
      video.addEventListener('playing', () => { note.hidden = true; clearTimeout(slow); syncAudio(true); });
      video.addEventListener('pause', () => audio.pause());
      video.addEventListener('seeked', () => syncAudio(!video.paused));
      video.addEventListener('ended', () => { if (auto) load(i + 1); });
      video.addEventListener('loadedmetadata', () => { if (video.videoWidth && video.videoHeight) { ar = video.videoWidth / video.videoHeight; fit(); } });
      video.addEventListener('error', () => {
        if (!video.getAttribute('src')) return;
        note.hidden = false;
        note.innerHTML = 'This clip will not play here. <a href="' + esc(LIB[i].u || '#') + '" target="_blank" rel="noopener">Watch it on Drive</a>';
      });

      function tick() {
        raf = 0;
        if (!d.open) return;
        if (screen) {
          const ready = video.readyState >= 2 && video.videoWidth > 0;
          const fresh = ready && video.currentTime !== lastT;
          if (screen.draw(ready ? video : img, fresh)) frame.classList.add('gl');
          if (ready) lastT = video.currentTime;
        }
        raf = requestAnimationFrame(tick);
      }

      function load(k) {
        i = (k + LIB.length) % LIB.length;
        const v = LIB[i];
        d.setAttribute('aria-label', v.n);
        drive.href = v.u || '#';
        drive.hidden = !v.u;
        const poster = '/thumb/' + encodeURIComponent(v.id) + (v.w ? '?w=960' : '?w=480');
        amb.style.backgroundImage = "url('" + poster + "')";
        img.src = poster;
        ar = v.w ? 16 / 9 : 9 / 16;
        fit();
        note.hidden = true; clearTimeout(slow); lastT = -1;
        video.pause(); audio.pause();
        video.removeAttribute('src'); video.load();
        audio.removeAttribute('src');
        video.loop = !auto;
        slow = setTimeout(() => {
          if (video.readyState >= 3) return;
          note.hidden = false;
          note.innerHTML = 'Still pulling this one from Drive. <a href="' + esc(v.u || '#') + '" target="_blank" rel="noopener">Open it there</a> if it takes too long.';
        }, 12000);
        srcFor(v.id).then((u) => {
          if (LIB[i] !== v || !d.open) return;
          own = /f=orig/.test(u);
          if (!own) audio.src = '/audio/' + encodeURIComponent(v.id);
          video.src = u;
          setSound(snd);
          const p = video.play();
          // the browser may refuse autoplay with sound: start muted, the Sound button brings it back
          if (p && p.catch) p.catch(() => { setSound(false); video.play().catch(() => {}); });
        });
      }
      function open(id) {
        const k = LIB.findIndex((v) => v.id === id);
        if (k < 0) return;
        if (!d.open) d.showModal();
        frame.style.animation = 'none'; void frame.offsetWidth; frame.style.animation = '';
        load(k);
        if (!raf) raf = requestAnimationFrame(tick);
      }
      function toggle() { if (video.paused) { const p = video.play(); if (p && p.catch) p.catch(() => {}); } else video.pause(); }
      d.addEventListener('close', () => {
        clearTimeout(slow);
        video.pause(); audio.pause();
        video.removeAttribute('src'); video.load();
        audio.removeAttribute('src');
        frame.classList.remove('gl');
      });
      d.addEventListener('click', (e) => { if (!frame.contains(e.target)) d.close(); });
      frame.addEventListener('click', (e) => { if (!e.target.closest('.vw-btns, .vw-note')) toggle(); });
      sndBtn.addEventListener('click', () => { setSound(!snd); if (snd && video.paused) toggle(); });
      autoBtn.addEventListener('click', () => setAuto(!auto));
      d.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { load(i - 1); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { load(i + 1); e.preventDefault(); }
        else if ((e.key === ' ' || e.key === 'k') && !e.target.closest('button, a')) { toggle(); e.preventDefault(); }
        else if (e.key === 'm') setSound(!snd);
      });
      setInterval(() => { if (d.open && !video.paused) syncAudio(false); }, 1500);
      setAuto(auto);
      return { open };
    })();

    function openClipDialog(id) {
      const v = byId.get(id);
      if (!v) return;
      dlgTitle.textContent = v.n;
      dlgBody.innerHTML = '<div class="dlg-player"><iframe src="/embed/' + encodeURIComponent(id) + '" title="' + esc(v.n) + '" allow="autoplay; fullscreen"></iframe></div>' +
        '<div class="dlg-meta"><span>' + esc(v.f) + '</span><span><button type="button" class="pill pill-light" data-trim="' + esc(id) + '">Trim this clip</button> ' +
        (v.u ? '<a class="pill pill-outline" href="' + esc(v.u) + '" target="_blank" rel="noopener">Open in Drive &#8599;</a>' : '') + '</span></div>';
      const frame = dlgBody.querySelector('iframe');
      frame.addEventListener('load', () => frame.contentWindow && frame.contentWindow.postMessage({ type: 'play' }, '*'));
      dlgBody.querySelector('[data-trim]').addEventListener('click', () => openEditor(id));
      if (!dlg.open) dlg.showModal();
    }

    function openEditor(preset) {
      if (edCleanup) edCleanup();
      dlgTitle.textContent = 'Clip a Moment';
      const groups = {};
      LIB.forEach((v) => { (groups[v.f] = groups[v.f] || []).push(v); });
      dlgBody.innerHTML =
        '<div class="ed-stage"><div class="ed-empty">Choose a clip from the library or a local video to start trimming.</div></div>' +
        '<div class="ed-src">' +
          '<label>From the library<select class="ed-lib"><option value="">Choose a clip&hellip;</option>' +
            Object.keys(groups).map((g) => '<optgroup label="' + esc(g) + '">' + groups[g].map((v) => '<option value="' + esc(v.id) + '">' + esc(v.n) + '</option>').join('') + '</optgroup>').join('') +
          '</select></label>' +
          '<label>Or a local video<input class="ed-file" type="file" accept="video/*"></label>' +
        '</div>' +
        '<p class="ed-err" role="alert" hidden></p>' +
        '<div class="ed-range" hidden>' +
          '<label>Start &middot; <span class="ed-s">0.00</span>s<input class="ed-start" type="range" min="0" step="0.01" value="0"></label>' +
          '<label>End &middot; <span class="ed-e">0.00</span>s<input class="ed-end" type="range" min="0" step="0.01" value="0"></label>' +
          '<button type="button" class="pill pill-light ed-go" style="justify-self:start">Preview cut</button>' +
        '</div>' +
        '<p class="ed-note">Preview only. Local files stay in this tab; nothing is uploaded, saved or exported.</p>';
      const stage = dlgBody.querySelector('.ed-stage');
      const err = dlgBody.querySelector('.ed-err');
      const range = dlgBody.querySelector('.ed-range');
      const inS = dlgBody.querySelector('.ed-start'), inE = dlgBody.querySelector('.ed-end');
      const outS = dlgBody.querySelector('.ed-s'), outE = dlgBody.querySelector('.ed-e');
      const go = dlgBody.querySelector('.ed-go');
      let video = null, audio = null, objectUrl = '', start = 0, end = 0;

      function fail(msg) { err.textContent = msg; err.hidden = false; }
      function sync() { outS.textContent = start.toFixed(2); outE.textContent = end.toFixed(2); go.disabled = end <= start;
        go.textContent = 'Preview ' + Math.max(0, end - start).toFixed(2) + 's cut'; inS.max = end; inE.min = start; }
      function load(src, audioSrc) {
        err.hidden = true; range.hidden = true; start = end = 0;
        if (audio) { audio.pause(); audio = null; }
        stage.innerHTML = '<video class="ed-video" controls playsinline></video>';
        video = stage.querySelector('video');
        video.src = src;
        if (audioSrc) {
          // Library clips stream video-only at 720p; the matching audio plays alongside in sync
          audio = new Audio(audioSrc);
          const a = audio;
          const follow = () => { if (Math.abs(a.currentTime - video.currentTime) > 0.2) a.currentTime = video.currentTime; };
          video.addEventListener('play', () => { follow(); a.play().catch(() => {}); });
          video.addEventListener('pause', () => a.pause());
          video.addEventListener('seeked', follow);
          video.addEventListener('volumechange', () => { a.muted = video.muted; a.volume = video.volume; });
        }
        video.addEventListener('error', () => fail('This video could not be played. Try another one.'));
        video.addEventListener('loadedmetadata', () => {
          const len = video.duration;
          if (!Number.isFinite(len)) return fail('This video does not have a seekable duration.');
          start = 0; end = len; inS.max = len; inE.max = len; inS.value = 0; inE.value = len; range.hidden = false; sync();
        });
        video.addEventListener('timeupdate', () => { if (end > 0 && video.currentTime >= end) video.pause(); });
      }
      dlgBody.querySelector('.ed-lib').addEventListener('change', (e) => {
        const id = e.target.value;
        if (id) srcFor(id).then((u) => load(u, /f=orig/.test(u) ? '' : '/audio/' + encodeURIComponent(id)));
      });
      dlgBody.querySelector('.ed-file').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(file);
        dlgBody.querySelector('.ed-lib').value = '';
        load(objectUrl, '');
      });
      inS.addEventListener('input', () => { start = +inS.value; if (video) video.currentTime = start; sync(); });
      inE.addEventListener('input', () => { end = +inE.value; sync(); });
      go.addEventListener('click', () => { if (!video) return; video.currentTime = start; video.play().catch(() => fail('Playback could not start.')); });
      edCleanup = () => { if (video) video.pause(); if (audio) audio.pause(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
      if (preset) { const sel = dlgBody.querySelector('.ed-lib'); sel.value = preset; sel.dispatchEvent(new Event('change')); }
      if (!dlg.open) dlg.showModal();
    }
    document.querySelectorAll('[data-editor]').forEach((b) => b.addEventListener('click', () => openEditor('')));
    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => openClip(b.dataset.open)));

    // ---------- Works filters: show/hide category rows (state lives in ?cat=) ----------
    const applyFilter = (function filters() {
      const pills = [...document.querySelectorAll('.filters .pill')];
      const groups = [...document.querySelectorAll('.grp')];
      function apply(cat, push) {
        if (!pills.some((p) => p.dataset.cat === cat)) cat = 'All';
        pills.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.cat === cat)));
        groups.forEach((g) => { g.hidden = cat !== 'All' && g.dataset.cat !== cat; });
        if (push) {
          const u = new URL(location.href);
          if (cat === 'All') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
          history.replaceState(null, '', u);
          // replay the slide on what is now showing
          groups.filter((g) => !g.hidden).forEach((g) => { g.classList.remove('in'); void g.offsetWidth; g.classList.add('in'); });
        }
      }
      pills.forEach((p) => p.addEventListener('click', () => apply(p.dataset.cat, true)));
      apply(new URL(location.href).searchParams.get('cat') || 'All', false);
      return apply;
    })();

    // ---------- Editing desk: playhead rides the IN/OUT bar ----------
    (function desk() {
      const v = document.querySelector('.desk-video');
      const line = document.querySelector('.desk-line');
      if (!v || !line) return;
      v.addEventListener('timeupdate', () => { if (v.duration) line.style.setProperty('--p', (v.currentTime / v.duration).toFixed(4)); });
      new IntersectionObserver(([e]) => { if (e.isIntersecting) attach(v, () => v.play().catch(() => {})); else v.pause(); }, { threshold: 0.2 }).observe(v);
    })();

    // ---------- Grid videos: load + autoplay on screen, pause off screen, unload when far away ----------
    const play = (v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const farAway = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target.querySelector('.wk-video');
        if (!e.isIntersecting && v.dataset.loaded) { v.pause(); v.removeAttribute('src'); v.load(); delete v.dataset.loaded; }
      }
    }, { rootMargin: '1600px 0px 1600px 0px' });
    const onScreen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target.querySelector('.wk-video');
        if (e.isIntersecting) {
          attach(v, () => { if (v.dataset.visible === '1') play(v); });
          v.dataset.visible = '1';
        } else {
          v.dataset.visible = '0';
          v.pause();
        }
      }
    }, { rootMargin: '200px 120px 200px 120px', threshold: 0.12 });

    // ---------- Hero reel: landscape shots as live ASCII, a lens shows the real footage, glitch cuts between shots ----------
    const reel = (function heroReel() {
      const hero = document.querySelector('.fx-hero');
      const canvas = hero && hero.querySelector('.fx-ascii');
      const vids = hero ? [...hero.querySelectorAll('.fx-bg')] : [];
      const hud = hero && hero.querySelector('.fx-hud');
      if (!canvas || vids.length < 2 || !hud || !REEL.length) return null;
      const hudI = hud.querySelector('.fx-hud-i'), hudN = hud.querySelector('.fx-hud-n'), hudTc = hud.querySelector('.fx-hud-tc'), hudBar = hud.querySelector('.fx-hud-bar');
      const runway = hero.closest('.hz'), inner = hero.querySelector('.fx-inner');
      let maskDirty = true, zoomAt = [0, 0];
      const gfx = Ascii(canvas, {
        focus: [0.65, 0.45], bg: [0.07, 0.05, 0.04], maxDpr: 1.25,
        cell: (w) => Math.max(7, Math.min(12, w / 150)),
        onLost: () => { canvas.hidden = true; document.documentElement.classList.add('no-gl'); },
        onResize: () => { maskDirty = true; },
      });
      if (!gfx) { canvas.hidden = true; document.documentElement.classList.add('no-gl'); }
      // MANSIB as a mask: red = real footage shows through, green = lime outline. The I stem is the zoom target.
      const maskC = document.createElement('canvas');
      function drawMask() {
        maskDirty = false;
        const W = canvas.width, H = canvas.height;
        if (!W || !H) return;
        maskC.width = W; maskC.height = H;
        const x = maskC.getContext('2d');
        x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        const two = W / H < 0.8;
        const lines = two ? ['MAN', 'SIB'] : ['MANSIB'];
        const fam = '"Archivo", "Arial Black", system-ui, sans-serif';
        x.font = '900 100px ' + fam;
        const widest = Math.max.apply(null, lines.map((l) => x.measureText(l).width));
        const CAP = 0.72;
        let F = 100 * W * (two ? 0.84 : 0.9) / widest;
        F = Math.min(F, H * (two ? 0.17 : 0.4) / CAP);
        x.font = '900 ' + F.toFixed(1) + 'px ' + fam;
        x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        const lh = F * 0.84, cy = H * (two ? 0.38 : 0.44), top = cy - (lines.length - 1) * lh / 2;
        const base = (k) => top + k * lh + F * CAP / 2;
        x.fillStyle = 'rgb(255,0,0)';
        lines.forEach((l, k) => x.fillText(l, W / 2, base(k)));
        x.globalCompositeOperation = 'lighter';
        x.strokeStyle = 'rgb(0,255,0)'; x.lineWidth = Math.max(1.5, W / 800);
        lines.forEach((l, k) => x.strokeText(l, W / 2, base(k)));
        x.globalCompositeOperation = 'source-over';
        const li = two ? 1 : 0, line = lines[li], at = line.indexOf('I');
        const left = W / 2 - x.measureText(line).width / 2;
        zoomAt = [left + x.measureText(line.slice(0, at)).width + x.measureText('I').width / 2, base(li) - F * CAP / 2];
        gfx.setMask(maskC);
      }
      if (document.fonts && document.fonts.load) document.fonts.load('900 100px "Archivo"').then(() => { maskDirty = true; }, () => {});
      const smooth = (t) => t * t * (3 - 2 * t);
      const SHOT = 7000, LEAD = 2600;
      let idx = 0, active = vids[0], spare = vids[1], shotAt = 0, pending = false, visible = false, started = false, raf = 0, lastT = -1, lastTc = '';
      // the first shot's poster is drawn as ASCII straight away, before any video has loaded
      const poster = new Image();
      poster.src = '/thumb/' + encodeURIComponent(REEL[0].id) + '?w=1280';
      // lens: follows the mouse, wanders across the frame on its own the rest of the time
      const lens = { x: 0, y: 0, r: 0, tx: 0, ty: 0, mouse: false };
      hero.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = hero.getBoundingClientRect();
        lens.tx = e.clientX - r.left; lens.ty = e.clientY - r.top; lens.mouse = true;
      });
      hero.addEventListener('pointerleave', () => { lens.mouse = false; });
      function label() { hudI.textContent = pad2(idx + 1) + '/' + pad2(REEL.length); hudN.textContent = REEL[idx].n; }
      // load the next shot into the hidden player so the cut lands on a ready frame
      function prime() {
        if (REEL.length < 2) return;
        const n = (idx + 1) % REEL.length;
        if (spare.dataset.id === REEL[n].id) return;
        spare.dataset.id = REEL[n].id;
        delete spare.dataset.loaded;
        spare.removeAttribute('src');
        spare.load();
        attach(spare, () => play(spare));
      }
      function cut() {
        if (REEL.length < 2) return;
        prime();
        if (spare.readyState < 3) { pending = true; return; }
        pending = false;
        const old = active;
        active = spare; spare = old;
        active.classList.add('on'); old.classList.remove('on');
        old.pause();
        idx = (idx + 1) % REEL.length;
        shotAt = performance.now(); lastT = -1;
        label();
        if (gfx) gfx.kick();
        play(active);
      }
      function frame(now) {
        raf = 0;
        if (!visible) return;
        // only switch from the poster once the shot is really rolling (first frames are often black, and a stalled stream stays black)
        const ready = active.readyState >= 3 && active.videoWidth > 0 && active.currentTime > 0.25 && !active.paused;
        // scroll progress through the pinned runway: 0 at the top, 1 when the hero lets go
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
          // push through the I: the letters grow until the real footage fills the frame
          gfx.st.zoom = [zoomAt[0], zoomAt[1], Math.pow(90, Math.pow(Math.min(1, p / 0.92), 2.4))];
          const W = canvas.clientWidth, H = canvas.clientHeight;
          if (!lens.mouse) {
            const t = now / 1000;
            const narrow = W < 640;
            lens.tx = W * ((narrow ? 0.5 : 0.42) + Math.sin(t * 0.31) * (narrow ? 0.28 : 0.17));
            lens.ty = narrow ? 150 + Math.cos(t * 0.23) * 22 : H * (0.34 + Math.cos(t * 0.23) * 0.1);
          }
          const tr = Math.max(80, Math.min(170, W * 0.1)) * (lens.mouse ? 1.15 : 1) * Math.max(0, 1 - p * 5);
          if (!lens.r) { lens.x = lens.tx; lens.y = lens.ty; }
          lens.x += (lens.tx - lens.x) * 0.12;
          lens.y += (lens.ty - lens.y) * 0.12;
          lens.r += (tr - lens.r) * 0.08;
          gfx.st.lens = [lens.x, lens.y, lens.r];
          const fresh = ready && active.currentTime !== lastT;
          gfx.draw(ready ? active : poster, now, fresh);
          if (ready) lastT = active.currentTime;
        }
        if (ready) {
          if (!shotAt) shotAt = now;
          const tc = timecode(active.currentTime);
          if (tc !== lastTc) { hudTc.textContent = tc; lastTc = tc; }
          hudBar.style.transform = 'scaleX(' + Math.min(1, (now - shotAt) / SHOT).toFixed(3) + ')';
          if (started && now - shotAt > SHOT - LEAD) prime();
          if (started && (pending || now - shotAt > SHOT)) cut();
        }
        raf = requestAnimationFrame(frame);
      }
      function go() { if (started && visible) attach(active, () => play(active)); }
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) { go(); if (!raf) raf = requestAnimationFrame(frame); }
        else { active.pause(); spare.pause(); }
      }).observe(hero);
      // click the strip, or any empty part of the hero, to cut early
      hud.addEventListener('click', () => { started = true; go(); cut(); });
      hero.addEventListener('click', (e) => {
        if (e.target.closest('a, button, .fx-foot')) return;
        started = true; go(); cut();
      });
      label();
      return { start() { started = true; go(); } };
    })();

    let started = false;
    function startPage() {
      if (started) return;
      started = true;
      if (reel) reel.start();
    }
    setTimeout(startPage, 400);
    // Featured: the sparkles burst into panels the first time the section comes into view; panels play only while it is on screen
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
        feat.querySelectorAll('.spark-panel video').forEach((vid) => { if (e.isIntersecting) attach(vid, () => play(vid)); else vid.pause(); });
      }, { threshold: [0, 0.3] }).observe(feat);
    })();
    // ---------- MY WORK reveal + category rows slide in + row arrows ----------
    (function works() {
      const ow = document.querySelector('.ow');
      if (ow) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { ow.classList.add('in'); o.disconnect(); } }, { threshold: 0.25 }).observe(ow);
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.12 });
      document.querySelectorAll('.grp').forEach((g) => {
        io.observe(g);
        const row = g.querySelector('.grp-row');
        const prev = g.querySelector('[data-dir="-1"]'), next = g.querySelector('[data-dir="1"]');
        function update() {
          const max = row.scrollWidth - row.clientWidth - 2;
          g.classList.toggle('scrolls', max > 2);
          prev.disabled = row.scrollLeft <= 2;
          next.disabled = row.scrollLeft >= max;
        }
        row.addEventListener('scroll', update, { passive: true });
        new ResizeObserver(update).observe(row);
        [prev, next].forEach((b) => b.addEventListener('click', () => row.scrollBy({ left: Number(b.dataset.dir) * row.clientWidth * 0.8, behavior: 'smooth' })));
        update();
      });
    })();

    // ---------- Timeline: the picks as clips on an edit; scrolling scrubs them under a fixed playhead ----------
    // desktop: the section pins and vertical scroll pans the track; phones: the track swipes natively.
    // Only the clip under the playhead streams (its neighbours keep their posters), so Drive gets one request at a time.
    const timeline = (function () {
      const tl = document.querySelector('.tl');
      if (!tl) return null;
      const pin = tl.querySelector('.tl-pin'), track = tl.querySelector('.tl-track');
      const clips = [...tl.querySelectorAll('.tl-clip')];
      const catEl = tl.querySelector('.tl-cat'), countEl = tl.querySelector('.tl-count'), tcEl = tl.querySelector('.tl-tc');
      const chips = [...document.querySelectorAll('.chip[data-jump]')];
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
          const v = c.querySelector('video');
          c.classList.toggle('on', j === k);
          if (j === k) attach(v, () => { if (active === j) play(v); });
          else {
            v.pause();
            if (Math.abs(j - k) > 1 && v.dataset.loaded) { v.removeAttribute('src'); v.load(); delete v.dataset.loaded; }
          }
        });
        const cat = clips[k].dataset.cat;
        if (catEl.textContent !== cat) {
          catEl.textContent = cat;
          catEl.animate([{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
        }
        countEl.textContent = pad2(k + 1) + ' / ' + pad2(clips.length);
        chips.forEach((ch) => ch.classList.toggle('on', ch.dataset.jump === cat));
      }
      function frame() {
        raf = 0;
        if (!visible) return;
        let center;
        if (pinned) {
          const r = tl.getBoundingClientRect(), run = r.height - window.innerHeight;
          const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
          const tx = -p * Math.max(0, trackW - vw);
          const y = window.scrollY, dv = y - lastY;
          lastY = y;
          // the strip leans into fast scrolls, like film dragged through a gate
          skew += (Math.max(-7, Math.min(7, dv * 0.14)) - skew) * 0.14;
          track.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0) skewX(' + (-skew).toFixed(2) + 'deg)';
          center = -tx + vw / 2;
        } else center = track.scrollLeft + track.clientWidth / 2;
        let best = 0, bd = Infinity;
        for (let j = 0; j < centers.length; j++) { const d = Math.abs(centers[j] - center); if (d < bd) { bd = d; best = j; } }
        setActive(best);
        const tc = timecode(clips[active].querySelector('video').currentTime || 0);
        if (tc !== lastTc) { tcEl.textContent = tc; lastTc = tc; }
        raf = requestAnimationFrame(frame);
      }
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) { measure(); lastY = window.scrollY; if (!raf) raf = requestAnimationFrame(frame); }
        else clips.forEach((c) => c.querySelector('video').pause());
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
        x += dir * (0.07 * dt + boost);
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
      const WORDS = ['motion', 'rhythm', 'hooks', 'stories'];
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

    // ---------- Skimmer: move across a card to scrub through the clip, playhead + timecode follow ----------
    (function skimmer() {
      if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      document.querySelectorAll('.wk-media').forEach((m) => {
        const v = m.querySelector('.wk-video'), tc = m.querySelector('.wk-skim b');
        let want = -1, seeking = false;
        function seek() {
          if (want < 0 || seeking || !(v.duration > 0)) return;
          seeking = true;
          v.currentTime = want;
          want = -1;
        }
        v.addEventListener('seeked', () => { seeking = false; seek(); });
        m.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const r = m.getBoundingClientRect();
          const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
          m.style.setProperty('--sk', f.toFixed(4));
          if (!m.classList.contains('skim')) m.classList.add('skim');
          if (!(v.duration > 0)) { attach(v); tc.textContent = 'Loading…'; return; }
          if (!v.paused) v.pause();
          want = f * v.duration;
          tc.textContent = timecode(want, true);
          seek();
        });
        m.addEventListener('pointerleave', () => {
          m.classList.remove('skim');
          want = -1;
          if (v.dataset.visible === '1' && v.dataset.loaded) play(v);
        });
      });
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
      const WORDS = ${JSON.stringify(DOT_WORDS)};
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
      const SECTIONS = ${JSON.stringify(QN_SECTIONS)};
      const scrollTimeline = CSS.supports('animation-timeline: scroll()');
      const PILL = { w: 224, h: 52 };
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
      qn.querySelector('[data-editor]').addEventListener('click', () => set(false));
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

module.exports = { renderPage, renderEmbedPlayer, escapeHtml, CONTACT_EMAIL, homeVideos, topFolder, cleanName, GROUP_BLURBS, META_DESC, QN_SECTIONS, PICKS };
