/* Quiet Page: the one script, and it's optional. Everything else is HTML and CSS.

   Keys click. Pressing a .qp-button makes a short, light "plip": a soft rounded note that
   drops a little as the key goes down, and a smaller, higher one as it comes back up, like a
   wooden toy key. No harsh noise, nothing deep. It's synthesized
   with Web Audio, so there's no audio file to load, and it only ever plays in answer to a
   press (mouse, touch, or Space and Enter on a focused key). Ghost and disabled keys are
   silent. Call QuietPage.keys() once per page; it returns a function that turns it off. */
(function () {
  if (typeof window === "undefined") return;
  var QP = (window.QuietPage = window.QuietPage || {});
  if (QP.keys) return;

  var ctx = null;
  var out = null;
  var noise = null;

  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.65;
      out.connect(ctx.destination);
      // One second of white noise, reused for every tick.
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noise.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // A short burst of filtered noise: the tick of plastic on plastic.
  function tick(t, freq, q, peak, length) {
    var src = ctx.createBufferSource();
    src.buffer = noise;
    var band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = freq;
    band.Q.value = q;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    src.connect(band).connect(g).connect(out);
    src.start(t, Math.random() * 0.5);
    src.stop(t + length + 0.02);
  }

  // A short rounded note that bends from one pitch to another.
  function blip(t, from, to, peak, length) {
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length * 0.6);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  function down() {
    if (!audio()) return;
    var t = ctx.currentTime + 0.002;
    var vary = 0.96 + Math.random() * 0.08; // no two presses sound quite the same
    blip(t, 940 * vary, 640 * vary, 0.34, 0.07); // the plip
    blip(t, 1880 * vary, 1280 * vary, 0.06, 0.035); // its octave, for a little sparkle
    tick(t, 3200 * vary, 4, 0.04, 0.008); // the faintest touch of the key
  }

  function up() {
    if (!ctx || ctx.state !== "running") return;
    var t = ctx.currentTime + 0.002;
    var vary = 0.96 + Math.random() * 0.08;
    blip(t, 1250 * vary, 1500 * vary, 0.12, 0.04); // a smaller, rising pop back up
  }

  function key(el) {
    var b = el && el.closest ? el.closest(".qp-button") : null;
    return b && !b.disabled && !b.classList.contains("qp-ghost") ? b : null;
  }

  QP.keys = function (root) {
    root = root || document;
    var pressed = null;
    // Browsers only start audio after a gesture; any earlier tap or keypress counts.
    function unlock() { audio(); }
    function onDown(e) {
      if (e.button > 0) return;
      pressed = key(e.target);
      if (pressed) down();
    }
    function onUp() {
      if (pressed) up();
      pressed = null;
    }
    function onKeyDown(e) {
      if (!e.repeat && (e.key === " " || e.key === "Enter") && key(e.target)) down();
    }
    function onKeyUp(e) {
      if ((e.key === " " || e.key === "Enter") && key(e.target)) up();
    }
    var on = [
      ["pointerdown", onDown], ["pointerup", onUp], ["pointercancel", onUp],
      ["keydown", onKeyDown], ["keyup", onKeyUp], ["touchend", unlock],
    ];
    on.forEach(function (x) { root.addEventListener(x[0], x[1], true); });
    return function () { on.forEach(function (x) { root.removeEventListener(x[0], x[1], true); }); };
  };
})();
