(function () {
  document.querySelectorAll('.movie-player-box').forEach(function (box) {
    const video = box.querySelector('video');
    const button = box.querySelector('.player-button');

    if (!video || !button) {
      return;
    }

    function attachStream() {
      const stream = video.getAttribute('data-stream');

      if (!stream || video.dataset.ready === '1') {
        return;
      }

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = stream;
      } else if (window.Hls && window.Hls.isSupported()) {
        const hls = new Hls();
        hls.loadSource(stream);
        hls.attachMedia(video);
      } else {
        video.src = stream;
      }

      video.dataset.ready = '1';
    }

    function playMovie() {
      attachStream();
      box.classList.add('is-playing');
      video.controls = true;
      const promise = video.play();

      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {});
      }
    }

    button.addEventListener('click', playMovie);
    video.addEventListener('click', function () {
      if (video.dataset.ready !== '1' || video.paused) {
        playMovie();
      }
    });
  });
})();
