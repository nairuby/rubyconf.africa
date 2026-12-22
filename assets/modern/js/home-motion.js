// Homepage motion: the code gem in the hero and the route on the Kenya map.
// Built into home.bundle.js together with GSAP by _build/build_modern_js.rb.
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The characters that fill the gem, read row by row like a source file.
  const CODE = `class RubyConfAfrica < Conference
    theme "Beyond code"
    city :nairobi, year: 2027
    def innovate(future)
      community.each { |rubyist| rubyist.share(ideas) }
      future.build(with: :ruby, by: :africa)
    end
    before_action :karibu
    road_to :nairobi, via: %i[kilifi kisumu]
  end `
    .split("\n")
    .map((line) => line.trim())
    .join(" ")
    .replace(/ /g, "·");

  const RED = ["#ff4a4f", "#e5272d", "#b9151b"];
  const GOLD = "#f4b740";

  function codeGem(hero) {
    const canvas = hero.querySelector("[data-hero-canvas]");
    const svg = hero.querySelector("[data-hero-gem]");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const shapes = [...svg.querySelectorAll("[data-gem-body]")].map(
      (p) => new Path2D(p.getAttribute("d")),
    );
    const dot = svg.querySelector("[data-gem-nairobi]");
    const nairobi = { x: +dot.getAttribute("cx"), y: +dot.getAttribute("cy") };

    // build: 0 = characters adrift, 1 = gem. leave: 0 = in place, 1 = scrolled away.
    const state = { build: reduced ? 1 : 0, leave: 0 };
    let glyphs = [];
    let size = 12;
    let width = 0;
    let height = 0;
    let home = { x: 0, y: 0 };
    let gem = { left: 0, top: 0, scale: 1 };

    function layout() {
      const area = hero.getBoundingClientRect();
      const box = svg.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = area.width;
      height = area.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);

      const scale = box.width / 845;
      const left = box.left - area.left;
      const top = box.top - area.top;
      gem = { left, top, scale };
      home = { x: left + nairobi.x * scale, y: top + nairobi.y * scale };

      // 60 characters across the gem, whatever its size.
      const stepX = box.width / 60;
      const stepY = stepX * 1.5;
      size = stepX * 1.6;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      glyphs = [];
      let i = 0;
      for (let y = stepY / 2; y < box.height; y += stepY) {
        for (let x = stepX / 2; x < box.width; x += stepX) {
          const inside = shapes.some((shape) =>
            ctx.isPointInPath(shape, x / scale, y / scale, "evenodd"),
          );
          if (!inside) continue;
          const char = CODE[i++ % CODE.length];
          const tx = left + x;
          const ty = top + y;
          glyphs.push({
            char,
            tx,
            ty,
            sx: Math.random() * width,
            sy: Math.random() * height,
            drift: Math.random() * Math.PI * 2,
            delay:
              Math.min(Math.hypot(tx - home.x, ty - home.y) / box.width, 1) * 0.45 +
              Math.random() * 0.1,
            lift: 0.5 + Math.random(),
            color: RED[Math.floor(Math.random() * RED.length)],
          });
        }
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0);
    }

    const ease = gsap.parseEase("power3.inOut");

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `600 ${size}px ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // A faint solid gem behind the characters keeps the logo shape clear.
      ctx.save();
      ctx.globalAlpha = 0.3 * gsap.utils.clamp(0, 1, state.build * 2 - 1) * (1 - state.leave);
      ctx.fillStyle = RED[2];
      ctx.translate(gem.left, gem.top);
      ctx.scale(gem.scale, gem.scale);
      shapes.forEach((shape) => ctx.fill(shape, "evenodd"));
      ctx.restore();

      // A ring of light spreads from Nairobi every few seconds.
      const ring = reduced ? -1 : ((time % 5) / 5) * width * 0.7;

      for (const g of glyphs) {
        const p = ease(gsap.utils.clamp(0, 1, (state.build - g.delay) / 0.45));
        const wobble = (1 - p) * 14;
        const x = g.sx + (g.tx - g.sx) * p + Math.cos(time + g.drift) * wobble;
        let y = g.sy + (g.ty - g.sy) * p + Math.sin(time + g.drift) * wobble;
        y -= state.leave * g.lift * height * 0.6;

        const near =
          p === 1 && ring > 0 && Math.abs(Math.hypot(x - home.x, y - home.y) - ring) < size * 1.4;
        ctx.globalAlpha = (0.22 + 0.78 * p) * (1 - state.leave * 0.8);
        ctx.fillStyle = near ? GOLD : g.color;
        ctx.fillText(g.char, x, y);
      }

      ctx.globalAlpha = gsap.utils.clamp(0, 1, state.build * 3 - 2) * (1 - state.leave);
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(home.x, home.y, size * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    layout();
    hero.classList.add("is-live");

    let lastWidth = window.innerWidth;
    let lastHeight = height;
    new ResizeObserver(() => {
      const h = hero.getBoundingClientRect().height;
      if (window.innerWidth === lastWidth && Math.abs(h - lastHeight) < 1) return;
      lastWidth = window.innerWidth;
      lastHeight = h;
      layout();
    }).observe(hero);

    if (reduced) return;

    // Phones redraw at half rate to save battery.
    const small = window.matchMedia("(max-width: 63.99rem)").matches;
    const skip = small ? 2 : 1;
    let frame = 0;
    const tick = (time) => {
      if (frame++ % skip === 0) draw(time);
    };

    gsap.to(state, { build: 1, duration: 2.6, ease: "none", delay: 0.2 });
    gsap.to(state, {
      leave: 1,
      ease: "none",
      scrollTrigger: { trigger: hero, start: small ? "bottom 40%" : "bottom 70%", end: "bottom top", scrub: 0.4 },
    });
    ScrollTrigger.create({
      trigger: hero,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
    });
  }

  // A gold sweep across "Beyond code". The words are readable from the first paint.
  function themeSweep(hero) {
    const theme = hero.querySelector("[data-hero-theme]");
    const split = new SplitText(theme, { type: "words,chars", aria: "none" });
    gsap
      .timeline({ delay: 0.5, onComplete: () => split.revert() })
      .to(split.chars, { color: GOLD, duration: 0.25, stagger: 0.07 })
      .to(split.chars, { color: "#fff", duration: 0.6, stagger: 0.07 }, 0.3);
  }

  function road(section) {
    const leg = (name) => section.querySelector(`[data-road-leg="${name}"]`);
    const pin = (name) => section.querySelector(`[data-road-pin="${name}"]`);
    const stop = (name) => section.querySelector(`[data-road-stop="${name}"]`);
    const arrive = (name, there) => pin(name).classList.toggle("is-ahead", !there);
    const legs = ["kisumu", "nairobi"];

    const mm = gsap.matchMedia();

    // Desktop: the map stays in view and the route follows the scroll.
    mm.add("(min-width: 64rem)", () => {
      legs.forEach((name) => {
        arrive(name, false);
        gsap.fromTo(
          leg(name),
          { drawSVG: "0%" },
          {
            drawSVG: "100%",
            ease: "none",
            scrollTrigger: {
              trigger: stop(name),
              start: "top 95%",
              end: "top 45%",
              scrub: 0.5,
            },
            onUpdate() {
              arrive(name, this.progress() > 0.97);
            },
          },
        );
      });
      return () => legs.forEach((name) => arrive(name, true));
    });

    // Phones: the map scrolls past, so the route plays once.
    mm.add("(max-width: 63.99rem)", () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section.querySelector(".road__map"), start: "top 60%", once: true },
      });
      legs.forEach((name) => {
        arrive(name, false);
        tl.fromTo(
          leg(name),
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 1.2, ease: "power1.inOut" },
        ).call(arrive, [name, true]);
      });
      return () => legs.forEach((name) => arrive(name, true));
    });
  }

  // Speakers and reasons rise into place once, the first time they are reached.
  function reveal(group) {
    gsap.from(group.children, {
      opacity: 0,
      y: 24,
      duration: 0.6,
      ease: "power2.out",
      stagger: 0.08,
      clearProps: "all",
      scrollTrigger: { trigger: group, start: "top 85%", once: true },
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const hero = document.querySelector("[data-hero]");
    const map = document.querySelector("[data-road]");
    if (hero) codeGem(hero);
    if (reduced) return;
    if (hero) document.fonts.ready.then(() => themeSweep(hero));
    if (map) road(map);
    document.querySelectorAll("[data-reveal]").forEach(reveal);
  });
})();
