(function () {
  var scriptBase = "./assets/";
  if (document.currentScript && document.currentScript.src) {
    scriptBase = new URL(".", document.currentScript.src).href;
  }

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function initMenu() {
    var button = document.querySelector(".menu-toggle");
    var panel = document.querySelector(".mobile-panel");
    if (!button || !panel) {
      return;
    }
    button.addEventListener("click", function () {
      var isHidden = panel.hasAttribute("hidden");
      if (isHidden) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
      button.setAttribute("aria-expanded", String(isHidden));
    });
  }

  function initHero() {
    var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
    if (slides.length < 2) {
      return;
    }
    var activeIndex = 0;
    var timer = null;

    function show(index) {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === activeIndex);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === activeIndex);
      });
    }

    function schedule() {
      clearInterval(timer);
      timer = setInterval(function () {
        show(activeIndex + 1);
      }, 5600);
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var target = Number(dot.getAttribute("data-target-slide"));
        if (!Number.isNaN(target)) {
          show(target);
          schedule();
        }
      });
    });

    schedule();
  }

  function initFilters() {
    var list = document.querySelector(".js-card-list");
    var input = document.querySelector(".js-card-filter");
    var select = document.querySelector(".js-select-filter");
    var empty = document.querySelector(".empty-state");
    if (!list || !input) {
      return;
    }
    var cards = Array.prototype.slice.call(list.querySelectorAll(".movie-card"));

    function normalize(value) {
      return String(value || "").trim().toLowerCase();
    }

    function apply() {
      var query = normalize(input.value);
      var type = select ? normalize(select.value) : "";
      var visible = 0;
      cards.forEach(function (card) {
        var text = normalize(card.getAttribute("data-search"));
        var cardType = normalize(card.getAttribute("data-type"));
        var matchesQuery = !query || text.indexOf(query) !== -1;
        var matchesType = !type || cardType === type;
        var isVisible = matchesQuery && matchesType;
        card.hidden = !isVisible;
        if (isVisible) {
          visible += 1;
        }
      });
      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    var params = new URLSearchParams(window.location.search);
    var q = params.get("q");
    if (q) {
      input.value = q;
    }
    input.addEventListener("input", apply);
    if (select) {
      select.addEventListener("change", apply);
    }
    apply();
  }

  var localHlsPromise = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function getHlsClass() {
    if (window.Hls && typeof window.Hls.isSupported === "function") {
      return Promise.resolve(window.Hls);
    }
    if (localHlsPromise) {
      return localHlsPromise;
    }
    localHlsPromise = loadScript("https://cdn.jsdelivr.net/npm/hls.js@1").then(function () {
      return window.Hls;
    });
    return localHlsPromise;
  }

  function attachStream(video, stream) {
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = stream;
      return Promise.resolve();
    }
    return getHlsClass().then(function (HlsClass) {
      if (HlsClass && HlsClass.isSupported()) {
        if (video.__hlsInstance) {
          video.__hlsInstance.destroy();
        }
        var hls = new HlsClass({ enableWorker: true, lowLatencyMode: true });
        video.__hlsInstance = hls;
        hls.loadSource(stream);
        hls.attachMedia(video);
      } else {
        video.src = stream;
      }
    });
  }

  function initPlayers() {
    var players = Array.prototype.slice.call(document.querySelectorAll(".js-player"));
    players.forEach(function (panel) {
      var video = panel.querySelector("video");
      var button = panel.querySelector(".player-cover");
      var stream = panel.getAttribute("data-stream");
      if (!video || !button || !stream) {
        return;
      }
      var started = false;

      function start() {
        if (started) {
          video.play().catch(function () {});
          return;
        }
        started = true;
        panel.classList.add("is-playing");
        attachStream(video, stream).then(function () {
          video.play().catch(function () {});
        }).catch(function () {
          video.src = stream;
          video.play().catch(function () {});
        });
      }

      button.addEventListener("click", start);
      video.addEventListener("click", function () {
        if (!started) {
          start();
        }
      });
    });
  }

  ready(function () {
    initMenu();
    initHero();
    initFilters();
    initPlayers();
  });
})();
