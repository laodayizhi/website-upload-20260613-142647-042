(function () {
  const menuButton = document.querySelector('[data-menu-toggle]');
  const mainNav = document.querySelector('[data-main-nav]');

  if (menuButton && mainNav) {
    menuButton.addEventListener('click', function () {
      mainNav.classList.toggle('open');
    });
  }

  const hero = document.querySelector('[data-hero]');

  if (hero) {
    const slides = Array.from(hero.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(hero.querySelectorAll('[data-hero-dot]'));
    const prev = hero.querySelector('[data-hero-prev]');
    const next = hero.querySelector('[data-hero-next]');
    let index = 0;
    let timer = null;

    function show(target) {
      if (!slides.length) {
        return;
      }

      index = (target + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === index);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-hero-dot')) || 0);
        start();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        start();
      });
    }

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  document.querySelectorAll('.site-search').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      const input = form.querySelector('input[name="q"]');
      const value = input ? input.value.trim() : '';

      if (value) {
        event.preventDefault();
        window.location.href = './library.html?q=' + encodeURIComponent(value);
      }
    });
  });

  const library = document.querySelector('[data-library]');

  if (library) {
    const params = new URLSearchParams(window.location.search);
    const search = document.getElementById('library-search');
    const type = document.getElementById('library-type');
    const region = document.getElementById('library-region');
    const year = document.getElementById('library-year');
    const cards = Array.from(document.querySelectorAll('#library-list .movie-card'));
    const empty = document.getElementById('library-empty');

    if (search && params.get('q')) {
      search.value = params.get('q');
    }

    function normalize(value) {
      return String(value || '').trim().toLowerCase();
    }

    function applyFilter() {
      const keyword = normalize(search && search.value);
      const typeValue = normalize(type && type.value);
      const regionValue = normalize(region && region.value);
      const yearValue = normalize(year && year.value);
      let visible = 0;

      cards.forEach(function (card) {
        const haystack = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-region'),
          card.getAttribute('data-type'),
          card.getAttribute('data-year'),
          card.getAttribute('data-genre'),
          card.getAttribute('data-category'),
          card.textContent
        ].join(' '));
        const matchesKeyword = !keyword || haystack.indexOf(keyword) !== -1;
        const matchesType = !typeValue || normalize(card.getAttribute('data-type')) === typeValue;
        const matchesRegion = !regionValue || normalize(card.getAttribute('data-region')) === regionValue;
        const matchesYear = !yearValue || normalize(card.getAttribute('data-year')) === yearValue;
        const match = matchesKeyword && matchesType && matchesRegion && matchesYear;

        card.hidden = !match;

        if (match) {
          visible += 1;
        }
      });

      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    [search, type, region, year].forEach(function (element) {
      if (element) {
        element.addEventListener('input', applyFilter);
        element.addEventListener('change', applyFilter);
      }
    });

    applyFilter();
  }
})();
