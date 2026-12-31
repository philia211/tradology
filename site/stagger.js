<script>(function(){
  /* One entrance for every screen, from the stylesheet: .tz-stag on a screen's block container
     runs tzRise on its children, 12px rise, fade, 80ms apart, 220ms each, capped at 8.
     It is a CSS animation, so it starts on the element's first paint: no frame ever shows the
     blocks at full opacity and then blanks them, and only opacity and transform move. */
  var key = '';

  function visible(el){
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2;
  }

  function target(){
    var gate = document.querySelector('#tz-gate');
    if (visible(gate)) return {name: 'gate', el: gate.querySelector('.g-in') || gate};

    var acc = document.querySelector('.tz-acc');
    if (visible(acc)) {
      var picker = acc.querySelector('.tz-avp');
      if (visible(picker)) {
        var grid = picker.querySelector('.tz-avp-grid');
        if (grid) return {name: 'acc:picker', el: grid};
      }
      var wrap = acc.querySelector('.tz-acc-body') || acc.querySelector('.tz-acc-head') || acc;
      return {name: 'acc', el: wrap};
    }

    var main = document.querySelector('.root > .main');
    if (!main) return null;
    var node = main.querySelector('.A3-index') || main.querySelector('.page-fade') || main;
    var guard = 0;
    while (node.children.length === 1 && node.children[0].children.length > 1 && guard++ < 4) node = node.children[0];
    return {name: 'main:' + (location.hash || '').split('/').slice(0, 4).join('/'), el: node};
  }

  function mark(){
    var t = target();
    if (!t || !t.el) return false;
    if (t.name === key) {
      /* the app may re-render the same screen with fresh nodes; mark them so they still arrive */
      if (!t.el.classList.contains('tz-stag')) { t.el.classList.add('tz-stag'); return true; }
      return false;
    }
    key = t.name;
    t.el.classList.remove('tz-stag');
    void t.el.offsetWidth;              /* restart the animation on a screen that reuses its wrapper */
    t.el.classList.add('tz-stag');
    return true;
  }

  function whenReady(){
    var tries = 0;
    (function wait(){
      tries++;
      if (mark()) return;
      if (tries > 45) return;
      requestAnimationFrame(wait);
    })();
  }

  whenReady();
  window.addEventListener('hashchange', function(){ key = ''; whenReady(); });

  var queued = false;
  function queue(){
    if (queued) return;
    queued = true;
    requestAnimationFrame(function(){ queued = false; mark(); });
  }
  var mo = new MutationObserver(function(muts){
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'attributes' && m.target && m.target.classList && m.target.classList.contains('side')) continue;
      queue();
      return;
    }
  });
  mo.observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open']});
})();</script>

/* 31 Dec: a tap closes the chart sheet only when it lands outside the card itself. The sheet's
   own box does not cover the card (the card sits below it in .DB-modal.chart), so the test is
   the card's frame and its contents, not the sheet box: a press on the title, the axis, the
   gaps between bars or the empty space of the card does nothing and the sheet stays open. */
(function(){
  var SEL = '.DB-sheet, .DB-card, .DB-hero, .DB-bars';
  function frame(){
    var m = document.querySelector('.DB-modal');
    if (!m) return null;
    var els = m.querySelectorAll(SEL), box = null;
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (!box) box = {l: r.left, t: r.top, r: r.right, b: r.bottom};
      else { box.l = Math.min(box.l, r.left); box.t = Math.min(box.t, r.top);
             box.r = Math.max(box.r, r.right); box.b = Math.max(box.b, r.bottom); }
    }
    return box ? {m: m, box: box} : null;
  }
  function point(e){
    var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
    return (t && typeof t.clientX === 'number' && typeof t.clientY === 'number') ? t : null;
  }
  function outsideClose(e){
    var f = frame();
    if (!f) return;
    var t = point(e);
    if (!t) return;
    var target = e.target;
    if (target && target.closest && target.closest(SEL + ', .DB-x')) return;   /* on the card or its parts */
    var b = f.box;
    if (t.clientX >= b.l && t.clientX <= b.r && t.clientY >= b.t && t.clientY <= b.b) return;
    var x = f.m.querySelector('.DB-x');
    if (x) { try { x.click(); } catch(err){} }
  }
  document.addEventListener('pointerdown', outsideClose, true);
  document.addEventListener('touchstart', outsideClose, {capture: true, passive: true});
})();
