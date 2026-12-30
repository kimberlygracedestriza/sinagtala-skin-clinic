/* Sinagtala Skin Clinic: smooth scrolling (Lenis), animations (GSAP) and star shimmer.
   Runs on index.html, the HighLevel opt-in page and the thank you page.
   Nothing is hidden unless this script is running, and it does nothing
   for visitors who have "reduce motion" turned on. */
(function () {
  "use strict";
  if (window.guAnimations) return;
  window.guAnimations = true;

  // Easy settings
  var REVEAL_SECONDS = 0.9;   // how long each fade-up takes
  var REVEAL_DISTANCE = 32;   // how far items rise, in px
  var SMOOTHNESS = 0.1;       // Lenis: lower = smoother and slower

  var WHITE = "#ffffff", APRICOT = "#f4be9e", NAVY = "#41466b";
  var STAR = "M32 3C33 24 40 31 61 32C40 33 33 40 32 61C31 40 24 33 3 32C24 31 31 24 32 3Z";

  /* Stars painted into each background image: [x %, y %, size, colour].
     x, y and size are relative to the image, so the shimmer sits on the artwork. */
  var PAINTED = {
    "hero-bg.png": { w: 1440, h: 760, stars: [
      [82.95, 19.74, 60, WHITE], [32.6, 90.72, 40, WHITE], [92.33, 43.36, 38, WHITE],
      [3.99, 11.78, 34, WHITE], [62.81, 32.83, 34, APRICOT], [49.97, 14.41, 30, APRICOT]
    ] },
    "thankyou-header-bg.png": { w: 2880, h: 1284, stars: [
      [88.59, 59.27, 84, WHITE], [12.55, 32.2, 84, WHITE], [80.47, 25.82, 72, WHITE],
      [22.41, 64.91, 64, WHITE], [5.4, 73.33, 64, WHITE], [72.41, 75.35, 64, WHITE]
    ] }
  };

  /* Extra stars that fade in and out: [x %, y %, size in px, colour], relative to the section. */
  var EXTRA = {
    ".gu-hero": [
      [7, 5, 16, WHITE], [90, 7, 20, APRICOT], [20, 14, 12, WHITE], [95, 27, 14, WHITE],
      [47, 48, 16, WHITE], [4, 62, 14, APRICOT], [96, 68, 18, WHITE], [52, 74, 12, APRICOT], [73, 12, 12, WHITE]
    ],
    ".gu-header": [
      [10, 12, 16, WHITE], [90, 10, 18, APRICOT], [30, 9, 12, WHITE], [95, 40, 14, WHITE], [4, 50, 14, APRICOT], [68, 14, 12, WHITE]
    ],
    ".gu-cta": [
      [12, 22, 26, WHITE], [86, 16, 30, WHITE], [6, 52, 18, APRICOT], [93, 46, 20, APRICOT], [22, 10, 14, WHITE],
      [76, 8, 14, APRICOT], [20, 60, 22, WHITE], [79, 60, 24, WHITE], [36, 7, 12, WHITE], [64, 63, 12, WHITE]
    ]
  };

  // The star in each logo: [x %, y %, size as % of the image height, colour]
  var LOGO_STARS = {
    "logo-light": [15.5, 14.3, 42, WHITE],
    "logo-footer.": [49.9, 27.9, 34, WHITE],
    "logo-footer-light.": [49.9, 28.4, 34, NAVY]
  };

  var REVEAL = [
    ".gu-hero-logo", ".gu-hero-content > *",
    ".gu-guide-content > .gu-h2", ".gu-guide-text", ".gu-inside > .gu-h3", ".gu-inside-item",
    ".gu-form-card", ".gu-s3 > .gu-h2",
    ".gu-learn-content > .gu-h2", ".gu-learn-text", ".gu-learn-item",
    ".gu-cta-inner > *", ".gu-footer-logo", ".gu-footer-row",
    ".gu-header .gu-container > *", ".gu-steps > .gu-h2", ".gu-photo", ".gu-item",
    ".gu-help > .gu-h2", ".gu-help > .gu-button", ".gu-footer .gu-logo", ".gu-bottom"
  ].join(",");

  var CSS =
    // Lenis does the smoothing, so the browser's own must be off
    "html.lenis{scroll-behavior:auto!important;height:auto}" +
    ".gu-hero,.gu-header,.gu-cta{isolation:isolate}.gu-header{position:relative}" +
    ".gu-sky{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}" +
    ".gu-glint{position:absolute;display:block;pointer-events:none;opacity:0;will-change:transform,opacity}" +
    ".gu-glint svg{display:block;width:100%;height:100%;overflow:visible}" +
    ".gu-sheen{position:absolute;display:block;pointer-events:none;" +
    "background:linear-gradient(115deg,#fff0 42%,#fffaf6 50%,#fff0 58%) 100% 0/300% 100% no-repeat;" +
    "-webkit-mask:var(--gu-star) center/100% 100% no-repeat;mask:var(--gu-star) center/100% 100% no-repeat}" +
    ".gu-button{position:relative;overflow:hidden}" +
    ".gu-button-sheen{position:absolute;top:0;bottom:0;left:0;width:40%;pointer-events:none;" +
    "background:linear-gradient(105deg,#fff0,#ffffff8c,#fff0);transform:translateX(-120%)}";

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function make(className, parent) {
    var el = document.createElement("span");
    el.className = className;
    el.setAttribute("aria-hidden", "true");
    parent.appendChild(el);
    return el;
  }

  function makeGlint(parent, color) {
    var el = make("gu-glint", parent);
    el.innerHTML = '<svg viewBox="0 0 64 64"><path fill="' + color + '" d="' + STAR + '"/></svg>';
    el.style.filter = "drop-shadow(0 0 5px " + color + ")";
    return el;
  }

  function placeGlint(el, x, y, size) {
    el.style.width = el.style.height = size + "px";
    el.style.left = x - size / 2 + "px";
    el.style.top = y - size / 2 + "px";
  }

  // Run fn now and whenever el changes size
  function onSize(el, fn) {
    fn();
    if (window.ResizeObserver) new ResizeObserver(fn).observe(el);
    else window.addEventListener("resize", fn);
  }

  // "40px", "50%" or "calc(100% - 12px)" -> pixels
  function toPx(value, space) {
    var total = 0;
    (value.replace(/([+-])\s+/g, "$1").match(/[+-]?[\d.]+(?:px|%)/g) || []).forEach(function (part) {
      var n = parseFloat(part);
      total += part.slice(-1) === "%" ? (n / 100) * space : n;
    });
    return total;
  }

  // Where the browser actually draws a section's background image
  function backgroundBox(section, image) {
    var style = getComputedStyle(section);
    var W = section.clientWidth, H = section.clientHeight, w;
    if (style.backgroundSize === "cover") w = Math.max(W / image.w, H / image.h) * image.w;
    else w = toPx(style.backgroundSize.split(" ")[0], W) || image.w;
    var h = (w * image.h) / image.w;
    return {
      x: toPx(style.backgroundPositionX, W - w),
      y: toPx(style.backgroundPositionY, H - h),
      w: w, h: h
    };
  }

  function start() {
    var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    var css = document.createElement("style");
    css.textContent = CSS;
    document.head.appendChild(css);
    document.documentElement.style.setProperty("--gu-star",
      "url(\"data:image/svg+xml," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" preserveAspectRatio="none"><path d="' + STAR + '"/></svg>') + "\")");

    guideVideo(false);
    smoothScroll(gsap, ScrollTrigger);
    reveals(gsap, ScrollTrigger);
    shimmer(gsap, ScrollTrigger);

    // Keep positions right when images or the form load and change the page height
    var timer, height = 0;
    onSize(document.body, function () {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      clearTimeout(timer);
      timer = setTimeout(function () { ScrollTrigger.refresh(); }, 200);
    });
  }

  // Guide video: play once when scrolled to, then hold on the full set of mockups
  function guideVideo(reduceMotion) {
    all(".gu-guide-video video").forEach(function (video) {
      if (reduceMotion) {
        var showEnd = function () { video.pause(); video.currentTime = video.duration; };
        if (video.readyState) showEnd();
        else video.addEventListener("loadedmetadata", showEnd, { once: true });
        return;
      }
      if (!window.IntersectionObserver) return;
      video.removeAttribute("autoplay");
      video.pause();
      video.currentTime = 0;
      new IntersectionObserver(function (entries, observer) {
        if (!entries[entries.length - 1].isIntersecting) return;
        observer.disconnect();
        var playing = video.play();
        if (playing) playing.catch(function () { video.controls = true; });  // e.g. battery saver blocks autoplay
      }, { threshold: 0.4 }).observe(video);
    });
  }

  function smoothScroll(gsap, ScrollTrigger) {
    if (!window.Lenis) return;
    var lenis = new window.Lenis({
      lerp: SMOOTHNESS,
      allowNestedScroll: true  // dropdowns and popups keep their own scrolling
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    // Buttons that jump to the form: glide there instead of the browser's instant jump
    document.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var link = event.target.closest && event.target.closest('a[href^="#"]');
      var target = link && document.getElementById(link.getAttribute("href").slice(1));
      if (!target) return;
      event.preventDefault();
      history.pushState(history.state, "", link.getAttribute("href"));
      lenis.scrollTo(target, {
        duration: 1.4,
        onComplete: function () {  // keyboard users continue from the form
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.style.outline = "none";
          target.focus({ preventScroll: true });
        }
      });
    });
  }

  function reveals(gsap, ScrollTrigger) {
    // If the page has already been on screen for a moment, don't hide what the visitor is reading
    var paint = performance.getEntriesByName("first-contentful-paint")[0];
    var early = !paint || performance.now() - paint.startTime < 600;

    function canHide(el) {
      var box = el.getBoundingClientRect();
      return box.top >= innerHeight || (early && box.bottom > 0);
    }

    function onScreen(el) { return el.getBoundingClientRect().top < innerHeight; }

    // The older motion block in the Hero element fades these too. Two fades at once look
    // jerky and can leave items hidden, so switch its fade off for everything animated here.
    all(REVEAL + ",.gu-guide-image,.gu-learn-image,.gu-trust .gu-h2,.gu-trust-item,.gu-trust-note")
      .forEach(function (el) { el.removeAttribute("data-gu-reveal"); });

    var items = all(REVEAL).filter(canHide);
    // Already on screen: play now. Further down: wait until it is scrolled to.
    var now = items.filter(onScreen);
    var later = items.filter(function (el) { return !onScreen(el); });
    function show(batch) {
      gsap.to(batch, {
        opacity: 1, y: 0, duration: REVEAL_SECONDS, ease: "power3.out",
        stagger: 0.1, overwrite: true, clearProps: "opacity,transform"
      });
    }
    function whenSeen(el) {
      return onScreen(el) ? null : { trigger: el, start: "clamp(top 85%)", once: true };
    }
    gsap.set(items, { opacity: 0, y: REVEAL_DISTANCE });
    if (now.length) show(now);
    if (later.length) ScrollTrigger.batch(later, { start: "clamp(top 88%)", once: true, onEnter: show });

    all(".gu-hero-photo").filter(canHide).forEach(function (photo) {
      gsap.from(photo, { opacity: 0, scale: 0.94, transformOrigin: "50% 100%", duration: 1.4, ease: "power3.out", delay: 0.15 });
    });

    // Guide mockups: grow in, then drift gently while scrolling
    all(".gu-guide-image, .gu-learn-image").forEach(function (box) {
      if (canHide(box)) {
        gsap.fromTo(box, { opacity: 0, scale: 0.92 }, {
          opacity: 1, scale: 1, duration: 1.2, ease: "power3.out",
          scrollTrigger: whenSeen(box)
        });
      }
      gsap.fromTo(box, { y: 20 }, {
        y: -20, ease: "none",
        scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    // "Why we wrote this guide": one soft fade-up, with each number growing in along with its text
    var soft = all(".gu-trust .gu-h2, .gu-trust-item, .gu-trust-note");
    soft = soft.filter(canHide);
    if (soft.length) {
      gsap.set(soft, { opacity: 0, y: 24, willChange: "transform,opacity" });
      var numbers = soft.map(function (el) {
        var number = el.querySelector(".gu-trust-number");
        return number && gsap.from(number, {
          scale: 0.8, duration: 1.2, ease: "power2.out", paused: true, clearProps: "transform"
        });
      });
      ScrollTrigger.batch(soft, {
        start: "clamp(top 85%)", once: true,
        onEnter: function (batch) {
          batch.forEach(function (el, i) {
            var number = numbers[soft.indexOf(el)];
            gsap.to(el, {
              opacity: 1, y: 0, duration: 1.2, delay: i * 0.15, ease: "power2.out",
              clearProps: "opacity,transform,willChange"
            });
            if (number) number.delay(i * 0.15).restart(true);
          });
        }
      });
    }

    // Icons pop in
    all(".gu-learn-icon").filter(canHide).forEach(function (icon) {
      gsap.from(icon, {
        scale: 0.4, rotation: -25, duration: 1, ease: "back.out(2)", clearProps: "transform",
        scrollTrigger: whenSeen(icon)
      });
    });
  }

  function shimmer(gsap, ScrollTrigger) {
    // Only animate what is on screen
    function whileVisible(trigger, animation) {
      ScrollTrigger.create({
        trigger: trigger, start: "top bottom", end: "bottom top",
        onToggle: function (self) { animation.paused(!self.isActive); }
      });
      if (!ScrollTrigger.isInViewport(trigger)) animation.pause();
    }

    function twinkle(el, peak) {
      return gsap.timeline({ repeat: -1, repeatRefresh: true, delay: gsap.utils.random(0, 2.5) })
        .fromTo(el, { opacity: 0, scale: 0.35, rotation: -20 },
          { opacity: peak, scale: 1, rotation: 0, duration: "random(0.6, 1.2)", ease: "sine.out" })
        .to(el, { opacity: 0, scale: 0.35, rotation: 20, duration: "random(0.8, 1.6)", ease: "sine.in" })
        .to(el, { duration: "random(0.2, 1.8)" });
    }

    // Night-sky backgrounds
    Object.keys(EXTRA).forEach(function (selector) {
      all(selector).forEach(function (section) {
        var sky = make("gu-sky", section);
        var group = gsap.timeline();

        EXTRA[selector].forEach(function (s) {
          var el = makeGlint(sky, s[3]);
          placeGlint(el, 0, 0, s[2]);
          el.style.left = "calc(" + s[0] + "% - " + s[2] / 2 + "px)";
          el.style.top = "calc(" + s[1] + "% - " + s[2] / 2 + "px)";
          group.add(twinkle(el, 0.85), 0);
        });

        var painted = [];
        Object.keys(PAINTED).forEach(function (file) {
          PAINTED[file].stars.forEach(function (s) {
            var el = makeGlint(sky, s[3]);
            painted.push({ el: el, file: file, s: s });
            group.add(twinkle(el, 1), 0);
          });
        });
        onSize(section, function () {
          var url = getComputedStyle(section).backgroundImage;
          painted.forEach(function (p) {
            var on = url.indexOf("/" + p.file) > -1;
            p.el.style.display = on ? "" : "none";
            if (!on) return;
            var image = PAINTED[p.file], box = backgroundBox(section, image);
            placeGlint(p.el, box.x + (p.s[0] / 100) * box.w, box.y + (p.s[1] / 100) * box.h, p.s[2] * box.w / image.w);
          });
        });
        whileVisible(section, group);
      });
    });

    // The star inside each logo
    Object.keys(LOGO_STARS).forEach(function (name) {
      var s = LOGO_STARS[name];
      all('img[src*="' + name + '"]').forEach(function (logo) {
        var parent = logo.parentElement;
        parent.style.position = "relative";
        var el = makeGlint(parent, s[3]);
        onSize(logo, function () {
          var h = logo.offsetHeight, w = logo.offsetWidth;
          placeGlint(el, logo.offsetLeft + (w * s[0]) / 100, logo.offsetTop + (h * s[1]) / 100, (h * s[2]) / 100);
        });
        whileVisible(logo, twinkle(el, 0.9));
      });
    });

    // Diamond icons in the lists: light sweeps across each one in turn
    var lists = [];
    all('img[src*="icon-star"]').forEach(function (icon) {
      var item = icon.parentElement, list = item.parentElement;
      item.style.position = "relative";
      var sheen = make("gu-sheen", item);
      onSize(item, function () {
        sheen.style.left = icon.offsetLeft + "px";
        sheen.style.top = icon.offsetTop + "px";
        sheen.style.width = icon.offsetWidth + "px";
        sheen.style.height = icon.offsetHeight + "px";
      });
      var entry = lists.filter(function (l) { return l.list === list; })[0];
      if (!entry) lists.push(entry = { list: list, icons: [] });
      entry.icons.push([icon, sheen]);
    });
    lists.forEach(function (entry) {
      var sweep = gsap.timeline({ repeat: -1, repeatDelay: 1 });
      entry.icons.forEach(function (pair, i) {
        var at = i * 0.35;
        sweep.fromTo(pair[1], { backgroundPosition: "100% 0%" }, { backgroundPosition: "0% 0%", duration: 1.3, ease: "sine.inOut" }, at);
        sweep.fromTo(pair[0], { filter: "drop-shadow(0 0 0px #f4be9e00)" },
          { filter: "drop-shadow(0 0 7px #f09a68ff)", duration: 0.65, ease: "sine.inOut", yoyo: true, repeat: 1 }, at);
        sweep.to(pair, { scale: 1.22, rotation: 12, duration: 0.65, ease: "sine.inOut", yoyo: true, repeat: 1 }, at);
      });
      whileVisible(entry.list, sweep);
    });

    // A soft glint across the main buttons
    all(".gu-hero .gu-button, .gu-cta .gu-button").forEach(function (button) {
      whileVisible(button, gsap.fromTo(make("gu-button-sheen", button), { xPercent: -120, x: 0 },
        { xPercent: 270, duration: 1.3, ease: "sine.inOut", repeat: -1, repeatDelay: 3.5, delay: 1.5 }));
    });
  }

  function boot() {
    if (!window.gsap || !window.ScrollTrigger) return;  // libraries blocked: leave the page as it is
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return guideVideo(true);

    // HighLevel rebuilds the page once after loading and announces it with "hydrationDone"
    if (!document.querySelector(".gu-s1, .gu-t1") || !window.__NUXT__) return start();
    var started = false;
    function once() { if (!started) { started = true; start(); } }
    window.addEventListener("hydrationDone", once);
    document.addEventListener("hydrationDone", once);
    function later() { setTimeout(once, 2000); }
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
