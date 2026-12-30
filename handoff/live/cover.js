(() => {
  const tower = document.querySelector('.tk-announcement .tk-tower');
  if (!tower || !window.gsap) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cover;

  function coverMotion(tower) {
    const beat = 2.05;
    const routine = gsap.timeline({id:'tk-cover', paused:true, repeat:-1});
    const burst = gsap.timeline({repeat:3});
    const rest = {x:0, y:0, rotation:0, scaleX:1, scaleY:1};
    const centres = {s1:[1.09,-2.03], s2:[-5.60,.85], s3:[1.48,1.92], s4:[-2.09,2.74], s6:[-.61,1.88]};
    const impact = tower.querySelector('.tk-impact');
    const rays = tower.querySelector('.tk-rays');

    // Preserve the four beats, including the quiet space after the last landing.
    // The cutouts straddle (0,0) in each cell. A bounding-box corner shifts the arc.
    gsap.set(tower.querySelectorAll('.tk-reply, .tk-piece'), {svgOrigin:'0 0'});
    // Wrap CSSStyleDeclaration targets so GSAP treats each as one object.
    burst.set({}, {}, beat);
    burst.fromTo([impact.style], {transform:'scale(.94)'},
      {transform:'scale(1.06)', duration:.35, ease:'power3.out'}, .185)
      .to([impact.style], {transform:'scale(.94)', duration:.43, ease:'power2.inOut'}, .697)
      .fromTo([rays.style], {transform:'scale(.98)', opacity:.7},
        {transform:'scale(1.18)', opacity:.94, duration:.35, ease:'power3.out'}, .205)
      .to([rays.style], {transform:'scale(.98)', opacity:.7, duration:.47, ease:'power2.inOut'}, .718);

    // Blend at take-off, aligning the optical centres without moving the SVG placements.
    function swap(outgoing, incoming, at) {
      const centre = node => centres[node.getAttribute('href').slice('#tk-'.length)];
      const [x,y] = centre(outgoing), [tx,ty] = centre(incoming);
      const blend = {duration:.1, ease:'sine.inOut'};
      routine.set([incoming.style], {translate:(x-tx)+'px '+(y-ty)+'px'}, at)
        .to([outgoing.style],
        {...blend, opacity:0, translate:(tx-x)+'px '+(ty-y)+'px'}, at)
        .to([incoming.style],
          {...blend, opacity:1, translate:'0px 0px'}, at);
    }

    for (const cell of tower.querySelectorAll('.tk-reply')) {
      const piece = cell.querySelector('.tk-piece');
      const [original, pair, ring] = piece.children;
      // Explicit starting values survive a GSAP repeat or rewind to reduced motion.
      for (const photo of piece.children) {
        photo.style.opacity = photo === original ? '1' : '0';
        photo.style.translate = '0px 0px';
      }
      const {x,y,angle,lag,odd,band} = Object.fromEntries(
        Object.entries(cell.dataset).map(([name,value]) => [name, Number(value)])
      );
      // Travel and shape have separate clocks. The body trails the lift, then
      // compresses just after contact and settles while the centre is still.
      burst.to(piece, {x:-.42*x, y:3-.36*y, scaleX:1.048, scaleY:.865,
          duration:.16, ease:'sine.inOut'}, lag)
        .to(piece, {x, y:y-8, rotation:angle*1.38, duration:.31, ease:'power2.out'}, lag+.16)
        .to(piece, {scaleX:.943, scaleY:1.09, duration:.112, ease:'power1.out'}, lag+.16)
        .to(piece, {scaleX:.99, scaleY:.98, duration:.24, ease:'back.out(1.5)'}, lag+.272)
        .to(piece, {x:x*.98, y:y-7, rotation:angle*1.44, duration:.1, ease:'sine.in'}, lag+.47)
        .to(piece, {x:-.12*x, y:2.4, rotation:-.16*angle, duration:.256, ease:'power1.in'}, lag+.57)
        .to(piece, {scaleX:.967, scaleY:1.046, duration:.24, ease:'sine.in'}, lag+.53)
        .to(piece, {scaleX:1.097, scaleY:.855, duration:.092, ease:'sine.inOut'}, lag+.77)
        .to(piece, {x:0, y:-4, rotation:0, duration:.145, ease:'power2.out'}, lag+.862)
        .to(piece, {scaleX:.959, scaleY:1.068, duration:.121, ease:'sine.out'}, lag+.862)
        .to(piece, {y:0, duration:.133, ease:'sine.inOut'}, lag+1.007)
        .to(piece, {scaleX:1, scaleY:1, duration:.215, ease:'back.out(2.3)'}, lag+.983);

      // Each reply keeps its own take-off, height and tilt. A short second
      // compression belongs to the material, without adding another hop.
      function jump(at, prep, up, down, height, tilt, dx=0, hold=0) {
        const strength = Math.min(1, height/24);
        const lift = at+prep, peak = lift+up, land = peak+hold+down;
        const squash = .062 + .058*strength;
        routine.to(cell, {y:1+strength, rotation:0, scaleX:1+squash*.65, scaleY:1-squash,
            duration:prep, ease:'sine.inOut'}, at)
          .to(cell, {x:dx, y:-height, rotation:tilt, duration:up, ease:'power1.out'}, lift)
          .to(cell, {scaleX:1-squash*.42, scaleY:1+squash*.63, duration:up*.56, ease:'sine.out'}, lift)
          .to(cell, {scaleX:1, scaleY:1, duration:up*.6+hold, ease:'sine.inOut'}, lift+up*.56)
          .to(cell, {x:0, y:1+strength, rotation:0, duration:down, ease:'power1.in'}, peak+hold)
          .to(cell, {scaleX:1+squash*.69, scaleY:1-squash, duration:.074, ease:'sine.inOut'}, land-.048)
          .to(cell, {...rest, duration:.15, ease:'back.out(2.65)'}, land+.026);
        return lift;
      }

      jump(lag+1.17, .082, .145, .14, 9, -.43*angle);
      const pairAt = beat+1.322+odd*.195;
      if (odd) routine.to(cell, {rotation:5, y:1, duration:.132, ease:'sine.inOut'}, beat+1.322);
      swap(original, pair, jump(pairAt, .056, .135, .128, 15, odd ? -13 : 13));
      const waveAt = 2*beat+1.322+[0,.119,.226][band];
      swap(pair, ring, jump(waveAt, .06, .131, .12, [27,21,16][band], angle, x*.5, .028));

      const pickup = 3*beat+1.322;
      routine.to(cell, {y:1, scaleX:1.04, scaleY:.93, duration:.042, ease:'sine.inOut'}, pickup)
        .to(cell, {y:-6, rotation:-5, scaleX:.98, scaleY:1.03, duration:.075, ease:'power1.out'}, pickup+.042);
      swap(ring, original, jump(pickup+.117, .09, .16, .14, 26, 9, 0, .034));
    }
    routine.add(burst, 0);
    return routine;
  }

  function sync() {
    if (reduced.matches) cover?.pause(0);
    else if (tower.classList.contains('tk-running')) (cover ??= coverMotion(tower)).play();
    else cover?.pause();
  }

  new MutationObserver(sync).observe(tower, { attributes: true, attributeFilter: ['class'] });
  reduced.addEventListener('change', sync);
  sync();
})();
