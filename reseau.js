/**
 * STARLIFE — Vibz, les gens
 * Stars à suivre, abonnés, profils, stories, notifications. Les photos viennent de photos.js (vrais décors 3D).
 * q désigne une personne : moi, g3 (ami), r:Nom (rival), s:naia (star), f:12 (abonné), fam, amour, manager.
 */
window.REGLAGES_RESEAU = {
    lienStar: 60,        // complicité qu'il faut pour qu'une star te suive en retour
    joursDuo: 3,         // jours entre deux photos avec une star
    retoursPayes: 5      // abonnés suivis en retour qui rapportent, par jour
};

(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), R = window.REGLAGES_RESEAU, X = window.Telephone, T = X.T;
    const S = () => Sim.etat(), p = () => game.player, au = l => l[Math.floor(Math.random() * l.length)], h = (q, k = 0) => { let n = 7 + k * 131; for (const c of String(q)) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n >>> 3; };
    const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

    // ───────── LES STARS (toutes inventées) ─────────
    // abo : leurs abonnés. seuil : tes fans pour qu'elles te suivent. look : modèle, peau, cheveux, haut, coiffure, accessoires. posts : [plateau, texte]
    const STARS = {
        pom: { n: 'Pomme Biscuit', f: '🇫🇷', s: 'f', abo: 4e4, seuil: 100, job: ['Pâtissière 🍪', 'Baker 🍪', 'Confeiteira 🍪', 'Konditorin 🍪'], look: ['femme4', '#ECC6A0', '#8A3B1E', '#E86AA6', 'chignon', []],
            posts: [['cuisine', ['Gâteau raté, mais goût parfait', 'Ugly cake, perfect taste', 'Bolo feio, gosto perfeito', 'Kuchen schief, Geschmack perfekt']], ['gateau', ['C’est l’anniversaire de mon four !', 'It’s my oven’s birthday!', 'É aniversário do meu forno!', 'Mein Ofen hat Geburtstag!']], ['repas', ['Je goûte. Pour la science.', 'I taste. For science.', 'Eu provo. Pela ciência.', 'Ich koste. Für die Forschung.']]] },
        tito: { n: 'Tito Roulettes', f: '🇺🇸', s: 'm', abo: 13e4, seuil: 600, job: ['Skateur 🛹', 'Skater 🛹', 'Skatista 🛹', 'Skater 🛹'], look: ['homme6', '#C9935F', '#4A2C1A', '#2E9E5B', 'meche', ['casquette']],
            posts: [['skate', ['Tombé 14 fois, réussi 1 fois', 'Fell 14 times, landed once', 'Caí 14 vezes, acertei 1', '14 Mal gefallen, 1 Mal geschafft']], ['basket', ['Panier ! Bon, le cinquantième', 'Score! Okay, on try fifty', 'Cesta! Tá, na quinquagésima', 'Korb! Na gut, beim fünfzigsten']], ['moto', ['Nouvelle planche, avec moteur', 'New board, with an engine', 'Prancha nova, com motor', 'Neues Board, mit Motor']]] },
        nour: { n: 'Nour Valise', f: '🇮🇩', s: 'f', abo: 48e4, seuil: 2500, job: ['Voyageuse 🧳', 'Traveller 🧳', 'Viajante 🧳', 'Weltreisende 🧳'], look: ['femme3', '#B98255', '#120C0A', '#17A2A2', 'long', ['sacados']],
            posts: [['paris', ['Paris, me voilà !', 'Paris, here I am!', 'Paris, cheguei!', 'Paris, ich bin da!']], ['kyoto', ['J’ai marché 20 km. Mes pieds pleurent', 'I walked 20 km. My feet are crying', 'Andei 20 km. Meus pés choram', '20 km gelaufen. Meine Füße weinen']], ['montgolfiere', ['Ne regarde pas en bas…', 'Do not look down…', 'Não olhe pra baixo…', 'Bloß nicht nach unten schauen…']]] },
        gigi: { n: 'Gigi Manette', f: '🇬🇧', s: 'f', abo: 15e5, seuil: 1e4, job: ['Joueuse pro 🎮', 'Pro gamer 🎮', 'Gamer 🎮', 'Profi-Gamerin 🎮'], look: ['femme5', '#E2B488', '#8A5BD6', '#4B1D6B', 'puffs', ['casque']],
            posts: [['gamer', ['12 heures de jeu, 1 pause pipi', '12 hours gaming, 1 loo break', '12 horas de jogo, 1 xixi', '12 Stunden Spiel, 1 Klopause']], ['chat', ['Mon chat a éteint la console', 'My cat switched the console off', 'Meu gato desligou o console', 'Meine Katze hat die Konsole ausgemacht']], ['cafe', ['Un chocolat et j’y retourne', 'One hot chocolate and I’m back', 'Um chocolate e eu volto', 'Ein Kakao, dann geht’s weiter']]] },
        momo: { n: 'Momo Rigolo', f: '🇨🇮', s: 'm', abo: 42e5, seuil: 3e4, job: ['Humoriste 😂', 'Comedian 😂', 'Humorista 😂', 'Komiker 😂'], look: ['homme2', '#3E2415', '#120C0A', '#F77F00', 'plat', ['lunettesfete']],
            posts: [['dansevue', ['Ma tante m’a appris ce pas. Pardon.', 'My aunt taught me this move. Sorry.', 'Minha tia me ensinou. Desculpa.', 'Den Schritt hab ich von Tante. Sorry.']], ['elephant', ['Lui aussi, il a ri', 'He laughed too', 'Ele também riu', 'Er hat auch gelacht']], ['chateau', ['J’ai 32 ans. Et alors ?', 'I am 32. So what?', 'Tenho 32 anos. E daí?', 'Ich bin 32. Na und?']]] },
        kira: { n: 'Kira Zoom', f: '🇯🇵', s: 'f', abo: 9e6, seuil: 1e5, job: ['Danseuse 💃', 'Dancer 💃', 'Dançarina 💃', 'Tänzerin 💃'], look: ['femme2', '#E2B488', '#E86AA6', '#E23B2E', 'carre', []],
            posts: [['danse', ['Nouveau pas. À vous !', 'New move. Your turn!', 'Passo novo. Sua vez!', 'Neuer Move. Ihr seid dran!']], ['vague', ['Danser avec la mer', 'Dancing with the sea', 'Dançando com o mar', 'Tanzen mit dem Meer']], ['yoga', ['Respire. Encore. Voilà.', 'Breathe. Again. There.', 'Respira. De novo. Isso.', 'Atmen. Nochmal. Genau.']]] },
        max: { n: 'DJ Boussole', f: '🇩🇪', s: 'm', abo: 16e6, seuil: 4e5, job: ['DJ 🎧', 'DJ 🎧', 'DJ 🎧', 'DJ 🎧'], look: ['homme4', '#ECC6A0', '#E8CF95', '#1767B3', 'court', ['aviateur']],
            posts: [['dj', ['Le sol tremble, tout va bien', 'The floor shakes, all good', 'O chão treme, tudo certo', 'Der Boden bebt, alles gut']], ['londres', ['Concert ce soir à Londres !', 'Show tonight in London!', 'Show hoje em Londres!', 'Heute Abend in London!']], ['avion', ['Trois villes en deux jours', 'Three cities in two days', 'Três cidades em dois dias', 'Drei Städte in zwei Tagen']]] },
        sava: { n: 'Docteur Savane', f: '🇹🇭', s: 'm', abo: 27e6, seuil: 15e5, job: ['Vétérinaire 🐘', 'Vet 🐘', 'Veterinário 🐘', 'Tierarzt 🐘'], look: ['homme7', '#C9935F', '#120C0A', '#8FA05A', 'court', ['chapeau']],
            posts: [['elephant', ['Elle s’appelle Berthe. Elle va mieux !', 'Her name is Bertha. She is better!', 'O nome dela é Berta. Está melhor!', 'Sie heißt Berta. Ihr geht’s besser!']], ['perroquet', ['Il répète tout. Tout.', 'He repeats everything. Everything.', 'Ele repete tudo. Tudo.', 'Er plappert alles nach. Alles.']], ['cheval', ['Consultation du matin', 'Morning check-up', 'Consulta da manhã', 'Morgensprechstunde']]] },
        lila: { n: 'Lila Nuage', f: '🇰🇷', s: 'f', abo: 45e6, seuil: 5e6, job: ['Créatrice de mode 👗', 'Fashion designer 👗', 'Estilista 👗', 'Modeschöpferin 👗'], look: ['femme6', '#ECC6A0', '#120C0A', '#F2F2EA', 'long', ['lunettes']],
            posts: [['podium', ['Ma collection « nuage »', 'My “cloud” collection', 'Minha coleção “nuvem”', 'Meine „Wolken“-Kollektion']], ['mode', ['Trop de sacs ? Ça n’existe pas', 'Too many bags? No such thing', 'Bolsas demais? Não existe', 'Zu viele Taschen? Gibt’s nicht']], ['limousine', ['En retard, mais avec style', 'Late, but in style', 'Atrasada, mas com estilo', 'Zu spät, aber mit Stil']]] },
        orbi: { n: 'Captain Orbite', f: '🇮🇳', s: 'm', abo: 68e6, seuil: 12e6, job: ['Astronaute 🚀', 'Astronaut 🚀', 'Astronauta 🚀', 'Astronaut 🚀'], look: ['homme5', '#A06B42', '#120C0A', '#F2F2EA', 'court', []],
            posts: [['helico', ['Aujourd’hui, je vole bas', 'Flying low today', 'Hoje eu voo baixo', 'Heute flieg ich niedrig']], ['agra', ['Vu d’en haut, c’est encore plus beau', 'Even prettier from above', 'De cima é mais lindo ainda', 'Von oben noch schöner']], ['gym', ['L’espace, ça se prépare', 'Space takes training', 'O espaço exige treino', 'Fürs All muss man trainieren']]] },
        rocco: { n: 'Rocco Tornade', f: '🇧🇷', s: 'm', abo: 11e7, seuil: 25e6, job: ['Footballeur ⚽', 'Footballer ⚽', 'Jogador ⚽', 'Fußballer ⚽'], look: ['homme3', '#845734', '#120C0A', '#FFB81C', 'crete', []],
            posts: [['coupe', ['On l’a fait !!! 🏆', 'We did it!!! 🏆', 'É campeão!!! 🏆', 'Geschafft!!! 🏆']], ['foot', ['Entraînement, même le dimanche', 'Training, even on Sunday', 'Treino até no domingo', 'Training, auch am Sonntag']], ['cabriolet', ['Maman conduit mieux que moi', 'Mum drives better than me', 'Mamãe dirige melhor que eu', 'Mama fährt besser als ich']]] },
        mei: { n: 'Mei Panorama', f: '🇨🇳', s: 'f', abo: 16e7, seuil: 5e7, job: ['Actrice 🎬', 'Actress 🎬', 'Atriz 🎬', 'Schauspielerin 🎬'], look: ['femme1', '#E2B488', '#120C0A', '#8C1F2E', 'chignon', []],
            posts: [['cinema', ['37 prises pour dire « bonjour »', '37 takes to say “hello”', '37 tomadas pra dizer “oi”', '37 Takes für ein „Hallo“']], ['pekin', ['Dernier jour de tournage', 'Last day of filming', 'Último dia de gravação', 'Letzter Drehtag']], ['newyork', ['Avant-première ce soir !', 'Premiere tonight!', 'Pré-estreia hoje!', 'Heute Abend Premiere!']]] },
        naia: { n: 'Naïa Soleil', f: '🇳🇬', s: 'f', abo: 24e7, seuil: 1e8, job: ['Reine de la musique 👑', 'Queen of music 👑', 'Rainha da música 👑', 'Königin der Musik 👑'], look: ['femme2', '#54331E', '#120C0A', '#FFB81C', 'tresses', ['couronne']],
            posts: [['scene', ['80 000 voix. Une seule chanson.', '80,000 voices. One song.', '80 mil vozes. Uma canção.', '80.000 Stimmen. Ein Lied.']], ['studio', ['Le prochain album me fait peur (en bien)', 'The next album scares me (in a good way)', 'O próximo disco me dá medo (do bom)', 'Das nächste Album macht mir Angst (gute)']], ['plage', ['Un jour de repos par an, ça compte', 'One day off a year counts', 'Uma folga por ano, vale', 'Ein freier Tag im Jahr zählt']]] }
    };

    // ───────── CE QUE LES GENS PUBLIENT ─────────
    const TOUS = [
        ['repas', ['J’ai repris du dessert. Deux fois.', 'I had dessert. Twice.', 'Repeti a sobremesa. Duas vezes.', 'Nachtisch. Zweimal.']], ['plage', ['Journée plage, zéro souci', 'Beach day, zero worries', 'Dia de praia, zero problema', 'Strandtag, null Sorgen']],
        ['foot', ['On a gagné 12 à 11 !', 'We won 12 to 11!', 'Ganhamos de 12 a 11!', 'Wir haben 12 zu 11 gewonnen!']], ['chien', ['Il a mangé ma chaussure gauche', 'He ate my left shoe', 'Ele comeu meu sapato esquerdo', 'Er hat meinen linken Schuh gefressen']],
        ['gateau', ['Un an de plus, une part de plus', 'One more year, one more slice', 'Mais um ano, mais uma fatia', 'Ein Jahr mehr, ein Stück mehr']], ['livre', ['Sieste sportive', 'Competitive napping', 'Soneca olímpica', 'Leistungsschlaf']],
        ['fete', ['Qui monte avec moi ?', 'Who rides with me?', 'Quem vai comigo?', 'Wer fährt mit?']], ['gym', ['Demain, j’aurai mal partout', 'Tomorrow everything will hurt', 'Amanhã vai doer tudo', 'Morgen tut alles weh']],
        ['cheval', ['Il m’a choisi. Pas l’inverse.', 'He chose me. Not the other way.', 'Ele me escolheu.', 'Er hat mich ausgesucht.']], ['mode', ['J’étais venu pour des chaussettes', 'I only came for socks', 'Eu só queria meias', 'Ich wollte nur Socken']],
        ['danse', ['Mes voisins m’adorent (non)', 'My neighbours love me (no)', 'Meus vizinhos me amam (não)', 'Meine Nachbarn lieben mich (nicht)']], ['skate', ['Regarde sans les mains !', 'Look, no hands!', 'Olha, sem as mãos!', 'Schau, freihändig!']],
        ['yoga', ['Zen. Presque.', 'Zen. Almost.', 'Zen. Quase.', 'Zen. Fast.']], ['cafe', ['Travail sérieux (et donut)', 'Serious work (and donut)', 'Trabalho sério (e donut)', 'Ernste Arbeit (und Donut)']],
        ['chat', ['C’est lui, le patron', 'He is the boss', 'Ele é o chefe', 'Er ist der Chef']], ['basket', ['Trois points, je le jure', 'Three points, I swear', 'Três pontos, juro', 'Drei Punkte, ich schwör’s']], ['surf', ['La vague a gagné', 'The wave won', 'A onda ganhou', 'Die Welle hat gewonnen']], ['chateau', ['L’enfance, ça se défend', 'Never too old for this', 'Nunca é tarde demais', 'Dafür ist man nie zu alt']]
    ];
    const ARTISTES = [
        ['scene', ['Le trône est à moi', 'The throne is mine', 'O trono é meu', 'Der Thron gehört mir']], ['studio', ['Mon nouveau son arrive, préparez-vous', 'My new song is coming, get ready', 'Minha música nova vem aí', 'Mein neuer Song kommt, macht euch bereit']],
        ['danse', ['Je répète pendant que vous dormez', 'I rehearse while you sleep', 'Eu ensaio enquanto vocês dormem', 'Ich probe, während ihr schlaft']], ['guitare', ['Même la rue connaît mes paroles', 'Even the street knows my lyrics', 'Até a rua sabe minhas letras', 'Sogar die Straße kennt meine Texte']],
        ['dj', ['Concert complet hier soir !', 'Sold-out show last night!', 'Show lotado ontem!', 'Gestern ausverkauft!']], ['moto', ['Toujours une longueur d’avance', 'Always one step ahead', 'Sempre um passo à frente', 'Immer einen Schritt voraus']]
    ];
    // Où tu peux poser : [plateau, icône, fans qu'il faut]
    const LIEUX = [['scene', '🎤', 0], ['danse', '💃', 0], ['studio', '🎹', 0], ['repas', '🍔', 0], ['mode', '👗', 0], ['plage', '🏖️', 0], ['chien', '🐶', 0], ['foot', '⚽', 0], ['gym', '🏋️', 0], ['fete', '🎡', 500], ['moto', '🏍️', 5e3], ['cabriolet', '🏎️', 5e4], ['limousine', '🌃', 25e4], ['montgolfiere', '🎈', 1e6], ['helico', '🚁', 5e6], ['avion', '✈️', 2e7]];

    // ───────── QUI EST QUI ─────────
    const F_ = ['nina', 'lola', 'aya', 'zoe', 'mimi', 'kenza', 'sofia', 'yuki', 'ines', 'tessa', 'bintou', 'clara', 'jade', 'mila', 'noor', 'emma'], M_ = ['max', 'leo', 'sam', 'kofi', 'hugo', 'enzo', 'ravi', 'tao', 'milo', 'yan', 'idris', 'noah', 'theo', 'diego', 'ben', 'issa'];
    const SUITE = ['_vibes', '.star', '2000', '_music', '.dance', '_flow', '.beat', '_fan', 'zic', '.cool', '_solo', '77', '.love', '_top', '_magic', 'boom'];
    const MONDE = ['#3E2415', '#6B4428', '#A06B42', '#C9935F', '#E2B488', '#ECC6A0'], VET = ['#E23B2E', '#FFB81C', '#12804F', '#1767B3', '#8A5BD6', '#E86AA6', '#17A2A2', '#F2F2EA', '#F77F00'];
    const abonne = n => { const s = h('s' + n) % 2 ? 'f' : 'm', l = s === 'f' ? F_ : M_; return { s, n: l[h('n' + n) % 16] + SUITE[h('x' + n) % 16] }; };
    const etoile = q => q.startsWith('s:') ? STARS[q.slice(2)] : null;
    // Les comptes d'infos : ils racontent ce qui se passe
    const MEDIAS = {
        potins: { n: 'Kiwi Potins', abo: 31e5, job: ['Les potins gentils 🥝', 'Friendly gossip 🥝', 'Fofocas do bem 🥝', 'Netter Klatsch 🥝'], look: ['femme6', '#C9935F', '#C0263A', '#2E9E5B', 'puffs', ['lunettesfete']] },
        radio: { n: 'Radio Vibz', abo: 74e5, job: ['La musique, tout de suite 📻', 'Music, right now 📻', 'Música, agora mesmo 📻', 'Musik, sofort 📻'], look: ['homme2', '#845734', '#120C0A', '#1767B3', 'locks', ['casque']] },
        clash: { n: 'Top Clash', abo: 52e5, job: ['Tous les clashs, zéro méchanceté 🥊', 'All the clashes, zero meanness 🥊', 'Todos os duelos, zero maldade 🥊', 'Alle Clashs, null Gemeinheit 🥊'], look: ['homme6', '#E2B488', '#8A5BD6', '#F77F00', 'crete', []] }
    };
    const media = q => q.startsWith('m:') ? MEDIAS[q.slice(2)] : null;
    const nom = q => etoile(q) || media(q) ? (etoile(q) || media(q)).n : abonne(q.slice(2)).n;
    function spec(q) {
        const e = etoile(q) || media(q) && Object.assign({ s: q === 'm:potins' ? 'f' : 'm' }, media(q));
        if (e) { const [m, peau, chev, haut, cheveux, porte, tenue] = e.look, w = tenue && Modes.MONDE.find(x => x.id === tenue); return { ...(w ? Modes.look(w, e.s) : {}), ...(w ? {} : { m, haut }), peau, chev, sexe: e.s, h: e.s === 'f' ? 1.7 : 1.8, porte, visage: Object.assign(Visage.auHasard(e.s, h(q) % 900), { peau, chev, cheveux, barbe: q === 's:sava' ? 'courte' : q === 's:momo' ? 'moustache' : 'aucune', bouche: 'rire' }) }; }
        if (q === 'moi') return specJoueur(S().profil);
        if (q === 'fan') q = 'f:0';
        if (!q.startsWith('f:')) return Monde.specDe(q);
        const n = q.slice(2), a = abonne(n), v = Visage.auHasard(a.s, h('v' + n) % 5000);
        if (h('m' + n) % 5 < 2) v.peau = MONDE[h('p' + n) % 6];
        return { m: (a.s === 'f' ? 'femme' : 'homme') + (1 + h('c' + n) % (a.s === 'f' ? 6 : 7)), peau: v.peau, chev: v.chev, haut: VET[h('h' + n) % 9], sexe: a.s, visage: v, h: a.s === 'f' ? 1.68 : 1.77 };
    }
    const parRang = () => Object.keys(STARS).sort((a, b) => STARS[a].seuil - STARS[b].seuil).map(k => 's:' + k);
    const celebre = q => /^[sr]:/.test(q || ''), ami = q => /^g\d/.test(q) ? Monde.contacts()[+q.slice(1)] : null;
    const E = () => { const t = T(); t.suivis = t.suivis || {}; t.stars = t.stars || {}; t.notes = t.notes || []; t.abo = t.abo || []; t.st = t.st || []; t.nab = t.nab || 0; return t; };
    const lien = q => E().stars[q] = E().stars[q] || { l: 0, f: 0 };
    const seuil = q => etoile(q) ? etoile(q).seuil : Math.max(100, Math.round(Artistes.fans(q) / 30));
    const suivi = q => { const v = E().suivis[q]; return v !== undefined ? !!v : ['fam', 'amour', 'manager'].includes(q) || !!(ami(q) && ami(q).ami > 0); };
    const meSuit = q => celebre(q) ? !!(E().stars[q] || {}).f : ami(q) ? ami(q).ami >= 15 : !media(q) && (q.startsWith('f:') || q !== 'moi');
    const starsQuiSuivent = () => Object.keys(E().stars).filter(q => E().stars[q].f && X.nom(q));
    const amisQuiSuivent = () => Monde.contacts().map((c, i) => 'g' + i).filter(meSuit);
    const mesAbonnes = () => p().fans + 1 + amisQuiSuivent().length + starsQuiSuivent().length;
    const mesSuivis = () => { const l = new Set(Object.keys(E().suivis)); Monde.contacts().forEach((c, i) => l.add('g' + i)); ['fam', 'amour', 'manager'].forEach(q => X.nom(q) && l.add(q)); return [...l].filter(q => suivi(q) && X.nom(q)); };
    const abonnesDe = q => etoile(q) || media(q) ? (etoile(q) || media(q)).abo : q === 'moi' ? mesAbonnes() : q.startsWith('r:') ? Artistes.fans(q) : 20 + h(q) % 400;
    const badge = q => (Artistes.fiche(q) || {}).vrai ? '<i class="t-ok vrai">🎮</i>' : etoile(q) || media(q) || (q === 'moi' && p().fans >= 1e4) ? '<i class="t-ok">✓</i>' : '';
    const bio = q => media(q) ? L(...media(q).job) : etoile(q) ? `${etoile(q).f} ${L(...etoile(q).job)}` : q === 'moi' ? `🎤 ${L('Artiste', 'Artist', 'Artista', 'Künstler:in')}` : q.startsWith('r:') ? Artistes.metier(q) : ami(q) ? `👥 ${Math.round(ami(q).ami)} %` : q.startsWith('f:') ? `🎵 ${L('Fan de toi', 'Your fan', 'Seu fã', 'Fan von dir')}` : '❤️';

    // ───────── IMAGES ─────────
    // Un cadre vide, rempli par la 3D quand il arrive à l'écran
    const image = (sc, q, o = {}) => { const P = PLATEAUX[sc] ? sc : 'scene', film = PLATEAUX[P].vid && !o.fixe; return `<div class="t-photo t-cliche" data-sc="${P}" data-q="${proteger(q)}" data-av="${proteger(o.avec || '')}" data-n="${film ? o.grand ? 8 : 12 : 1}" style="filter:${o.filtre || 'none'}">${PLATEAUX[P].vid && o.fixe ? '<b>▶</b>' : ''}</div>`; };
    function remplir(e) {
        const d = e.dataset, qui = [spec(d.q)]; if (d.av) qui.push(spec(d.av));
        Stage3D.cliche(d.sc, qui, +d.n, () => e.isConnected && X.ouvert()).then(u => { if (!e.isConnected) return; if (!u) { e.essais = (e.essais || 0) + 1; if (e.essais < 3) remplir(e); return; } e.classList.toggle('film', d.n > 1); e.classList.toggle('huit', d.n === '8'); e.style.backgroundImage = `url(${u})`; e.classList.add('pret'); });
    }
    let oeil = null;
    function developper(zone) {
        if (oeil) oeil.disconnect();
        const l = zone.querySelectorAll('.t-cliche'); if (!l.length) return;
        oeil = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { oeil.unobserve(e.target); remplir(e.target); } }), { root: zone, rootMargin: '160px' });
        l.forEach(e => oeil.observe(e));
    }

    // ───────── SUIVRE ─────────
    const bouton = q => q === 'moi' ? '' : `<button class="t-suivre ${suivi(q) ? 'oui' : ''}" onclick="Reseau.suivre('${proteger(q)}')">${suivi(q) ? '✓ ' + L('Suivi', 'Following', 'Seguindo', 'Gefolgt') : '＋ ' + L('Suivre', 'Follow', 'Seguir', 'Folgen')}</button>`;
    function suivre(q) {
        const t = E(), avant = suivi(q); t.suivis[q] = avant ? 0 : 1; if (!avant && window.EnLigne) EnLigne.suivi(q);
        if (!avant && q.startsWith('f:') && !(t.payes || []).includes(q) && (t.retours || 0) < R.retoursPayes) { t.retours = (t.retours || 0) + 1; t.payes = [...(t.payes || []), q].slice(-60); X.gagner({ fans: .15, moral: 1 }); }
        else if (!avant && celebre(q)) { lien(q).l = Math.max(lien(q).l, 5); X.son(880, .1); verifier(q); }
        sauver(); X.redessiner();
    }
    // Aimer, commenter et réagir rapproche d'une star. À la fin, elle te suit.
    function lier(q, n) { const s = lien(q); s.l = Math.max(0, Math.min(100, s.l + n)); setTimeout(() => verifier(q), 900); return `🌟${n > 0 ? '+' : '−'}${Math.abs(n)}`; }
    function verifier(q) {
        const s = lien(q); if (s.f || !suivi(q) || s.l < R.lienStar || p().fans < seuil(q)) return;
        s.f = 1; note(q, '🌟', ['te suit !', 'follows you!', 'segue você!', 'folgt dir!']);
        triggerConfetti(); X.son(660, .15); X.son(880, .15, .12); X.son(1320, .3, .24);
        X.gagner({ fans: etoile(q) ? 2 : .6, buzz: etoile(q) ? 5 : 2, moral: 8 });
        notify(`🌟 ${X.nom(q)} ${L('te suit !', 'follows you!', 'segue você!', 'folgt dir!')}`, 'success');
        if (etoile(q)) setTimeout(() => X.recevoir(q, 'etoile'), 2500);
        if (X.ouvert()) X.redessiner();
    }
    const note = (q, ic, t) => { const l = E().notes; l.unshift({ q, ic, t, j: Temps.jour() }); l.length = Math.min(l.length, 40); };
    const nouvelles = () => (T().notes || []).filter(n => !n.v).length;
    function abonner(n) { const t = E(); for (let i = 0; i < n; i++) { const k = ++t.nab; t.abo.unshift({ n: k, j: Temps.jour() }); note('f:' + k, '👤', ['te suit', 'follows you', 'segue você', 'folgt dir']); } t.abo.length = Math.min(t.abo.length, 40); }
    // Ceux qui commentent : tes abonnés, d'abord ceux que tu suis
    function public_(n) { const t = E(), l = melange(t.abo.map(a => 'f:' + a.n)).sort((a, b) => (t.suivis[b] || 0) - (t.suivis[a] || 0)); while (l.length < n) { const q = 'f:' + (1 + Math.floor(Math.random() * 900)); if (!l.includes(q)) l.push(q); } return l.slice(0, n); }

    // Un ami, et parfois une star, commentent aussi
    function proches(l) { const a = au(amisQuiSuivent()), s = au(starsQuiSuivent()); if (a) l[0] = a; if (s && l.length > 2 && Math.random() < .4) l[2] = s; return l; }

    // ───────── CHAQUE JOUR ─────────
    function matin(dans) {
        Artistes.matin(); const t = E(), amis = melange(Monde.contacts().map((c, i) => 'g' + i).filter(suivi)), stars = parRang(), out = [];
        t.retours = 0;
        const pub = (q, a, b) => { if (!q) return; const [sc, txt] = au(galerie(q)); out.push({ qui: q, t: dans(a, b), sc, txt, cible: Math.round(abonnesDe(q) * (.02 + Math.random() * .06)) + 4, avec: '' }); };
        const suivies = melange(stars.filter(suivi)), prochaine = stars.filter(q => !suivi(q));
        pub(amis[0] || 'g0', -200, -20); pub(amis[1], 160, 420);
        suivies.slice(0, 6).forEach((q, i) => pub(q, i * 110 - 90, i * 120 - 20)); pub(amis[2], 40, 300); if (prochaine.length) pub(suivies.length < 2 ? prochaine[0] : au(prochaine), suivies.length ? 0 : -400, suivies.length ? 200 : -210);
        if (!t.fil.length) { pub('s:kira', -700, -420); pub('s:naia', -60, -5); }
        pub('r:' + (au(Clash.adversaires().slice(-6)) || {}).name, 60, 320);
        melange(Object.keys(t.suivis).filter(q => q.startsWith('r:') && t.suivis[q])).slice(0, 3).forEach((q, i) => pub(q, i * 150, 200 + i * 200));
        melange(Object.keys(t.suivis).filter(q => q.startsWith('f:') && t.suivis[q])).slice(0, 2).forEach(q => pub(q, 60, 500));
        // Des inconnus, et des fans qui parlent de toi
        [0, 1].forEach(i => pub('f:' + (1 + Math.floor(Math.random() * 900)), i * 200, 200 + i * 300));
        public_(2).forEach((q, i) => { pub(q, i * 260 - 60, 120 + i * 300); const [sc, txt] = Social.hommage(); Object.assign(out[out.length - 1], { sc, txt }); });
        // Deux sondages et le défi du jour
        melange(out.filter(x => !x.qui.startsWith('r:'))).slice(0, 2).forEach(x => { x.so = Math.floor(Math.random() * Social.SONDAGES.length); x.txt = ['Votez !', 'Vote!', 'Votem!', 'Stimmt ab!']; });
        const [sc, txt] = Social.defiJour(); pub(au(suivies.length ? suivies : prochaine), -120, 60); Object.assign(out[out.length - 1], { sc, txt, d: S().tours || 0 });
        // Stories du jour
        t.st = [...suivies.slice(0, 8), ...amis.slice(0, 4), ...t.abo.slice(0, 2).map(a => 'f:' + a.n), ...(suivies.length < 3 ? prochaine.slice(0, 3 - suivies.length) : [])].map(q => { const [sc, txt] = galerie(q)[(S().tours + h(q)) % 5]; return { qui: q, sc, txt }; });
        abonner(p().fans < 30 ? 1 : Math.min(7, 2 + Math.floor(Math.log10(p().fans + 1) / 1.5)));
        // Une star qui te suit fait parler de toi
        const fan = au(starsQuiSuivent()), dernier = t.fil.filter(x => x.qui === 'moi').pop();
        if (fan && dernier && S().tours - (t.jaime || 0) >= 2) { t.jaime = S().tours; note(fan, '❤️', ['a aimé ta photo', 'liked your photo', 'curtiu sua foto', 'gefällt dein Foto']); X.gagner({ fans: .5 }); }
        return out;
    }
    const messageStar = () => au(starsQuiSuivent().filter(etoile));

    // Neuf photos par personne, toujours les mêmes
    function galerie(q) {
        const e = etoile(q), base = e ? e.posts : q.startsWith('r:') ? ARTISTES : [], l = [...base], n = h(q);
        for (let i = 0; l.length < 9; i++) { const x = TOUS[(n + i * 5) % TOUS.length]; if (!l.some(y => y[0] === x[0])) l.push(x); }
        return l;
    }
    function trouver(cle) { return T().fil.find(x => (x.cle || 't' + x.t) === cle); }
    function voir(q, k) {
        const cle = q + '#' + k;
        if (!trouver(cle)) { const [sc, txt] = galerie(q)[k]; T().fil.push({ qui: q, cle, h: 1, t: X.now() - 1500 * (k + 1) - h(cle) % 900, sc, txt, cible: Math.round(abonnesDe(q) * (.03 + h(cle) % 50 / 1000)) + 5 }); }
        X.va('voir', cle);
    }

    // ───────── LES ÉCRANS ─────────
    const nav = on => `<nav class="t-nav">${[['vibz', '🏠', L('Fil', 'Feed', 'Feed', 'Feed')], ['chercher', '🔍', L('Découvrir', 'Discover', 'Descobrir', 'Entdecken')], ['nouveau', '➕', L('Créer', 'Create', 'Criar', 'Erstellen')], ['clips', '🎬', L('Clips', 'Clips', 'Clipes', 'Clips')], ['profil', '👤', L('Mon profil', 'My profile', 'Meu perfil', 'Mein Profil')]].map(([e, ic, n]) => `<button class="${e === on ? 'is-on' : ''}" onclick="Telephone.va('${e}'${e === 'profil' ? `,'moi'` : ''})" aria-label="${n}">${ic}</button>`).join('')}</nav>`;
    const suggestions = () => {
        const l = parRang().filter(q => !suivi(q)).slice(0, 8); if (!l.length) return '';
        return `<h4 class="t-sous">🌟 ${L('Stars à suivre', 'Stars to follow', 'Estrelas para seguir', 'Stars zum Folgen')}</h4><div class="t-bande">${l.map(q => `<div class="t-carteq"><button onclick="Telephone.va('profil','${q}')">${X.tete(q)}<b>${X.nom(q)}${badge(q)}</b><small>${bio(q)}</small><small>${nbCourt(abonnesDe(q))} 👤</small></button>${bouton(q)}</div>`).join('')}</div>`;
    };
    const stories = () => {
        const t = E(), moi = t.st.findIndex(x => x.qui === 'moi');
        return `<div class="t-stories"><button onclick="${moi < 0 ? 'Reseau.maStory()' : `Telephone.va('story',${moi})`}" class="${moi < 0 ? 'vu' : ''}">${X.tete('moi')}${moi < 0 ? '<u>＋</u>' : ''}<small>${L('Ma story', 'My story', 'Meu story', 'Meine Story')}</small></button>${t.st.map((x, i) => x.qui === 'moi' ? '' : `<button class="${x.vu ? 'vu' : ''}" onclick="Telephone.va('story',${i})">${X.tete(x.qui)}<small>${proteger(X.nom(x.qui).split(' ')[0])}</small></button>`).join('')}</div>`;
    };
    X.ECRANS.vibz = () => {
        const l = X.parus(), sug = suggestions(), i = mesSuivis().some(etoile) ? 2 : 0, posts = l.map(X.post);
        if (sug) posts.splice(Math.min(i, posts.length), 0, sug);
        X.ecran(`📸 Vibz <button class="t-direct" onclick="Telephone.va('direct')">🔴 ${L('Direct', 'Live', 'Ao vivo', 'Live')}</button>`, `${stories()}${Buzz.bandeau()}<p class="t-tend">🔥 ${L('Tendance du jour', 'Trending today', 'Em alta hoje', 'Heute im Trend')} : <b>${X.tendance()}</b></p>${posts.join('')}${nav('vibz')}`, 'vibz');
        X.badge(); sauver();
    };
    X.ECRANS.chercher = () => {
        const j = S().tours || 0, rivaux = Clash.adversaires().slice(-3).map(r => 'r:' + r.name), qs = [...Object.keys(STARS).map(k => 's:' + k), ...rivaux, 'f:' + (j * 7 + 3), 'f:' + (j * 7 + 5)];
        const cases = qs.map((q, i) => [q, (h(q, j) + i) % (etoile(q) ? 3 : 9)]).sort((a, b) => h(a[0], j) - h(b[0], j)).slice(0, 15);
        X.ecran(`🔍 ${L('Découvrir', 'Discover', 'Descobrir', 'Entdecken')}`, `${Artistes.page(`<button class="t-versartistes" onclick="Telephone.va('artistes')">🏆 <b>${L('Tous les artistes', 'All artists', 'Todos os artistas', 'Alle Musikstars')}</b> ›</button>${Vibz.explorer()}${suggestions()}<div class="t-grille">${cases.map(([q, k]) => `<button onclick="Reseau.voir('${proteger(q)}',${k})" aria-label="${proteger(X.nom(q))}">${image(galerie(q)[k][0], q, { fixe: 1 })}</button>`).join('')}</div>`)}${nav('chercher')}`, 'vibz');
    };
    X.ECRANS.voir = cle => { const x = trouver(cle); if (!x) return X.va('vibz'); X.ecran(proteger(X.nom(x.qui)), X.post(x) + nav(''), 'vibz'); };
    X.ECRANS.profil = q => {
        const moi = q === 'moi', miens = X.parus().filter(x => x.qui === 'moi'), c = celebre(q), s = c && lien(q), g = moi ? [] : galerie(q);
        const nb = [[moi ? miens.length : 9 + h(q) % 300, L('photos', 'posts', 'fotos', 'Fotos'), ''], [nbCourt(abonnesDe(q)), L('abonnés', 'followers', 'seguidores', 'Follower'), moi ? 'abonnes' : ''], [moi ? mesSuivis().length : 12 + h(q, 3) % 250, L('suivis', 'following', 'seguindo', 'gefolgt'), moi ? 'suivis' : '']];
        const but = (ic, a, b, t) => `<div class="t-but"><span>${ic}</span><div><i style="width:${Math.min(100, a / b * 100)}%"></i></div><b>${t}</b></div>`;
        const pasEncore = c && !s.f && !(Artistes.fiche(q) || {}).vrai ? `<div class="t-objectif"><b>${L('Pour être suivi en retour', 'To get a follow back', 'Para ser seguido de volta', 'Damit du zurückverfolgt wirst')}</b>${but('⭐', p().fans, seuil(q), `${nbCourt(p().fans)}/${nbCourt(seuil(q))}`)}${but('❤️', s.l, R.lienStar, `${Math.min(s.l, R.lienStar)}/${R.lienStar}`)}<small>${L('Suis, aime et commente ses photos.', 'Follow, like and comment.', 'Siga, curta e comente.', 'Folgen, liken und kommentieren.')}</small></div>` : '';
        const duo = c && s.f, attente = Math.max(0, R.joursDuo - (S().tours - (E().duo ?? -99)));
        X.ecran('', `<div class="t-haut">${X.tete(q)}<div>${nb.map(([n, t, e]) => `<button ${e ? `onclick="Telephone.va('${e}')"` : 'disabled'}><b>${n}</b>${t}</button>`).join('')}</div></div>
            <h3 class="t-nomp">${proteger(X.nom(q))}${badge(q)}</h3><p class="t-bio">${bio(q)}${!moi && meSuit(q) ? ` · <em>${L('te suit', 'follows you', 'segue você', 'folgt dir')}</em>` : ''}</p>
            <div class="t-duo">${moi ? `<button class="btn" onclick="Telephone.va('publier')">＋ ${L('Publier', 'Post', 'Postar', 'Posten')}</button>` : bouton(q)}${!moi && !(window.EnLigne && EnLigne.vrai(q)) && (meSuit(q) || T().conv[q]) ? `<button class="t-suivre oui" onclick="Telephone.va('conv','${proteger(q)}')">💬 ${L('Message', 'Message', 'Mensagem', 'Nachricht')}</button>` : ''}</div>
            ${duo ? `<button class="btn large" ${attente ? 'disabled' : ''} onclick="Reseau.duo('${q}')">🤳 ${L('Photo ensemble', 'Photo together', 'Foto juntos', 'Foto zusammen')} ${attente ? `⏳ ${attente} ${L('j', 'd', 'd', 'T.')}` : '−10⚡'}</button>` : ''}${pasEncore}${Artistes.bloc(q)}${Vibz.profil(q)}
            <div class="t-grille">${moi ? miens.map(x => `<button onclick="Telephone.va('voir','${x.cle || 't' + x.t}')" aria-label="Photo">${x.img ? `<img src="${x.img}" alt="">` : image(x.sc, 'moi', { avec: x.avec, fixe: 1 })}</button>`).join('') || `<p class="t-rien">${L('Publie ta première photo !', 'Post your first photo!', 'Poste sua primeira foto!', 'Poste dein erstes Foto!')}</p>` : g.map((x, k) => `<button onclick="Reseau.voir('${proteger(q)}',${k})" aria-label="Photo ${k + 1}">${image(x[0], q, { fixe: 1 })}</button>`).join('')}</div>${nav(moi ? 'profil' : '')}`, 'vibz');
    };
    const ligne = q => `<div>${`<button class="t-qui" onclick="Telephone.va('profil','${proteger(q)}')">${X.tete(q)}<span><b>${proteger(X.nom(q))}${badge(q)}</b><small>${bio(q)}</small></span></button>`}${bouton(q)}</div>`;
    X.ECRANS.abonnes = () => {
        const l = [...starsQuiSuivent(), ...amisQuiSuivent(), 'fam', ...E().abo.slice(0, 24).map(a => 'f:' + a.n)], autres = mesAbonnes() - l.length;
        X.ecran(`👤 ${nbCourt(mesAbonnes())} ${L('abonnés', 'followers', 'seguidores', 'Follower')}`, `<div class="t-liste">${l.map(ligne).join('')}</div>${autres > 0 ? `<p class="t-rien">+ ${nbCourt(autres)} ${L('autres', 'more', 'outros', 'weitere')}</p>` : ''}${nav('profil')}`, 'vibz');
    };
    X.ECRANS.suivis = () => X.ecran(L('Suivis', 'Following', 'Seguindo', 'Gefolgt'), `<div class="t-liste">${mesSuivis().sort((a, b) => !!etoile(b) - !!etoile(a)).slice(0, 40).map(ligne).join('')}</div>${suggestions()}${nav('profil')}`, 'vibz');
    X.ECRANS.notes = () => {
        const l = E().notes;
        X.ecran(`🔔 ${L('Notifications', 'Notifications', 'Notificações', 'Mitteilungen')}`, `<div class="t-liste">${l.filter(n => X.nom(n.q)).map(n => `<div class="${n.v ? '' : 'is-on'}"><button class="t-qui" onclick="Telephone.va('profil','${proteger(n.q)}')">${X.tete(n.q)}<span><b>${proteger(X.nom(n.q))}${badge(n.q)}</b><small>${n.ic} ${L(...n.t)}</small></span></button>${n.q.startsWith('f:') ? bouton(n.q) : ''}</div>`).join('') || `<p class="t-rien">${L('Rien pour l’instant.', 'Nothing yet.', 'Nada por enquanto.', 'Noch nichts.')}</p>`}</div>${nav('notes')}`, 'vibz');
        l.forEach(n => n.v = 1); X.badge(); sauver();
    };

    // ───────── STORIES ─────────
    X.ECRANS.story = i => {
        const l = E().st, x = l[i]; if (!x) return X.va('vibz');
        x.vu = 1; const moi = x.qui === 'moi';
        const vues = moi ? public_(4).concat(starsQuiSuivent().slice(0, 2)) : [];
        X.ecran('', `<div class="t-story"><div class="t-traits">${l.map((_, k) => `<i class="${k < i ? 'fait' : k === i ? 'ici' : ''}"></i>`).join('')}</div>
            <header><button class="t-qui" onclick="Telephone.va('profil','${proteger(x.qui)}')">${X.tete(x.qui)}<span><b>${proteger(X.nom(x.qui))}${badge(x.qui)}</b></span></button>${suivi(x.qui) || moi ? '' : bouton(x.qui)}</header>
            <button class="t-suite" onclick="Telephone.va('story',${i + 1})" aria-label="${L('Suivante', 'Next', 'Próxima', 'Nächste')}">${x.img ? `<img class="t-photo" src="${x.img}" alt="">` : image(x.sc, x.sujet || x.qui)}</button>
            <p>${Array.isArray(x.txt) ? L(...x.txt) : proteger(x.txt)}</p><div class="t-reac">${moi ? `<span class="t-vues">${vues.map(X.tete).join('')}<b>👁 ${nbCourt(x.vues)}</b></span>` : x.r ? `<b>${x.r}</b>` : ['❤️', '😂', '🔥', '👏'].map(e => `<button onclick="Reseau.reagir(${i},'${e}')">${e}</button>`).join('')}</div></div>`, 'story');
        const t = setTimeout(() => X.va('story', i + 1), 7000);
        X.enJeu(false, () => clearTimeout(t)); sauver();
    };
    function reagir(i, e) { const x = E().st[i]; if (!x || x.r) return; x.r = e; X.son(700, .1); X.gagner(celebre(x.qui) ? { ami: 4, social: 1 } : { ami: 2, social: 2 }, x.qui); X.va('story', i); }
    function maStory() {
        const t = E(), ph = t.photos[t.photos.length - 1], du = ph && ph.j === S().tours;
        t.st.unshift({ qui: 'moi', img: du ? ph.u : '', sc: au(['danse', 'studio', 'repas', 'chien']), txt: au([['Belle journée à tous !', 'Have a great day!', 'Um ótimo dia pra vocês!', 'Schönen Tag euch allen!'], ['Devinez ce que je prépare…', 'Guess what I am working on…', 'Adivinhem o que vem aí…', 'Ratet mal, was ich vorhabe…']]), vues: Math.round(mesAbonnes() * (.3 + Math.random() * .3)) + 1 });
        X.gagner({ buzz: 1, fans: .2, social: 3 }); X.va('story', 0);
    }

    // ───────── PHOTO AVEC UNE STAR ─────────
    function duo(q) {
        const t = E(); if (!lien(q).f || S().tours - (t.duo ?? -99) < R.joursDuo || !X.depenser(10)) return;
        t.duo = S().tours;
        t.fil.push({ qui: 'moi', avec: q, t: X.now(), sc: au(['duo', 'duodanse', 'amis']), txt: au([[`Avec ${X.nom(q)}, on prépare quelque chose…`, `With ${X.nom(q)}, something is cooking…`, `Com ${X.nom(q)}, vem coisa aí…`, `Mit ${X.nom(q)}: Da kommt was…`], ['Vous avez demandé, on l’a fait !', 'You asked, we did it!', 'Vocês pediram, a gente fez!', 'Ihr wolltet es, hier ist es!']]), cible: Math.round(20 + p().fans * .08), com: X.commentaires(5) });
        abonner(3); triggerConfetti(); X.gagner({ fans: 2, buzz: 6, moral: 5 });
        addNews(`🤳 ${p().name} & ${X.nom(q)}`); X.va('vibz');
    }

    window.Reseau = { TOUS, MEDIAS, suggestions, stories, ligne, nav, lienDe: q => E().stars[q], STARS, LIEUX, nom, spec, celebre, suivi, suivre, lier, badge, bouton, image, developper, nouvelles, parRang, matin, messageStar, abonner, public: public_, proches, voir, reagir, maStory, duo, note, ranger: () => { if (oeil) oeil.disconnect(); } };
})();
