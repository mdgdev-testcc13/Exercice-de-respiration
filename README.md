# Respire — exercices de respiration guidés

Application web gratuite, **sans inscription ni compte**, qui guide pas à pas des exercices de respiration, regroupés selon leur utilité.

## Fonctionnalités

- **5 besoins** : réduire le stress, calmer l'anxiété, mieux dormir, se concentrer, retrouver de l'énergie.
- **12 exercices**, chacun avec :
  - une description et la liste de ses **effets** ;
  - la méthode pas à pas (« Comment faire ») ;
  - des conseils et, si nécessaire, des **précautions** ;
  - un schéma du rythme (inspiration, rétention, expiration) et un choix de durée.
- **Séance guidée** : un cercle qui grandit à l'inspiration et rétrécit à l'expiration, la consigne et le décompte des secondes, la progression et le temps restant.
- Signal sonore discret (pour pratiquer les yeux fermés), vibrations sur téléphone, pause et reprise, écran maintenu allumé pendant la séance.
- Thème clair et sombre automatique, accessible au clavier et aux lecteurs d'écran (<kbd>Espace</kbd> : pause, <kbd>Échap</kbd> : quitter).
- Installable sur l'écran d'accueil et utilisable **hors connexion**.
- **Aucune donnée collectée** : seules les préférences (son, vibrations, durée choisie) sont enregistrées dans le navigateur.

| Besoin | Exercices |
| --- | --- |
| Réduire le stress | Cohérence cardiaque, respiration abdominale, respiration carrée, soupir physiologique, respiration de l'abeille |
| Calmer l'anxiété | Soupir physiologique, lèvres pincées, expiration prolongée, respiration 4-7-8 |
| Mieux dormir | Respiration 4-7-8, expiration prolongée, respiration abdominale, respiration de l'abeille |
| Se concentrer | Respiration carrée, respiration alternée, cohérence cardiaque, inspiration par paliers |
| Retrouver de l'énergie | Respiration tonique, inspiration par paliers, Kapalabhati |

## Utilisation

Aucune installation ni compilation : ce sont de simples fichiers HTML, CSS et JavaScript, sans dépendance.

- **En local** : ouvrez `index.html` dans un navigateur. Pour profiter du mode hors ligne, servez plutôt le dossier, par exemple avec `python3 -m http.server` puis ouvrez <http://localhost:8000>.
- **En ligne avec GitHub Pages** : dans le dépôt, *Settings → Pages*, choisissez « Deploy from a branch », la branche voulue et le dossier `/ (root)`. L'application sera disponible à l'adresse indiquée par GitHub.

## Structure

```
index.html            Page unique de l'application
css/style.css         Styles (thème clair/sombre, mise en page, séance)
js/data.js            Contenu : catégories et exercices
js/app.js             Navigation et affichage des pages
js/session.js         Séance guidée (cercle animé, décompte, pause)
js/audio.js           Signaux sonores générés par le navigateur
sw.js                 Service worker pour l'utilisation hors connexion
manifest.webmanifest  Informations d'installation (PWA)
icons/                Icônes de l'application
```

## Ajouter ou modifier un exercice

Tout le contenu se trouve dans `js/data.js` :

1. ajoutez un objet dans le tableau `exercises` (nom, description, effets, étapes, rythme, durées) en vous inspirant des exercices existants ;
2. ajoutez son identifiant dans la liste `exercises` de la ou des catégories concernées.

Le rythme se décrit par une suite de phases : `inhale(4)`, `hold(7)`, `exhale(8)`, `pause(4)`… La séance, le schéma du rythme et les durées sont calculés automatiquement.

Si vous ajoutez un nouveau fichier, ajoutez-le aussi à la liste `ASSETS` de `sw.js` et changez la valeur de `CACHE_NAME`.

## Avertissement

Ces exercices favorisent le bien-être et ne remplacent pas un avis médical. Respirez toujours sans forcer ; en cas de vertige ou d'inconfort, arrêtez et reprenez une respiration naturelle.
