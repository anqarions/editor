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
};
// Home page selection, in display order.
const CURATED = [
  '1_HAnXpox1bUCQlkmKmaY3Dzj8WXDYgix', // The Edit Interior Designer | The Edit African Mask
  '1MitEQLi62ZBiF99d3woo6xmW1-zktf-P', // UGC Ad | Touchable 6th
  '1j0odb3DF6j2yL1pafrtlp0z5s9eleySH', // Anime Story Shorts | Gojo Complex
  '1EUlx6VXESQ6S7K0GTPtvaC7i5JXBy4JY', // Creative Works | Bugh Balobasha
  '1tMJ2Uy40ikYi5asEPcQAK6PYjXrFUyCT', // Talking Head Video | Why Apple Feels Different Algrowvert
  '18sEphoBe5Q6YhA3gGvxa96W2JJ-sbAyP', // FanFly Ads | FanFly 3
  '1NV-WmoiTftmBeIluscRDPw1pEbm5_CHX', // Short Form for YT | 27 1 Mansib Mihir
  '1fOAZTJSpVYs7fFSxBC4zLTYQgOssUQKd', // The Edit Interior Designer | Evening light THE Edit Story
  '1D-gzjxVc2C6v_q1xuooEOVOGgwakqqLf', // Bangla Talking Head Videos | Bangla Day 13 Fixed
  '17UgCcjNBfpx0v5EsqpARhqrNgfKJW8P9', // UGC Ad | Tarot, Product Demo (BeforeAfter)
  '11t-neE6aTH0cTqGt5nHYI9Ar0TJOMUPZ', // Anime Story Shorts | Gojo Six Eyes
  '1DcatFcc2EsDGleTCcPN1NC4vEP8SnkZV', // Short Form for YT | 25 1 Mansib Mihir
  '1saUfft3KTY2SDGi6UAoKx7SXYb_Izmxu', // Real Estate Videos | Webinar 1 Script 10
  '1s3e0NQzXw1aloAwlFzBqRndxk66G8CPz', // Somerset Kwerk Furniture | Featuring all kwerk Furnitures
  '1DOLoIm_mGgipF0hsg4f9SdoWAFYj8a-E', // Talking Head Video | Design isn't art. It's strategy
  '1XTrIIOVoas_88pDJJXEuxdcYORnTDA1m', // FanFly Ads | FanFly 5 Hook 2
  '1qcqwhBuiHEVm9ZqtICMT7ddbnJN9uG5U', // Creative Works | Shomudro coded
  '1hR2aCwSDTQljOFMmIxzLQNAQljt0ySab', // Anime Story Shorts | The Love Hashira 1
  '1eWI7Mfxd17LWA9pV3O-OGgHqI99Y2_we', // UGC Ad | Touchable final
  '1JiWQ1xbcrWxvkYb3NwR2B1m_CICvaMmh', // Short Form for YT | 18 1 Mansib Mihir
  '1kFQQ859dBX5xSV2LcjPp18U8abIoUEi2', // The Edit Interior Designer | The edit 8th story
  '1A_vjtWT8cUEozSxpaeX8E3waUmwP7xmw', // Talking Head Video | Will Your Startup Survive Algrowvert
  '12mzF7IjXyf8TnfjLSC61k7fYLFIq96rI', // QuickDoctor Ad | QuickDoctor 2nd
  '1re-TGGH-j80weGkckGh3XzeAHnkoFlq3', // Short Form for YT | 17 1 Mansib Mihir
  '1gNSuFgOMcYsMFYpt_wVrPAmu97QpAytj', // Creative Works | Bengal 12 FPS
  '11xxAxwTokukeyGi8MFAbNLaJYwyoB4uV', // FanFly Ads | FanFly 2 (2)
  '1A-zkN8HfyZlvJfco2HOYSkUYOfO0HQ3g', // Bangla Talking Head Videos | Bangla Day 9
  '12b9trZg5Ps8hVglZpAn9pHnluvG6UBUf', // Somerset Kwerk Furniture | Meet the Maker KWERK furniture
  '1qFxS5m_lv6746c6MIrPBsdRd1vBEfJ2T', // UGC Ad | Playing Cards, Quick Cuts
  '1rmwhpFTW7cYMeC8fFcqeU6ATSPAHjSba', // Talking Head Video | Perfection is killing your Growth
  '1cbBb0jbkfYeKYfv4eMn_58-CL2VtwYpe', // The Edit Interior Designer | The Edit 1st Short Final
  '1CQi8uePcirUKgY3UP2KCGR-Ji1MkSPf1', // Short Form for YT | 22 1 Mansib Mihir
  '1AFptQanASaGJ67zxlMgWBWbWJ0cc27q3', // Creative Works | Monorid RGY White Text
  '1PLx5wiWxIXn-jblwweAHuTwrWyX2DlpI', // Real Estate Videos | Web1 Script 6
  '1AFxqRYWQmKZONgAMz6fVBPZrvpP-cf-u', // UGC Ad | Gift reaction touchable
  '1iGJS7Ha4FomFnNe1th9ciK6xLMbi2_Yc', // Short Form for YT | 11 1 Mansib Mihir
  '14GnUzfFS29Fg1tYKdTM6uEFCcLapS6f9', // The Edit Interior Designer | Timelapse final
  '1inYmcgZ3LZcPb8JDL4URhEIP0Cn0oXHb', // Long Talking Head | Everything Inventors Need to Know About 3D Printing (Cheaper than Molds)
  '1jma8IrbbINlbI3Dw6zZwt0ORxRCvOONb', // Long Videos | Father Gould David Final
  '1-Ct8T-LX18xbWewa72xTMQ4p_GoXQLpu', // Quran Ad | Male Quran Ad Final
];

// The curated 40 in display order (falls back to the whole library if none match, e.g. a new Drive folder)
function homeVideos(data) {
  const all = data?.videos || [];
  const byId = new Map(all.map((v) => [v.id, v]));
  const picked = CURATED.map((id) => byId.get(id)).filter(Boolean);
  return picked.length ? picked : all;
}

// Client stickers around the OUR WORK heading.
const CLIENT_STICKERS = [
  // label, colour, rotation, left %, top %, parallax factor
  ['The Edit', '#d4f665', -10, 6, 10, 1],
  ['Touchable', '#c4bff5', 8, 74, 4, -0.6],
  ['FanFly', '#f6a072', -6, 1, 58, 0.8],
  ['Algrowvert', '#9cc0f7', 11, 84, 52, -1],
  ['Kwerk', '#ffabe9', -12, 16, 88, 0.5],
  ['QuickDoctor', '#b6f2c8', 7, 66, 90, -0.7],
  ['Aija', '#f7e26b', -4, 44, -2, 0.9],
];
// One line per category.
const GROUP_BLURBS = {
  'The Edit Interior Designer': 'Story reels, timelapses and shorts for an interior design studio. Slow passes across art, sculpture and furniture, a ladder-and-tape timelapse of an install, and a shopfront short that opens on the studio sign.',
  'UGC Ad': 'Creator-style product ads for Touchable and Aija. Selfie-camera reactions, card tricks at the table and a POV demo that turns a photo into playing or tarot cards, cut as quick-cut and before-and-after versions.',
  'Short Form for YT': 'Skit-format shorts cut for retention, captioned line by line. Every speaker gets a role tag like Wife, Husband or Daughter, so the joke still reads with the sound off.',
  'Creative Works': 'Personal experiments with texture, glitch, frame rate and colour. A red tiger study, a black-and-white piece at 12 frames per second, a coded ASCII sea and a green glitch title sequence.',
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
  const heroBg = byId.get(PICKS.heroBg) || videos[0];
  const desk = byId.get(PICKS.desk) || videos[1] || videos[0];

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

  const lib = videos.map((v) => ({ id: v.id, n: cleanName(v.name), f: topFolder(v), u: v.viewUrl }));
  const libJson = JSON.stringify(lib).replace(/</g, '\\u003c');
  const featJson = JSON.stringify(featured.map((v) => v.id));

  // Works: curated clips grouped by folder, in curated order
  const groupOrder = [];
  const groupMap = new Map();
  for (const v of videos) {
    const f = topFolder(v);
    if (!groupMap.has(f)) { groupMap.set(f, []); groupOrder.push(f); }
    groupMap.get(f).push(v);
  }
  const card = (v, k) => `
        <li class="wk" data-cat="${escapeHtml(topFolder(v))}" style="--k:${k}">
          <button class="wk-media" type="button" data-open="${escapeHtml(v.id)}" aria-label="Open ${escapeHtml(cleanName(v.name))}"><video class="wk-video" data-id="${escapeHtml(v.id)}" poster="/thumb/${encodeURIComponent(v.id)}" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"></video></button>
          <button class="wk-title" type="button" data-open="${escapeHtml(v.id)}"><span>${escapeHtml(cleanName(v.name))}</span><span aria-hidden="true">&#8599;</span></button>
        </li>`;
  const groupsHtml = groupOrder
    .map((f) => {
      const list = groupMap.get(f);
      return `
    <div class="grp" data-cat="${escapeHtml(f)}">
      <div class="wrap grp-head">
        <h3>${escapeHtml(f)}<sup>${list.length}</sup></h3>
        <div class="grp-side">
          <p>${escapeHtml(GROUP_BLURBS[f] || '')}</p>
          <div class="grp-nav"><button type="button" class="pill pill-line pill-round" data-dir="-1" aria-label="Scroll ${escapeHtml(f)} left">&larr;</button><button type="button" class="pill pill-line pill-round" data-dir="1" aria-label="Scroll ${escapeHtml(f)} right">&rarr;</button></div>
        </div>
      </div>
      <ul class="grp-row" aria-label="${escapeHtml(f)}">${list.map(card).join('')}
      </ul>
    </div>`;
    })
    .join('');
  const ourWork = [...'OUR WORK']
    .map((ch, i) => (ch === ' ' ? '<span class="ow-sp"> </span>' : `<span class="ow-l" style="--i:${i};--r0:${[-28, 18, -12, 0, 24, -20, 14, -30][i]}deg">${ch}</span>`))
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
  <meta name="theme-color" content="#201711" />
  <link rel="icon" type="image/svg+xml" href="${FAVICON}" />
  <title>${escapeHtml(PAGE_TITLE)}</title>
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; scroll-behavior: smooth; }
    body { background: #f2f1ed; color: #171715; min-height: 100vh;
      font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    :where(a, button, input, select, summary):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    .wrap { max-width: 1600px; margin: 0 auto; padding-left: 20px; padding-right: 20px; }
    @media (min-width: 640px) { .wrap { padding-left: 40px; padding-right: 40px; } }
    @media (min-width: 1024px) { .wrap { padding-left: 56px; padding-right: 56px; } }
    .eyebrow { font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: .1em; }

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

    /* ---------- Hero ---------- */
    .fx-hero { position: relative; isolation: isolate; min-height: 740px; overflow: hidden; background: #201711; color: #ffffff; }
    @media (min-width: 1024px) { .fx-hero { min-height: min(850px, 100svh); } }
    .fx-bg { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; object-position: 65% 45%; }
    .fx-scrim { position: absolute; inset: 0; z-index: -1;
      background: linear-gradient(0deg, #080807 0%, transparent 77%), linear-gradient(90deg, rgba(8,8,7,.63), transparent 72%); }
    .fx-inner { display: flex; flex-direction: column; min-height: inherit; padding-top: 24px; padding-bottom: 24px; }
    .fx-bottom { margin-top: auto; display: grid; align-items: end; gap: 32px; padding: 160px 0 28px; }
    @media (min-width: 1024px) { .fx-bottom { grid-template-columns: 1fr .92fr; gap: 48px; padding-bottom: 48px; } }
    .fx-kicker { margin-bottom: 16px; font-size: 14px; font-weight: 500; }
    .fx-title { max-width: 730px; font-size: clamp(2.65rem, 5.1vw, 5.25rem); line-height: .97; font-weight: 600; letter-spacing: -.065em; }
    .fx-title em { font-style: normal; color: #ddf5ee; }
    .fx-sub { margin-top: 20px; max-width: 24rem; font-size: 14px; line-height: 1.625; color: #eeeae5; }
    @media (min-width: 640px) { .fx-sub { font-size: 16px; } }
    .fx-ctas { margin-top: 24px; display: flex; flex-wrap: wrap; gap: 12px; }
    .fx-studio { min-width: 0; }
    .fx-studio-head { margin-bottom: 12px; display: flex; justify-content: space-between; font-size: 14px; font-weight: 500; font-variant-numeric: tabular-nums; }
    .hero-row { display: flex; justify-content: space-between; gap: clamp(8px, 1.6vw, 20px); }
    .spark-panel { position: relative; flex: 1 1 0; max-width: 190px; aspect-ratio: 150 / 420; max-height: 420px; border: 0; padding: 0;
      background: #283237; overflow: hidden; cursor: pointer; color: #ffffff; text-align: left; font: inherit; will-change: transform; }
    .spark-panel video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block;
      transition: transform .6s cubic-bezier(.16,1,.3,1); }
    .spark-panel:hover video { transform: scale(1.06); }
    .spark-shade { position: absolute; inset: 0; background: linear-gradient(0deg, #000000 0%, rgba(0,0,0,.15) 45%, transparent 70%); }
    .spark-cap { position: absolute; left: 12%; right: 12%; top: 58%; display: grid; gap: 8px; justify-items: start; }
    .spark-play { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: rgba(0,0,0,.7); font-size: 12px;
      transition: transform .35s cubic-bezier(.34,1.56,.64,1), background-color .2s ease; }
    .spark-panel:hover .spark-play, .spark-panel:focus-visible .spark-play { transform: scale(1.15); background: #d4f665; color: #000000; }
    .spark-panel:focus-visible .spark-label { text-decoration: underline; }
    .spark-label { font-size: 13px; font-weight: 500; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .fx-controls { margin-top: 16px; display: flex; align-items: center; gap: 8px; }
    .fx-track { margin-left: 8px; height: 1px; flex: 1; background: rgba(255,255,255,.3); }
    .fx-track i { display: block; height: 1px; background: #ffffff; transition: width .45s cubic-bezier(.16,1,.3,1); }

    /* ---------- Works: OUR WORK + category rows ---------- */
    .works { --gut: 20px; padding: 56px 0 96px; overflow: hidden; }
    @media (min-width: 640px) { .works { --gut: 40px; } }
    @media (min-width: 1024px) { .works { --gut: max(56px, calc((100vw - 1600px) / 2 + 56px)); padding-top: 80px; } }
    .ow { position: relative; padding: clamp(36px, 6vw, 80px) 0 8px; text-align: center; }
    .ow-title { font-size: clamp(64px, 15.5vw, 236px); line-height: .88; font-weight: 700; letter-spacing: -.05em; overflow: hidden; padding: .08em 0 .06em; }
    .ow-l { display: inline-block; transform-origin: 50% 100%; }
    html.js .ow-l { transform: translateY(118%) rotate(var(--r0)); }
    .ow.in .ow-l { animation: ow-tumble 1.05s cubic-bezier(.34,1.56,.64,1) both; animation-delay: calc(var(--i) * 70ms); }
    @keyframes ow-tumble { 0% { transform: translateY(118%) rotate(var(--r0)); } 62% { transform: translateY(-7%) rotate(calc(var(--r0) * -.18)); } 100% { transform: none; } }
    .ow-sp { display: inline-block; width: .22em; }
    .ow-st { position: absolute; left: var(--x); top: var(--y); z-index: 2; }
    .ow-st-pop { display: block; }
    html.js .ow-st-pop { opacity: 0; transform: translate(var(--fx), var(--fy)) scale(.3); }
    .ow.in .ow-st-pop { animation: ow-stick .95s cubic-bezier(.34,1.56,.64,1) both; animation-delay: calc(.6s + var(--k) * 90ms); }
    @keyframes ow-stick { to { opacity: 1; transform: rotate(var(--r)) scale(1); } }
    .ow-st-in { display: inline-flex; align-items: center; padding: 9px 16px; border-radius: 999px; background: var(--c); color: #171715;
      font-size: clamp(11px, 1.05vw, 15px); font-weight: 650; white-space: nowrap; box-shadow: 0 10px 24px -10px rgba(23,23,21,.4);
      animation: ow-float 4.6s ease-in-out infinite alternate; animation-delay: calc(var(--k) * -.7s); transition: scale .3s cubic-bezier(.34,1.56,.64,1); }
    .ow-st-in:hover { scale: 1.12; }
    @keyframes ow-float { from { translate: 0 -5px; } to { translate: 0 6px; } }
    @supports (animation-timeline: view()) {
      .ow-st { animation: ow-par linear both; animation-timeline: view(); }
      @keyframes ow-par { from { transform: translateY(calc(var(--p) * 70px)); } to { transform: translateY(calc(var(--p) * -70px)); } }
    }
    .ow-lede { margin-top: 18px; font-size: 15px; color: #4a4a45; font-variant-numeric: tabular-nums; }
    .works .filters { margin: 28px 0 0; justify-content: center; }
    .filters .pill { border: 1px solid rgba(0,0,0,.45); background: transparent; color: #171715; }
    .filters .pill:hover { background: #ffffff; }
    .filters .pill[aria-pressed="true"] { background: #000000; color: #ffffff; border-color: #000000; }
    .filters .pill small { font-size: 12px; font-weight: 500; opacity: .55; font-variant-numeric: tabular-nums; }
    .grp { margin-top: clamp(64px, 9vw, 120px); }
    .grp[hidden] { display: none; }
    .grp-head { display: grid; gap: 14px; align-items: end; }
    @media (min-width: 768px) { .grp-head { grid-template-columns: 1fr minmax(0, 46ch); } }
    .grp-head h3 { font-size: clamp(34px, 4.6vw, 64px); line-height: .96; font-weight: 600; letter-spacing: -.05em; text-wrap: balance; }
    .grp-head h3 sup { font-size: .3em; letter-spacing: 0; vertical-align: top; margin-left: .25em; font-weight: 500; font-variant-numeric: tabular-nums; }
    .grp-side p { font-size: 15px; line-height: 1.55; color: #4a4a45; }
    html.js .grp-head h3, html.js .grp-side { opacity: 0; transform: translateY(40px); }
    .grp.in .grp-head h3 { animation: grp-up .85s cubic-bezier(.16,1,.3,1) both; }
    .grp.in .grp-side { animation: grp-up .85s cubic-bezier(.16,1,.3,1) .12s both; }
    @keyframes grp-up { to { opacity: 1; transform: none; } }
    .grp-nav { margin-top: 12px; display: none; gap: 8px; }
    .grp.scrolls .grp-nav { display: flex; }
    .pill-line { background: transparent; color: #171715; border: 1px solid rgba(0,0,0,.45); }
    .pill-line:hover { background: #171715; color: #ffffff; }
    .pill-line[disabled] { opacity: .3; }
    .grp-row { margin: 24px 0 0; list-style: none; display: flex; align-items: flex-start; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory;
      scrollbar-width: none; padding: 0 var(--gut) 8px; scroll-padding: 0 var(--gut); overscroll-behavior-x: contain; }
    .grp-row::-webkit-scrollbar { display: none; }
    .grp-row .wk { flex: 0 0 clamp(210px, 21vw, 300px); scroll-snap-align: start; }
    .grp-row .wk:first-child { flex-basis: clamp(250px, 27vw, 390px); }
    html.js .grp-row .wk { opacity: 0; transform: translateX(140px); }
    .grp.in .grp-row .wk { animation: wk-slide 1s cubic-bezier(.16,1,.3,1) both; animation-delay: calc(.18s + var(--k) * 85ms); }
    @keyframes wk-slide { from { opacity: 0; transform: translateX(140px) rotate(1.5deg); } to { opacity: 1; transform: none; } }
    .wk-media { position: relative; display: block; width: 100%; aspect-ratio: 4 / 5; padding: 0; border: 0; border-radius: 12px; overflow: hidden;
      background: #303634; cursor: pointer; transform: translateZ(0); }
    .wk-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s cubic-bezier(.16,1,.3,1); }
    .wk-media:hover .wk-video { transform: scale(1.04); }
    /* soft curved-glass edge shading */
    .wk-media::after { content: ""; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(90deg, rgba(0,0,0,.2) 0%, rgba(255,255,255,.1) 3.5%, rgba(255,255,255,0) 9%, rgba(255,255,255,0) 91%, rgba(255,255,255,.1) 96.5%, rgba(0,0,0,.2) 100%); }
    .wk-title { display: flex; width: 100%; min-height: 44px; align-items: center; justify-content: space-between; gap: 8px; border: 0; background: none;
      font: inherit; font-weight: 600; color: inherit; text-align: left; cursor: pointer; }
    .wk-title span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .wk-title span:last-child { transition: transform .3s cubic-bezier(.34,1.56,.64,1); }
    .wk-title:hover span:last-child { transform: translate(3px, -3px); }
    .empty-state { padding: 80px 0; color: #6b6b66; }

    /* ---------- Editing desk ---------- */
    .desk { background: #e8edcc; padding-top: 64px; padding-bottom: 64px; }
    .desk-grid { max-width: 1488px; margin: 0 auto; display: grid; gap: 32px; align-items: center; }
    @media (min-width: 768px) { .desk-grid { grid-template-columns: 1fr 1fr; } }
    .desk h2 { margin-top: 16px; font-size: 48px; line-height: 1; font-weight: 600; letter-spacing: -.065em; text-wrap: balance; }
    @media (min-width: 640px) { .desk h2 { font-size: 72px; } }
    .desk p.lead { margin-top: 16px; max-width: 28rem; line-height: 1.55; }
    .desk .pill-dark { margin-top: 24px; }
    .desk-card { border-radius: 24px; background: #000000; padding: 12px; color: #ffffff; }
    .desk-card video { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 16px; background: #453324; }
    .desk-bar { margin-top: 12px; display: flex; align-items: center; gap: 12px; padding: 0 8px 8px; font-size: 14px; }
    .desk-line { position: relative; height: 12px; flex: 1; border-radius: 999px; background: #d4f665; }
    .desk-line i { position: absolute; top: -4px; bottom: -4px; width: 3px; margin-left: -1.5px; border-radius: 2px; background: #ffffff;
      left: calc(var(--p, 0) * 100%); box-shadow: 0 0 0 2px #000000; }

    /* ---------- About ---------- */
    .about { padding: 72px 0 24px; }
    @media (min-width: 1024px) { .about { padding-top: 112px; } }
    .about h2 { margin-top: 16px; max-width: 18ch; font-size: clamp(40px, 5.4vw, 80px); line-height: .98; font-weight: 600; letter-spacing: -.06em; text-wrap: balance; }
    .about-cols { margin-top: 32px; display: grid; gap: 24px; }
    @media (min-width: 900px) { .about-cols { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px; } }
    .about-cols p { font-size: 17px; line-height: 1.6; color: #3a3a36; max-width: 46ch; text-wrap: pretty; }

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
    /* ---------- Dots band (always moving: loop, drift, pan, cursor repel) ---------- */
    .dt { position: relative; height: clamp(380px, 64vh, 660px); overflow: hidden; background: #cbcbcb; transition: background-color 1.1s cubic-bezier(.65,0,.25,1); }
    .dt.zoom { background: #000000; }
    .dt-stage { position: absolute; inset: 0; transition: transform 1.35s cubic-bezier(.65,0,.25,1); }
    .dt-pan { position: absolute; inset: 0; animation: dt-pan 13s ease-in-out infinite alternate; }
    @keyframes dt-pan { from { transform: translate(-2.5%, 1.2%); } to { transform: translate(2.5%, -1.2%); } }
    .dt-dot { position: absolute; left: 50%; top: 50%; width: 0; height: 0;
      transition: transform 1.2s cubic-bezier(.65,0,.25,1); transition-delay: var(--gd, 0ms); }
    .dt-rep { position: absolute; left: 0; top: 0; transition: transform .45s cubic-bezier(.22,1,.36,1); }
    .dt-drift { position: absolute; left: 0; top: 0; animation: dt-drift var(--dd, 6s) ease-in-out infinite alternate; animation-delay: var(--dl, 0s); }
    .dt:not(.live) .dt-drift, .dt:not(.live) .dt-pan { animation-play-state: paused; }
    @keyframes dt-drift { 0% { transform: translate(0, 0); } 50% { transform: translate(var(--dx1, 14px), var(--dy1, -12px)); } 100% { transform: translate(var(--dx2, -12px), var(--dy2, 14px)); } }
    .dt-pill { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); display: inline-flex; align-items: center; justify-content: center;
      height: var(--ds, 34px); min-width: var(--ds, 34px); padding: 0; border-radius: 999px; background: #ffffff; border: 1.5px solid transparent;
      color: #111111; font-size: clamp(12px, 1.1vw, 15px); white-space: nowrap;
      transition: padding .55s cubic-bezier(.34,1.56,.64,1), background-color 1.1s ease, border-color 1.1s ease, color 1.1s ease; }
    .dt-word { display: block; max-width: 0; overflow: hidden; opacity: 0; transition: max-width .55s cubic-bezier(.34,1.56,.64,1), opacity .3s ease .15s; }
    .dt-dot.open .dt-pill { padding: 0 .9em; }
    .dt-dot.open .dt-word { max-width: 9em; opacity: 1; }
    .dt.zoom .dt-pill { background: transparent; border-color: #ffffff; color: #ffffff; }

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
  <section class="fx-hero" id="top">
    <video class="fx-bg" data-id="${escapeHtml(heroBg.id)}" poster="/thumb/${encodeURIComponent(heroBg.id)}?w=1280" muted loop playsinline preload="metadata" aria-hidden="true"></video>
    <div class="fx-scrim" aria-hidden="true"></div>
    <svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
      <defs>
        <clipPath id="spark-0" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
        <clipPath id="spark-1" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
        <clipPath id="spark-2" clipPathUnits="objectBoundingBox"><path transform="scale(0.0066667 0.0023810)" d="${sparkPath}"/></clipPath>
      </defs>
    </svg>
    <div class="wrap fx-inner">
      <div class="fx-bottom">
        <div>
          <p class="fx-kicker">Video editing portfolio</p>
          <h1 class="fx-title">We create {<em>motion</em>}<br /> for modern brands.</h1>
          <p class="fx-sub">Short-form, UGC ads, talking heads and brand stories. ${videos.length} picks below, from a library of ${(data?.videos || []).length} edits.</p>
          <div class="fx-ctas"><a href="#contact" class="pill pill-light">Book a Call &#8599;</a><a href="#work" class="pill pill-outline">View More Work</a></div>
        </div>
        <div class="fx-studio">
          <div class="fx-studio-head"><span>Inside the studio</span><span class="fx-count">01 / ${String(featured.length).padStart(2, '0')}</span></div>
          <div class="hero-row">${panel(0)}${panel(1)}${panel(2)}</div>
          <div class="fx-controls">
            <button type="button" class="pill pill-outline pill-round" data-step="-1" aria-label="Previous clips">&larr;</button>
            <button type="button" class="pill pill-outline pill-round" data-step="1" aria-label="Next clips">&rarr;</button>
            <div class="fx-track" aria-hidden="true"><i style="width:${(100 / featured.length).toFixed(2)}%"></i></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="dt" aria-label="${DOT_WORDS.join(' ')}">
    <div class="dt-stage" aria-hidden="true"></div>
  </section>

  <section class="works" id="work">
    <div class="wrap">
      <div class="ow">
        <h2 class="ow-title" aria-label="Our work"><span aria-hidden="true">${ourWork}</span></h2>
        <div aria-hidden="true">${stickers}</div>
        <p class="ow-lede">${videos.length} picks from ${(data?.videos || []).length} edits, across ${folders.length} kinds of work.</p>
      </div>
      <div class="filters" role="group" aria-label="Filter by category">
        <button type="button" class="pill" data-cat="All" aria-pressed="true">All <small>${videos.length}</small></button>
        ${folders.map((f) => `<button type="button" class="pill" data-cat="${escapeHtml(f)}" aria-pressed="false">${escapeHtml(f)} <small>${counts[f]}</small></button>`).join('')}
      </div>
    </div>
    <div id="grid">
    ${videos.length ? groupsHtml : '<p class="wrap empty-state">No videos yet. The Drive folder is being indexed, refresh in a minute.</p>'}
    </div>
  </section>

  <section class="desk" id="services">
    <div class="wrap"><div class="desk-grid">
      <div>
        <p class="eyebrow">02 / The editing desk</p>
        <h2>Find the right cut.</h2>
        <p class="lead">Pick any clip from the library or bring your own footage, mark an in and out point, and preview the cut without uploading anything.</p>
        <button type="button" class="pill pill-dark" data-editor>Open Editor &#8599;</button>
      </div>
      <div class="desk-card">
        <video class="desk-video" data-id="${escapeHtml(desk.id)}" poster="/thumb/${encodeURIComponent(desk.id)}?w=960" muted loop playsinline preload="metadata" aria-label="${escapeHtml(cleanName(desk.name))}"></video>
        <div class="desk-bar"><span>IN</span><div class="desk-line"><i></i></div><span>OUT</span></div>
      </div>
    </div></div>
  </section>
  <section class="about" id="about">
    <div class="wrap">
      <p class="eyebrow">03 / About</p>
      <h2>Edits made for the feed, and for the big screen.</h2>
      <div class="about-cols">
        <p>piven llya edits video for brands, creators and founders. The library behind this page holds ${(data?.videos || []).length} finished edits across ${folders.length} kinds of work, from short product ads to full interviews and documentary cuts. The ${videos.length} on this page were picked to show the range, not only the highlights.</p>
        <p>Most of the work is vertical and made for the feed: short-form skits with a caption for every speaker, founder talking heads that open on one strong line, anime story shorts, and product ads that look like a creator filmed them on a phone. The rest is landscape: documentary edits, long interviews, cinematic spots and personal experiments with texture, glitch and frame rate.</p>
        <p>The aim is the same in every format: create motion that modern brands can actually use. Sometimes that is a hook that stops a thumb mid-scroll, sometimes a caption that lands on the beat, sometimes a slow push on a single frame. Every clip here streams from the original Drive folder, so what plays on this page is the real delivered edit.</p>
      </div>
    </div>
  </section>
${renderFooter({ ...data, videos, totalFolders: folders.length, origin })}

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

    function openClip(id) {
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

    let started = false;
    function startPage() {
      if (started) return;
      started = true;
      const hero = document.querySelector('.fx-hero');
      new IntersectionObserver(([entry]) => {
        hero.querySelectorAll('video').forEach((vid) => { if (entry.isIntersecting) attach(vid, () => play(vid)); else vid.pause(); });
      }).observe(hero);
      document.querySelectorAll('.wk').forEach((tile) => { onScreen.observe(tile); farAway.observe(tile); });
    }
    if (spark) spark.intro(startPage);
    setTimeout(startPage, 2500); // safety net if the intro never runs
    // ---------- OUR WORK reveal + category rows slide in + row arrows ----------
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
        applyFilter(c.dataset.cat, true);
        document.getElementById('work').scrollIntoView({ behavior: 'smooth' });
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

module.exports = { renderPage, renderEmbedPlayer, escapeHtml, CONTACT_EMAIL, homeVideos, topFolder, cleanName, GROUP_BLURBS, META_DESC, QN_SECTIONS };
