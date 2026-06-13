(function () {
  function preparePlayer(shell) {
    var video = shell.querySelector('video');
    var cover = shell.querySelector('.player-cover');
    var url = shell.getAttribute('data-stream');
    var attached = false;

    if (!video || !cover || !url) {
      return;
    }

    function attach() {
      if (attached) {
        return Promise.resolve();
      }
      attached = true;

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
        return Promise.resolve();
      }

      if (window.Hls && window.Hls.isSupported()) {
        return new Promise(function (resolve) {
          var hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
          hls.loadSource(url);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            resolve();
          });
          window.setTimeout(resolve, 1600);
        });
      }

      video.src = url;
      return Promise.resolve();
    }

    function play() {
      cover.classList.add('is-hidden');
      attach().then(function () {
        var action = video.play();
        if (action && typeof action.catch === 'function') {
          action.catch(function () {});
        }
      });
    }

    cover.addEventListener('click', play);
    video.addEventListener('click', function () {
      if (video.paused) {
        play();
      }
    });
  }

  document.querySelectorAll('[data-player]').forEach(preparePlayer);
})();
