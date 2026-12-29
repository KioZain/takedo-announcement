(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.querySelector('.tk-announcement');
  const films = [...root.querySelectorAll('.tk-film')];
  const accents = [...root.querySelectorAll('.tk-tower,.tk-reel:not(.tk-clip),.tk-checks')];
  const clips = [...root.querySelectorAll('.tk-clip')];
  const observed = [...films, ...accents, ...clips];
  const visible = new Set();
  const stopped = new Set();
  function update(video) {
    const button = video.parentNode.querySelector('button');
    button.toggleAttribute('data-stopped',video.paused);
    button.setAttribute('aria-label',video.paused?'Воспроизвести':'Пауза');
  }
  function play(video) {
    video.play().catch(() => {
      if (video.parentNode.matches('.tk-film')) update(video);
    });
  }
  function sync(node) {
    const inView = visible.has(node) && !document.hidden;
    if (accents.includes(node)) {
      node.classList.toggle('tk-running', inView && !reduced.matches);
      return;
    }
    const video = node.querySelector('video');
    if (!inView || stopped.has(video) || reduced.matches) video.pause();
    else play(video);
  }
  for (const clip of clips) {
    const video = clip.querySelector('video');
    const narrow = matchMedia(video.querySelector('source').media);
    video.muted = true;
    video.addEventListener('playing', () => clip.classList.add('tk-playing'));
    for (const event of ['pause', 'error', 'emptied']) {
      video.addEventListener(event, () => clip.classList.remove('tk-playing'));
    }
    narrow.addEventListener('change', () => {
      video.load();
      sync(clip);
    });
  }
  for(const film of films) {
    const video = film.querySelector('video');
    video.muted = true;
    video.controls = false;
    const toggle = () => {
      if (video.paused) {stopped.delete(video);play(video)}
      else {stopped.add(video);video.pause()}
    };
    film.querySelector('button').addEventListener('click',toggle);
    video.addEventListener('click',toggle);
    for(const event of ['play','pause']) video.addEventListener(event,() => update(video));
    update(video);
  }
  root.classList.add("tk-enhanced");
  const onChange = () => observed.forEach(sync);
  document.addEventListener('visibilitychange',onChange);
  reduced.addEventListener('change',onChange);
  if (!('IntersectionObserver' in window)) {
    observed.forEach(node => visible.add(node));
    onChange();
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for(const e of entries) {
      const shown = e.isIntersecting && (accents.includes(e.target) || clips.includes(e.target) || e.intersectionRatio>=.3);
      if (shown) visible.add(e.target);
      else visible.delete(e.target);
      sync(e.target);
    }
  },{threshold:[0,.3]});
  observed.forEach(node => observer.observe(node));
})();
