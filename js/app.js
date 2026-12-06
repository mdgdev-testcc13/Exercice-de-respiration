/*
 * Navigation et affichage des pages (accueil, catégories, exercices, à propos).
 * Routage par ancre : #/, #/categorie/:id, #/exercice/:id, #/exercice/:id/seance, #/a-propos
 */
(function () {
  'use strict';

  var DATA = window.RESPIRE_DATA;
  var APP_NAME = 'Respire';
  var main = document.getElementById('main');

  var categoriesById = {};
  var exercisesById = {};
  DATA.categories.forEach(function (c) { categoriesById[c.id] = c; });
  DATA.exercises.forEach(function (e) {
    exercisesById[e.id] = e;
    e.categories = DATA.categories.filter(function (c) { return c.exercises.indexOf(e.id) !== -1; })
      .map(function (c) { return c.id; });
  });

  // ---------------------------------------------------------------------------
  // Préférences (enregistrées uniquement dans le navigateur)
  // ---------------------------------------------------------------------------
  var prefs = (function () {
    var KEY = 'respire.prefs.v1';
    var data = { sound: true, vibrate: false, lengths: {} };
    try {
      var saved = JSON.parse(window.localStorage.getItem(KEY) || '{}');
      data = Object.assign(data, saved);
      if (!data.lengths || typeof data.lengths !== 'object') data.lengths = {};
    } catch (e) { /* stockage indisponible : valeurs par défaut */ }

    function save() {
      try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignoré */ }
    }
    return {
      get: function (key) { return data[key]; },
      set: function (key, value) { data[key] = value; save(); },
      getLength: function (ex) {
        var v = data.lengths[ex.id];
        return ex.length.options.indexOf(v) !== -1 ? v : ex.length.default;
      },
      setLength: function (id, value) { data.lengths[id] = value; save(); }
    };
  })();

  // ---------------------------------------------------------------------------
  // Icônes
  // ---------------------------------------------------------------------------
  var ICONS = {
    leaf: '<path d="M5 19c0-8.3 5.7-14 14-14 0 8.3-5.7 14-14 14z"/><path d="M5 19l8-8"/>',
    waves: '<path d="M3 8c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0"/><path d="M3 12.5c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0"/><path d="M3 17c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0"/>',
    moon: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>'
  };

  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }

  // ---------------------------------------------------------------------------
  // Utilitaires
  // ---------------------------------------------------------------------------
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[ch];
    });
  }

  function accentStyle(catId) {
    return 'style="--accent: var(--c-' + catId + ')"';
  }

  function cycleSeconds(ex) {
    return ex.cycle.reduce(function (sum, p) { return sum + p.sec; }, 0);
  }

  function cyclesFor(ex, value) {
    if (ex.length.unit === 'min') return Math.max(1, Math.round((value * 60) / cycleSeconds(ex)));
    return value;
  }

  // Durée arrondie à 30 secondes près : « 1 min 30 », « 4 min ».
  function approxMinutes(seconds) {
    if (seconds < 45) return '< 1 min';
    var half = Math.round(seconds / 30);
    var m = Math.floor(half / 2);
    return m + ' min' + (half % 2 ? ' 30' : '');
  }

  function lengthLabel(ex, value) {
    if (ex.length.unit === 'min') return value + ' min';
    var word = ex.length.unit === 'rounds' ? 'série' : 'cycle';
    return value + ' ' + word + (value > 1 ? 's' : '');
  }

  function lengthHint(ex, value) {
    if (ex.length.unit === 'min') return cyclesFor(ex, value) + ' respirations';
    return '≈ ' + approxMinutes(value * cycleSeconds(ex));
  }

  function rhythmText(ex) {
    if (ex.rhythm) return ex.rhythm;
    return ex.cycle.map(function (p) { return p.label + ' ' + p.sec + ' s'; }).join(' · ');
  }

  function rhythmShort(ex) {
    if (ex.rhythmShort) return ex.rhythmShort;
    return ex.cycle.map(function (p) { return p.sec; }).join('-');
  }

  function durationShort(ex) {
    var v = ex.length.default;
    if (ex.length.unit === 'min') return v + ' min';
    return approxMinutes(v * cycleSeconds(ex));
  }

  function exercisesOf(cat) {
    return cat.exercises.map(function (id) { return exercisesById[id]; }).filter(Boolean);
  }

  function setTitle(title) {
    document.title = title ? title + ' — ' + APP_NAME : APP_NAME + ' — Exercices de respiration guidés';
  }

  // ---------------------------------------------------------------------------
  // Composants
  // ---------------------------------------------------------------------------
  function catChip(catId, asLink) {
    var c = categoriesById[catId];
    var inner = '<span class="dot" aria-hidden="true"></span>' + esc(c.name);
    if (asLink) {
      return '<a class="chip accent" ' + accentStyle(catId) + ' href="#/categorie/' + c.id + '">' + inner + '</a>';
    }
    return '<span class="chip accent" ' + accentStyle(catId) + '>' + inner + '</span>';
  }

  function categoryCard(c) {
    var count = exercisesOf(c).length;
    return (
      '<a class="cat-card accent" ' + accentStyle(c.id) + ' href="#/categorie/' + c.id + '">' +
        '<span class="cat-icon">' + icon(c.icon) + '</span>' +
        '<span class="cat-body">' +
          '<span class="cat-name">' + esc(c.name) + '</span>' +
          '<span class="cat-desc">' + esc(c.description) + '</span>' +
          '<span class="cat-count">' + count + ' exercice' + (count > 1 ? 's' : '') + icon('arrow') + '</span>' +
        '</span>' +
      '</a>'
    );
  }

  function exerciseCard(ex, catId) {
    var accent = catId || ex.primary;
    return (
      '<a class="ex-card accent" ' + accentStyle(accent) + ' href="#/exercice/' + ex.id + '">' +
        '<span class="ex-card-head">' +
          '<span class="ex-card-name">' + esc(ex.name) + '</span>' +
          '<span class="level level-' + levelClass(ex.level) + '">' + esc(ex.level) + '</span>' +
        '</span>' +
        '<span class="ex-card-tagline">' + esc(ex.tagline) + '</span>' +
        '<span class="ex-card-effect">' + icon('check') + esc(ex.effects[0]) + '</span>' +
        '<span class="ex-card-meta">' +
          '<span>' + icon('clock') + esc(durationShort(ex)) + '</span>' +
          '<span class="rhythm-pill">Rythme ' + esc(rhythmShort(ex)) + '</span>' +
        '</span>' +
      '</a>'
    );
  }

  function levelClass(level) {
    return level === 'Facile' ? 'easy' : level === 'Avancé' ? 'hard' : 'medium';
  }

  function rhythmBar(ex) {
    if (ex.noRhythmBar) return '';
    var kinds = {};
    var segs = ex.cycle.map(function (p, i) {
      var kind = p.kind === 'hold' ? 'hold' : p.kind;
      kinds[kind] = true;
      var prev = ex.cycle[i - 1];
      var title = p.label + ' ' + p.sec + ' s';
      return '<span class="seg seg-' + kind + (prev && prev.kind === p.kind ? ' seg-join' : '') + '" style="flex-grow:' + p.sec + '" title="' + esc(title) + '">' + p.sec + '</span>';
    }).join('');
    var legend = [
      ['in', 'Inspiration'],
      ['hold', 'Rétention / pause'],
      ['out', 'Expiration']
    ].filter(function (k) { return kinds[k[0]]; }).map(function (k) {
      return '<span><span class="swatch seg-' + k[0] + '"></span>' + k[1] + '</span>';
    }).join('');
    return (
      '<div class="rhythm-bar" aria-hidden="true">' + segs + '</div>' +
      '<div class="rhythm-legend" aria-hidden="true">' + legend + '</div>'
    );
  }

  // ---------------------------------------------------------------------------
  // Pages
  // ---------------------------------------------------------------------------
  var lastListView = null; // 'home' ou identifiant de catégorie

  function renderHome() {
    lastListView = 'home';
    setTitle('');
    var allList = DATA.exercises.map(function (ex) {
      return (
        '<li><a class="ex-row" href="#/exercice/' + ex.id + '">' +
          '<span class="ex-row-main">' +
            '<span class="ex-row-name">' + esc(ex.name) + '</span>' +
            '<span class="ex-row-tagline">' + esc(ex.tagline) + '</span>' +
          '</span>' +
          '<span class="ex-row-cats">' + ex.categories.map(function (id) { return catChip(id, false); }).join('') + '</span>' +
          '<span class="ex-row-meta">' + esc(durationShort(ex)) + '</span>' +
          icon('arrow', 'ex-row-arrow') +
        '</a></li>'
      );
    }).join('');

    return (
      '<section class="hero">' +
        '<h1 tabindex="-1">Respirez, tout simplement.</h1>' +
        '<p class="lead">Des exercices de respiration guidés, classés selon ce dont vous avez besoin. Choisissez une intention, suivez le cercle et laissez-vous guider.</p>' +
        '<ul class="hero-points">' +
          '<li>' + icon('check') + 'Gratuit</li>' +
          '<li>' + icon('check') + 'Sans inscription ni compte</li>' +
          '<li>' + icon('check') + 'Aucune donnée collectée</li>' +
        '</ul>' +
      '</section>' +

      '<section class="section" aria-labelledby="besoins">' +
        '<h2 class="section-title" id="besoins">De quoi avez-vous besoin ?</h2>' +
        '<div class="cat-grid">' + DATA.categories.map(categoryCard).join('') + '</div>' +
      '</section>' +

      '<section class="quickstart accent" ' + accentStyle('stress') + '>' +
        '<div class="quickstart-text">' +
          '<p class="eyebrow">Première fois ?</p>' +
          '<h2>Commencez par la cohérence cardiaque</h2>' +
          '<p>Un rythme régulier de 5 secondes d’inspiration et 5 secondes d’expiration, pendant 5 minutes. Simple, efficace et accessible à tous.</p>' +
        '</div>' +
        '<a class="btn btn-primary" href="#/exercice/coherence-cardiaque">Découvrir l’exercice' + icon('arrow') + '</a>' +
      '</section>' +

      '<section class="section" aria-labelledby="comment">' +
        '<h2 class="section-title" id="comment">Comment ça marche ?</h2>' +
        '<ol class="how">' +
          '<li><span class="how-num" aria-hidden="true">1</span><h3>Choisissez un besoin</h3><p>Stress, anxiété, sommeil, concentration ou énergie : chaque catégorie regroupe les exercices les plus adaptés.</p></li>' +
          '<li><span class="how-num" aria-hidden="true">2</span><h3>Découvrez l’exercice</h3><p>Lisez ses effets et la façon de le pratiquer, puis choisissez une durée.</p></li>' +
          '<li><span class="how-num" aria-hidden="true">3</span><h3>Suivez le cercle</h3><p>Il grandit quand vous inspirez et rétrécit quand vous expirez. Un signal sonore discret vous guide, même les yeux fermés.</p></li>' +
        '</ol>' +
      '</section>' +

      '<section class="section" aria-labelledby="tous">' +
        '<h2 class="section-title" id="tous">Tous les exercices</h2>' +
        '<ul class="ex-list">' + allList + '</ul>' +
      '</section>'
    );
  }

  function renderCategory(id) {
    var c = categoriesById[id];
    if (!c) return renderNotFound();
    lastListView = c.id;
    setTitle(c.name);
    var others = DATA.categories.filter(function (o) { return o.id !== c.id; });
    return (
      '<a class="back-link" href="#/">' + icon('back') + 'Accueil</a>' +
      '<header class="page-head accent" ' + accentStyle(c.id) + '>' +
        '<span class="cat-icon cat-icon-lg">' + icon(c.icon) + '</span>' +
        '<div>' +
          '<h1 tabindex="-1">' + esc(c.name) + '</h1>' +
          '<p class="lead">' + esc(c.description) + '</p>' +
          '<p class="when"><strong>Quand ?</strong> ' + esc(c.when) + '</p>' +
        '</div>' +
      '</header>' +
      '<div class="ex-grid">' + exercisesOf(c).map(function (ex) { return exerciseCard(ex, c.id); }).join('') + '</div>' +
      '<nav class="other-cats" aria-label="Autres besoins">' +
        '<h2 class="section-title small">Autres besoins</h2>' +
        '<div class="chips">' + others.map(function (o) { return catChip(o.id, true); }).join('') + '</div>' +
      '</nav>'
    );
  }

  function renderExercise(id) {
    var ex = exercisesById[id];
    if (!ex) return renderNotFound();
    setTitle(ex.name);

    var back;
    if (lastListView === 'home') back = { href: '#/', label: 'Accueil' };
    else {
      var catId = lastListView && ex.categories.indexOf(lastListView) !== -1 ? lastListView : ex.primary;
      back = { href: '#/categorie/' + catId, label: categoriesById[catId].name };
    }

    var selected = prefs.getLength(ex);
    var lengthOptions = ex.length.options.map(function (v) {
      return (
        '<label class="seg-option">' +
          '<input type="radio" name="length" value="' + v + '"' + (v === selected ? ' checked' : '') + '>' +
          '<span><strong>' + esc(lengthLabel(ex, v)) + '</strong><small>' + esc(lengthHint(ex, v)) + '</small></span>' +
        '</label>'
      );
    }).join('');

    var related = [];
    ex.categories.forEach(function (catId) {
      exercisesOf(categoriesById[catId]).forEach(function (o) {
        if (o.id !== ex.id && related.indexOf(o) === -1) related.push(o);
      });
    });

    function list(items, cls) {
      return '<ul class="' + cls + '">' + items.map(function (t) {
        return '<li>' + (cls === 'check-list' ? icon('check') : '') + '<span>' + esc(t) + '</span></li>';
      }).join('') + '</ul>';
    }

    return (
      '<a class="back-link" href="' + back.href + '">' + icon('back') + esc(back.label) + '</a>' +
      '<div class="ex-layout accent" ' + accentStyle(ex.primary) + '>' +
        '<div class="ex-intro">' +
          '<div class="chips">' + ex.categories.map(function (cid) { return catChip(cid, true); }).join('') + '</div>' +
          '<h1 tabindex="-1">' + esc(ex.name) + '</h1>' +
          '<p class="lead">' + esc(ex.tagline) + '</p>' +
          '<p class="summary">' + esc(ex.summary) + '</p>' +
        '</div>' +

        '<aside class="ex-side" aria-label="Lancer la séance">' +
          '<div class="start-card">' +
            '<div class="start-meta">' +
              '<span class="level level-' + levelClass(ex.level) + '">' + esc(ex.level) + '</span>' +
              '<span class="start-rhythm">' + esc(rhythmText(ex)) + '</span>' +
            '</div>' +
            rhythmBar(ex) +
            '<fieldset class="length">' +
              '<legend>Durée de la séance</legend>' +
              '<div class="seg-group">' + lengthOptions + '</div>' +
            '</fieldset>' +
            '<button type="button" class="btn btn-primary btn-block btn-lg" data-start="' + ex.id + '">' + icon('play') + 'Commencer la séance</button>' +
            '<p class="start-note">Le cercle grandit quand vous inspirez et rétrécit quand vous expirez.</p>' +
          '</div>' +
        '</aside>' +

        '<div class="ex-details">' +
          '<section class="block block-effects">' +
            '<h2>Effets</h2>' +
            list(ex.effects, 'check-list') +
          '</section>' +
          '<section class="block">' +
            '<h2>Comment faire</h2>' +
            '<ol class="steps">' + ex.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
          '</section>' +
          (ex.tips && ex.tips.length
            ? '<section class="block"><h2>Bon à savoir</h2>' + list(ex.tips, 'plain-list') + '</section>'
            : '') +
          (ex.precautions && ex.precautions.length
            ? '<section class="block block-warn"><h2>' + icon('alert') + 'Précautions</h2>' + list(ex.precautions, 'plain-list') + '</section>'
            : '') +
        '</div>' +
      '</div>' +

      (related.length
        ? '<section class="section" aria-labelledby="similaires">' +
            '<h2 class="section-title" id="similaires">Dans le même esprit</h2>' +
            '<div class="ex-grid">' + related.slice(0, 3).map(function (o) { return exerciseCard(o); }).join('') + '</div>' +
          '</section>'
        : '')
    );
  }

  function renderAbout() {
    setTitle('À propos');
    return (
      '<a class="back-link" href="#/">' + icon('back') + 'Accueil</a>' +
      '<article class="prose">' +
        '<h1 tabindex="-1">À propos</h1>' +
        '<p class="lead">' + APP_NAME + ' est une application web gratuite d’exercices de respiration guidés. Elle fonctionne sans inscription, sans compte et sans publicité.</p>' +

        '<h2>Comment utiliser l’application ?</h2>' +
        '<ul>' +
          '<li>Choisissez un besoin sur la page d’accueil, puis un exercice.</li>' +
          '<li>Lisez ses effets et la façon de le pratiquer, choisissez une durée et lancez la séance.</li>' +
          '<li>Suivez le cercle : il grandit quand vous inspirez, reste immobile pendant les pauses et rétrécit quand vous expirez. La consigne et le décompte des secondes s’affichent au centre.</li>' +
          '<li>Activez le signal sonore pour pratiquer les yeux fermés. Sur Android, vous pouvez aussi activer les vibrations.</li>' +
          '<li>Raccourcis clavier pendant une séance : <kbd>Espace</kbd> pour mettre en pause ou reprendre, <kbd>Échap</kbd> pour quitter.</li>' +
        '</ul>' +

        '<h2>Vos données</h2>' +
        '<p>Aucune donnée personnelle n’est collectée ni transmise. Vos préférences (son, vibrations, durée choisie pour chaque exercice) sont uniquement enregistrées dans votre navigateur, sur votre appareil.</p>' +

        '<h2>Installer l’application</h2>' +
        '<p>Vous pouvez ajouter ' + APP_NAME + ' à l’écran d’accueil de votre téléphone : sur iPhone, menu Partager puis « Sur l’écran d’accueil » ; sur Android, menu ⋮ puis « Installer l’application ». Une fois ouverte une première fois, elle fonctionne aussi hors connexion.</p>' +

        '<section class="block block-warn">' +
          '<h2>' + icon('alert') + 'Précautions</h2>' +
          '<ul class="plain-list">' +
            '<li>Ces exercices favorisent le bien-être mais ne remplacent pas un avis ou un traitement médical.</li>' +
            '<li>Respirez toujours sans forcer. En cas de vertige, de fourmillements ou d’inconfort, arrêtez et reprenez une respiration naturelle.</li>' +
            '<li>Si vous êtes enceinte ou souffrez d’une maladie respiratoire, cardiaque ou d’épilepsie, demandez conseil à un professionnel de santé avant de pratiquer les exercices avec rétention ou les respirations rapides.</li>' +
            '<li>Ne pratiquez pas en conduisant, ni dans l’eau.</li>' +
          '</ul>' +
        '</section>' +

        '<h2>Besoin d’aide ?</h2>' +
        '<p>En cas d’urgence, appelez le <strong>15</strong> (SAMU) ou le <strong>112</strong>. Si vous traversez une période difficile, le <strong>3114</strong>, numéro national de prévention du suicide, est joignable gratuitement 24 h/24 et 7 j/7.</p>' +
      '</article>'
    );
  }

  function renderNotFound() {
    setTitle('Page introuvable');
    return (
      '<div class="prose not-found">' +
        '<h1 tabindex="-1">Page introuvable</h1>' +
        '<p>Cette page n’existe pas ou a été déplacée.</p>' +
        '<p><a class="btn btn-primary" href="#/">Retour à l’accueil</a></p>' +
      '</div>'
    );
  }

  // ---------------------------------------------------------------------------
  // Séance
  // ---------------------------------------------------------------------------
  var sessionFromApp = false;

  function openSession(id) {
    var ex = exercisesById[id];
    if (!ex) return;
    if (window.RespireSession.currentId() === id) return;
    var autoStart = sessionFromApp;
    var openedFromApp = sessionFromApp;
    sessionFromApp = false;
    var cycles = cyclesFor(ex, prefs.getLength(ex));

    window.RespireSession.open(ex, cycles, {
      prefs: prefs,
      autoStart: autoStart,
      onClose: function () {
        var startBtn = main.querySelector('[data-start]');
        if (startBtn) startBtn.focus();
        if (openedFromApp) history.back();
        else location.replace('#/exercice/' + id);
      }
    });
  }

  main.addEventListener('change', function (e) {
    if (e.target && e.target.name === 'length') {
      var btn = main.querySelector('[data-start]');
      if (btn) prefs.setLength(btn.getAttribute('data-start'), Number(e.target.value));
    }
  });

  main.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-start]');
    if (!btn) return;
    var id = btn.getAttribute('data-start');
    var checked = main.querySelector('input[name="length"]:checked');
    if (checked) prefs.setLength(id, Number(checked.value));
    // Le son doit être débloqué pendant le clic de l'utilisateur.
    window.RespireAudio.unlock();
    sessionFromApp = true;
    location.hash = '#/exercice/' + id + '/seance';
  });

  // ---------------------------------------------------------------------------
  // Routeur
  // ---------------------------------------------------------------------------
  var currentView = null;
  var firstRender = true;

  function parseRoute() {
    return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(function (p) {
      try { return decodeURIComponent(p); } catch (e) { return p; }
    });
  }

  function render() {
    var parts = parseRoute();
    var isSession = parts[0] === 'exercice' && parts[2] === 'seance';

    if (!isSession && window.RespireSession.isOpen()) window.RespireSession.close(true);

    var viewKey = isSession ? 'exercice/' + parts[1] : parts.join('/');
    if (viewKey !== currentView) {
      var html;
      if (parts.length === 0) html = renderHome();
      else if (parts[0] === 'categorie') html = renderCategory(parts[1]);
      else if (parts[0] === 'exercice') html = renderExercise(parts[1]);
      else if (parts[0] === 'a-propos') html = renderAbout();
      else html = renderNotFound();

      main.innerHTML = html;
      currentView = viewKey;
      window.scrollTo(0, 0);
      if (!firstRender && !isSession) {
        var heading = main.querySelector('h1');
        if (heading) heading.focus({ preventScroll: true });
      }
    }
    firstRender = false;

    if (isSession && exercisesById[parts[1]]) openSession(parts[1]);
  }

  // Le lien d'évitement ne doit pas modifier l'ancre utilisée par le routeur.
  var skipLink = document.querySelector('.skip-link');
  if (skipLink) {
    skipLink.addEventListener('click', function (e) {
      e.preventDefault();
      main.focus();
    });
  }

  window.addEventListener('hashchange', render);
  render();

  // ---------------------------------------------------------------------------
  // Mode hors ligne (uniquement si la page est servie en http/https)
  // ---------------------------------------------------------------------------
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* ignoré */ });
    });
  }
})();
