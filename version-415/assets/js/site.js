(function () {
  var menuButton = document.querySelector('.js-menu-button');
  var mobilePanel = document.querySelector('.js-mobile-panel');

  if (menuButton && mobilePanel) {
    menuButton.addEventListener('click', function () {
      mobilePanel.classList.toggle('is-open');
      menuButton.textContent = mobilePanel.classList.contains('is-open') ? '×' : '☰';
    });
  }

  document.querySelectorAll('.js-site-search').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = form.querySelector('input[name="q"]');
      var value = input ? input.value.trim() : '';
      var root = form.getAttribute('data-root') || './';
      if (value) {
        window.location.href = root + 'search.html?q=' + encodeURIComponent(value);
      }
    });
  });

  document.querySelectorAll('[data-scroll-left], [data-scroll-right]').forEach(function (button) {
    button.addEventListener('click', function () {
      var id = button.getAttribute('data-scroll-left') || button.getAttribute('data-scroll-right');
      var row = document.getElementById(id);
      if (!row) {
        return;
      }
      var distance = button.hasAttribute('data-scroll-left') ? -420 : 420;
      row.scrollBy({ left: distance, behavior: 'smooth' });
    });
  });

  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    function start() {
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      start();
    }

    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        restart();
      });
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        show(dotIndex);
        restart();
      });
    });

    show(0);
    start();
  }

  document.querySelectorAll('[data-filter-scope]').forEach(function (bar) {
    var targetId = bar.getAttribute('data-filter-scope');
    var list = document.getElementById(targetId);
    if (!list) {
      return;
    }
    var searchInput = bar.querySelector('.js-card-filter');
    var yearSelect = bar.querySelector('.js-year-filter');
    var typeSelect = bar.querySelector('.js-type-filter');
    var cards = Array.prototype.slice.call(list.querySelectorAll('.movie-card'));

    function applyFilter() {
      var text = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var year = yearSelect ? yearSelect.value : '';
      var type = typeSelect ? typeSelect.value : '';
      cards.forEach(function (card) {
        var searchText = (card.getAttribute('data-search') || '').toLowerCase();
        var cardYear = card.getAttribute('data-year') || '';
        var cardType = card.getAttribute('data-type') || '';
        var match = true;
        if (text && searchText.indexOf(text) === -1) {
          match = false;
        }
        if (year && cardYear !== year) {
          match = false;
        }
        if (type && cardType !== type) {
          match = false;
        }
        card.classList.toggle('is-hidden-card', !match);
      });
    }

    [searchInput, yearSelect, typeSelect].forEach(function (item) {
      if (item) {
        item.addEventListener('input', applyFilter);
        item.addEventListener('change', applyFilter);
      }
    });
  });

  var searchResults = document.getElementById('search-results');
  var searchInput = document.getElementById('search-page-input');
  var searchHeading = document.getElementById('search-heading');
  var searchForm = document.querySelector('.js-search-page-form');

  function getSearchQuery() {
    return new URLSearchParams(window.location.search).get('q') || '';
  }

  function movieCard(item) {
    return [
      '<a class="movie-card" href="' + item.link + '" data-search="' + escapeHtml(item.title + ' ' + item.tags + ' ' + item.category + ' ' + item.year + ' ' + item.region + ' ' + item.type) + '">',
      '  <span class="poster-wrap">',
      '    <img src="' + item.cover + '" alt="' + escapeHtml(item.title) + '" loading="lazy">',
      '    <span class="poster-shade"></span>',
      '    <span class="play-dot">▶</span>',
      '    <span class="category-badge">' + escapeHtml(item.category) + '</span>',
      '  </span>',
      '  <span class="card-body">',
      '    <strong>' + escapeHtml(item.title) + '</strong>',
      '    <span class="card-desc">' + escapeHtml(item.oneLine) + '</span>',
      '    <span class="card-meta">' + escapeHtml([item.year, item.region, item.type].filter(Boolean).join(' · ')) + '</span>',
      '  </span>',
      '</a>'
    ].join('');
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function renderSearch(query) {
    if (!searchResults || !window.SEARCH_MOVIES) {
      return;
    }
    var normalized = query.trim().toLowerCase();
    if (searchInput) {
      searchInput.value = query;
    }
    var list = window.SEARCH_MOVIES;
    var result = normalized
      ? list.filter(function (item) {
          return [item.title, item.oneLine, item.tags, item.category, item.year, item.region, item.type].join(' ').toLowerCase().indexOf(normalized) !== -1;
        }).slice(0, 120)
      : list.slice(0, 36);
    if (searchHeading) {
      searchHeading.textContent = normalized ? '搜索结果' : '热门推荐';
    }
    searchResults.innerHTML = result.length
      ? result.map(movieCard).join('')
      : '<div class="empty-state">没有找到匹配影片，请尝试其他关键词。</div>';
  }

  if (searchResults) {
    renderSearch(getSearchQuery());
  }

  if (searchForm) {
    searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var query = searchInput ? searchInput.value.trim() : '';
      var nextUrl = query ? 'search.html?q=' + encodeURIComponent(query) : 'search.html';
      window.history.replaceState(null, '', nextUrl);
      renderSearch(query);
    });
  }
})();
