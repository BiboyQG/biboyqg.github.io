/* ==========================================================================
   banghaochi.com — interactions
   No dependencies. Every feature is a progressive enhancement: the page is
   complete and readable without this file.

    1. Helpers            6. Scroll reveal       11. Copy email
    2. External links     7. News                12. GitHub stats
    3. Header & nav       8. Summaries (clamp)   13. Local clock
    4. Mobile menu        9. Collapse
    5. Theme toggle      10. Figure lightbox
   ========================================================================== */

(function () {
  "use strict";

  /* 1. Helpers ----------------------------------------------------------- */

  var root = document.documentElement;
  var EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
  var EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function reducedMotion() {
    return motionQuery.matches;
  }

  /** Run `fn` at most once per animation frame. */
  function throttle(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        fn();
      });
    };
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) {
      /* private mode or storage disabled: the site still works */
    }
  }

  /* 2. External links ------------------------------------------------------
     Links that leave the site, and PDFs, open in a new tab. */

  $$("a[href]").forEach(function (link) {
    var url;
    try {
      url = new URL(link.getAttribute("href"), location.href);
    } catch (e) {
      return;
    }
    var external = /^https?:$/.test(url.protocol) && url.origin !== location.origin;
    var pdf = /\.pdf$/i.test(url.pathname);
    if (external || pdf) {
      link.target = "_blank";
      link.rel = "noopener";
    }
  });

  /* 3. Header & nav --------------------------------------------------------
     - a frosted bar appears once the page is scrolled
     - the name appears in the header after the hero name has scrolled away
     - the nav underline follows the section being read */

  var header = $("[data-header]");
  var nav = $("[data-nav]");
  var sections = $$("[data-section]");
  var navLinks = nav ? $$(".nav__link", nav) : [];
  var activeId = null;

  function moveIndicator() {
    if (!nav) return;
    var link = activeId ? $('.nav__link[href="#' + activeId + '"]', nav) : null;
    if (!link) {
      nav.removeAttribute("data-active");
      return;
    }
    nav.style.setProperty("--x", link.offsetLeft + "px");
    nav.style.setProperty("--w", String(link.offsetWidth));
    nav.setAttribute("data-active", "");
  }

  function setActive(id) {
    if (id === activeId) return;
    activeId = id;
    navLinks.forEach(function (link) {
      if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    moveIndicator();
  }

  function onScroll() {
    if (header) header.toggleAttribute("data-scrolled", window.scrollY > 8);
    if (!sections.length) return;

    var probe = window.innerHeight * 0.35;
    var current = null;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= probe) current = section.id;
    });
    var atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    if (atBottom && window.scrollY > 0) current = sections[sections.length - 1].id;
    setActive(current);
  }

  var scheduleScroll = throttle(onScroll);
  window.addEventListener("scroll", scheduleScroll, { passive: true });
  window.addEventListener("resize", throttle(function () {
    onScroll();
    moveIndicator();
  }));
  onScroll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);

  var heroName = $("[data-hero-name]");
  if (header && heroName && "IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        header.setAttribute("data-hero-visible", String(entries[0].isIntersecting));
      },
      { rootMargin: "-56px 0px 0px 0px" }
    ).observe(heroName);
  } else if (header) {
    header.removeAttribute("data-hero-visible");
  }

  /* 4. Mobile menu --------------------------------------------------------- */

  var menu = $("[data-menu]");
  var menuButton = $("[data-menu-toggle]");

  function setMenu(open) {
    if (!menu || !menuButton) return;
    menuButton.setAttribute("aria-expanded", String(open));
    header.toggleAttribute("data-menu-open", open);
    root.toggleAttribute("data-menu-open", open);
    if (open) {
      menu.hidden = false;
      void menu.offsetWidth; // commit the hidden -> visible change before animating
      menu.classList.add("is-open");
    } else {
      menu.classList.remove("is-open");
      window.setTimeout(function () {
        if (!menu.classList.contains("is-open")) menu.hidden = true;
      }, 300);
    }
  }

  if (menu && menuButton) {
    menuButton.addEventListener("click", function () {
      setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuButton.focus();
      }
    });
    window.matchMedia("(min-width: 48em)").addEventListener("change", function (event) {
      if (event.matches) setMenu(false);
    });
  }

  /* 5. Theme toggle --------------------------------------------------------
     Follows the system until the visitor picks a theme; picking the theme
     the system already uses goes back to following it. */

  var themeToggle = $("[data-theme-toggle]");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  var THEME_COLORS = { light: "#fbfaf7", dark: "#121211" };

  function applyTheme(theme, source) {
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-theme-source", source);
    // Browser chrome colour: pin it when the visitor overrides the system.
    $$("meta[data-theme-color]").forEach(function (meta) {
      var own = meta.getAttribute("data-theme-color");
      meta.setAttribute("content", THEME_COLORS[source === "user" ? theme : own]);
    });
    if (themeToggle) {
      var next = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", "Switch to " + next + " theme");
      themeToggle.setAttribute("title", "Switch to " + next + " theme");
    }
  }

  applyTheme(root.getAttribute("data-theme") || "light", root.getAttribute("data-theme-source") || "system");

  function switchTheme() {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    var system = darkQuery.matches ? "dark" : "light";
    var source = next === system ? "system" : "user";
    storageSet("theme", source === "user" ? next : null);

    function done() {
      root.removeAttribute("data-theme-switching");
    }

    // Colours change in one step (no per-element fades racing each other).
    root.setAttribute("data-theme-switching", "");

    if (!document.startViewTransition || reducedMotion()) {
      applyTheme(next, source);
      requestAnimationFrame(function () {
        requestAnimationFrame(done);
      });
      return;
    }

    // Circular wipe that opens from the toggle button.
    var rect = themeToggle.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    var transition = document.startViewTransition(function () {
      applyTheme(next, source);
    });
    transition.ready
      .then(function () {
        root.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
          { duration: 650, easing: EASE_IN_OUT, pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(function () {});
    transition.finished.then(done, done);
  }

  if (themeToggle) themeToggle.addEventListener("click", switchTheme);

  darkQuery.addEventListener("change", function (event) {
    if (root.getAttribute("data-theme-source") === "system") {
      applyTheme(event.matches ? "dark" : "light", "system");
    }
  });

  /* 6. Scroll reveal -------------------------------------------------------
     Elements marked [data-reveal] ease in as they enter the viewport. Items
     entering together are staggered. */

  (function () {
    var items = $$("[data-reveal]").filter(function (el) {
      if (el.closest("[data-collapse]")) {
        el.removeAttribute("data-reveal"); // collapsed content animates on its own
        return false;
      }
      return true;
    });
    if (!items.length || !("IntersectionObserver" in window) || reducedMotion()) return;

    var first = true;
    var observer = new IntersectionObserver(
      function (entries) {
        var entering = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return a.boundingClientRect.top - b.boundingClientRect.top;
          });
        entering.forEach(function (entry, index) {
          // On first paint, wait for the hero's own entrance to finish.
          var delay = Math.min(index, 6) * 70 + (first ? 520 : 0);
          entry.target.style.setProperty("--reveal-delay", delay + "ms");
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
        first = false;
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.01 }
    );

    root.classList.add("reveal-ready");
    items.forEach(function (el) {
      // Anything already above the viewport (page restored mid-scroll) is shown as-is.
      if (el.getBoundingClientRect().bottom < 0) el.classList.add("is-in");
      else observer.observe(el);
    });
  })();

  /* 7. News: mark recent items --------------------------------------------- */

  (function () {
    var RECENT_DAYS = 45;
    var now = Date.now();
    $$("[data-news-date]").forEach(function (time) {
      var date = new Date(time.getAttribute("datetime") + "T00:00:00");
      var age = (now - date.getTime()) / 864e5;
      if (age >= 0 && age <= RECENT_DAYS) {
        var row = time.closest(".row");
        if (row) row.classList.add("is-new");
        time.setAttribute("title", "New");
      }
    });
  })();

  /* 8. Summaries: three-line clamp with a "More" button -------------------- */

  (function () {
    var template = $("#more-button");
    if (!template || !("content" in template)) {
      // No way to expand: never leave text clamped.
      $$("[data-clamp]").forEach(function (box) {
        box.classList.add("is-open");
      });
      return;
    }

    $$("[data-clamp]").forEach(function (box, index) {
      var text = box.firstElementChild;
      var button = template.content.firstElementChild.cloneNode(true);
      var label = $("[data-more-label]", button);
      text.id = text.id || "summary-" + (index + 1);
      button.setAttribute("aria-controls", text.id);
      button.hidden = true;
      box.insertAdjacentElement("afterend", button);

      // Compares the clamped height with the full one. (scrollHeight is not
      // reliable here: Safari leaves the clamped lines out of it.)
      function measure() {
        if (box.classList.contains("is-open")) return;
        var clamped = text.offsetHeight;
        box.classList.add("is-open");
        var full = text.offsetHeight;
        box.classList.remove("is-open");
        button.hidden = full - clamped < 2;
      }

      button.addEventListener("click", function () {
        var open = !box.classList.contains("is-open");
        var from = box.offsetHeight;
        box.classList.toggle("is-open", open);
        var to = box.offsetHeight;
        button.setAttribute("aria-expanded", String(open));
        label.textContent = open ? "Less" : "More";

        if (reducedMotion() || !box.animate || from === to) return;
        if (!open) box.classList.add("is-open"); // keep the full text while the box closes
        box.style.overflow = "hidden";
        var animation = box.animate(
          [{ height: from + "px" }, { height: to + "px" }],
          { duration: open ? 520 : 380, easing: EASE_OUT }
        );
        function finish() {
          box.style.overflow = "";
          if (!open) box.classList.remove("is-open");
        }
        animation.finished.then(finish, finish);
      });

      measure();
      if ("ResizeObserver" in window) new ResizeObserver(measure).observe(box);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    });
  })();

  /* 9. Collapse (older news) ------------------------------------------------ */

  $$("[data-collapse-toggle]").forEach(function (button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    var label = $("[data-collapse-label]", button);
    if (!panel) return;
    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      panel.classList.toggle("is-open", open);
      if (label) label.textContent = open ? button.dataset.labelOpen : button.dataset.labelClosed;
    });
  });

  /* 10. Figure lightbox ------------------------------------------------------
     The thumbnail grows into place (and shrinks back) instead of a new image
     popping up. The full-resolution file is swapped in once it has loaded. */

  (function () {
    var dialog = $("[data-lightbox]");
    var triggers = $$("[data-zoom]");
    if (!dialog || !triggers.length) return;
    if (typeof dialog.showModal !== "function") {
      // Very old browsers: fall back to opening the image itself.
      triggers.forEach(function (trigger) {
        trigger.addEventListener("click", function () {
          window.open(trigger.dataset.zoom, "_blank", "noopener");
        });
      });
      return;
    }

    var image = $("[data-lightbox-img]", dialog);
    var caption = $("[data-lightbox-caption]", dialog);
    var current = null;
    var closing = false;

    /** On-screen box of the picture inside an `object-fit: contain` <img>. */
    function pictureRect(img) {
      var box = img.getBoundingClientRect();
      var w = img.naturalWidth || box.width;
      var h = img.naturalHeight || box.height;
      var scale = Math.min(box.width / w, box.height / h);
      return {
        left: box.left + (box.width - w * scale) / 2,
        top: box.top + (box.height - h * scale) / 2,
        width: w * scale,
        height: h * scale
      };
    }

    /** Largest size with the given aspect ratio that fits the viewport. */
    function fit(ratio) {
      var maxWidth = Math.min(window.innerWidth - 40, 1400);
      var maxHeight = window.innerHeight - 190;
      var width = maxWidth;
      var height = width / ratio;
      if (height > maxHeight) {
        height = maxHeight;
        width = height * ratio;
      }
      return { width: Math.round(width), height: Math.round(height) };
    }

    function open(trigger) {
      if (current) return;
      var thumb = $("img", trigger);
      if (!thumb) return;
      current = trigger;

      var from = pictureRect(thumb);
      var size = fit(from.width / from.height);
      image.style.width = size.width + "px";
      image.style.height = size.height + "px";
      image.src = thumb.currentSrc || thumb.src;
      caption.textContent = trigger.dataset.caption || "";

      var full = new Image();
      full.onload = function () {
        if (current === trigger) image.src = full.src;
      };
      full.src = trigger.dataset.zoom;

      dialog.showModal();
      // Focus the viewer itself, not its close button: Tab reaches the button,
      // and no focus ring flashes up for pointer users.
      dialog.focus({ preventScroll: true });
      root.setAttribute("data-lightbox-open", "");
      thumb.style.visibility = "hidden";

      var to = image.getBoundingClientRect();
      if (!reducedMotion() && image.animate) {
        image.animate(
          [
            {
              transform:
                "translate(" + (from.left - to.left) + "px, " + (from.top - to.top) + "px) scale(" + from.width / to.width + ")"
            },
            { transform: "none" }
          ],
          { duration: 560, easing: EASE_OUT }
        );
      }
      requestAnimationFrame(function () {
        dialog.classList.add("is-open");
      });
    }

    function close() {
      if (!current || closing) return;
      closing = true;
      var thumb = $("img", current);
      dialog.classList.remove("is-open");

      function finish() {
        if (dialog.open) dialog.close();
        root.removeAttribute("data-lightbox-open");
        if (thumb) thumb.style.visibility = "";
        image.getAnimations().forEach(function (animation) {
          animation.cancel();
        });
        image.removeAttribute("src");
        current = null;
        closing = false;
      }

      if (reducedMotion() || !image.animate || !thumb) {
        finish();
        return;
      }
      var from = image.getBoundingClientRect();
      var to = pictureRect(thumb);
      image
        .animate(
          [
            { transform: "none" },
            {
              transform:
                "translate(" + (to.left - from.left) + "px, " + (to.top - from.top) + "px) scale(" + to.width / from.width + ")"
            }
          ],
          { duration: 420, easing: EASE_IN_OUT, fill: "forwards" }
        )
        .finished.then(finish, finish);
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        open(trigger);
      });
    });
    dialog.addEventListener("click", close); // anywhere: image, backdrop or the close button
    dialog.addEventListener("cancel", function (event) {
      event.preventDefault(); // Escape: play the closing animation first
      close();
    });
    window.addEventListener("resize", function () {
      if (current && !closing) close();
    });
  })();

  /* 11. Copy email ------------------------------------------------------------ */

  $$("[data-copy]").forEach(function (button) {
    var label = $("[data-copy-label]", button);
    var timer = null;

    function copied() {
      button.classList.add("is-done");
      if (label) label.textContent = "Copied";
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        button.classList.remove("is-done");
        if (label) label.textContent = "Copy";
      }, 1800);
    }

    function legacyCopy(text) {
      var field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(field);
      return ok;
    }

    button.addEventListener("click", function () {
      var text = button.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(copied, function () {
          if (legacyCopy(text)) copied();
        });
      } else if (legacyCopy(text)) {
        copied();
      }
    });
  });

  /* 12. GitHub stats -----------------------------------------------------------
     Star and fork counts, cached for six hours so repeat visits don't spend
     the visitor's (small, unauthenticated) GitHub API allowance. */

  (function () {
    var TTL = 6 * 60 * 60 * 1000;
    var formatter = new Intl.NumberFormat("en-US");

    function countUp(el, value) {
      if (reducedMotion() || !("IntersectionObserver" in window) || value < 10) {
        el.textContent = formatter.format(value);
        return;
      }
      el.textContent = "0";
      var observer = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        var start = null;
        var duration = 1100;
        function frame(now) {
          if (start === null) start = now;
          var t = Math.min((now - start) / duration, 1);
          var eased = 1 - Math.pow(1 - t, 4);
          el.textContent = formatter.format(Math.round(value * eased));
          if (t < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      observer.observe(el);
    }

    function render(card, data) {
      var stars = $('[data-stat="stars"]', card);
      var forks = $('[data-stat="forks"]', card);
      if (stars) countUp(stars, data.stars);
      if (forks) countUp(forks, data.forks);
    }

    function hide(card) {
      var stats = $(".repo__stats", card);
      if (stats) stats.hidden = true;
    }

    $$("[data-repo]").forEach(function (card) {
      var repo = card.dataset.repo;
      var key = "gh:" + repo;
      var cached = null;
      try {
        cached = JSON.parse(storageGet(key));
      } catch (e) {
        cached = null;
      }
      var valid = cached && typeof cached.stars === "number" && typeof cached.forks === "number";
      if (valid && Date.now() - cached.time < TTL) {
        render(card, cached);
        return;
      }
      if (!window.fetch) {
        if (valid) render(card, cached);
        else hide(card);
        return;
      }
      fetch("https://api.github.com/repos/" + repo, { headers: { Accept: "application/vnd.github+json" } })
        .then(function (response) {
          if (!response.ok) throw new Error("GitHub API " + response.status);
          return response.json();
        })
        .then(function (json) {
          var data = { stars: json.stargazers_count, forks: json.forks_count, time: Date.now() };
          storageSet(key, JSON.stringify(data));
          render(card, data);
        })
        .catch(function () {
          if (valid) render(card, cached); // stale numbers beat no numbers
          else hide(card);
        });
    });
  })();

  /* 13. Local clock (footer) ---------------------------------------------------- */

  (function () {
    var clock = $("[data-clock]");
    if (!clock) return;
    var formatter;
    try {
      formatter = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: clock.dataset.clock,
        timeZoneName: "short"
      });
    } catch (e) {
      return; // unknown time zone: leave the clock out
    }

    function tick() {
      var now = new Date();
      clock.textContent = formatter.format(now);
      window.setTimeout(tick, (60 - now.getSeconds()) * 1000 + 50);
    }

    tick();
    var wrap = clock.closest("[data-clock-wrap]");
    if (wrap) wrap.hidden = false;
  })();
})();
