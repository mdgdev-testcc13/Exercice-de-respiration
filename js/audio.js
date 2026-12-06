/*
 * Signaux sonores discrets, générés avec la Web Audio API (aucun fichier audio).
 * Le contexte audio doit être débloqué par un geste de l'utilisateur (clic).
 */
(function () {
  'use strict';

  var ctx = null;
  var master = null;

  function unlock() {
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) {
      ctx = null;
    }
  }

  function ready() {
    return ctx && ctx.state === 'running';
  }

  // Son de type « bol » : sinusoïde avec une légère harmonique et une décroissance douce.
  function tone(freq, opts) {
    if (!ready()) return;
    opts = opts || {};
    var dur = opts.dur || 1.2;
    var peak = opts.gain || 0.12;
    var t0 = ctx.currentTime + (opts.delay || 0) + 0.01;

    [[1, 1], [2, 0.18]].forEach(function (partial) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * partial[0], t0);
      if (opts.glide) {
        osc.frequency.exponentialRampToValueAtTime(opts.glide * partial[0], t0 + dur * 0.7);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak * partial[1], t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    });
  }

  var cues = {
    in: function () { tone(392, { glide: 523.25, dur: 1.1 }); },
    out: function () { tone(523.25, { glide: 349.23, dur: 1.3 }); },
    hold: function () { tone(659.25, { dur: 0.6, gain: 0.06 }); },
    tick: function () { tone(880, { dur: 0.12, gain: 0.05 }); },
    end: function () {
      tone(523.25, { dur: 2.2, gain: 0.1 });
      tone(659.25, { dur: 2.2, gain: 0.08, delay: 0.25 });
      tone(783.99, { dur: 2.6, gain: 0.08, delay: 0.5 });
    }
  };

  window.RespireAudio = {
    unlock: unlock,
    play: function (name) {
      if (cues[name]) cues[name]();
    }
  };
})();
