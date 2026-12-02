const prototypeVideos = document.querySelectorAll('#prototype video');

const playbackObserver = new IntersectionObserver((entries) => {
  for (const { target: video, isIntersecting } of entries) {
    if (isIntersecting) {
      video.play().catch(() => {
        // Playback controls remain available if the browser blocks autoplay.
      });
    } else {
      video.pause();
    }
  }
});

prototypeVideos.forEach((video) => playbackObserver.observe(video));
