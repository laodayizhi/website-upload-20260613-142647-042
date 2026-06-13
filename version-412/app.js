(function () {
  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
      return;
    }
    callback();
  }

  ready(function () {
    var menuButton = document.querySelector('[data-menu-toggle]');
    var mobileNav = document.querySelector('[data-mobile-nav]');

    if (menuButton && mobileNav) {
      menuButton.addEventListener('click', function () {
        mobileNav.classList.toggle('is-open');
      });
    }

    document.querySelectorAll('[data-local-filter]').forEach(function (input) {
      input.addEventListener('input', function () {
        var value = input.value.trim().toLowerCase();
        document.querySelectorAll('.movie-card').forEach(function (card) {
          var text = ((card.dataset.title || '') + ' ' + (card.dataset.meta || '') + ' ' + card.textContent).toLowerCase();
          card.style.display = text.indexOf(value) >= 0 ? '' : 'none';
        });
      });
    });

    var slider = document.querySelector('[data-hero-slider]');
    if (slider) {
      var slides = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-slide]'));
      var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-dot]'));
      var previous = slider.querySelector('[data-hero-prev]');
      var next = slider.querySelector('[data-hero-next]');
      var current = 0;

      function showSlide(index) {
        if (!slides.length) {
          return;
        }
        current = (index + slides.length) % slides.length;
        slides.forEach(function (slide, slideIndex) {
          slide.classList.toggle('is-active', slideIndex === current);
        });
        dots.forEach(function (dot, dotIndex) {
          dot.classList.toggle('is-active', dotIndex === current);
          dot.classList.toggle('w-4', dotIndex !== current);
          dot.classList.toggle('bg-white/50', dotIndex !== current);
        });
      }

      if (previous) {
        previous.addEventListener('click', function () {
          showSlide(current - 1);
        });
      }

      if (next) {
        next.addEventListener('click', function () {
          showSlide(current + 1);
        });
      }

      dots.forEach(function (dot, dotIndex) {
        dot.addEventListener('click', function () {
          showSlide(dotIndex);
        });
      });

      window.setInterval(function () {
        showSlide(current + 1);
      }, 5000);
    }

    var searchInput = document.querySelector('[data-search-input]');
    var results = document.querySelector('[data-search-results]');
    var heading = document.querySelector('[data-search-heading]');

    if (searchInput && results && Array.isArray(window.SEARCH_INDEX)) {
      var params = new URLSearchParams(window.location.search);
      var initialQuery = params.get('q') || '';
      searchInput.value = initialQuery;

      function clean(value) {
        return String(value || '').replace(/[&<>\"']/g, function (character) {
          return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '\"': '&quot;',
            "'": '&#39;'
          }[character];
        });
      }

      function cardTemplate(item) {
        var title = clean(item.title);
        var region = clean(item.region);
        var year = clean(item.year);
        var oneLine = clean(item.oneLine);
        var genre = clean(item.genre);
        var type = clean(item.type);
        var href = clean(item.href);
        var cover = clean(item.cover);

        return '' +
          '<a href="' + href + '" class="movie-card group block bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">' +
            '<div class="relative aspect-video overflow-hidden bg-mist-100">' +
              '<img src="' + cover + '" alt="' + title + '" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy">' +
              '<div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>' +
              '<span class="absolute top-3 left-3 px-2 py-1 bg-mountain-600 text-white text-xs font-medium rounded">' + region + '</span>' +
              '<span class="absolute bottom-3 right-3 px-2 py-1 bg-black/70 text-white text-xs rounded backdrop-blur-sm">' + year + '</span>' +
            '</div>' +
            '<div class="p-4">' +
              '<h3 class="text-lg font-semibold text-ink-900 group-hover:text-mountain-600 transition-colors mb-2 line-clamp-2 leading-snug">' + title + '</h3>' +
              '<p class="text-sm text-mist-600 line-clamp-2 mb-3 leading-relaxed">' + oneLine + '</p>' +
              '<div class="flex items-center justify-between text-xs text-mist-500"><span>' + genre + '</span><span>' + type + '</span></div>' +
            '</div>' +
          '</a>';
      }

      function runSearch() {
        var query = searchInput.value.trim().toLowerCase();
        if (!query) {
          if (heading) {
            heading.textContent = '热门推荐';
          }
          return;
        }

        var matched = window.SEARCH_INDEX.filter(function (item) {
          return item.text.indexOf(query) >= 0;
        }).slice(0, 160);

        if (heading) {
          heading.textContent = '搜索结果';
        }

        results.innerHTML = matched.map(cardTemplate).join('');
      }

      searchInput.addEventListener('input', runSearch);
      runSearch();
    }
  });
})();

function initializeMoviePlayer(streamUrl) {
  var video = document.getElementById('movie-video');
  var overlay = document.querySelector('.player-overlay');
  var hlsInstance = null;
  var started = false;

  if (!video || !streamUrl) {
    return;
  }

  function startPlayback() {
    if (overlay) {
      overlay.classList.add('is-hidden');
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      if (!started) {
        video.src = streamUrl;
        started = true;
      }
      video.play().catch(function () {});
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      if (!hlsInstance) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90
        });
        hlsInstance.loadSource(streamUrl);
        hlsInstance.attachMedia(video);
        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
          video.play().catch(function () {});
        });
      } else {
        video.play().catch(function () {});
      }
      started = true;
      return;
    }

    if (!started) {
      video.src = streamUrl;
      started = true;
    }
    video.play().catch(function () {});
  }

  if (overlay) {
    overlay.addEventListener('click', startPlayback);
  }

  video.addEventListener('click', function () {
    if (video.paused) {
      startPlayback();
    }
  });
}
