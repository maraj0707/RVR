// Standalone, frame-addressed scroll player. Load GSAP + ScrollTrigger first.
(() => {
  const root = document.querySelector('.rv');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d', {alpha:false});
  const line = root.querySelector('.rv-track i');
  const buttons = [...root.querySelectorAll('button[data-frame]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const last = 899;
  const mobile = matchMedia('(pointer:coarse)').matches;
  const ahead = mobile ? 7 : 13, behind = mobile ? 2 : 4;
  const limit = ahead + behind + 3;
  const images = new Map(), loading = new Set(), failed = new Map();
  let target = 0, pos = 0, shown = -1, direction = 1, raf = 0, prev = 0, trigger;
  const clamp = n => Math.min(last, Math.max(0, n));
  const url = i => root.dataset.frames + String(i).padStart(4,'0') + '.webp';

  function paint(i) {
    const im = images.get(i);
    if (!im || shown === i) return;
    ctx.drawImage(im,0,0); // Each source exactly matches the 1920 × 1080 canvas.
    shown = i;
    root.dataset.frame = String(i);
    root.classList.toggle('at-exp', i >= 230 && i <= 376); // Experiences chapter: show the link button.
    root.classList.add('ready');
    line.style.transform = 'scaleX(' + i / last + ')';
    const selected = [0, 177, 376, 509, 755].filter(n => n <= i).length - 1;
    buttons.forEach((b,k) => k === selected ? b.setAttribute('aria-current','step') : b.removeAttribute('aria-current'));
  }
  function request(i, important) {
    if (loading.size >= 5 || i<0 || i>last || images.has(i) || loading.has(i)) return;
    if ((failed.get(i) || 0) > performance.now()) return;
    loading.add(i);
    const im = new Image();
    im.decoding = 'async';
    im.fetchPriority = important ? 'high' : 'low';
    im.src = url(i);
    im.decode().then(() => {
      images.set(i, im);
      const here = Math.round(pos);
      while (images.size > limit) {
        let far = -1, worst = -1;
        for (const key of images.keys()) {
          const d = (key - here) * direction;
          const score = d < 0 ? -d * ahead/behind : d;
          if (score > worst) { worst = score; far = key; }
        }
        images.delete(far);
      }
    }).catch(() => {
      failed.set(i, performance.now() + 5000);
      if (Math.round(target) === i) setTimeout(wake,5100);
    }).finally(() => {loading.delete(i); wake();});
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(50, prev ? now-prev : 16.67);
    prev = now;
    if (Math.abs(target-pos) < .28 || reduced.matches) pos=target;
    else {
      // One smoothing stage, independent of monitor refresh rate.
      pos += (target-pos) * (1-Math.exp(-dt / 86));
      wake();
    }
    const here = Math.round(pos);
    request(here, true);
    if (images.has(here)) paint(here);
    else if (!reduced.matches) {
      // Never let late decodes pull the camera backwards or past the requested view.
      let best = shown;
      for (const n of images.keys()) {
        if (n>=Math.min(here,shown) && n<=Math.max(here,shown)
          && Math.abs(n-here)<Math.abs(best-here)) best=n;
      }
      if (best>=0) paint(best);
    }
    if (reduced.matches) return;
    const speed = Math.abs(target-pos);
    if (speed>3) {
      for (const ms of [17,34,51,68]) request(Math.round(pos+(target-pos)*(1-Math.exp(-ms/86))),true);
    }
    if (speed<40) {
      for (let k=1; k<=ahead && loading.size<4; k++) {
        request(here+direction*k, k<3);
        if (k<=behind && loading.size<4) request(here-direction*k,false);
      }
    }
  }
  function aim(i) {
    if (target!==i) direction = Math.sign(i-target);
    target = clamp(i);
    wake();
  }
  function setup() {
    trigger?.kill();
    trigger=null;
    root.classList.toggle('is-live', !reduced.matches);
    root.classList.toggle('static', reduced.matches);
    if (reduced.matches) aim(255);
    else {
      const update = self => aim(self.progress * last);
      trigger=ScrollTrigger.create({trigger:root, start:'top top', end:'bottom bottom',
        onUpdate:update, onRefresh:update});
      pos = target = trigger.progress * last;
      wake();
    }
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    const i=+b.dataset.frame;
    if (trigger) window.scrollTo({top:trigger.start + i/last * (trigger.end-trigger.start),behavior:'instant'});
    aim(i);
  }));
  reduced.addEventListener('change',setup);
  setup();
})();

