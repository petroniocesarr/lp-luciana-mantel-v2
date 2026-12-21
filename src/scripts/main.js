import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createHero } from './hero.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
var root = document.documentElement,
  reduceMotion = matchMedia(`(prefers-reduced-motion: reduce)`).matches,
  finePointer = matchMedia(`(hover: hover) and (pointer: fine)`).matches,
  $ = (e, t = document) => t.querySelector(e),
  $$ = (e, t = document) => [...t.querySelectorAll(e)],
  EASE = `expo.out`,
  state = { booted: !1, sound: !1, wantSound: !1 },
  lenis,
  pageCtx,
  media,
  hero,
  cleanups = [];
function initLenis() {
  reduceMotion ||
    ((lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 })),
    lenis.on(`scroll`, ScrollTrigger.update),
    gsap.ticker.add((e) => lenis.raf(e * 1e3)),
    gsap.ticker.lagSmoothing(0));
}
var ambient = () => document.getElementById(`ambient`),
  MUSIC_VOLUME = 0.35,
  PERFIL_KEY = `lm-perfil`,
  getPerfil = () => {
    try {
      return sessionStorage.getItem(PERFIL_KEY);
    } catch {
      return null;
    }
  };
function syncRoot() {
  root.classList.add(`js`);
  // Páginas de cada caminho fixam o perfil
  let pp = document.querySelector(`main`)?.dataset.paginaPerfil;
  if (pp)
    try {
      sessionStorage.setItem(PERFIL_KEY, pp);
    } catch {}
  let e = pp || getPerfil();
  (e && root.setAttribute(`data-perfil`, e),
    root.classList.toggle(`is-booted`, state.booted),
    root.classList.toggle(`sound-on`, state.sound));
}
function playSound() {
  let e = ambient();
  e &&
    ((state.wantSound = !0),
    gsap.killTweensOf(e),
    (e.volume = 0),
    e
      .play()
      .then(() => {
        ((state.sound = !0), syncRoot(), gsap.to(e, { volume: MUSIC_VOLUME, duration: 2.5, ease: `power1.inOut` }));
      })
      .catch(armSoundOnGesture));
}
function stopSound() {
  let e = ambient();
  e &&
    ((state.wantSound = !1),
    (state.sound = !1),
    syncRoot(),
    gsap.killTweensOf(e),
    gsap.to(e, { volume: 0, duration: 1, ease: `power1.out`, onComplete: () => e.pause() }));
}
function setSound(e) {
  try {
    localStorage.setItem(`lm-sound`, e ? `on` : `off`);
  } catch {}
  e ? playSound() : stopSound();
}
function armSoundOnGesture() {
  let e = () => {
    (window.removeEventListener(`pointerdown`, e),
      window.removeEventListener(`keydown`, e),
      state.wantSound && playSound());
  };
  (window.addEventListener(`pointerdown`, e, { once: !0 }), window.addEventListener(`keydown`, e, { once: !0 }));
}
(document.addEventListener(`click`, (e) => {
  (e.target.closest(`[data-sound-toggle]`) && setSound(!state.sound),
    e.target.closest(`[data-menu-toggle]`) && toggleMenu(),
    e.target.closest(`[data-menu] a`) && toggleMenu(!1));
}),
  document.addEventListener(`visibilitychange`, () => {
    let e = ambient();
    e && state.wantSound && (document.hidden ? e.pause() : e.play().catch(() => {}));
  }));
function toggleMenu(e) {
  let t = $(`[data-menu]`);
  if (!t) return;
  let n = e ?? !root.classList.contains(`menu-open`);
  (root.classList.toggle(`menu-open`, n),
    $(`[data-menu-toggle]`)?.setAttribute(`aria-expanded`, String(n)),
    gsap.killTweensOf(t),
    n
      ? (lenis?.stop(),
        gsap.set(t, { visibility: `visible` }),
        gsap.to(t, { clipPath: `inset(0 0 0% 0)`, duration: 0.9, ease: `expo.inOut` }),
        gsap.fromTo(
          $$(`.menu__link span, .menu__foot > *`, t),
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, ease: EASE, stagger: 0.07, delay: 0.3 },
        ))
      : (lenis?.start(),
        gsap.to(t, {
          clipPath: `inset(0 0 100% 0)`,
          duration: 0.7,
          ease: `expo.inOut`,
          onComplete: () => gsap.set(t, { visibility: `hidden` }),
        })));
}
function runPreloader(e) {
  let t = $(`#preloader`),
    n = !1,
    r = null;
  try {
    ((n = !!sessionStorage.getItem(`lm-seen`)), (r = localStorage.getItem(`lm-sound`)));
  } catch {}
  if ((r !== `off` && !reduceMotion && ((state.wantSound = !0), armSoundOnGesture()), !t || n || reduceMotion)) {
    pronto.then(() => ((state.booted = !0), syncRoot(), e({ instant: !0 })));
    return;
  }
  lenis?.stop();
  try {
    sessionStorage.setItem(`lm-seen`, `1`);
  } catch {}
  let i = $(`.preloader__logo`, t);
  $(`[data-hero-stage]`);
  let a = $$(`path, rect, polygon, polyline, line`, i).map((e) => ({ p: e, b: e.getBBox() })),
    o = a.reduce((e, t) => Math.max(e, t.b.y + t.b.height), 0) / 2,
    s = a.sort((e, t) => +(e.b.y + e.b.height / 2 > o) - (t.b.y + t.b.height / 2 > o) || e.b.x - t.b.x).map((e) => e.p);
  s.forEach((e) => {
    let t = e.getTotalLength();
    gsap.set(e, { strokeDasharray: t, strokeDashoffset: t, opacity: 0 });
  });
  // Só segura a logo se a página ainda não montou ou a primeira foto não chegou (no máximo 2,5 s)
  let c = pronto.then(() =>
      Promise.race([hero?.ready ?? Promise.resolve(), new Promise((e) => setTimeout(e, 2500))]),
    ),
    l = gsap.to(i, { opacity: 0.5, duration: 0.9, ease: `sine.inOut`, yoyo: !0, repeat: -1, paused: !0 }),
    u = 0.045,
    d = gsap.timeline();
  d.fromTo(i, { scale: 0.96 }, { scale: 1, duration: s.length * u + 0.6, ease: `power1.out` }, 0)
    .set(s, { opacity: 1, stagger: u }, 0.05)
    .to(s, { strokeDashoffset: 0, duration: 0.5, ease: `power2.inOut`, stagger: u }, 0.05)
    .add(() => {
      (d.pause(),
        l.play(),
        c.then(() => {
          (l.kill(), d.resume());
        }));
    }, `+=0.1`)
    .to(i, { autoAlpha: 0, duration: 0.4, ease: `power2.in` })
    .add(() => e({ instant: !1 }))
    .to(t, { autoAlpha: 0, duration: 0.9, ease: `power2.out` }, `<`)
    .add(() => {
      ((state.booted = !0), syncRoot(), lenis?.start(), warmRest());
    });
}
function warmRest() {
  let e = $$(`img[loading="lazy"]`),
    t = 0,
    n = () => {
      (e.slice(t, t + 4).forEach((e) => {
        e.loading = `eager`;
      }),
        (t += 4),
        t < e.length && setTimeout(n, 350));
    };
  setTimeout(n, 600);
}
function splitLines(e) {
  return SplitText.create(e, { type: `lines`, mask: `lines`, linesClass: `line` });
}
function playIntro({ instant: e }) {
  let t = $(`[data-header]`),
    n = e ? 0.15 : 0.5;
  if (!$(`[data-hero]`)) {
    gsap.fromTo(
      t,
      { yPercent: -100, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.2, ease: EASE, delay: n, clearProps: `transform,opacity` },
    );
    return;
  }
  // Capa: primeiro as fotos, uma após a outra; depois o texto entra
  let texto = () => {
    let titulo = $(`[data-hero-title]`),
      tl = gsap.timeline();
    // A sombra atrás do texto entra junto com ele, não antes
    tl.to(`[data-hero-content]`, { '--sombra': 1, duration: 1.6, ease: `power2.out` }, 0);
    if (titulo && !reduceMotion) {
      let linhas = splitLines(titulo).lines;
      (gsap.set(titulo, { opacity: 1 }),
        tl.from(linhas, { yPercent: 115, duration: 1.3, ease: EASE, stagger: 0.1 }, 0.15));
    } else titulo && tl.set(titulo, { opacity: 1 }, 0);
    tl.fromTo(
      $$(`[data-hero-in]`),
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: EASE, stagger: 0.25 },
      0,
    )
      .fromTo(
        $$(`.hero__actions .btn`),
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, ease: EASE, stagger: 0.12 },
        0.7,
      )
      .fromTo(`.hero__scroll`, { opacity: 0 }, { opacity: 1, duration: 1 }, 1.2);
  };
  if (e || reduceMotion || !$(`[data-deck]`)) (hero?.fadeIn(1.2), gsap.delayedCall(n, texto), e && warmRest());
  else playDeck().then(texto);
}
// Abertura exclusiva: fotos no formato da tela chegam e se empilham como um deck; a última abre e vira a capa.
// Durante a animação não aparece menu nem logo.
function playDeck() {
  let deck = $(`[data-deck]`),
    cards = $$(`img`, deck),
    head = $(`[data-header]`),
    last = cards[cards.length - 1];
  return new Promise((done) => {
    (gsap.set(deck, { display: `grid`, autoAlpha: 1 }), gsap.set(head, { autoAlpha: 0 }));
    let cobre = (deck.offsetWidth / last.offsetWidth) * 1.005,
      tl = gsap.timeline({ onComplete: done });
    cards.forEach((c, i) => {
      let lado = i % 2 ? 1 : -1;
      tl.fromTo(
        c,
        { xPercent: lado * 130, yPercent: 0, x: 0, y: 0, rotation: lado * 5, scale: 1.04, autoAlpha: 0 },
        {
          xPercent: 0,
          x: (cards.length - 1 - i) * -14,
          y: (cards.length - 1 - i) * -14,
          rotation: c === last ? 0 : [-3, 2, -1.5, 2.6, -2][i % 5], // cada foto para em um ângulo próprio
          scale: 1,
          autoAlpha: 1,
          duration: 1.4,
          ease: EASE,
        },
        i * 1.1,
      );
    });
    tl.add(() => hero?.fadeIn(0.4), `+=0.7`)
      .to(cards.slice(0, -1), { autoAlpha: 0, duration: 0.35 }, `<`)
      .to(last, { scale: cobre, borderRadius: 0, duration: 1.2, ease: `expo.inOut` }, `<`)
      .to(deck, { autoAlpha: 0, duration: 0.8, ease: `power2.out` })
      .set(deck, { display: `none` })
      .to(head, { autoAlpha: 1, duration: 0.8, clearProps: `opacity,visibility` }, `<`);
  });
}
var pendingSplits = [];
function revealSplit(e) {
  let t = splitLines(e);
  (gsap.set(e, { visibility: `visible` }),
    gsap.from(t.lines, {
      yPercent: 115,
      rotate: 2.5,
      transformOrigin: `left bottom`,
      duration: 1.4,
      ease: EASE,
      stagger: 0.1,
      scrollTrigger: { trigger: e, start: `top 88%` },
    }));
}
function revealPending() {
  !reduceMotion &&
    pageCtx &&
    pageCtx.add(() => {
      pendingSplits = pendingSplits.filter((e) => !e.getClientRects().length || (revealSplit(e), !1));
    });
}
function initPage() {
  cleanups = [];
  let e = !!$(`[data-hero]`);
  ((pageCtx = gsap.context(() => {
    if (e) {
      let e = $(`[data-hero]`);
      (gsap.set(`[data-hero-content]`, { '--sombra': 0 }),
        gsap.set(`.hero__actions .btn, [data-hero-in], [data-hero-title], .hero__scroll`, { opacity: 0 }),
        (hero = createHero(e, { reduce: reduceMotion })),
        reduceMotion ||
          gsap
            .timeline({ scrollTrigger: { trigger: e, start: `top top`, end: `bottom top`, scrub: !0 } })
            .to(`[data-hero-stage]`, { yPercent: 18, scale: 1.08, ease: `none` }, 0)
            .to(`[data-hero-content]`, { yPercent: -14, opacity: 0, ease: `none` }, 0));
    }
    let t = $(`[data-header]`),
      n = $(`.manifesto`),
      r = (e, r) => {
        (t.classList.toggle(`is-solid`, e > 80),
          t.classList.toggle(
            `is-hidden`,
            n
              ? n.getBoundingClientRect().bottom > window.innerHeight * 0.5
              : e > 500 && r === 1 && !root.classList.contains(`menu-open`),
          ));
      };
    if (
      (ScrollTrigger.create({
        start: 0,
        end: `max`,
        onUpdate: (e) => r(e.scroll(), e.direction),
        onRefresh: (e) => r(e.scroll(), 0),
      }),
      r(window.scrollY, 0),
      gsap.to(`.progress`, { scaleX: 1, ease: `none`, scrollTrigger: { start: 0, end: `max`, scrub: 0.3 } }),
      reduceMotion)
    ) {
      gsap.set(`[data-split],[data-fade],[data-stagger] > *`, { visibility: `visible` });
      return;
    }
    ((pendingSplits = []),
      $$(`[data-split]`).forEach((e) => {
        e.getClientRects().length ? revealSplit(e) : pendingSplits.push(e);
      }),
      $$(`[data-fade]`).forEach((e) => {
        gsap.fromTo(
          e,
          { y: 36, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.2, ease: EASE, scrollTrigger: { trigger: e, start: `top 90%` } },
        );
      }),
      $$(`[data-stagger]`).forEach((e) => {
        gsap.fromTo(
          e.children,
          { y: 44, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 1.1,
            ease: EASE,
            stagger: 0.09,
            scrollTrigger: { trigger: e, start: `top 86%` },
          },
        );
      }));
    let i = 0;
    ($$(`[data-img-reveal]`).forEach((e) => {
      let t = e.closest(`[data-acervo-track] > *`),
        n = t ? [...t.parentElement.children].indexOf(t) : i++,
        r = $(`img, video`, e),
        a = gsap.timeline({ scrollTrigger: { trigger: e, start: `top 85%` } });
      (a.fromTo(
        e,
        { clipPath: `inset(100% 0% 0% 0%)` },
        { clipPath: `inset(0% 0% 0% 0%)`, duration: 1.5, ease: `expo.inOut`, delay: (n % 3) * 0.12 },
        0,
      ),
        r &&
          a.fromTo(
            r,
            { scale: 1.35, transition: `none` },
            { scale: 1, duration: 2, ease: EASE, clearProps: `transform,transition` },
            0.15,
          ));
    }),
      $$(`[data-parallax]`).forEach((e) => {
        gsap.fromTo(
          e,
          { yPercent: -12 },
          {
            yPercent: 0,
            ease: `none`,
            scrollTrigger: { trigger: e.parentElement, start: `top bottom`, end: `bottom top`, scrub: !0 },
          },
        );
      }),
      $$(`[data-words]`).forEach((e) => {
        let t = SplitText.create(e, { type: `words` });
        gsap.fromTo(
          t.words,
          { opacity: 0.12 },
          {
            opacity: 1,
            ease: `none`,
            stagger: 0.08,
            scrollTrigger: { trigger: e, start: `top 82%`, end: `bottom 45%`, scrub: 0.6 },
          },
        );
      }),
      $$(`[data-marquee]`).forEach((e, t) => {
        let n = $(`.marquee__track`, e),
          r = t % 2 ? 1 : -1,
          i = gsap.fromTo(
            n,
            { xPercent: r === -1 ? 0 : -50 },
            { xPercent: r === -1 ? -50 : 0, duration: Number(e.dataset.marquee) || 38, ease: `none`, repeat: -1 },
          );
        ScrollTrigger.create({
          trigger: e,
          start: `top bottom`,
          end: `bottom top`,
          onUpdate: (e) => {
            let t = gsap.utils.clamp(-6, 6, e.getVelocity() / 260);
            (gsap.to(i, { timeScale: (t < 0 ? -1 : 1) * (1 + Math.abs(t)), duration: 0.3, overwrite: !0 }),
              gsap.to(i, { timeScale: t < 0 ? -1 : 1, duration: 1.2, delay: 0.3 }));
          },
        });
      }));
    let a = $(`[data-bento]`);
    (a &&
      (gsap.fromTo(
        a.children,
        { y: 70, autoAlpha: 0, scale: 0.96 },
        {
          y: 0,
          autoAlpha: 1,
          scale: 1,
          duration: 1.3,
          ease: EASE,
          stagger: { each: 0.09, from: `start` },
          scrollTrigger: { trigger: a, start: `top 80%` },
        },
      ),
      $$(`.tile--media .tile__media`, a).forEach((e) => {
        gsap.fromTo(
          e,
          { scale: 1.3 },
          { scale: 1, duration: 2.2, ease: EASE, scrollTrigger: { trigger: e, start: `top 85%` } },
        );
      })),
      $$(`[data-count]`).forEach((e) => {
        let t = Number(e.dataset.count),
          n = { v: 0 };
        gsap.to(n, {
          v: t,
          duration: 2.2,
          ease: `power3.out`,
          onUpdate: () => {
            e.textContent = Math.round(n.v);
          },
          scrollTrigger: { trigger: e, start: `top 88%` },
        });
      }));
    let o = $(`[data-footer-logo] svg`);
    (o &&
      gsap.fromTo(
        o,
        { yPercent: 105 },
        { yPercent: 0, duration: 1.8, ease: EASE, scrollTrigger: { trigger: o.parentElement, start: `top 96%` } },
      ),
      $(`.cta__bg img`) &&
        gsap.fromTo(
          `.cta__bg`,
          { scale: 1.25 },
          {
            scale: 1,
            ease: `none`,
            scrollTrigger: { trigger: `.cta`, start: `top bottom`, end: `bottom bottom`, scrub: !0 },
          },
        ));
  })),
    bindAcervo(),
    bindEscolher(),
    bindAncoras(),
    bindTroca(),
    bindPressMore(),
    bindPressFoco(),
    bindPrints(),
    bindForms(),
    bindVideos(),
    reduceMotion ||
      ((media = gsap.matchMedia()),
      media.add(`all`, () => {
        let e = $(`[data-voices-pin]`);
        if (!e) return;
        let t = $$(`[data-voice]`, e),
          n = $$(`[data-voice-img]`, e),
          r = $(`[data-voice-n]`, e),
          i = gsap.timeline({
            scrollTrigger: {
              trigger: e,
              start: `top top`,
              end: () => `+=${t.length * 110}%`,
              pin: !0,
              scrub: 0.7,
              invalidateOnRefresh: !0,
              refreshPriority: 1,
            },
          });
        (t.forEach((e, a) => {
          let o = SplitText.create($(`[data-voice-q]`, e), { type: `words` }).words,
            s = $(`.voice__who`, e);
          (gsap.set(o, { opacity: 0.12 }),
            a > 0 &&
              i
                .set(e, { visibility: `visible` })
                .fromTo(
                  n[a],
                  { clipPath: `inset(0% 0% 100% 0%)` },
                  { clipPath: `inset(0% 0% 0% 0%)`, duration: 0.6, ease: `power2.inOut` },
                )
                .fromTo($(`img`, n[a]), { scale: 1.3 }, { scale: 1, duration: 0.6, ease: `power2.out` }, `<`)
                .add(() => {
                  r.textContent = String(a + 1).padStart(2, `0`);
                }, `<`)
                .fromTo(e, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, ease: `power2.out` }, `<0.2`),
            i
              .to(o, { opacity: 1, duration: 0.5, stagger: 0.05, ease: `none` })
              .fromTo(s, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3 }, `-=0.3`),
            a < t.length - 1
              ? i.to(e, { opacity: 0, y: -40, duration: 0.3, ease: `power2.in` }, `+=0.35`).add(() => {
                  r.textContent = String(a + 1).padStart(2, `0`);
                })
              : i.to({}, { duration: 0.4 }));
        }),
          gsap.fromTo(
            `.voices__mark`,
            { yPercent: -20, rotate: -8 },
            {
              yPercent: 20,
              rotate: 8,
              ease: `none`,
              scrollTrigger: { trigger: e, start: `top bottom`, end: () => `+=${t.length * 110 + 100}%`, scrub: !0 },
            },
          ));
      }),
      ScrollTrigger.sort(),
      ScrollTrigger.refresh(),
      finePointer && bindMagnetic()));
}
function on(e, t, n, r) {
  (e.addEventListener(t, n, r), cleanups.push(() => e.removeEventListener(t, n, r)));
}
function bindAcervo() {
  let e = $(`[data-acervo-track]`),
    t = $(`[data-acervo-prev]`),
    n = $(`[data-acervo-next]`);
  if (!e || !t || !n) return;
  let r = (t) => {
      let n = e.firstElementChild,
        r = parseFloat(getComputedStyle(e).columnGap) || 0;
      e.scrollBy({ left: t * (n.offsetWidth + r), behavior: reduceMotion ? `auto` : `smooth` });
    },
    i = () => {
      ((t.disabled = e.scrollLeft < 4), (n.disabled = e.scrollLeft > e.scrollWidth - e.clientWidth - 4));
    };
  (on(t, `click`, () => r(-1)),
    on(n, `click`, () => r(1)),
    on(e, `scroll`, i, { passive: !0 }),
    on(window, `resize`, i),
    i());
  let a = null,
    o = !1,
    s = 0,
    c = () => {
      (clearTimeout(s), e.classList.remove(`is-dragging`));
    };
  (on(e, `dragstart`, (e) => e.preventDefault()),
    on(e, `pointerdown`, (t) => {
      t.pointerType === `mouse` &&
        t.button === 0 &&
        (clearTimeout(s), (a = { x: t.clientX, left: e.scrollLeft }), (o = !1));
    }),
    on(e, `pointermove`, (t) => {
      if (!a) return;
      let n = t.clientX - a.x;
      (!o && Math.abs(n) < 6) ||
        (o || ((o = !0), e.classList.add(`is-dragging`), e.setPointerCapture(t.pointerId)),
        (e.scrollLeft = a.left - n));
    }));
  let l = (t) => {
    if (!a) return;
    let n = a;
    if (((a = null), !o)) return;
    let r = t.clientX - n.x,
      i = e.firstElementChild.offsetWidth + (parseFloat(getComputedStyle(e).columnGap) || 0),
      l = Math.round(n.left / i),
      u = Math.round(e.scrollLeft / i);
    u === l && Math.abs(r) > 60 && (u += r < 0 ? 1 : -1);
    let d = e.scrollWidth - e.clientWidth;
    (e.scrollTo({ left: Math.min(d, Math.max(0, u * i)), behavior: reduceMotion ? `auto` : `smooth` }),
      (s = setTimeout(c, 600)));
  };
  (on(e, `pointerup`, l),
    on(e, `pointercancel`, l),
    on(e, `pointerleave`, (e) => {
      o || l(e);
    }),
    on(
      e,
      `click`,
      (e) => {
        o && ((o = !1), e.preventDefault(), e.stopPropagation());
      },
      !0,
    ));
}
// Formulários do Contato: montam a mensagem e abrem o WhatsApp do caminho escolhido
function bindForms() {
  $$(`[data-form]`).forEach((form) => {
    on(form, `submit`, (ev) => {
      ev.preventDefault();
      const campos = {};
      for (const [nome, valor] of new FormData(form)) {
        if (valor.trim()) campos[nome] = campos[nome] ? `${campos[nome]}, ${valor.trim()}` : valor.trim();
      }
      const linhas = Object.entries(campos).map(([nome, valor]) => `${nome}: ${valor}`);
      const texto = [`Olá! Vim pelo site da Luciana Mantel e ${form.dataset.abertura}`, ``, ...linhas].join(`\n`);
      const url = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(texto)}`;
      const janela = window.open(url, `_blank`);
      if (janela) janela.opener = null;
      else window.location.href = url;
      $(`[data-form-ok]`, form).hidden = false;
      ScrollTrigger.refresh();
    });
  });
}
// Imprensa: a matéria que passa pelo centro fica em destaque; as outras recuam aos poucos
function bindPressFoco() {
  let box = $(`.press__carrossel`),
    faixa = box && $(`.press__faixa`, box);
  if (!faixa) return;
  let itens = $$(`:scope > li`, faixa),
    st = { x: 0 },
    visivel = !1,
    raf = 0,
    antes = performance.now(),
    VOLTA = 95, // segundos para passar por todas as matérias
    passoCard = () => itens[0].offsetWidth + (parseFloat(getComputedStyle(itens[0]).marginRight) || 0),
    passo = () => {
      raf = requestAnimationFrame(passo);
      let agora = performance.now(),
        dt = Math.min(agora - antes, 100) / 1000;
      antes = agora;
      if (!visivel) return;
      let meia = faixa.scrollWidth / 2,
        meio = window.innerWidth / 2;
      // Anda sozinho, e para enquanto o mouse (ou o foco) está em uma matéria
      if (!reduceMotion && !box.matches(`:hover, :focus-within`)) st.x += (meia / VOLTA) * dt;
      faixa.style.transform = `translate3d(${-(((st.x % meia) + meia) % meia).toFixed(2)}px, 0, 0)`;
      itens.forEach((li) => {
        let r = li.getBoundingClientRect();
        if (r.right < -80 || r.left > window.innerWidth + 80) return;
        // Quando o card encosta na borda da tela ele já está invisível: nada aparece cortado
        let alcance = Math.max(meio - r.width / 2, r.width * 0.9),
          d = Math.min(Math.abs(r.left + r.width / 2 - meio) / alcance, 1),
          foco = li.matches(`:hover, :focus-within`),
          // Laterais com opacidade reduzida (sem sumir); o card só some à medida que sai da tela
          naTela = Math.max(0, Math.min(r.right, window.innerWidth) - Math.max(r.left, 0)) / r.width,
          alvoO = foco ? 1 : (1 - 0.55 * Math.pow(d, 1.6)) * Math.min(1, naTela * 1.15),
          alvoS = foco ? 1.02 : 1 - 0.06 * d;
        li._o = li._o === undefined ? alvoO : li._o + (alvoO - li._o) * 0.14;
        li._s = li._s === undefined ? alvoS : li._s + (alvoS - li._s) * 0.14;
        li.style.opacity = li._o.toFixed(3);
        li.style.transform = `scale(${li._s.toFixed(4)})`;
        li.style.zIndex = foco ? 2 : ``;
      });
    },
    io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
    }),
    // Setas: uma matéria por clique, para qualquer lado
    destino = null,
    mover = (lado) => {
      // Cliques seguidos somam: parte do destino anterior se ainda estiver a caminho
      let de = destino !== null ? destino : st.x;
      destino = (Math.round(de / passoCard()) + lado) * passoCard();
      gsap.to(st, {
        x: destino,
        duration: reduceMotion ? 0 : 0.9,
        ease: EASE,
        overwrite: !0,
        onComplete: () => (destino = null),
      });
    };
  faixa.classList.add(`is-js`);
  $$(`[data-press-prev]`).forEach((b) => on(b, `click`, () => mover(-1)));
  $$(`[data-press-next]`).forEach((b) => on(b, `click`, () => mover(1)));
  (io.observe(box), passo());
  cleanups.push(() => (cancelAnimationFrame(raf), io.disconnect(), gsap.killTweensOf(st)));
}
function bindPressMore() {
  let e = $(`[data-press-more]`),
    t = $(`#press-more`);
  e &&
    t &&
    on(e, `click`, () => {
      ((t.hidden = !1),
        e.setAttribute(`aria-expanded`, `true`),
        (e.hidden = !0),
        $(`a`, t)?.focus({ preventScroll: !0 }),
        lenis?.resize(),
        ScrollTrigger.refresh());
    });
}
function bindPrints() {
  $$(`[data-print-open]`).forEach((e) => {
    let t = $(`[data-print="${e.dataset.printOpen}"]`);
    t &&
      (on(e, `click`, () => {
        (t.showModal(), (t.scrollTop = 0), lenis?.stop());
      }),
      on(t, `click`, (e) => {
        (e.target === t || e.target.closest(`[data-print-close]`)) && t.close();
      }),
      on(t, `close`, () => lenis?.start()));
  });
}
function bindVideos() {
  let e = new IntersectionObserver(
    (e) => {
      e.forEach((e) => {
        let t = e.target;
        e.isIntersecting ? t.play().catch(() => {}) : t.pause();
      });
    },
    { rootMargin: `100px` },
  );
  ($$(`video[data-autoplay]`).forEach((t) => e.observe(t)),
    cleanups.push(() => e.disconnect()),
    $$(`[data-hover-video]`).forEach((e) => {
      let t = e.closest(`.work`);
      (on(t, `mouseenter`, () => {
        e.play()
          .then(() => e.classList.add(`is-playing`))
          .catch(() => {});
      }),
        on(t, `mouseleave`, () => {
          (e.classList.remove(`is-playing`), e.pause());
        }));
    }));
}
function irPara(alvo, suave) {
  // Posição absoluta medida na hora, para não depender do estado interno da rolagem suave
  let y = Math.max(0, alvo.getBoundingClientRect().top + window.scrollY - (($(`[data-header]`)?.offsetHeight || 0) + 24));
  lenis ? lenis.scrollTo(y, { immediate: !suave, force: !0, duration: 1.4 }) : window.scrollTo({ top: y });
}
function alvoDoHash(hash) {
  return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
}
function bindAncoras() {
  $$(`a[href*="#"]`).forEach((a) =>
    on(a, `click`, (ev) => {
      let u = new URL(a.href);
      if (u.pathname !== location.pathname) return;
      let alvo = alvoDoHash(u.hash);
      if (!alvo) return;
      (ev.preventDefault(), toggleMenu(!1), history.replaceState(null, ``, u.hash), irPara(alvo, !reduceMotion));
    }),
  );
}
function bindMagnetic() {
  $$(`[data-magnetic]`).forEach((e) => {
    if ($$(`[data-magnetic]`, e.parentElement).length > 1) return;
    (on(e, `mousemove`, (t) => {
      let n = e.getBoundingClientRect();
      gsap.to(e, {
        x: (t.clientX - n.left - n.width / 2) * 0.28,
        y: (t.clientY - n.top - n.height / 2) * 0.4,
        duration: 0.5,
        ease: `power3.out`,
      });
    }),
      on(e, `mouseleave`, () => gsap.to(e, { x: 0, y: 0, duration: 1, ease: `elastic.out(1, 0.4)` })));
  });
}
function destroyPage() {
  (cleanups.forEach((e) => e()),
    (cleanups = []),
    hero?.destroy(),
    (hero = null),
    media?.revert(),
    pageCtx?.revert(),
    ScrollTrigger.getAll().forEach((e) => e.kill()),
    toggleMenu(!1));
}
// Escolha do caminho: cards no fim da home e seletor do formulário de contato
function bindEscolher() {
  $$(`[data-escolher]`).forEach((el) =>
    on(el, `click`, () => {
      let perfil = el.dataset.escolher;
      try {
        sessionStorage.setItem(PERFIL_KEY, perfil);
      } catch {}
      (root.setAttribute(`data-perfil`, perfil), window.dataLayer?.push({ event: `escolha_perfil`, perfil }));
      // Botões (sem link) trocam o conteúdo na própria página
      el.tagName === `BUTTON` && (revealPending(), lenis?.resize(), ScrollTrigger.refresh());
    }),
  );
}
// Heros das páginas internas: troca automática das fotos
function bindTroca() {
  $$(`[data-troca]`).forEach((box) => {
    let fotos = $$(`img`, box);
    if (fotos.length < 2 || reduceMotion) return;
    let i = 0,
      id = setInterval(() => {
        if (document.hidden) return;
        let prox = fotos[(i + 1) % fotos.length];
        prox.loading = `eager`;
        if (!prox.complete) return;
        (fotos[i].classList.remove(`is-on`), (i = (i + 1) % fotos.length), fotos[i].classList.add(`is-on`));
      }, 5e3);
    cleanups.push(() => clearInterval(id));
  });
}
function enterPage(e) {
  playIntro(e);
}
var firstLoad = !0;
var pronto = Promise.resolve();
async function onPageLoad() {
  syncRoot();
  let primeira = firstLoad,
    montou;
  firstLoad = !1;
  // Primeira visita: a logo já começa a animar enquanto fontes e página terminam de carregar
  primeira && ((pronto = new Promise((r) => (montou = r))), runPreloader(enterPage));
  try {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  } catch {}
  (initPage(),
    !primeira && !location.hash && (window.scrollTo(0, 0), lenis?.scrollTo(0, { immediate: !0, force: !0 })),
    lenis?.resize(),
    ScrollTrigger.refresh(),
    primeira ? montou() : enterPage({ instant: !0 }));
  // Chegou por um link com âncora: posiciona na seção, e de novo depois que as imagens assentam
  let alvo = alvoDoHash(location.hash);
  alvo && (irPara(alvo, !1), setTimeout(() => irPara(alvo, !1), 900));
}
(initLenis(),
  document.addEventListener(`astro:before-swap`, destroyPage),
  document.addEventListener(`astro:after-swap`, syncRoot),
  document.addEventListener(`astro:page-load`, onPageLoad));
