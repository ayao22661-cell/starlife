/**
 * STARLIFE — Le parcours
 * Les premiers pas : ta tante t'explique une seule chose à la fois, et l'écran ne montre que ce dont tu as besoin.
 * Ensuite, un conseil chaque matin pendant une semaine, sur ce que le téléphone sait faire.
 */
(function () {
    'use strict';
    const L = (...a) => window.T(a), S = () => Sim.etat(), p = () => game.player, $ = id => document.getElementById(id), app = () => document.querySelector('.app-container');
    const contacts = () => Monde.contacts();
    // lieu, objet, icône, consigne, réussite, ce que dit ta tante, ce qui apparaît à l'écran
    const ETAPES = [
        ['rue', 'gens', '👋', ['Rencontre un voisin', 'Meet a neighbour', 'Conheça um vizinho', 'Triff jemanden'], () => contacts().some(c => c.vu || c.ami),
            ['Ah, te voilà, future star ! Commence par dire bonjour : touche un voisin.', 'There you are, future star! Start by saying hello: tap a neighbour.', 'Olha só a futura estrela! Comece dando oi: toque num vizinho.', 'Da bist du ja, künftiger Star! Sag erst mal Hallo: Tippe jemanden an.'], ''],
        ['maison', 'manger', '🍽️', ['Mange un plat', 'Eat something', 'Coma algo', 'Iss etwas'], () => S().repas,
            ['Ces ronds, ce sont tes besoins. Quand un rond se vide, occupe-toi de lui. D’abord, à table !', 'These circles are your needs. When one runs low, take care of it. First, let’s eat!', 'Estes círculos são suas necessidades. Quando um esvazia, cuide dele. Primeiro, comer!', 'Diese Kreise sind deine Bedürfnisse. Wird einer leer, kümmere dich darum. Erst mal essen!'], 'besoins maison'],
        ['sdb', 'douche', '🚿', ['Prends une douche', 'Take a shower', 'Tome um banho', 'Geh duschen'], () => S().douches,
            ['Une star qui sent bon tombe moins malade. Allez, à la douche !', 'A star who smells nice gets ill less often. Off to the shower!', 'Estrela cheirosa adoece menos. Já pro banho!', 'Ein Star, der gut riecht, wird seltener krank. Ab unter die Dusche!'], ''],
        ['maison', 'look', '👕', ['Change d’habits', 'Change your outfit', 'Troque de roupa', 'Zieh dich um'], () => S().change,
            ['Maintenant, ton style. Choisis une tenue qui te ressemble.', 'Now, your style. Pick an outfit that feels like you.', 'Agora, seu estilo. Escolha uma roupa com a sua cara.', 'Jetzt dein Stil. Such dir ein Outfit aus, das zu dir passt.'], ''],
        ['studio', 'enregistrer', '🎙️', ['Enregistre un son', 'Record a song', 'Grave uma música', 'Nimm einen Song auf'], () => p().inventory.songs.length || p().inventory.released.length,
            ['On passe aux choses sérieuses : ton premier son ! En haut, ton argent et ton énergie.', 'Now for the serious part: your first song! Up top are your money and energy.', 'Agora é sério: sua primeira música! Lá em cima, seu dinheiro e sua energia.', 'Jetzt wird’s ernst: dein erster Song! Oben siehst du dein Geld und deine Energie.'], 'studio bourse'],
        ['studio', 'publier', '💿', ['Publie ton son', 'Release it', 'Lance a música', 'Veröffentliche ihn'], () => p().inventory.released.length,
            ['Un son dans un tiroir ne fait danser personne. Publie-le, et regarde tes fans arriver en bas.', 'A song in a drawer makes nobody dance. Release it and watch your fans appear below.', 'Música na gaveta não faz ninguém dançar. Lance e veja os fãs chegarem ali embaixo.', 'Ein Song in der Schublade bringt keinen zum Tanzen. Veröffentliche ihn: Unten siehst du deine Fans.'], 'stats jauges'],
        ['marche', 'boulot', '💼', ['Gagne tes premiers sous', 'Earn your first money', 'Ganhe seu primeiro dinheiro', 'Verdien dein erstes Geld'], () => S().boulot || p().energy < 25,
            ['Le studio, ça se paie. Va au marché, un petit boulot t’attend.', 'Studio time costs money. Go to the market, a small job is waiting for you.', 'Estúdio custa dinheiro. Vá ao mercado, tem um bico esperando você.', 'Das Studio kostet Geld. Geh zum Markt, dort wartet ein kleiner Job.'], 'lieux'],
        ['maison', 'dormir', '🌙', ['Il fait nuit : va dormir', 'It is night: go to sleep', 'É noite: vá dormir', 'Es ist Nacht: geh schlafen'], () => S().tours > 0,
            ['Quelle journée ! Dors : demain, ton énergie sera pleine et ton son aura voyagé.', 'What a day! Sleep: tomorrow your energy will be full and your song will have travelled.', 'Que dia! Durma: amanhã a energia volta e sua música terá viajado.', 'Was für ein Tag! Schlaf: Morgen bist du voller Energie und dein Song ist weit gereist.'], 'jour']
    ];
    // L'écran s'enrichit étape par étape
    function ecran() {
        const s = S(), a = app(); if (!s.profil || s.tuto === 'fini' || s.tuto === undefined) { delete a.dataset.pas; return; }
        a.dataset.pas = 'dehors ' + ETAPES.slice(0, (+s.tuto || 0) + 1).map(e => e[6]).join(' ');
    }

    // ───────── TA TANTE ─────────
    let dit = '', portrait = null, apres = null, fin = 0;
    const NOM = () => L('Tata', 'Auntie', 'Titia', 'Tantchen');
    // bloque : il faut toucher pour continuer ; sinon la bulle s'en va toute seule
    function dire(txt, { bloque, bouton, plus, suite } = {}) {
        const z = $('coach'); clearTimeout(fin); apres = suite || null; z.className = 'show' + (bloque ? ' bloque' : '');
        z.innerHTML = `<div class="co-carte"><img src="${portrait || Monde.VIDE}" alt=""><div><small>${NOM()}</small><p>${txt.replace(/ (?=[?!:])/g, '\u00a0')}</p>${plus || ''}${bloque ? `<button class="btn">${bouton || L('D’accord !', 'Got it!', 'Beleza!', 'Alles klar!')}</button>` : ''}</div></div>`;
        if (!portrait) Stage3D.portrait(Monde.specDe('fam')).then(u => { if (!u) return; portrait = u; const i = z.querySelector('img'); if (i) i.src = u; });
        if (!bloque) fin = setTimeout(taire, 6500);
    }
    function taire() { const z = $('coach'), f = apres; apres = null; clearTimeout(fin); z.className = ''; if (f) f(); }
    const parle = () => $('coach').classList.contains('bloque') && $('coach').classList.contains('show');
    // Appelé par le suivi des premiers pas : vrai tant que ta tante parle
    function etape(n) { const cle = game.player.name + n; ecran(); if (dit !== cle) { dit = cle; dire(L(...ETAPES[n][5]), { bloque: 1, bouton: n ? '' : L('C’est parti !', 'Let’s go!', 'Bora!', 'Los geht’s!') }); } return parle(); }
    function fini() { ecran(); dire(L('Tu sais l’essentiel ! Le téléphone est à toi, avec toutes ses applis. Il y en a encore plus dans Applirama ! Suis la carte jaune en haut si tu hésites.', 'You know the basics! The phone is yours, with all its apps. There are even more in Applirama! Follow the yellow card at the top if you are unsure.', 'Você já sabe o básico! O celular é seu, com todos os apps. E tem ainda mais no Applirama! Na dúvida, siga o cartão amarelo no alto.', 'Du kennst das Wichtigste! Das Handy gehört dir, mit allen Apps. Noch mehr gibt es im Applirama! Wenn du unsicher bist, folge der gelben Karte oben.'), { bloque: 1, suite: () => { S().appVu = 1; sauver(); } }); }

    // ───────── CHAQUE MATIN, UN CONSEIL ─────────
    // Toutes les applis sont là dès le début ; ta tante en présente quelques-unes chaque matin
    const tout = () => { const s = S(); return s.toutVoir || (s.tours || 0) > 7; };
    const NOUVEAU = {
        2: ['🛍️ 🎮 🐣', ['Jette un œil à Applirama : des jeux, des outils, un poussin à nourrir…', 'Have a look at Applirama: games, tools, a chick to feed…', 'Dê uma olhada no Applirama: jogos, ferramentas, um pintinho para cuidar…', 'Schau mal ins Applirama: Spiele, Werkzeuge, ein Küken zum Füttern …']],
        3: ['▶️ 🎧 📱', ['Tes clips vont sur Zyeuto, tes sons sur Oreillo. Et tu peux changer de téléphone.', 'Your videos go on Zyeuto, your songs on Oreillo. And you can change your phone.', 'Seus clipes vão pro Zyeuto, suas músicas pro Oreillo. E dá pra trocar de celular.', 'Deine Clips kommen auf Zyeuto, deine Songs auf Oreillo. Und du kannst dein Handy wechseln.']],
        4: ['🏦 🎼', ['La banque garde tes sous, et Carrière montre le chemin jusqu’au sommet.', 'The bank looks after your money, and Career shows the way to the top.', 'O banco guarda seu dinheiro, e Carreira mostra o caminho até o topo.', 'Die Bank passt auf dein Geld auf, und Karriere zeigt dir den Weg nach oben.']],
        5: ['📺 🎬', ['Tu peux passer à la télé et jouer dans des films. Rien que ça !', 'You can go on TV and act in films. No less!', 'Você pode aparecer na TV e atuar em filmes. Só isso!', 'Du kannst ins Fernsehen und in Filmen mitspielen. Nicht schlecht!']],
        6: ['✨', ['Le Showbiz t’ouvre ses portes : galas, tapis rouge et grandes amitiés.', 'Showbiz opens its doors: galas, red carpets and great friendships.', 'O Showbiz abre as portas: galas, tapete vermelho e grandes amizades.', 'Das Showbiz öffnet seine Türen: Galas, roter Teppich und große Freundschaften.']]
    };
    // Une phrase, la première fois qu'on arrive quelque part
    const ICI = {
        ville: ['Touche encore « Ville » pour ouvrir le plan : restos, cinéma, boutiques…', 'Tap “City” again to open the map: restaurants, cinema, shops…', 'Toque em “Cidade” de novo para abrir o mapa: restaurantes, cinema, lojas…', 'Tippe noch mal auf „Stadt“, um die Karte zu öffnen: Restaurants, Kino, Läden…'],
        parc: ['Ici, on fait du sport et on chante dans la rue pour ses premiers fans.', 'Here you can exercise, and sing in the street for your first fans.', 'Aqui dá pra treinar e cantar na rua para os primeiros fãs.', 'Hier kannst du Sport machen und auf der Straße für deine ersten Fans singen.'],
        plage: ['Rien de tel que la plage pour le moral.', 'Nothing lifts your mood like the beach.', 'Nada como a praia para levantar o astral.', 'Nichts hebt die Laune so wie der Strand.'],
        salle: ['Choisis une salle à ta taille : une petite salle pleine vaut mieux qu’un stade vide.', 'Pick a venue your size: a small full room beats an empty stadium.', 'Escolha um palco do seu tamanho: casa pequena cheia vale mais que estádio vazio.', 'Such dir eine passende Halle: Ein kleiner voller Saal ist besser als ein leeres Stadion.'],
        'tel:vibz': ['Vibz, c’est ton réseau : publie, réponds, et tes fans grandiront.', 'Vibz is your network: post, reply, and your fans will grow.', 'Vibz é a sua rede: publique, responda e seus fãs vão crescer.', 'Vibz ist dein Netzwerk: Poste, antworte, und deine Fans werden mehr.'],
        'tel:artistes': ['Des artistes du monde entier ! Défie-les, ou invite-les pour un feat.', 'Artists from all over the world! Challenge them, or invite them for a feat.', 'Artistas do mundo inteiro! Desafie ou convide para um feat.', 'Künstler aus der ganzen Welt! Fordere sie heraus oder lade sie zu einem Feature ein.'],
        'tel:carriere': ['Un objectif à la fois : valide-les dans l’ordre et tu monteras.', 'One goal at a time: complete them in order and you will climb.', 'Um objetivo por vez: complete na ordem e você vai subir.', 'Ein Ziel nach dem anderen: Schaff sie der Reihe nach und du steigst auf.'],
        'tel:zyeuto': ['Tourne un clip au studio, puis publie-le ici.', 'Shoot a video at the studio, then post it here.', 'Grave um clipe no estúdio e publique aqui.', 'Dreh im Studio ein Video und poste es hier.']
    };
    function arrivee(k) { const s = S(); if (!ICI[k] || s.tuto !== 'fini' || tout()) return; s.conseils = s.conseils || {}; if (s.conseils[k]) return; s.conseils[k] = 1; setTimeout(() => { if (!parle() && !window.cinema) dire(L(...ICI[k])); }, 1200); }
    // Le matin : au plus une nouveauté à la fois
    setInterval(() => {
        if (document.hidden || !game.sim) return; const s = S(); ecran();
        if (!s.profil || s.tuto !== 'fini') return;
        if (s.appVu === undefined) s.appVu = tout() ? 9 : 1;
        const j = Math.min(6, s.tours || 0); if (tout() || s.appVu >= j || !NOUVEAU[j] || !Temps.libre() || Telephone.ouvert() || $('feuille').classList.contains('show') || $('roue').classList.contains('show') || $('tuto').classList.contains('show')) return;
        s.appVu++; const N = NOUVEAU[s.appVu]; if (!N) return; sauver(); dire(L(...N[1]), { bloque: 1, plus: `<b class="co-ic">${N[0]}</b>`, bouton: L('Voir', 'Look', 'Ver', 'Ansehen'), suite: () => Telephone.ouvrir('accueil') });
    }, 900);
    const reglage = () => tout() || S().tuto !== 'fini' ? [] : [{ ic: '🤫', nom: L('Plus de conseils', 'No more tips', 'Sem mais dicas', 'Keine Tipps mehr'), fn: () => { S().toutVoir = 1; sauver(); Monde.fermer(); } }];
    document.addEventListener('DOMContentLoaded', brancher); if (document.readyState !== 'loading') brancher();
    function brancher() { if ($('coach')) return; const z = document.createElement('div'); z.id = 'coach'; z.onclick = taire; app().append(z); }

    window.Parcours = { ETAPES, etape, ecran, fini, dire, taire, parle, arrivee, reglage, tout };
})();
