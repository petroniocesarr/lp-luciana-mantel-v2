import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import gsap from 'gsap';

var RATIO = 16 / 9,
  HOLD = 6,
  RATE = 0.68,
  FADE = 2.2,
  VERTEX = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`,
  FRAGMENT = `
precision highp float;
uniform sampler2D tA;
uniform sampler2D tB;
uniform float uProgress;
uniform vec2 uScale;
uniform float uZoomA;
uniform float uZoomB;
varying vec2 vUv;

vec2 cover(vec2 uv, float zoom) { return (uv - 0.5) * uScale / zoom + 0.5; }

void main() {
  float p = clamp(uProgress, 0.0, 1.0);
  vec3 a = texture2D(tA, cover(vUv, uZoomA)).rgb;
  vec3 b = texture2D(tB, cover(vUv, uZoomB)).rgb;
  vec3 col = mix(a, b, smoothstep(0.12, 0.88, p));
  col *= 1.0 - 0.42 * sin(3.14159265 * p);
  gl_FragColor = vec4(col, 1.0);
}`;
export function createHero(e, { reduce: t = !1 } = {}) {
  let n = e.querySelector(`[data-hero-stage]`),
    r = e.querySelector(`[data-hero-canvas]`),
    i = [...e.querySelectorAll(`[data-slide]`)],
    a = e.querySelector(`[data-hero-plaque]`),
    o = e.querySelector(`[data-hero-n]`);
  if (!i.length) return { destroy() {}, start() {} };
  let s = i.map((e) => ({ img: e, video: null, tex: null, zoom: 1, ready: !1 })),
    c = 0,
    l = 0,
    u = !1,
    d = !0,
    f = !1,
    p = 0,
    m,
    h,
    g,
    _,
    v = null,
    y = !t,
    b = window.matchMedia(`(max-width: 62rem)`).matches || !!navigator.connection?.saveData;
  if (y)
    try {
      ((m = new Renderer({ canvas: r, dpr: Math.min(window.devicePixelRatio || 1, 1.5), alpha: !1, antialias: !1 })),
        (h = m.gl),
        s.forEach((e) => {
          e.tex = new Texture(h, { generateMipmaps: !1, minFilter: h.LINEAR, magFilter: h.LINEAR });
        }),
        (g = new Program(h, {
          vertex: VERTEX,
          fragment: FRAGMENT,
          uniforms: {
            tA: { value: s[0].tex },
            tB: { value: s[0].tex },
            uProgress: { value: 0 },
            uScale: { value: [1, 1] },
            uZoomA: { value: 1 },
            uZoomB: { value: 1 },
          },
        })),
        (_ = new Mesh(h, { geometry: new Triangle(h), program: g })));
    } catch {
      y = !1;
    }
  function x(e) {
    let { img: t } = e;
    t.loading = `eager`;
    let n = () => {
      (e.tex && !e.ready && ((e.tex.image = t), (e.tex.needsUpdate = !0)), (e.ready = !0));
    };
    return t.complete && t.naturalWidth
      ? Promise.resolve(n())
      : (t.decode ? t.decode() : new Promise((e) => t.addEventListener(`load`, e, { once: !0 }))).then(n).catch(n);
  }
  function S(e) {
    if (e.video || !e.img.dataset.video) return;
    let t = document.createElement(`video`);
    ((t.muted = !0),
      (t.loop = !1),
      (t.defaultPlaybackRate = RATE),
      (t.playbackRate = RATE),
      (t.playsInline = !0),
      (t.preload = `auto`),
      (t.src = b ? e.img.dataset.video.replace(`.mp4`, `-720.mp4`) : e.img.dataset.video),
      (e.video = t));
  }
  let C = (e) => {
      (S(e), e.video && ((e.video.playbackRate = RATE), e.video.play().catch(() => {})));
    },
    w = (e) => {
      if (e.video) {
        e.video.pause();
        try {
          e.video.currentTime = 0;
        } catch {}
      }
    },
    T = (e) => e.video?.pause();
  function E() {
    if (!y) return;
    let e = n.clientWidth,
      t = n.clientHeight;
    m.setSize(e, t);
    let r = e / t;
    g.uniforms.uScale.value = r > RATIO ? [1, RATIO / r] : [r / RATIO, 1];
  }
  function D() {
    ((p = requestAnimationFrame(D)),
      d &&
        ([s[c], u ? s[l] : null].forEach((e) => {
          e?.video &&
            e.video.readyState >= 2 &&
            !e.video.seeking &&
            ((e.tex.image = e.video), (e.tex.needsUpdate = !0));
        }),
        (g.uniforms.uZoomA.value = s[c].zoom),
        (g.uniforms.uZoomB.value = s[l].zoom),
        m.render({ scene: _ })));
  }
  function O(e) {
    (gsap.killTweensOf(e, `zoom`), (e.zoom = 1), gsap.to(e, { zoom: 1.12, duration: 10, ease: `none` }));
  }
  function k(e) {
    let t = s[e].img.dataset;
    (o && (o.textContent = String(e + 1).padStart(2, `0`)),
      a &&
        gsap
          .timeline()
          .to(a, { yPercent: -120, opacity: 0, duration: 0.45, ease: `power2.in` })
          .add(() => {
            a.innerHTML = `<b>${t.id}</b><i>/</i><span>${t.style}</span><i>/</i><span>${t.light}</span>`;
          })
          .fromTo(a, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: `power3.out` }));
  }
  function A() {
    (v?.kill(), (v = gsap.delayedCall(HOLD, () => j((c + 1) % s.length))), d || v.pause());
  }
  function j(e, dur = FADE, cb = null) {
    if (u || e === c) return;
    ((u = !0), (l = e));
    let t = s[c],
      n = s[e];
    (k(e), v?.kill());
    let r = () => {
      (w(t), (c = e), (u = !1), y && ((g.uniforms.tA.value = n.tex), (g.uniforms.uProgress.value = 0)), cb ? cb() : A());
      let r = s[(e + 1) % s.length];
      (x(r), S(r));
    };
    x(n).then(() => {
      y
        ? (C(n),
          O(n),
          (g.uniforms.tB.value = n.tex),
          gsap.fromTo(
            g.uniforms.uProgress,
            { value: 0 },
            { value: 1, duration: dur, ease: `sine.inOut`, onComplete: r },
          ))
        : (i.forEach((t, n) => t.classList.toggle(`is-active`, n === e)), gsap.delayedCall(cb ? 0.7 : 1.8, r));
    });
  }
  let M = new IntersectionObserver(([e]) => {
    ((d = e.isIntersecting), f && (d ? (v?.resume(), y && C(s[c])) : (v?.pause(), s.forEach(T))));
  });
  M.observe(e);
  let N = new ResizeObserver(E);
  N.observe(n);
  let P = x(s[0]).then(() => {
    y && (E(), m.render({ scene: _ }), e.classList.add(`gl-on`), D());
  });
  y && S(s[0]);
  let F = new Promise((e) => {
      let t = s[0].video;
      if (!t || t.readyState >= 3) return e();
      (t.addEventListener(`canplay`, e, { once: !0 }), t.addEventListener(`error`, e, { once: !0 }));
    }),
    I = Promise.all([P, F]);
  function L(e = 1.8) {
    P.then(() => {
      (R(), gsap.to(n, { opacity: 1, duration: e, ease: `power2.inOut` }));
    });
  }
  function R() {
    if (f) return;
    ((f = !0), y && (C(s[0]), O(s[0])), A());
    let e = s[1];
    e && (x(e), S(e));
  }
  function ee() {
    (cancelAnimationFrame(p),
      v?.kill(),
      M.disconnect(),
      N.disconnect(),
      s.forEach((e) => {
        (gsap.killTweensOf(e), e.video && (e.video.pause(), e.video.removeAttribute(`src`), e.video.load()));
      }),
      y && (gsap.killTweensOf(g.uniforms.uProgress), h.getExtension(`WEBGL_lose_context`)?.loseContext()));
  }
  // Abertura: as fotos surgem uma após a outra, rápido, e depois a troca segue no ritmo normal
  function intro(fade = 0.5, hold = 0.28) {
    return P.then(
      () =>
        new Promise((done) => {
          R();
          let k = 1,
            next = () => {
              if (k >= s.length) return (A(), done());
              v?.kill();
              v = gsap.delayedCall(hold, () => j(k++, fade, next));
            };
          next();
        }),
    );
  }
  P.then(() => s.slice(1).forEach(x));
  return { start: R, destroy: ee, firstReady: P, ready: I, fadeIn: L, intro };
}
