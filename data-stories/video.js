/* Source videos, loaded only if the reader asks for one.
 *
 * A YouTube iframe starts talking to Google the moment the page opens, whether
 * or not anyone presses play. So this draws a plain facade instead, and swaps
 * in the real player on click. Nothing leaves the page until then, which keeps
 * the site's privacy notice honest and the story fast.
 *
 * To switch a video on, put its ID in the data-yt attribute on the page:
 *   <div class="vid" data-yt="dQw4w9WgXcQ" data-title="..."></div>
 * The ID is the part after v= in a YouTube link. With data-yt left empty the
 * block renders nothing at all, so an unfinished one is invisible rather than
 * broken.
 */
(function () {
  var blocks = document.querySelectorAll('.vid');
  Array.prototype.forEach.call(blocks, function (el) {
    var id = (el.getAttribute('data-yt') || '').trim();
    if (!id) { el.hidden = true; return; }   // nothing to show, so show nothing

    var title = el.getAttribute('data-title') || 'Watch the source video';
    var note = el.getAttribute('data-note') || '';

    el.innerHTML =
      '<div class="vid__title">' + title + '</div>' +
      (note ? '<div class="vid__note">' + note + '</div>' : '') +
      '<button class="vid__btn" type="button">' +
        '<span class="vid__play" aria-hidden="true"></span>' +
        '<span>Play here</span>' +
      '</button>' +
      '<p class="vid__fine">Nothing loads from YouTube until you press play. ' +
      '<a href="https://www.youtube.com/watch?v=' + id + '" rel="noopener">Open on YouTube instead</a>.</p>';

    el.querySelector('.vid__btn').addEventListener('click', function () {
      var frame = document.createElement('iframe');
      // nocookie host, and no autoplay beyond the click the reader just made
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      frame.title = title;
      frame.loading = 'lazy';
      frame.allow = 'accelerometer; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      var wrap = document.createElement('div');
      wrap.className = 'vid__frame';
      wrap.appendChild(frame);
      el.innerHTML = '';
      el.appendChild(wrap);
    });
  });
})();
