/* Review Crew website script: profile check, animations, sign-up form. */
/* ---------- PROFILE CHECK: works out the score live ---------- */
(function () {
  const $ = (id) => document.getElementById(id);
  const form = $('check-form');
  const dial = $('dial');
  const CIRC = 339.3;

  // The score number counts to its new value instead of jumping
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countTo(el, target) {
    const from = Number(el.textContent) || 0;
    if (reduceMotion || from === target) { el.textContent = target; return; }
    const t0 = performance.now(), dur = 320;
    cancelAnimationFrame(el._raf);
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (target - from) * e);
      if (p < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  function picked(name) {
    const el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? Number(el.value) : 0;
  }

  function update() {
    const reviews = Number($('q-reviews').value);
    const unanswered = Number($('q-unanswered').value);
    $('o-reviews').textContent = reviews >= 300 ? '300+' : reviews;
    $('o-unanswered').textContent = unanswered;

    // Points (out of 100). A rough guide, not Google's formula.
    const parts = [
      { key: 'replies', got: (10 - unanswered) * 4, max: 40,
        fix: unanswered + ' of your last 10 reviews have no reply. New customers read these first, so answer every one, starting with any complaints.' },
      { key: 'posts', got: picked('post'), max: 15,
        fix: 'Post an update at least monthly: a recent job photo, a seasonal tip, or an offer. It shows the business is active.' },
      { key: 'photos', got: picked('photos'), max: 15,
        fix: 'Add more real photos: your truck, your team, and before-and-after jobs. Aim for 30 or more.' },
      { key: 'desc', got: picked('desc'), max: 15,
        fix: 'Write a full description: what you fix, the areas you serve, and whether you take emergency calls.' },
      { key: 'hours', got: picked('hours'), max: 10,
        fix: 'Check your hours, including holidays and after-hours emergency service. Wrong hours lose calls.' },
      { key: 'volume', got: reviews >= 50 ? 5 : reviews >= 20 ? 3 : 1, max: 5,
        fix: 'Ask happy customers for a review after every job. A text with your review link right after the job works best.' }
    ];

    const score = parts.reduce((sum, p) => sum + p.got, 0);
    countTo($('score'), score);
    $('score-mini').textContent = score;
    dial.style.strokeDashoffset = CIRC * (1 - score / 100);

    let verdict, color;
    if (score >= 80)      { verdict = 'In good shape'; color = '#8FC9A0'; }
    else if (score >= 60) { verdict = 'Leaving calls on the table'; color = '#F2A93B'; }
    else                  { verdict = 'Needs attention'; color = '#F08A73'; }
    $('verdict').textContent = verdict;
    $('verdict').style.color = color;
    dial.style.stroke = color;

    // The 3 areas losing the most points
    const fixes = parts.map(p => ({ ...p, lost: p.max - p.got }))
                       .filter(p => p.lost > 0)
                       .sort((a, b) => b.lost - a.lost)
                       .slice(0, 3);
    const list = $('fixes');
    list.innerHTML = '';
    if (fixes.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Nothing big to fix. Keep replying to every new review within a couple of days.';
      list.appendChild(li);
    } else {
      fixes.forEach((f, i) => {
        const li = document.createElement('li');
        li.className = 'flex gap-3';
        li.innerHTML = '<span class="num shrink-0 grid place-items-center w-6 h-6 rounded-full bg-cream/10 text-amber text-sm font-bold">' + (i + 1) + '</span><span></span>';
        li.lastChild.textContent = f.fix;
        list.appendChild(li);
      });
    }

    // Copy the result into the sign-up form
    $('profile_score').value = score + '/100 (' + verdict + '), ' + unanswered + ' of last 10 unanswered';
    return { score, verdict };
  }

  // The check form never sends anything; pressing Enter just recalculates
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  update();

  // "Fix it" button: show the score above the sign-up form
  $('check-cta').addEventListener('click', function (e) {
    const r = update();
    const note = $('score-note');
    note.textContent = 'Your profile score: ' + r.score + '/100 (' + r.verdict + '). We\'ll include fixes for it with your 3 free replies.';
    note.classList.remove('hidden');
    // On phones, jump straight to the form (the heading sits above it there)
    if (window.innerWidth < 768) {
      e.preventDefault();
      document.getElementById('lead-form').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    setTimeout(() => $('business').focus({ preventScroll: true }), 600);
  });
})();


/* ---------- MOTION: reveals, tilt, header, score count-up ---------- */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mark blocks to reveal on scroll (headings, intros, and main blocks of each section)
  const auto = document.querySelectorAll('main section h2, main section h2 + p, #check form, #result, #pricing .grid > div, #pricing .mt-16, #faq .divide-y, #free-replies > div, main dl > div, main section figure:not(#tilt)');
  auto.forEach(el => { if (!el.closest('[data-reveal]')) el.setAttribute('data-reveal', ''); });
  // Non-uniform delays for groups, so they cascade instead of marching
  const delays = [0, 90, 160, 220, 270, 310];
  document.querySelectorAll('#pricing .grid > div, main dl > div').forEach(el => {
    const i = Array.from(el.parentElement.children).indexOf(el);
    el.style.setProperty('--d', delays[Math.min(i, delays.length - 1)] + 'ms');
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-in'));
  }

  // Header gets a soft shadow once you scroll
  const header = document.querySelector('header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Hero card tilts toward the mouse (mouse/trackpad only), easing toward the target each frame
  const card = document.getElementById('tilt');
  if (card && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = null;
    const tick = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      card.style.setProperty('--rx', y.toFixed(2) + 'deg'); card.style.setProperty('--ry', x.toFixed(2) + 'deg');
      raf = (Math.abs(tx - x) > 0.01 || Math.abs(ty - y) > 0.01) ? requestAnimationFrame(tick) : null;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    card.parentElement.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 8;
      ty = -((e.clientY - r.top) / r.height - 0.5) * 8;
      start();
    });
    card.parentElement.addEventListener('pointerleave', () => { tx = 0; ty = 0; start(); });
  }
})();

/* ---------- SIGN-UP FORM: sends without leaving the page ---------- */
(function () {
  const form = document.getElementById('lead-form');
  const statusEl = document.getElementById('form-status');
  const button = form.querySelector('button[type="submit"]');
  const buttonHTML = button.innerHTML;

  function say(text, ok) {
    statusEl.className = 'text-sm text-center font-semibold ' + (ok ? 'text-sage' : 'text-brick');
    statusEl.textContent = text;
  }

  /* Limit: 3 requests per device, so nobody can keep switching emails to get more free replies.
     Remembered in the browser (plus a cookie as backup). Change MAX_SENDS to adjust. */
  const MAX_SENDS = 3;
  const KEY = 'rc_sends';
  function readCount() {
    let n = 0;
    try { n = parseInt(localStorage.getItem(KEY) || '0', 10) || 0; } catch (e) {}
    const m = document.cookie.match(/(?:^|; )rc_sends=(\d+)/);
    return Math.max(n, m ? parseInt(m[1], 10) : 0);
  }
  function saveCount(n) {
    try { localStorage.setItem(KEY, String(n)); } catch (e) {}
    document.cookie = 'rc_sends=' + n + '; max-age=31536000; path=/; SameSite=Lax';
  }
  function deviceId() {
    let id = '';
    try { id = localStorage.getItem('rc_device') || ''; } catch (e) {}
    if (!id) {
      const m = document.cookie.match(/(?:^|; )rc_device=([\w-]+)/);
      id = m ? m[1] : Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    }
    try { localStorage.setItem('rc_device', id); } catch (e) {}
    document.cookie = 'rc_device=' + id + '; max-age=31536000; path=/; SameSite=Lax';
    return id;
  }
  const limitMsg = "You've already sent " + MAX_SENDS + " requests from this device. To ask for more, call or text 403-606-0900 or email reviewcrew.calgary@gmail.com.";
  function lockIfDone() {
    if (readCount() >= MAX_SENDS) { button.disabled = true; say(limitMsg, false); return true; }
    return false;
  }
  lockIfDone();

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (lockIfDone()) return;

    // Check required fields and point to the first missing one
    const missing = Array.from(form.querySelectorAll('[required]')).find(el =>
      el.type === 'checkbox' ? !el.checked : !el.value.trim() || (el.type === 'email' && !el.checkValidity()));
    if (missing) {
      say(missing.type === 'checkbox' ? 'Please tick the box so we can email your replies.'
          : missing.type === 'email' ? 'Please check your email address.'
          : 'Please fill in: ' + form.querySelector('label[for="' + missing.id + '"]').textContent.replace(/\(.*\)/, '').trim() + '.', false);
      missing.focus();
      return;
    }

    // Not set up yet? Warn instead of failing quietly.
    if (form.action.includes('YOUR_FORM_ID')) {
      say('Form not connected yet: add your Formspree ID in the code.', false);
      return;
    }

    button.disabled = true;
    button.textContent = 'Sending...';
    try {
      const data = new FormData(form);
      data.append('device_id', deviceId());
      data.append('request_number_from_device', String(readCount() + 1));
      // Give up after 20 seconds so the button never gets stuck on "Sending..."
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const response = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      }).finally(() => clearTimeout(timer));
      if (!response.ok) throw new Error('Form error');
      saveCount(readCount() + 1);
      form.reset();
      document.getElementById('score-note').classList.add('hidden');
      say("Thanks! We'll email your 3 free replies within 1 business day.", true);
    } catch (error) {
      // EDIT THIS: your email in the message below
      say('That didn\'t send. Please try again, or call or text us at 403-606-0900, or email reviewcrew.calgary@gmail.com.', false);
    } finally {
      button.innerHTML = buttonHTML;
      button.disabled = readCount() >= MAX_SENDS;
    }
  });
})();
