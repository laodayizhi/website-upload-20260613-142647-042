(function () {
  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function initMenu() {
    var button = document.querySelector("[data-menu-toggle]");
    var panel = document.querySelector("[data-mobile-panel]");
    if (!button || !panel) {
      return;
    }
    button.addEventListener("click", function () {
      panel.classList.toggle("is-open");
    });
  }

  function initCarousel() {
    var root = document.querySelector("[data-carousel]");
    if (!root) {
      return;
    }
    var slides = Array.prototype.slice.call(root.querySelectorAll(".visual-slide"));
    var dots = Array.prototype.slice.call(root.querySelectorAll("[data-slide-dot]"));
    var prev = root.querySelector("[data-slide-prev]");
    var next = root.querySelector("[data-slide-next]");
    var active = 0;
    var timer = null;

    function show(index) {
      active = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === active);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === active);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(active + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        show(Number(dot.getAttribute("data-slide-dot")) || 0);
        start();
      });
    });

    if (prev) {
      prev.addEventListener("click", function () {
        show(active - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        show(active + 1);
        start();
      });
    }

    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function initCardFilter() {
    var panel = document.querySelector("[data-card-filter]");
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-card]"));
    if (!panel || cards.length === 0) {
      return;
    }
    var input = panel.querySelector("[data-card-search]");
    var filters = { type: "all", year: "all", region: "all" };

    function matchText(card, q) {
      if (!q) {
        return true;
      }
      var haystack = [
        card.getAttribute("data-title"),
        card.getAttribute("data-genre"),
        card.getAttribute("data-tags"),
        card.getAttribute("data-type"),
        card.getAttribute("data-year"),
        card.getAttribute("data-region")
      ].join(" ").toLowerCase();
      return haystack.indexOf(q) !== -1;
    }

    function apply() {
      var q = input ? input.value.trim().toLowerCase() : "";
      cards.forEach(function (card) {
        var ok = matchText(card, q);
        Object.keys(filters).forEach(function (field) {
          var value = filters[field];
          if (value !== "all" && card.getAttribute("data-" + field) !== value) {
            ok = false;
          }
        });
        card.hidden = !ok;
      });
    }

    panel.addEventListener("click", function (event) {
      var chip = event.target.closest("[data-filter-field]");
      if (!chip) {
        return;
      }
      var field = chip.getAttribute("data-filter-field");
      var value = chip.getAttribute("data-filter-value");
      filters[field] = value;
      panel.querySelectorAll('[data-filter-field="' + field + '"]').forEach(function (item) {
        item.classList.toggle("is-active", item === chip);
      });
      apply();
    });

    if (input) {
      input.addEventListener("input", apply);
    }
  }

  function initSearchPage() {
    var page = document.querySelector("[data-search-page]");
    if (!page || typeof MOVIE_INDEX === "undefined") {
      return;
    }
    var params = new URLSearchParams(window.location.search);
    var query = params.get("q") || "";
    var input = page.querySelector("[data-search-input]");
    var wrap = page.querySelector("[data-search-results-wrap]");
    var featured = page.querySelector("[data-search-featured]");
    var results = page.querySelector("[data-search-results]");
    var summary = page.querySelector("[data-search-summary]");
    if (input) {
      input.value = query;
    }
    if (!query.trim()) {
      return;
    }
    var q = query.trim().toLowerCase();
    var matched = MOVIE_INDEX.filter(function (item) {
      return [item.title, item.oneLine, item.genre, item.tags, item.type, item.year, item.region, item.category]
        .join(" ")
        .toLowerCase()
        .indexOf(q) !== -1;
    }).slice(0, 180);
    if (wrap) {
      wrap.hidden = false;
    }
    if (featured) {
      featured.hidden = true;
    }
    if (summary) {
      summary.textContent = matched.length ? "为你筛选到以下影片。" : "没有匹配内容，换个关键词试试。";
    }
    if (results) {
      results.innerHTML = matched.map(function (item) {
        return '<article class="movie-card">'
          + '<a href="' + escapeHtml(item.url) + '" class="poster-link" aria-label="观看' + escapeHtml(item.title) + '">'
          + '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.title) + '" loading="lazy" decoding="async">'
          + '<span class="poster-shade"></span><span class="play-chip">播放</span></a>'
          + '<div class="movie-info"><div class="movie-meta"><span>' + escapeHtml(item.category) + '</span><span>' + escapeHtml(item.year) + '</span><span>' + escapeHtml(item.region) + '</span></div>'
          + '<h3><a href="' + escapeHtml(item.url) + '">' + escapeHtml(item.title) + '</a></h3>'
          + '<p>' + escapeHtml(item.oneLine) + '</p>'
          + '<div class="tag-row"><span>' + escapeHtml(item.type) + '</span><span>' + escapeHtml(item.genre.split(/[、,，/]/)[0] || item.genre) + '</span></div></div>'
          + '</article>';
      }).join("");
    }
  }

  function initPlayers() {
    var players = Array.prototype.slice.call(document.querySelectorAll(".player-box"));
    players.forEach(function (box) {
      var video = box.querySelector("video");
      var button = box.querySelector(".player-start");
      var stream = box.getAttribute("data-stream");
      var hls = null;
      var loaded = false;
      if (!video || !button || !stream) {
        return;
      }

      function startPlayback() {
        button.classList.add("is-hidden");
        if (!loaded) {
          loaded = true;
          if (window.Hls && window.Hls.isSupported()) {
            hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
            hls.loadSource(stream);
            hls.attachMedia(video);
            if (window.Hls.Events && window.Hls.Events.MANIFEST_PARSED) {
              hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                video.play().catch(function () {
                  button.classList.remove("is-hidden");
                });
              });
            }
          } else {
            video.src = stream;
          }
        }
        video.play().catch(function () {
          window.setTimeout(function () {
            video.play().catch(function () {
              button.classList.remove("is-hidden");
            });
          }, 350);
        });
      }

      button.addEventListener("click", startPlayback);
      box.addEventListener("click", function (event) {
        if (event.target === video && video.paused) {
          startPlayback();
        }
      });
      video.addEventListener("play", function () {
        button.classList.add("is-hidden");
      });
      window.addEventListener("beforeunload", function () {
        if (hls) {
          hls.destroy();
        }
      });
    });
  }

  ready(function () {
    initMenu();
    initCarousel();
    initCardFilter();
    initSearchPage();
    initPlayers();
  });
})();
