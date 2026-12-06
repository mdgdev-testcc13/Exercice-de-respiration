/*
 * Contenu de l'application : catégories et exercices.
 *
 * Pour ajouter un exercice :
 *  1. ajoutez un objet dans le tableau `exercises` (voir les exemples) ;
 *  2. ajoutez son identifiant dans la liste `exercises` d'une ou plusieurs catégories.
 *
 * Un cycle est une suite de phases :
 *  - inhale(sec, indication)  : inspiration, le cercle grandit
 *  - exhale(sec, indication)  : expiration, le cercle rétrécit
 *  - hold(sec, indication)    : rétention poumons pleins
 *  - pause(sec, indication)   : pause poumons vides
 *  - pulse(sec, nombre, ...)  : série d'expirations rapides
 * L'option `to` (entre 0 et 1) fixe la taille du cercle en fin de phase.
 */
(function () {
  'use strict';

  function phase(kind, label, sec, hint, extra) {
    return Object.assign({ kind: kind, label: label, sec: sec, hint: hint || '' }, extra || {});
  }
  function inhale(sec, hint, extra) { return phase('in', 'Inspirez', sec, hint, extra); }
  function exhale(sec, hint, extra) { return phase('out', 'Expirez', sec, hint, extra); }
  function hold(sec, hint, extra) { return phase('hold', 'Retenez', sec, hint, extra); }
  function pause(sec, hint, extra) { return phase('hold', 'Pause', sec, hint, extra); }
  function pulse(sec, count, hint, extra) {
    return phase('pulse', 'Expirations rapides', sec, hint, Object.assign({ count: count }, extra || {}));
  }

  var categories = [
    {
      id: 'stress',
      name: 'Réduire le stress',
      description: 'Relâcher la pression accumulée et retrouver un état de calme durable.',
      when: 'Après une journée chargée, avant un rendez-vous important ou pendant une pause.',
      icon: 'leaf',
      exercises: ['coherence-cardiaque', 'respiration-abdominale', 'respiration-carree', 'soupir-physiologique', 'respiration-abeille']
    },
    {
      id: 'anxiete',
      name: 'Calmer l’anxiété',
      description: 'Faire redescendre rapidement une montée d’angoisse ou de nervosité.',
      when: 'Quand le cœur s’emballe, que la respiration devient courte ou que les pensées tournent en boucle.',
      icon: 'waves',
      exercises: ['soupir-physiologique', 'levres-pincees', 'expiration-prolongee', 'respiration-4-7-8']
    },
    {
      id: 'sommeil',
      name: 'Mieux dormir',
      description: 'Ralentir le corps et l’esprit pour s’endormir plus facilement.',
      when: 'Au moment du coucher, ou en cas de réveil pendant la nuit.',
      icon: 'moon',
      exercises: ['respiration-4-7-8', 'expiration-prolongee', 'respiration-abdominale', 'respiration-abeille']
    },
    {
      id: 'concentration',
      name: 'Se concentrer',
      description: 'Clarifier l’esprit et rassembler son attention.',
      when: 'Avant un travail exigeant, un examen ou une prise de parole.',
      icon: 'target',
      exercises: ['respiration-carree', 'respiration-alternee', 'coherence-cardiaque', 'inspiration-paliers']
    },
    {
      id: 'energie',
      name: 'Retrouver de l’énergie',
      description: 'Se réveiller en douceur et chasser la fatigue passagère.',
      when: 'Le matin, après un repas ou lors d’un coup de mou dans la journée.',
      icon: 'sun',
      exercises: ['respiration-tonique', 'inspiration-paliers', 'kapalabhati']
    }
  ];

  var exercises = [
    {
      id: 'coherence-cardiaque',
      name: 'Cohérence cardiaque',
      tagline: 'Le grand classique pour retrouver son équilibre.',
      primary: 'stress',
      level: 'Facile',
      summary: 'En respirant au rythme de 6 respirations par minute, le cœur et la respiration se synchronisent. C’est une méthode simple, que l’on peut pratiquer partout, souvent résumée par la règle « 365 » : 3 fois par jour, 6 respirations par minute, pendant 5 minutes.',
      effects: [
        'Diminue rapidement la sensation de stress et de tension.',
        'Favorise l’équilibre du système nerveux autonome, entre activation et détente.',
        'Augmente la variabilité de la fréquence cardiaque, un indicateur d’une bonne capacité d’adaptation au stress.',
        'Pratiquée régulièrement, aide à mieux gérer ses émotions au quotidien.'
      ],
      steps: [
        'Asseyez-vous le dos droit, les pieds à plat au sol, les épaules relâchées.',
        'Inspirez doucement par le nez pendant 5 secondes, en laissant le ventre se gonfler.',
        'Expirez lentement par le nez ou la bouche pendant 5 secondes.',
        'Suivez le cercle sans forcer : la respiration doit rester fluide et confortable.'
      ],
      tips: [
        'Idéalement 3 fois par jour : au réveil, avant le déjeuner et en fin d’après-midi.',
        'Les bienfaits se ressentent surtout avec une pratique régulière, sur plusieurs semaines.'
      ],
      cycle: [
        inhale(5, 'par le nez, le ventre se gonfle'),
        exhale(5, 'lentement, sans forcer')
      ],
      length: { unit: 'min', options: [3, 5, 10], default: 5 }
    },
    {
      id: 'respiration-carree',
      name: 'Respiration carrée',
      tagline: 'Quatre temps égaux pour reprendre le contrôle.',
      primary: 'concentration',
      level: 'Facile',
      summary: 'Inspiration, rétention, expiration, pause : quatre temps de 4 secondes, comme les quatre côtés d’un carré. Cette technique est utilisée par les pompiers, les militaires ou les sportifs pour garder la tête froide sous pression.',
      effects: [
        'Ralentit la respiration et apaise le rythme cardiaque.',
        'Occupe l’esprit avec le comptage, ce qui interrompt le flot des pensées.',
        'Aide à rester lucide et posé dans les situations de pression.',
        'Améliore la concentration avant une tâche exigeante.'
      ],
      steps: [
        'Videz d’abord tranquillement vos poumons.',
        'Inspirez par le nez pendant 4 secondes.',
        'Gardez l’air, poumons pleins, pendant 4 secondes.',
        'Expirez par la bouche pendant 4 secondes.',
        'Restez poumons vides pendant 4 secondes, puis recommencez.'
      ],
      tips: [
        'Pendant les rétentions, ne bloquez pas la gorge : gardez simplement l’air, en restant détendu.',
        'Visualiser un carré dont on parcourt les côtés aide à garder le rythme.'
      ],
      cycle: [
        inhale(4, 'par le nez'),
        hold(4, 'poumons pleins, sans crispation'),
        exhale(4, 'par la bouche'),
        pause(4, 'poumons vides')
      ],
      length: { unit: 'min', options: [2, 4, 6], default: 4 }
    },
    {
      id: 'soupir-physiologique',
      name: 'Soupir physiologique',
      tagline: 'Le moyen le plus rapide de faire redescendre la pression.',
      primary: 'anxiete',
      level: 'Facile',
      summary: 'Une double inspiration par le nez suivie d’une longue expiration par la bouche. C’est un réflexe naturel (on le fait spontanément après avoir pleuré ou pendant le sommeil) que l’on peut reproduire volontairement pour se calmer en quelques respirations.',
      effects: [
        'Apaise en quelques cycles seulement : idéal lors d’une montée de stress.',
        'La seconde inspiration rouvre les petites alvéoles des poumons, ce qui rend l’expiration plus efficace pour évacuer le gaz carbonique.',
        'L’expiration longue active le « frein » naturel du cœur, qui ralentit.',
        'Pratiqué 5 minutes par jour, il a davantage amélioré l’humeur qu’une méditation de pleine conscience dans une étude de l’université Stanford (2023).'
      ],
      steps: [
        'Inspirez profondément par le nez.',
        'Sans expirer, ajoutez une seconde petite inspiration par le nez pour remplir complètement les poumons.',
        'Expirez lentement et longuement par la bouche, jusqu’à vider vos poumons.',
        'Recommencez. Une à trois respirations suffisent souvent à ressentir un apaisement.'
      ],
      tips: [
        'Discret, il s’utilise n’importe où, les yeux ouverts : en réunion, dans les transports, avant de prendre la parole.'
      ],
      cycle: [
        inhale(2, 'profondément, par le nez', { to: 0.78 }),
        phase('in', 'Encore un peu', 1, 'petite inspiration en plus', { to: 1 }),
        exhale(6, 'longuement, par la bouche')
      ],
      rhythm: 'Inspirez 2 s + 1 s · Expirez 6 s',
      length: { unit: 'min', options: [1, 3, 5], default: 3 }
    },
    {
      id: 'respiration-abdominale',
      name: 'Respiration abdominale',
      tagline: 'La base de toutes les respirations apaisantes.',
      primary: 'sommeil',
      level: 'Facile',
      summary: 'Aussi appelée respiration diaphragmatique, elle consiste à respirer avec le ventre plutôt qu’avec la poitrine. Sous l’effet du stress, la respiration devient souvent courte et haute : cet exercice réapprend une respiration ample et naturelle.',
      effects: [
        'Détend le corps en profondeur et relâche les tensions du ventre, du cou et des épaules.',
        'Favorise l’endormissement en ralentissant le rythme cardiaque.',
        'Améliore l’oxygénation grâce à une respiration plus ample.',
        'Constitue une excellente base pour tous les autres exercices.'
      ],
      steps: [
        'Allongez-vous ou asseyez-vous confortablement. Posez une main sur la poitrine et l’autre sur le ventre.',
        'Inspirez par le nez pendant 4 secondes en gonflant le ventre : seule la main posée sur le ventre doit se soulever.',
        'Expirez doucement pendant 6 secondes en laissant le ventre redescendre.',
        'Gardez la poitrine et les épaules aussi immobiles que possible.'
      ],
      tips: [
        'Au début, il est plus facile de pratiquer allongé, les genoux pliés.'
      ],
      cycle: [
        inhale(4, 'le ventre se gonfle'),
        exhale(6, 'le ventre redescend')
      ],
      length: { unit: 'min', options: [3, 5, 10], default: 5 }
    },
    {
      id: 'respiration-abeille',
      name: 'Respiration de l’abeille',
      tagline: 'Un bourdonnement doux pour apaiser le mental.',
      primary: 'stress',
      level: 'Intermédiaire',
      summary: 'Issue du yoga (Bhramari), cette respiration consiste à expirer en fredonnant un son « mmm », bouche fermée, comme le bourdonnement d’une abeille. Les vibrations du son et l’expiration allongée ont un effet très apaisant.',
      effects: [
        'Calme rapidement l’agitation mentale et les ruminations.',
        'Les vibrations ressenties dans la tête et la gorge procurent une agréable sensation de détente.',
        'L’expiration lente ralentit le rythme cardiaque.',
        'Prépare au sommeil ou à un moment de calme.'
      ],
      steps: [
        'Asseyez-vous confortablement, les yeux fermés si vous le souhaitez.',
        'Inspirez par le nez pendant 4 secondes.',
        'Expirez lentement pendant 8 secondes en fredonnant « mmmm », bouche fermée, mâchoire détendue.',
        'Si vous le souhaitez, bouchez doucement vos oreilles avec les index pour mieux ressentir les vibrations.'
      ],
      tips: [
        'Le son n’a pas besoin d’être fort : un bourdonnement doux et régulier suffit.'
      ],
      precautions: [
        'Ne bouchez pas vos oreilles en cas d’otite ou d’infection de l’oreille.'
      ],
      cycle: [
        inhale(4, 'par le nez'),
        phase('out', 'Fredonnez', 8, 'expirez en faisant « mmm », bouche fermée')
      ],
      length: { unit: 'min', options: [2, 3, 5], default: 3 }
    },
    {
      id: 'levres-pincees',
      name: 'Respiration lèvres pincées',
      tagline: 'Reprendre son souffle et freiner l’emballement.',
      primary: 'anxiete',
      level: 'Facile',
      summary: 'On inspire par le nez puis on expire lentement entre les lèvres pincées, comme pour souffler doucement sur une bougie. Utilisée en kinésithérapie respiratoire, cette technique ralentit naturellement la respiration.',
      effects: [
        'Ralentit le rythme respiratoire et atténue la sensation de manquer d’air.',
        'Aide à reprendre le contrôle lors d’une montée d’anxiété ou d’une crise d’angoisse.',
        'Garde les voies respiratoires ouvertes plus longtemps : l’air est mieux renouvelé.',
        'Utile aussi pour récupérer après un effort physique.'
      ],
      steps: [
        'Relâchez les épaules et le cou.',
        'Inspirez par le nez, bouche fermée, pendant 2 secondes.',
        'Pincez les lèvres comme pour siffler ou souffler sur une bougie.',
        'Expirez lentement entre les lèvres pincées pendant 4 secondes, sans forcer.'
      ],
      tips: [
        'L’expiration doit durer environ deux fois plus longtemps que l’inspiration.'
      ],
      precautions: [
        'En cas d’essoufflement inhabituel ou de douleur dans la poitrine, contactez un médecin ou appelez le 15 (ou le 112).'
      ],
      cycle: [
        inhale(2, 'par le nez, bouche fermée'),
        exhale(4, 'lèvres pincées, comme sur une bougie')
      ],
      length: { unit: 'min', options: [2, 3, 5], default: 3 }
    },
    {
      id: 'expiration-prolongee',
      name: 'Expiration prolongée',
      tagline: 'Allonger l’expiration pour enclencher la détente.',
      primary: 'anxiete',
      level: 'Facile',
      summary: 'Une respiration où l’expiration dure deux fois plus longtemps que l’inspiration. Le cœur ralentit naturellement à chaque expiration : en l’allongeant, on envoie au corps un signal de sécurité.',
      effects: [
        'Active le système nerveux parasympathique, responsable du repos et de la récupération.',
        'Diminue la fréquence cardiaque et la tension ressentie.',
        'Aide à apaiser l’anxiété et les pensées qui s’emballent.',
        'Prépare efficacement au sommeil.'
      ],
      steps: [
        'Installez-vous confortablement, assis ou allongé.',
        'Inspirez par le nez pendant 4 secondes.',
        'Expirez lentement pendant 8 secondes, comme si vous souffliez à travers une paille.',
        'Si 8 secondes vous semblent trop longues, expirez simplement plus lentement que vous n’inspirez.'
      ],
      tips: [
        'C’est le principe commun à presque toutes les respirations apaisantes : une expiration plus longue que l’inspiration.'
      ],
      cycle: [
        inhale(4, 'par le nez'),
        exhale(8, 'très lentement, comme dans une paille')
      ],
      length: { unit: 'min', options: [3, 5, 10], default: 5 }
    },
    {
      id: 'respiration-4-7-8',
      name: 'Respiration 4-7-8',
      tagline: 'Le rituel du soir pour trouver le sommeil.',
      primary: 'sommeil',
      level: 'Intermédiaire',
      summary: 'Popularisée par le médecin américain Andrew Weil et inspirée du yoga, cette respiration associe une inspiration de 4 secondes, une rétention de 7 secondes et une longue expiration de 8 secondes. Elle est particulièrement appréciée pour s’endormir.',
      effects: [
        'Favorise l’endormissement et aide à se rendormir en cas de réveil nocturne.',
        'La longue expiration ralentit nettement le rythme cardiaque.',
        'Le comptage détourne l’attention des pensées envahissantes.',
        'Procure une sensation de détente profonde en quelques cycles.'
      ],
      steps: [
        'Placez le bout de la langue juste derrière les dents du haut et gardez-le là pendant tout l’exercice.',
        'Expirez complètement par la bouche.',
        'Fermez la bouche et inspirez par le nez pendant 4 secondes.',
        'Retenez votre souffle pendant 7 secondes.',
        'Expirez par la bouche pendant 8 secondes, avec un léger souffle audible.'
      ],
      tips: [
        'Commencez par 4 cycles seulement. Après quelques semaines de pratique, vous pouvez aller jusqu’à 8.',
        'Une légère sensation de tête qui tourne est possible au début : elle s’estompe avec l’habitude.'
      ],
      precautions: [
        'Si la rétention devient inconfortable, raccourcissez-la : le rythme compte plus que la durée exacte.'
      ],
      cycle: [
        inhale(4, 'par le nez, bouche fermée'),
        hold(7, 'gardez l’air, détendu'),
        exhale(8, 'par la bouche, avec un léger souffle')
      ],
      length: { unit: 'cycles', options: [4, 8], default: 4 }
    },
    {
      id: 'respiration-alternee',
      name: 'Respiration alternée',
      tagline: 'Équilibrer et clarifier l’esprit.',
      primary: 'concentration',
      level: 'Intermédiaire',
      summary: 'Technique du yoga (Nadi Shodhana) qui consiste à respirer par une narine puis par l’autre, en les bouchant alternativement avec les doigts. Elle demande de l’attention, ce qui en fait un excellent exercice pour se recentrer.',
      effects: [
        'Apaise le mental et favorise la clarté d’esprit.',
        'Améliore la concentration : l’alternance demande une attention constante.',
        'Procure une sensation d’équilibre et de calme.',
        'Ralentit la respiration et le rythme cardiaque.'
      ],
      steps: [
        'Asseyez-vous le dos droit. Placez la main droite devant le visage : le pouce bouchera la narine droite, l’annulaire la narine gauche.',
        'Bouchez la narine droite et inspirez par la gauche pendant 4 secondes.',
        'Bouchez la narine gauche, libérez la droite et expirez par la droite pendant 6 secondes.',
        'Inspirez par la droite pendant 4 secondes.',
        'Bouchez la narine droite, libérez la gauche et expirez par la gauche. Recommencez.'
      ],
      tips: [
        'L’index et le majeur peuvent reposer entre les sourcils ou être repliés vers la paume.'
      ],
      precautions: [
        'Peu adaptée si le nez est bouché (rhume, allergie) : préférez alors la cohérence cardiaque.'
      ],
      cycle: [
        inhale(4, 'narine gauche · droite bouchée'),
        exhale(6, 'narine droite · gauche bouchée'),
        inhale(4, 'narine droite · gauche bouchée'),
        exhale(6, 'narine gauche · droite bouchée')
      ],
      rhythm: 'Inspirez 4 s · Expirez 6 s, en alternant les narines',
      rhythmShort: '4-6 alterné',
      length: { unit: 'min', options: [3, 5, 10], default: 5 }
    },
    {
      id: 'inspiration-paliers',
      name: 'Inspiration par paliers',
      tagline: 'Remplir ses poumons étape par étape.',
      primary: 'energie',
      level: 'Intermédiaire',
      summary: 'Inspirée du yoga (Viloma), cette respiration fractionne l’inspiration en trois paliers séparés de courtes pauses, avant une longue expiration continue. Elle développe la conscience du souffle et augmente progressivement l’amplitude respiratoire.',
      effects: [
        'Dynamise en douceur, sans agitation.',
        'Remplit pleinement les poumons et améliore la capacité respiratoire.',
        'Développe la concentration : chaque palier demande de l’attention.',
        'Aide à prendre conscience des différentes zones de la respiration : ventre, côtes, poitrine.'
      ],
      steps: [
        'Asseyez-vous le dos droit, les épaules relâchées.',
        'Inspirez environ un tiers de votre capacité en gonflant le ventre, puis marquez une courte pause.',
        'Inspirez un deuxième tiers en ouvrant les côtes, puis marquez une pause.',
        'Inspirez le dernier tiers vers le haut de la poitrine, puis marquez une pause.',
        'Expirez lentement et en continu pendant 6 secondes.'
      ],
      tips: [
        'Les paliers doivent rester confortables : ne forcez jamais pour « remplir » davantage.'
      ],
      cycle: [
        inhale(2, '1er palier · le ventre', { to: 0.36 }),
        pause(1, 'gardez l’air'),
        inhale(2, '2e palier · les côtes', { to: 0.68 }),
        pause(1, 'gardez l’air'),
        inhale(2, '3e palier · la poitrine', { to: 1 }),
        pause(1, 'gardez l’air'),
        exhale(6, 'lentement, en continu')
      ],
      rhythm: '3 paliers de 2 s séparés de pauses d’1 s · Expirez 6 s',
      rhythmShort: '3 paliers · 6',
      length: { unit: 'min', options: [2, 3, 5], default: 3 }
    },
    {
      id: 'respiration-tonique',
      name: 'Respiration tonique',
      tagline: 'Une inspiration ample pour se remettre en mouvement.',
      primary: 'energie',
      level: 'Facile',
      summary: 'À l’inverse des respirations apaisantes, on allonge ici l’inspiration et on raccourcit l’expiration. Le cœur accélère légèrement à chaque inspiration : en lui donnant plus de place, on stimule doucement l’organisme.',
      effects: [
        'Stimule en douceur la vigilance et l’énergie.',
        'Aide à sortir d’un état de torpeur, au réveil ou après un repas.',
        'Ouvre la cage thoracique et redresse la posture.',
        'Plus douce que les techniques dynamisantes rapides : accessible à tous.'
      ],
      steps: [
        'Tenez-vous debout ou assis, le dos droit, la poitrine ouverte.',
        'Inspirez profondément par le nez pendant 4 secondes, en remplissant le ventre puis la poitrine.',
        'Expirez franchement par la bouche en 2 secondes.',
        'Enchaînez sans pause, en gardant une respiration ample mais confortable.'
      ],
      tips: [
        'Levez les bras pendant l’inspiration et baissez-les à l’expiration pour amplifier l’effet.'
      ],
      precautions: [
        'En cas de fourmillements ou de tête qui tourne, ralentissez ou arrêtez : c’est le signe d’une respiration trop intense.'
      ],
      cycle: [
        inhale(4, 'profondément, par le nez'),
        exhale(2, 'franchement, par la bouche')
      ],
      length: { unit: 'min', options: [1, 2, 3], default: 2 }
    },
    {
      id: 'kapalabhati',
      name: 'Respiration dynamisante (Kapalabhati)',
      shortName: 'Kapalabhati',
      tagline: 'Des expirations rapides pour se réveiller.',
      primary: 'energie',
      level: 'Avancé',
      summary: 'Technique du yoga basée sur des expirations courtes et énergiques par le nez, provoquées par une contraction du ventre. L’inspiration se fait toute seule, passivement. Chaque série est suivie de quelques respirations lentes pour récupérer.',
      effects: [
        'Procure un regain rapide d’énergie et de vigilance.',
        'Réchauffe le corps et chasse la sensation de fatigue.',
        'Sollicite et tonifie les muscles abdominaux.',
        'Éclaircit l’esprit : idéal le matin ou lors d’un coup de mou.'
      ],
      steps: [
        'Asseyez-vous le dos bien droit, les mains sur les genoux.',
        'Inspirez profondément, puis enchaînez 20 expirations rapides par le nez, en rentrant le ventre d’un coup sec à chaque fois (environ une par seconde).',
        'Entre deux expirations, relâchez simplement le ventre : l’air rentre tout seul.',
        'À la fin de la série, expirez lentement puis respirez calmement pour récupérer.'
      ],
      tips: [
        'Pratiquez de préférence le matin, loin d’un repas. Évitez-la le soir : elle peut retarder l’endormissement.'
      ],
      precautions: [
        'Déconseillée pendant la grossesse, en cas d’hypertension, de problème cardiaque, d’épilepsie, de hernie ou de chirurgie abdominale récente.',
        'Arrêtez immédiatement en cas d’étourdissement ou d’inconfort, et reprenez une respiration normale.',
        'Pratiquez toujours assis, jamais en conduisant ni dans l’eau.'
      ],
      cycle: [
        inhale(3, 'profondément, par le nez', { to: 0.8 }),
        pulse(20, 20, 'rentrez le ventre d’un coup sec à chaque signal', { amp: 0.22 }),
        exhale(4, 'lentement, pour récupérer'),
        inhale(4, 'calmement'),
        exhale(6, 'calmement'),
        inhale(4, 'calmement'),
        exhale(6, 'calmement')
      ],
      rhythm: '20 expirations rapides, puis 2 respirations lentes de récupération',
      rhythmShort: '20 rapides + récupération',
      noRhythmBar: true,
      length: { unit: 'rounds', options: [2, 3, 5], default: 3 }
    }
  ];

  window.RESPIRE_DATA = { categories: categories, exercises: exercises };
})();
