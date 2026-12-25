/**
 * STARLIFE — Zyeuto se remplit tout seul
 * Toute la journée, et aussi pendant ton absence, des artistes, tes amis et des inconnus mettent des vidéos en ligne :
 * musique, danse, concerts, animaux, cuisine, voyages, sport, humour, jeux et style. Leurs vues montent avec le temps.
 * Une vidéo de plus ? Copie une ligne de VIDEOS. Pour une version en ligne : Zyeuto.brancher({ lire }).
 */
window.REGLAGES_ZYEUTO = {
    pause: [9, 24],      // minutes de jeu entre deux nouvelles vidéos
    reel: 45000,         // et au moins une toutes les 45 secondes quand on joue
    memoire: 60,         // vidéos gardées
    absence: 12,         // vidéos au plus pendant une absence
    depart: 16           // vidéos la toute première fois
};

(function () {
    'use strict';
    const R = window.REGLAGES_ZYEUTO, X = window.Telephone, N = window.Reseau, T = X.T, F = window.Buzz.F;
    const p = () => game.player, S = () => Sim.etat(), au = l => l[Math.floor(Math.random() * l.length)], entre = ([a, b]) => a + Math.random() * (b - a);
    // Type : icône, nom, part dans le fil, décors, gestes des gros plans, titres
    const VIDEOS = {
        clip: ['🎵', ['Musique', 'Music', 'Música', 'Musik'], 5, ['dansevue', 'danse', 'studio', 'plage', 'guitare', 'cafe', 'fete', 'scene', 'cinema', 'cabriolet', 'podium', 'paris', 'kyoto', 'limousine', 'helico', 'vague', 'moto'], ['micro', 'afro', 'vague', 'tube'], []],
        danse: ['💃', ['Danse', 'Dance', 'Dança', 'Tanz'], 3, ['danse', 'dansevue', 'vague', 'fete', 'podium'], ['afro', 'tube', 'vague', 'fete'], [
            ['Ce pas m’a pris six semaines', 'This move took me six weeks', 'Esse passo me tomou seis semanas', 'Dieser Schritt hat sechs Wochen gedauert'], ['Danser avec des bottes de pluie', 'Dancing in rain boots', 'Dançando de galochas', 'Tanzen in Gummistiefeln'],
            ['La danse du lundi matin', 'The Monday morning dance', 'A dança da segunda de manhã', 'Der Montagmorgen-Tanz'], ['Mon chat juge ma chorégraphie', 'My cat judges my routine', 'Meu gato julga minha coreografia', 'Meine Katze bewertet meinen Tanz'], ['Apprends ce pas en 20 secondes', 'Learn this move in 20 seconds', 'Aprenda esse passo em 20 segundos', 'Lerne diesen Schritt in 20 Sekunden'], ['Battle contre mon ombre', 'Battle against my shadow', 'Duelo contra minha sombra', 'Battle gegen meinen Schatten']]],
        animaux: ['🐾', ['Animaux', 'Animals', 'Animais', 'Tiere'], 3, ['chien', 'chat', 'cheval', 'elephant', 'perroquet'], ['fete', 'telephone', 'parle'], [
            ['Il ouvre le frigo tout seul', 'He opens the fridge by himself', 'Ele abre a geladeira sozinho', 'Er macht den Kühlschrank selbst auf'], ['Une journée avec mon patron à poils', 'A day with my furry boss', 'Um dia com meu chefe peludo', 'Ein Tag mit meinem pelzigen Chef'],
            ['Je lui ai appris à dire bonjour', 'I taught him to say hello', 'Ensinei ele a dar oi', 'Ich habe ihm Hallosagen beigebracht'], ['Il a volé mon sandwich. Enquête.', 'He stole my sandwich. An investigation.', 'Ele roubou meu sanduíche. Investigação.', 'Er hat mein Sandwich geklaut. Eine Ermittlung.'], ['Bain du dimanche : qui a gagné ?', 'Sunday bath: who won?', 'Banho de domingo: quem ganhou?', 'Sonntagsbad: Wer hat gewonnen?'], ['Il chante mieux que moi', 'He sings better than me', 'Ele canta melhor que eu', 'Er singt besser als ich']]],
        cuisine: ['🍳', ['Cuisine', 'Cooking', 'Cozinha', 'Kochen'], 2, ['cuisine', 'repas', 'gateau', 'cafe'], ['parle', 'fete', 'clavier'], [
            ['Trois ingrédients, un miracle', 'Three ingredients, one miracle', 'Três ingredientes, um milagre', 'Drei Zutaten, ein Wunder'], ['Le gâteau qui penche', 'The leaning cake', 'O bolo torto', 'Der schiefe Kuchen'],
            ['J’ai suivi la recette à l’envers', 'I followed the recipe backwards', 'Segui a receita ao contrário', 'Ich habe das Rezept rückwärts gekocht'], ['La soupe secrète de ma grand-mère', 'My grandma’s secret soup', 'A sopa secreta da minha avó', 'Omas geheime Suppe'], ['Une pizza grande comme une roue', 'A pizza as big as a wheel', 'Uma pizza do tamanho de uma roda', 'Eine Pizza so groß wie ein Rad'], ['Je goûte tout ce qui est vert', 'I taste everything green', 'Provo tudo que é verde', 'Ich probiere alles, was grün ist']]],
        voyage: ['✈️', ['Voyage', 'Travel', 'Viagem', 'Reisen'], 3, ['paris', 'londres', 'kyoto', 'agra', 'newyork', 'pekin', 'siam', 'montgolfiere', 'avion', 'plage', 'surf'], ['fete', 'telephone', 'parle'], [
            ['48 heures ici sans valise', '48 hours here with no suitcase', '48 horas aqui sem mala', '48 Stunden hier ohne Koffer'], ['Je me suis perdu, et c’était mieux', 'I got lost, and it was better', 'Me perdi, e foi melhor assim', 'Verlaufen, und es war besser so'],
            ['Le plus beau lever de soleil', 'The most beautiful sunrise', 'O nascer do sol mais lindo', 'Der schönste Sonnenaufgang'], ['Cinq choses à goûter sur place', 'Five things to taste there', 'Cinco coisas pra provar lá', 'Fünf Dinge, die man dort probieren muss'], ['Visite guidée par un pigeon', 'Guided tour by a pigeon', 'Passeio guiado por um pombo', 'Stadtführung mit einer Taube'], ['Mes chaussures ont vu du pays', 'My shoes have seen the world', 'Meus sapatos rodaram o mundo', 'Meine Schuhe haben die Welt gesehen']]],
        sport: ['⚽', ['Sport', 'Sport', 'Esporte', 'Sport'], 2, ['foot', 'basket', 'gym', 'yoga', 'surf', 'skate', 'coupe'], ['fete', 'course', 'telephone'], [
            ['Cent essais pour un seul but', 'A hundred tries for one goal', 'Cem tentativas para um gol', 'Hundert Versuche für ein Tor'], ['Sept jours de sport : le bilan', 'Seven days of exercise: the results', 'Sete dias de treino: o resultado', 'Sieben Tage Sport: das Ergebnis'],
            ['Mon coach a neuf ans', 'My coach is nine years old', 'Meu treinador tem nove anos', 'Mein Trainer ist neun Jahre alt'], ['Le tir que personne n’a filmé, sauf moi', 'The shot nobody filmed, except me', 'O lance que ninguém filmou, só eu', 'Der Wurf, den niemand gefilmt hat, außer mir'], ['Échauffement pour les gens pressés', 'Warm-up for busy people', 'Aquecimento para quem tem pressa', 'Aufwärmen für Eilige'], ['On a perdu, mais quelle ambiance', 'We lost, but what a vibe', 'Perdemos, mas que clima', 'Verloren, aber was für eine Stimmung']]],
        rire: ['😂', ['Humour', 'Comedy', 'Humor', 'Comedy'], 3, ['cafe', 'livre', 'dansevue', 'gamer', 'cuisine', 'mode', 'chateau', 'cinema'], ['parle', 'fete', 'telephone'], [
            ['Quand le wifi revient', 'When the wifi comes back', 'Quando o wi-fi volta', 'Wenn das WLAN zurückkommt'], ['Les types de voisins', 'Types of neighbours', 'Tipos de vizinhos', 'Arten von Nachbarn'],
            ['J’ai commandé une chaise. Taille poupée.', 'I ordered a chair. Doll size.', 'Pedi uma cadeira. Tamanho boneca.', 'Ich habe einen Stuhl bestellt. Puppengröße.'], ['Ma mère découvre les vocaux', 'My mum discovers voice messages', 'Minha mãe descobre os áudios', 'Meine Mutter entdeckt Sprachnachrichten'], ['Je réponds au téléphone comme en 1850', 'I answer the phone like it’s 1850', 'Atendo o telefone como em 1850', 'Ich gehe ans Telefon wie 1850'], ['Le réveil, un film d’horreur', 'The alarm clock, a horror film', 'O despertador, um filme de terror', 'Der Wecker, ein Horrorfilm']]],
        jeux: ['🎮', ['Jeux', 'Gaming', 'Games', 'Gaming'], 2, ['gamer'], ['fete', 'parle', 'telephone'], [
            ['J’ai fini le jeu sans sauter', 'I beat the game without jumping', 'Zerei o jogo sem pular', 'Spiel geschafft, ohne zu springen'], ['Mon petit frère m’a battu. Encore.', 'My little brother beat me. Again.', 'Meu irmãozinho me venceu. De novo.', 'Mein kleiner Bruder hat gewonnen. Wieder.'],
            ['Je construis une maison en fromage', 'I’m building a house of cheese', 'Construindo uma casa de queijo', 'Ich baue ein Haus aus Käse'], ['Record du monde (de mon salon)', 'World record (in my living room)', 'Recorde mundial (da minha sala)', 'Weltrekord (in meinem Wohnzimmer)'], ['Je joue avec les pieds', 'Playing with my feet', 'Jogando com os pés', 'Ich spiele mit den Füßen'], ['Le boss final avait un nom gentil', 'The final boss had a sweet name', 'O chefão final tinha um nome fofo', 'Der Endboss hatte einen netten Namen']]],
        style: ['👗', ['Style', 'Style', 'Estilo', 'Style'], 2, ['mode', 'podium', 'limousine', 'dansevue'], ['tube', 'telephone', 'fete'], [
            ['Une tenue, sept jours', 'One outfit, seven days', 'Um look, sete dias', 'Ein Outfit, sieben Tage'], ['J’ai laissé mon oncle m’habiller', 'I let my uncle dress me', 'Deixei meu tio me vestir', 'Mein Onkel hat mich angezogen'],
            ['Des chaussettes dépareillées, exprès', 'Mismatched socks, on purpose', 'Meias trocadas, de propósito', 'Verschiedene Socken, mit Absicht'], ['Le chapeau de trop', 'One hat too many', 'Um chapéu a mais', 'Ein Hut zu viel'], ['Coiffure en deux minutes chrono', 'Hairdo in two minutes flat', 'Penteado em dois minutos', 'Frisur in genau zwei Minuten'], ['Tout en jaune pendant une semaine', 'All yellow for a week', 'Tudo amarelo por uma semana', 'Eine Woche lang nur Gelb']]],
        // Des vidéos qui parlent de toi, quand on commence à te connaître
        toi: ['⭐', ['Sur toi', 'About you', 'Sobre você', 'Über dich'], 2, ['guitare', 'danse', 'gamer', 'studio', 'cafe'], ['micro', 'fete', 'parle'], [
            ['Je reprends {moi} à la flûte', 'Covering {moi} on the flute', 'Tocando {moi} na flauta', '{moi} auf der Flöte nachgespielt'], ['Je découvre {moi} et je pleure (de joie)', 'First time hearing {moi} and I’m crying (happy)', 'Ouvindo {moi} pela primeira vez e chorando (de alegria)', 'Zum ersten Mal {moi} gehört und geweint (vor Freude)'],
            ['J’apprends la danse de {moi}', 'Learning {moi}’s dance', 'Aprendendo a dança de {moi}', 'Ich lerne den Tanz von {moi}'], ['Dix choses à savoir sur {moi}', 'Ten things to know about {moi}', 'Dez coisas sobre {moi}', 'Zehn Dinge über {moi}'], ['{moi} m’a dit bonjour. Je raconte.', '{moi} said hello to me. Story time.', '{moi} me deu oi. Vou contar.', '{moi} hat mich gegrüßt. Ich erzähle.'], ['Mon perroquet adore {moi}', 'My parrot loves {moi}', 'Meu papagaio ama {moi}', 'Mein Papagei liebt {moi}']]]
    };
    Object.values(VIDEOS).forEach(v => { v[3] = v[3].filter(s => window.PLATEAUX[s]); });
    const GENRES = Object.keys(VIDEOS), E = () => { const e = Medias.etat(); return e.z = e.z || { l: [], n: 0, p: 0, dits: [] }; };
    const meler = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

    // ───────── FABRIQUER UNE VIDÉO ─────────
    const fan = () => 'f:' + (1 + Math.floor(Math.random() * 900));
    function auteur(k) {
        if (k === 'clip') { const ici = Artistes.chezToi(); return au(ici.length && Math.random() < .5 ? ici : Artistes.LISTE).q; }
        const r = Math.random(), amis = Monde.contacts().map((c, i) => c.ami > 0 ? 'g' + i : '').filter(Boolean), suivis = Object.keys(T().suivis || {}).filter(q => /^[sf]:/.test(q) && N.suivi(q) && X.nom(q));
        return r < .14 && amis.length ? au(amis) : r < .36 && suivis.length ? au(suivis) : r < .5 ? au(N.parRang()) : fan();
    }
    // Jamais deux fois la même personne à la suite
    function nouveau(k) { const e = E(); let q, c = 0; do { q = auteur(k); } while ((e.qui || []).includes(q) && c++ < 12); e.qui = [...(e.qui || []), q].slice(-10); return q; }
    function genre() { const l = GENRES.filter(k => k !== 'toi' || p().fans > 300), t = l.reduce((n, k) => n + VIDEOS[k][2], 0); let r = Math.random() * t; return l.find(k => (r -= VIDEOS[k][2]) < 0) || 'clip'; }
    // La source du téléphone : inventée ici. En ligne, une autre rendra des vidéos au même format
    const locale = {
        lire(n, avant = 0) {
            return Array.from({ length: n }, () => {
                const e = E(), k = genre(), V = VIDEOS[k], q = nouveau(k), x = { id: 'y' + (++e.n), k, q, sc: meler(V[3]).slice(0, k === 'clip' ? 3 : 2), g: au(V[4]), t: X.now() - Math.floor(Math.random() * avant), m: Math.floor(Math.random() * 9) };
                if (k === 'clip') { x.n = au(Artistes.titres(q)).n; x.g = au(['vague', 'afro', 'tube', 'fete', 'micro']); }
                else { let i, c = 0; do { i = Math.floor(Math.random() * V[5].length); } while (e.dits.includes(k + i) && c++ < 12); x.i = i; e.dits = [...e.dits, k + i].slice(-30); }
                x.c = Math.round(k === 'clip' ? Artistes.fans(q) * (.04 + Math.random() * .3) : N.celebre(q) ? 5e4 + Math.random() * 2e6 : 300 + Math.random() ** 4 * 9e5);
                return x;
            });
        }
    };
    let source = locale;
    const sorte = l => l.sort((a, b) => b.t - a.t);
    function ajouter(l) { const e = E(); e.l = sorte([...l.filter(x => x && X.nom(x.q) && VIDEOS[x.k]), ...e.l]).slice(0, R.memoire); }
    // Les vues montent vite au début, puis doucement
    const vues = x => Math.round(x.c * (1 - Math.exp(-(Math.max(0, X.now() - x.t) + 6) / 800)));
    const lisible = x => Object.assign({}, x, { n: x.n || F(VIDEOS[x.k][5][x.i % VIDEOS[x.k][5].length]), h: vues(x), y: 1, note: 60 });
    function liste(k) { if (!E().l.length) ajouter(source.lire(R.depart, 900)); return E().l.filter(x => VIDEOS[x.k] && X.nom(x.q) && (!k || x.k === k)).map(lisible); }
    const age = x => { const m = Math.max(0, X.now() - x.t); return m < 60 ? Langues.temps(Math.max(1, Math.round(m))) : m < 1440 ? Langues.temps(Math.round(m / 60), 1) : `${Math.round(m / 1440)} ${window.T(['j', 'd', 'd', 'T.'])}`; };

    // ───────── TOUT SEUL ─────────
    let montre = Date.now();
    function tic() {
        if (S().tuto !== 'fini') return; const e = E(), n = X.now();
        if (e.p && n < e.p && e.p - n < 300 && Date.now() - montre < R.reel) return;
        e.p = n + entre(R.pause); montre = Date.now(); liste(); ajouter(source.lire(1)); e.neuf = (e.neuf || 0) + 1;
        const z = document.getElementById('z-neuf'); if (z && X.ouvert()) { z.hidden = false; z.textContent = `↑ ${e.neuf} ${window.T(['nouvelles vidéos', 'new videos', 'vídeos novos', 'neue Videos'])}`; }
    }
    function absence(h) { if (S().tuto !== 'fini') return 0; const n = Math.min(R.absence, 2 + Math.floor(h * 2)); liste(); ajouter(source.lire(n, Math.min(900, h * 60))); return n; }

    // ───────── LA VIDÉO EN 3D (celles qui ne sont pas des clips) ─────────
    // [caméra au début, puis à la fin], par rapport au personnage
    const VUES = [[0, 1.4, 4.6, 0, 1.1, 0, .5, 1.4, 3.8, 0, 1.1, 0], [-.7, 1.45, 2, 0, 1.3, 0, .5, 1.45, 2.3, 0, 1.25, 0], [1.2, 1.3, 3.2, 0, 1.1, 0, -.4, 1.4, 3.6, 0, 1.1, 0], [.6, 1.5, 2.1, 0, 1.3, 0, 0, 1.4, 3.4, 0, 1.15, 0]];
    function pellicule(x, reactions) {
        const V = VIDEOS[x.k], plans = [], n = Array(4).fill(x.n);
        x.sc.forEach((sc, i) => [0, 1].forEach(k => {
            const P = window.PLATEAUX[sc], a = (P.a || [[0, .2, 0, 'fete']])[0], c = VUES[i * 2 + k], large = !k && P.cam, z = a[1] > .6 ? a[1] - .3 : 0;
            plans.push({
                d: 4.6, p: P, q: [k ? ['m', a[0], a[1], 0, V[4][(x.m + i) % V[4].length], {}] : ['m', a[0], a[1], a[2] || 0, a[3], a[4] ? { tient: [a[4], a[5]] } : {}]],
                c: large ? [...P.cam, ...P.cam].map((v, j) => j === 6 ? v + .5 : j === 8 ? v - .4 : v) : c.map((v, j) => j % 3 === 0 ? v + a[0] : j % 3 === 2 ? v + z : v),
                t: i + k === 0 ? n : i === 0 ? Array(4).fill(X.nom(x.q)) : reactions[(x.m + k * 3) % reactions.length]
            });
        }));
        return { id: 'z' + x.id, n, plans, roles: { m: x.q }, piste: x.m % PISTES.length, clip: 1 };
    }
    window.Zyeuto = { VIDEOS, GENRES, liste, vues, age, tic, absence, pellicule, etat: E, vu: () => { E().neuf = 0; }, brancher: s => { source = s || locale; } };
})();
