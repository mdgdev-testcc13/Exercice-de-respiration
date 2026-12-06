/*
 * Séance guidée : cercle animé, consignes, décompte, sons et vibrations.
 * Expose window.RespireSession.open(exercice, nombreDeCycles, options).
 */
(function () {
  'use strict';

  var PREP_SECONDS = 3;
  var MIN_SCALE = 0.42;

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function formatTime(seconds) {
    var s = Math.max(0, Math.ceil(seconds));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  // Construit la frise complète de la séance, avec la taille du cercle au début et à la fin de chaque phase.
  function buildTimeline(cycle, cycles) {
    var phases = [];
    var t = 0;
    var level = 0;
    for (var c = 0; c < cycles; c++) {
      for (var i = 0; i < cycle.length; i++) {
        var p = cycle[i];
        var to = level;
        if (p.kind === 'in') to = p.to != null ? p.to : 1;
        if (p.kind === 'out') to = p.to != null ? p.to : 0;
        phases.push(Object.assign({}, p, { start: t, end: t + p.sec, from: level, toLevel: to, cycle: c }));
        t += p.sec;
        level = to;
      }
    }
    return { phases: phases, total: t };
  }

  function levelAt(phase, elapsedInPhase) {
    var progress = clamp(elapsedInPhase / phase.sec, 0, 1);
    if (phase.kind === 'pulse') {
      var period = phase.sec / phase.count;
      var t = (elapsedInPhase % period) / period;
      var amp = phase.amp || 0.2;
      // Expiration brève et marquée, puis retour passif.
      var drop = t < 0.3 ? easeInOutSine(t / 0.3) : 1 - easeInOutSine((t - 0.3) / 0.7);
      return phase.from - amp * drop;
    }
    return phase.from + (phase.toLevel - phase.from) * easeInOutSine(progress);
  }

  var ICONS = {
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 10l4 4M20 10l-4 4"/></svg>',
    vibrate: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="4" width="8" height="16" rx="1.5"/><path d="M4.5 9v6M19.5 9v6"/></svg>'
  };

  var current = null;

  function open(exercise, cycles, options) {
    close(true);
    current = createSession(exercise, cycles, options || {});
    return current;
  }

  function close(silent) {
    if (!current) return;
    var s = current;
    current = null;
    s.destroy();
    if (!silent && s.onClose) s.onClose();
  }

  function createSession(exercise, cycles, options) {
    var prefs = options.prefs;
    var timeline = buildTimeline(exercise.cycle, cycles);
    var phases = timeline.phases;
    var total = timeline.total;
    var unitWord = exercise.length.unit === 'rounds' ? 'Série' : 'Cycle';
    // Les vibrations n'ont de sens que sur un appareil tactile (téléphone, tablette).
    var canVibrate = typeof navigator.vibrate === 'function' &&
      !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

    var state = 'ready'; // ready | prep | run | paused | done
    var resumeTo = 'prep';
    var prepElapsed = 0;
    var elapsed = 0;
    var phaseIndex = -1;
    var pulseIndex = -1;
    var lastFrame = 0;
    var rafId = 0;
    var wakeLock = null;
    var lastCountText = '';

    // --- Construction de l'interface ---
    var root = document.createElement('div');
    root.className = 'session accent';
    root.style.setProperty('--accent', 'var(--c-' + exercise.primary + ')');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'session-title');
    root.innerHTML =
      '<div class="session-top">' +
        '<p class="session-title" id="session-title">' + (exercise.shortName || exercise.name) + '</p>' +
        '<button type="button" class="icon-btn" data-action="close" aria-label="Quitter la séance">' + ICONS.close + '</button>' +
      '</div>' +
      '<div class="session-stage">' +
        '<div class="breath" aria-hidden="true">' +
          '<div class="breath-guide"></div>' +
          '<div class="breath-fill"></div>' +
          '<div class="breath-text">' +
            '<span class="breath-label"></span>' +
            '<span class="breath-count"></span>' +
          '</div>' +
        '</div>' +
        '<p class="breath-hint"></p>' +
        '<button type="button" class="btn btn-primary btn-start" data-action="start">Commencer</button>' +
        '<div class="session-done" hidden>' +
          '<h2 class="done-title" tabindex="-1">Séance terminée</h2>' +
          '<p class="done-text">Prenez un instant pour observer votre respiration et ce que vous ressentez, sans chercher à rien changer.</p>' +
          '<p class="done-stats"></p>' +
          '<div class="done-actions">' +
            '<button type="button" class="btn btn-primary" data-action="restart">Recommencer</button>' +
            '<button type="button" class="btn btn-secondary" data-action="close">Terminer</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="session-bottom">' +
        '<div class="session-progress">' +
          '<div class="progress-track" role="progressbar" aria-label="Avancement de la séance" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
            '<div class="progress-bar"></div>' +
          '</div>' +
          '<div class="progress-info"><span class="info-cycle"></span><span class="info-time"></span></div>' +
        '</div>' +
        '<div class="session-controls">' +
          '<button type="button" class="icon-btn toggle" data-action="sound"></button>' +
          '<button type="button" class="play-btn" data-action="toggle"></button>' +
          (canVibrate
            ? '<button type="button" class="icon-btn toggle" data-action="vibrate" aria-label="Vibrations">' + ICONS.vibrate + '</button>'
            : '<span class="icon-btn-spacer" aria-hidden="true"></span>') +
        '</div>' +
      '</div>' +
      '<p class="visually-hidden" aria-live="polite" aria-atomic="true" data-live></p>';

    var $ = function (sel) { return root.querySelector(sel); };
    var el = {
      fill: $('.breath-fill'),
      breath: $('.breath'),
      label: $('.breath-label'),
      count: $('.breath-count'),
      hint: $('.breath-hint'),
      start: $('.btn-start'),
      done: $('.session-done'),
      doneTitle: $('.done-title'),
      doneStats: $('.done-stats'),
      track: $('.progress-track'),
      bar: $('.progress-bar'),
      infoCycle: $('.info-cycle'),
      infoTime: $('.info-time'),
      toggle: $('[data-action="toggle"]'),
      sound: $('[data-action="sound"]'),
      vibrate: $('[data-action="vibrate"]'),
      live: $('[data-live]'),
      progressWrap: $('.session-progress'),
      controls: $('.session-controls')
    };

    document.body.appendChild(root);
    document.body.classList.add('has-session');
    setInert(true);

    // --- Rendu ---
    function setScale(level) {
      var scale = MIN_SCALE + (1 - MIN_SCALE) * clamp(level, 0, 1);
      el.fill.style.transform = 'scale(' + scale.toFixed(4) + ')';
    }

    function setText(label, count, hint) {
      if (el.label.textContent !== label) el.label.textContent = label;
      if (lastCountText !== count) {
        el.count.textContent = count;
        lastCountText = count;
      }
      if (el.hint.textContent !== hint) el.hint.textContent = hint;
    }

    function announce(text) {
      el.live.textContent = text;
    }

    function updateProgress() {
      var ratio = total ? clamp(elapsed / total, 0, 1) : 0;
      el.bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      el.track.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      var p = phases[Math.max(0, phaseIndex)];
      var cycleNum = state === 'done' ? cycles : (p ? p.cycle + 1 : 1);
      el.infoCycle.textContent = unitWord + ' ' + cycleNum + ' / ' + cycles;
      el.infoTime.textContent = formatTime(total - elapsed) + ' restantes';
    }

    function renderControls() {
      var running = state === 'prep' || state === 'run';
      el.toggle.innerHTML = running ? ICONS.pause : ICONS.play;
      el.toggle.setAttribute('aria-label', running ? 'Mettre en pause' : 'Reprendre');
      el.toggle.disabled = state === 'ready' || state === 'done';
      el.sound.innerHTML = prefs.get('sound') ? ICONS.soundOn : ICONS.soundOff;
      el.sound.setAttribute('aria-label', 'Signal sonore');
      el.sound.setAttribute('aria-pressed', String(!!prefs.get('sound')));
      if (el.vibrate) el.vibrate.setAttribute('aria-pressed', String(!!prefs.get('vibrate')));
      root.classList.toggle('is-paused', state === 'paused');
      root.classList.toggle('is-ready', state === 'ready');
      root.classList.toggle('is-done', state === 'done');
    }

    function renderReady() {
      setScale(0);
      setText('Prêt ?', '', 'Installez-vous confortablement, puis appuyez sur Commencer.');
      updateProgress();
    }

    // --- Signaux ---
    function cue(kind) {
      if (prefs.get('sound')) window.RespireAudio.play(kind);
      if (canVibrate && prefs.get('vibrate')) {
        var pattern = kind === 'in' ? 60 : kind === 'out' ? [40, 80, 40] : kind === 'tick' ? 15 : 25;
        try { navigator.vibrate(pattern); } catch (e) { /* ignoré */ }
      }
    }

    // --- Boucle d'animation ---
    function frame(now) {
      rafId = 0;
      var dt = Math.min(now - lastFrame, 1000) / 1000;
      lastFrame = now;

      if (state === 'prep') {
        prepElapsed += dt;
        var left = PREP_SECONDS - prepElapsed;
        if (left > 0) {
          setScale(0);
          setText('Préparez-vous', String(Math.ceil(left)), 'Videz doucement vos poumons.');
        } else {
          state = 'run';
          elapsed = 0;
          phaseIndex = -1;
          dt = 0;
        }
      }

      if (state === 'run') {
        elapsed += dt;
        if (elapsed >= total) {
          finish();
          return;
        }
        var idx = phaseIndex < 0 ? 0 : phaseIndex;
        while (idx < phases.length - 1 && elapsed >= phases[idx].end) idx++;
        var p = phases[idx];
        var inPhase = elapsed - p.start;

        if (idx !== phaseIndex) {
          phaseIndex = idx;
          pulseIndex = -1;
          if (p.kind !== 'pulse') cue(p.kind);
          announce(p.label + (p.hint ? ', ' + p.hint : ''));
        }

        var countText;
        if (p.kind === 'pulse') {
          var period = p.sec / p.count;
          var n = Math.min(p.count - 1, Math.floor(inPhase / period));
          if (n !== pulseIndex) {
            pulseIndex = n;
            cue('tick');
          }
          countText = String(p.count - n);
        } else {
          countText = String(Math.max(1, Math.ceil(p.sec - inPhase - 1e-6)));
        }

        setScale(levelAt(p, inPhase));
        setText(p.label, countText, p.hint);
        updateProgress();
      }

      if (state === 'prep' || state === 'run') schedule();
    }

    function schedule() {
      if (!rafId) rafId = requestAnimationFrame(frame);
    }

    function startLoop() {
      lastFrame = performance.now();
      schedule();
    }

    function stopLoop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    // --- Actions ---
    function start() {
      window.RespireAudio.unlock();
      state = 'prep';
      prepElapsed = 0;
      elapsed = 0;
      phaseIndex = -1;
      el.done.hidden = true;
      el.start.hidden = true;
      el.breath.hidden = false;
      el.hint.hidden = false;
      el.progressWrap.hidden = false;
      el.controls.hidden = false;
      requestWakeLock();
      setScale(0);
      setText('Préparez-vous', String(PREP_SECONDS), 'Videz doucement vos poumons.');
      renderControls();
      updateProgress();
      startLoop();
      el.toggle.focus();
    }

    function pause() {
      if (state !== 'prep' && state !== 'run') return;
      resumeTo = state;
      state = 'paused';
      stopLoop();
      setText('En pause', '', 'Appuyez sur lecture pour reprendre.');
      announce('Séance en pause');
      renderControls();
    }

    function resume() {
      if (state !== 'paused') return;
      window.RespireAudio.unlock();
      state = resumeTo;
      // Rejoue le signal et la consigne de la phase en cours.
      if (state === 'run') phaseIndex = -1;
      requestWakeLock();
      renderControls();
      startLoop();
    }

    function finish() {
      state = 'done';
      elapsed = total;
      stopLoop();
      releaseWakeLock();
      cue('end');
      setScale(0);
      updateProgress();
      el.breath.hidden = true;
      el.hint.hidden = true;
      el.controls.hidden = true;
      el.done.hidden = false;
      var mins = Math.floor(Math.round(total) / 60);
      var secs = Math.round(total) % 60;
      el.doneStats.textContent = (mins ? mins + ' min' + (secs ? ' ' + (secs < 10 ? '0' : '') + secs : '') : secs + ' s') +
        ' · ' + cycles + ' ' + (exercise.length.unit === 'rounds' ? 'série' : 'cycle') + (cycles > 1 ? 's' : '');
      renderControls();
      el.doneTitle.focus();
      if (options.onComplete) options.onComplete();
    }

    function toggle() {
      if (state === 'paused') resume();
      else pause();
    }

    // --- Maintien de l'écran allumé ---
    function requestWakeLock() {
      if (!('wakeLock' in navigator) || wakeLock) return;
      navigator.wakeLock.request('screen').then(function (lock) {
        wakeLock = lock;
        lock.addEventListener('release', function () { wakeLock = null; });
      }).catch(function () { /* non disponible : sans importance */ });
    }

    function releaseWakeLock() {
      if (wakeLock) {
        wakeLock.release().catch(function () {});
        wakeLock = null;
      }
    }

    function onVisibility() {
      if (document.hidden) pause();
    }

    function onKey(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(false);
        return;
      }
      var tag = (e.target && e.target.tagName) || '';
      if ((e.key === ' ' || e.key === 'Spacebar') && tag !== 'BUTTON' && tag !== 'INPUT') {
        e.preventDefault();
        if (state === 'ready') start();
        else if (state !== 'done') toggle();
      }
      if (e.key === 'Tab') trapFocus(e);
    }

    function trapFocus(e) {
      var focusables = Array.prototype.filter.call(
        root.querySelectorAll('button:not([disabled]), [tabindex="0"]'),
        function (node) { return node.offsetParent !== null; }
      );
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    function onClick(e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      if (action === 'close') close(false);
      else if (action === 'start' || action === 'restart') start();
      else if (action === 'toggle') toggle();
      else if (action === 'sound') {
        prefs.set('sound', !prefs.get('sound'));
        if (prefs.get('sound')) window.RespireAudio.unlock();
        renderControls();
      } else if (action === 'vibrate') {
        prefs.set('vibrate', !prefs.get('vibrate'));
        if (prefs.get('vibrate')) {
          try { navigator.vibrate(30); } catch (err) { /* ignoré */ }
        }
        renderControls();
      }
    }

    function setInert(on) {
      ['.site-header', '#main', '.site-footer', '.skip-link'].forEach(function (sel) {
        var node = document.querySelector(sel);
        if (!node) return;
        if (on) node.setAttribute('inert', '');
        else node.removeAttribute('inert');
      });
    }

    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);

    renderControls();
    renderReady();

    if (options.autoStart) start();
    else el.start.focus();

    return {
      onClose: options.onClose,
      exerciseId: exercise.id,
      destroy: function () {
        stopLoop();
        releaseWakeLock();
        root.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onVisibility);
        setInert(false);
        document.body.classList.remove('has-session');
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  window.RespireSession = {
    open: open,
    close: close,
    isOpen: function () { return !!current; },
    currentId: function () { return current ? current.exerciseId : null; },
    buildTimeline: buildTimeline
  };
})();
