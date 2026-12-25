/**
 * STARLIFE — Vibz, le vrai réseau social
 * Clips plein écran, onglets du fil, carrousels, commentaires libres, partages, enregistrements, hashtags, groupes, directs des autres,
 * fan-club, questions des fans, statistiques, partenariats, coups de pouce et missions du jour.
 * telephone.js, reseau.js et social.js posent les bases ; ce fichier ajoute le reste. Une phrase de plus ? Copie une ligne des listes.
 */
window.REGLAGES_VIBZ = {
    clipsParJour: 2,       // clips créés sans regarder de vidéo
    comsPayes: 4,          // commentaires libres qui rapportent, par jour
    pousseVideo: 2, pousseOr: 3, prixPousse: 15, // un coup de pouce multiplie la portée d'une publication
    mission: 3, bonus: 6,  // pièces par mission, puis pour les trois
    dons: [['🌹', 0, 2], ['🎁', 5, 7], ['👑', 20, 22]], // cadeau, pièces, complicité
    paliers: [[100, 10], [1e3, 20], [1e4, 30], [1e5, 40], [1e6, 60], [1e7, 100]] // abonnés, pièces offertes
};

(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), R = window.REGLAGES_VIBZ, X = window.Telephone, N = window.Reseau, T = X.T, F = window.Buzz.F;
    const S = () => Sim.etat(), p = () => game.player, jour = () => S().tours || 0, au = l => l[Math.floor(Math.random() * l.length)];
    const h = (q, k = 0) => { let n = 7 + k * 131; for (const c of String(q)) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n >>> 3; };
    const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), dire = t => Array.isArray(t) ? L(...t) : proteger(t);
    const V = () => { const t = T(), v = t.v = t.v || { sav: [], tags: {}, gr: {}, hist: [], club: { xp: 0, nv: 0 }, pal: 0, fl: {} }; if (v.jour !== jour()) { v.jour = jour(); v.d = { n: {}, pris: {}, gr: {}, club: {}, q: 0 }; } return v; };
    const fan = k => 'f:' + (1 + k % 900), image = N.image, nom = q => proteger(X.nom(q)), sonne = (f = 760) => X.son(f, .08);
    const amis = () => Monde.contacts().map((c, i) => i).filter(i => Monde.contacts()[i].ami > 0).sort((a, b) => Monde.contacts()[b].ami - Monde.contacts()[a].ami).map(i => 'g' + i);
    const clic = (f, ...a) => `onclick="Vibz.${f}(${a.map(x => typeof x === 'number' ? x : `'${proteger(x)}'`).join(',')})"`;

    // ───────── PLUS DE CONTENU : photos, pensées, comptes et réactions ─────────
    N.TOUS.push(
        ['cuisine', ['Recette de mamie. Résultat de moi.', 'Grandma’s recipe. My result.', 'Receita da vovó. Resultado meu.', 'Omas Rezept. Mein Ergebnis.']], ['perroquet', ['Il répète tout. Vraiment tout.', 'He repeats everything. Really everything.', 'Ele repete tudo. Tudo mesmo.', 'Er plappert alles nach. Wirklich alles.']],
        ['gamer', ['Encore une partie, promis', 'One more game, promise', 'Só mais uma partida, prometo', 'Nur noch eine Runde, versprochen']], ['cinema', ['Film triste, pop-corn salé', 'Sad film, salty popcorn', 'Filme triste, pipoca salgada', 'Trauriger Film, salziges Popcorn']],
        ['montgolfiere', ['Vue de là-haut, tout est petit', 'From up here, everything is tiny', 'Daqui de cima, tudo é pequeno', 'Von hier oben ist alles klein']], ['kyoto', ['Voyage de rêve, valise perdue', 'Dream trip, lost suitcase', 'Viagem dos sonhos, mala perdida', 'Traumreise, Koffer weg']],
        ['londres', ['Il pleut. Quelle surprise.', 'It is raining. What a surprise.', 'Está chovendo. Que surpresa.', 'Es regnet. Welch Überraschung.']], ['newyork', ['J’ai levé la tête toute la journée', 'I looked up all day long', 'Olhei pra cima o dia todo', 'Den ganzen Tag nach oben geschaut']],
        ['paris', ['J’ai mangé trois croissants. Pour la culture.', 'I ate three croissants. For culture.', 'Comi três croissants. Pela cultura.', 'Drei Croissants gegessen. Für die Kultur.']], ['elephant', ['Il se souvient de moi !', 'He remembers me!', 'Ele se lembra de mim!', 'Er erinnert sich an mich!']],
        ['vague', ['Ma première vague. Ma première tasse.', 'My first wave. My first gulp.', 'Minha primeira onda. Meu primeiro caldo.', 'Meine erste Welle. Mein erster Schluck.']], ['podium', ['Le couloir de chez moi, version défilé', 'My hallway, runway edition', 'Meu corredor, versão passarela', 'Mein Flur als Laufsteg']],
        ['amis', ['Les mêmes, depuis la maternelle', 'Same crew since nursery school', 'Os mesmos, desde a creche', 'Dieselben seit dem Kindergarten']], ['guitare', ['Trois accords. Zéro honte.', 'Three chords. Zero shame.', 'Três acordes. Zero vergonha.', 'Drei Akkorde. Null Scham.']]
    );
    X.ADMIRE.push(['J’ai ri tout seul dans le bus', 'I laughed alone on the bus', 'Ri sozinho no ônibus', 'Hab allein im Bus gelacht'], ['La lumière est parfaite', 'The light is perfect', 'A luz está perfeita', 'Das Licht ist perfekt'], ['On veut la suite !', 'We want part two!', 'Queremos a parte dois!', 'Wir wollen Teil zwei!'], ['C’est exactement moi', 'This is so me', 'Sou eu todinho', 'Das bin so ich'], ['J’envoie ça à ma mère', 'Sending this to my mum', 'Vou mandar pra minha mãe', 'Schick ich meiner Mama'], ['Où as-tu trouvé ça ?', 'Where did you find that?', 'Onde você achou isso?', 'Wo hast du das her?'], ['Mon chat approuve', 'My cat approves', 'Meu gato aprovou', 'Meine Katze ist einverstanden'], ['10 sur 10', '10 out of 10', 'Nota 10', '10 von 10'], ['Ma journée est sauvée', 'You made my day', 'Salvou meu dia', 'Mein Tag ist gerettet'], ['Je regarde ça en boucle', 'Watching this on repeat', 'Tô vendo sem parar', 'Läuft bei mir in Dauerschleife'], ['Trop de talent au même endroit', 'Too much talent in one place', 'Muito talento num lugar só', 'Zu viel Talent an einem Ort'], ['Salut de l’autre bout du monde 👋', 'Hello from the other side of the world 👋', 'Um oi do outro lado do mundo 👋', 'Grüße vom anderen Ende der Welt 👋']);
    X.GENTILS.push(['Tu réponds vraiment ? 😳', 'Do you really reply? 😳', 'Você responde mesmo? 😳', 'Antwortest du echt? 😳'], ['Mon réveil, c’est ta chanson', 'Your song is my alarm clock', 'Sua música é meu despertador', 'Dein Song ist mein Wecker'], ['On t’a vu passer, on a crié', 'We saw you walk by, we screamed', 'Te vimos passar e gritamos', 'Wir haben dich gesehen und geschrien'], ['Meilleur compte de Vibz', 'Best account on Vibz', 'Melhor conta do Vibz', 'Bester Account auf Vibz']);

    // Pensées : une phrase, un fond de couleur, pas de photo
    const PENSEES = [
        ['Qui a décidé que lundi venait si vite ?', 'Who decided Monday comes so fast?', 'Quem decidiu que segunda chega tão rápido?', 'Wer hat beschlossen, dass Montag so schnell kommt?'], ['J’ai rangé ma chambre. J’ai retrouvé 2019.', 'I tidied my room. I found 2019.', 'Arrumei meu quarto. Achei 2019.', 'Zimmer aufgeräumt. 2019 gefunden.'],
        ['Les gens qui courent le matin, tout va bien ?', 'People who run in the morning, are you okay?', 'Gente que corre de manhã, tudo bem com vocês?', 'Leute, die morgens joggen: Alles okay bei euch?'], ['Mon frigo et moi, on se voit trop.', 'My fridge and I see too much of each other.', 'Eu e a geladeira nos vemos demais.', 'Mein Kühlschrank und ich sehen uns zu oft.'],
        ['J’ai dit « cinq minutes ». C’était en mars.', 'I said “five minutes”. That was in March.', 'Eu disse “cinco minutos”. Isso foi em março.', 'Ich sagte „fünf Minuten“. Das war im März.'], ['Un ami, c’est quelqu’un qui te laisse la dernière frite.', 'A friend is someone who leaves you the last chip.', 'Amigo é quem te deixa a última batata frita.', 'Ein Freund lässt dir die letzte Pommes.'],
        ['Mon parapluie me quitte à chaque café.', 'My umbrella leaves me at every café.', 'Meu guarda-chuva me abandona em todo café.', 'Mein Regenschirm verlässt mich in jedem Café.'], ['La sieste est un sport. Je m’entraîne dur.', 'Napping is a sport. I train hard.', 'Soneca é esporte. Eu treino muito.', 'Mittagsschlaf ist Sport. Ich trainiere hart.'],
        ['Je chante mieux quand personne n’écoute.', 'I sing better when nobody is listening.', 'Canto melhor quando ninguém escuta.', 'Ich singe besser, wenn keiner zuhört.'], ['Aujourd’hui, j’ai souri à un inconnu. Il a souri aussi.', 'Today I smiled at a stranger. They smiled back.', 'Hoje sorri pra um estranho. Ele sorriu de volta.', 'Heute einen Fremden angelächelt. Er hat zurückgelächelt.'],
        ['Ma plante a une nouvelle feuille. Je suis parent.', 'My plant has a new leaf. I am a parent.', 'Minha planta tem folha nova. Tenho uma filha.', 'Meine Pflanze hat ein neues Blatt. Ich bin stolz wie Eltern.'], ['Petit pas aujourd’hui, grande scène demain.', 'Small step today, big stage tomorrow.', 'Passinho hoje, palco grande amanhã.', 'Heute kleiner Schritt, morgen große Bühne.']
    ];
    const COULEURS = ['linear-gradient(150deg,#1767B3,#17A2A2)', 'linear-gradient(150deg,#E23B2E,#F77F00)', 'linear-gradient(150deg,#8A5BD6,#E2457A)', 'linear-gradient(150deg,#12804F,#0B3A35)', 'linear-gradient(150deg,#2B2060,#1767B3)'];

    Object.assign(N.MEDIAS, {
        chef: { n: 'Chef Toctoc', abo: 19e5, job: ['Recettes en 30 secondes 🍳', 'Recipes in 30 seconds 🍳', 'Receitas em 30 segundos 🍳', 'Rezepte in 30 Sekunden 🍳'], look: ['homme3', '#ECC6A0', '#8A3B1E', '#F2F2EA', 'court', ['toque']] },
        zoo: { n: 'Câlin Zoo', abo: 88e5, job: ['Un animal mignon par jour 🐾', 'One cute animal a day 🐾', 'Um bichinho fofo por dia 🐾', 'Jeden Tag ein süßes Tier 🐾'], look: ['femme3', '#A06B42', '#120C0A', '#8FA05A', 'queue', ['chapeau']] },
        astuce: { n: 'Prof Astuce', abo: 26e5, job: ['La vie, en plus simple 💡', 'Life, made simpler 💡', 'A vida, mais simples 💡', 'Das Leben, aber einfacher 💡'], look: ['femme1', '#6B4428', '#120C0A', '#FFB81C', 'chignon', ['lunettes']] },
        rire: { n: 'La Minute Rire', abo: 64e5, job: ['Une blague, un sourire 😂', 'One joke, one smile 😂', 'Uma piada, um sorriso 😂', 'Ein Witz, ein Lächeln 😂'], look: ['homme5', '#E2B488', '#C0263A', '#E2457A', 'crete', ['lunettesfete']] }
    });
    const INFOS = [
        ['m:chef', 'cuisine', ['Astuce : une pincée de sel dans le chocolat chaud. Merci qui ?', 'Tip: a pinch of salt in hot chocolate. You’re welcome.', 'Dica: uma pitada de sal no chocolate quente. De nada.', 'Tipp: eine Prise Salz in die heiße Schokolade. Gern geschehen.']], ['m:chef', 'repas', ['Le secret d’un bon burger : le partager. Ou pas.', 'The secret of a good burger: share it. Or don’t.', 'O segredo do bom hambúrguer: dividir. Ou não.', 'Das Geheimnis eines guten Burgers: teilen. Oder nicht.']], ['m:chef', 'gateau', ['Gâteau raté ? Ajoute du glaçage et dis « c’est voulu ».', 'Failed cake? Add icing and say it was on purpose.', 'Bolo deu errado? Põe cobertura e diz que era assim.', 'Kuchen misslungen? Glasur drauf und „war Absicht“ sagen.']],
        ['m:zoo', 'chat', ['Les chats dorment 16 heures par jour. Respect.', 'Cats sleep 16 hours a day. Respect.', 'Gatos dormem 16 horas por dia. Respeito.', 'Katzen schlafen 16 Stunden am Tag. Respekt.']], ['m:zoo', 'elephant', ['L’éléphant se sert de sa trompe comme tuba pour nager.', 'Elephants use their trunk as a snorkel to swim.', 'O elefante usa a tromba como snorkel pra nadar.', 'Elefanten nutzen den Rüssel beim Schwimmen als Schnorchel.']], ['m:zoo', 'chien', ['La truffe d’un chien est unique, comme une empreinte.', 'A dog’s nose print is unique, like a fingerprint.', 'O focinho do cachorro é único, como uma digital.', 'Jede Hundenase ist einzigartig, wie ein Fingerabdruck.']],
        ['m:astuce', 'cafe', ['Écris trois choses à faire. Fais la plus dure d’abord.', 'Write down three tasks. Do the hardest first.', 'Escreva três tarefas. Faça a mais difícil primeiro.', 'Schreib drei Aufgaben auf. Mach die schwerste zuerst.']], ['m:astuce', 'livre', ['Vingt pages par jour, c’est trente livres par an.', 'Twenty pages a day is thirty books a year.', 'Vinte páginas por dia são trinta livros por ano.', 'Zwanzig Seiten am Tag sind dreißig Bücher im Jahr.']], ['m:astuce', 'yoga', ['Avant de monter sur scène : quatre secondes d’air, six secondes de souffle.', 'Before going on stage: breathe in for four, out for six.', 'Antes do palco: inspire em quatro, solte em seis.', 'Vor dem Auftritt: vier Sekunden ein, sechs Sekunden aus.']],
        ['m:rire', 'cinema', ['Pourquoi le livre de maths est triste ? Il a trop de problèmes.', 'Why is the maths book sad? Too many problems.', 'Por que o livro de matemática é triste? Tem muitos problemas.', 'Warum ist das Mathebuch traurig? Zu viele Probleme.']], ['m:rire', 'foot', ['Que fait un ballon quand il est fatigué ? Il se met au repos… dans le but.', 'What does a tired football do? It rests… in the goal.', 'O que a bola cansada faz? Descansa… no gol.', 'Was macht ein müder Fußball? Er ruht sich im Tor aus.']], ['m:rire', 'plage', ['Que dit une vague à une autre ? Rien. Elle lui fait signe.', 'What did one wave say to the other? Nothing. It just waved.', 'O que uma onda disse à outra? Nada. Só acenou.', 'Was sagt eine Welle zur anderen? Nichts. Sie winkt nur.']]
    ];

    // ───────── HASHTAGS : [décor, icône, nom] ─────────
    const TAGS = [
        ['danse', '💃', ['#ToutLeMondeDanse', '#EverybodyDance', '#TodoMundoDança', '#AlleTanzen']], ['repas', '🍔', ['#MiamDuJour', '#YumOfTheDay', '#DelíciaDoDia', '#LeckerHeute']], ['chien', '🐶', ['#ToutouStar', '#StarDoggo', '#CãoEstrela', '#StarHund']], ['mode', '👗', ['#LookDuJour', '#OutfitCheck', '#LookDoDia', '#OutfitHeute']],
        ['plage', '🏖️', ['#PiedsDansLeSable', '#SandyFeet', '#PéNaAreia', '#FüßeImSand']], ['studio', '🎹', ['#DansMonStudio', '#InMyStudio', '#NoMeuEstúdio', '#InMeinemStudio']], ['gym', '🏋️', ['#OnTransp', '#SweatClub', '#HojeTemTreino', '#SchwitzClub']], ['cuisine', '🍳', ['#CuisineRatée', '#KitchenFail', '#DeuRuimNaCozinha', '#KüchenPanne']],
        ['kyoto', '🗺️', ['#VoyageDeRêve', '#DreamTrip', '#ViagemDosSonhos', '#TraumReise']], ['skate', '🛹', ['#SansLesMains', '#NoHands', '#SemAsMãos', '#Freihändig']], ['scene', '🎤', ['#MonPremierConcert', '#MyFirstConcert', '#MeuPrimeiroShow', '#MeinErstesKonzert']], ['chat', '🐱', ['#PatronDeLaMaison', '#BossOfTheHouse', '#DonoDaCasa', '#ChefImHaus']]
    ];
    // Chaque publication compte : les tiennes et celles des autres font monter un hashtag
    const vagues = sc => T().fil.reduce((s, x) => s + (x.sc !== sc || x.t > X.now() ? 0 : x.qui === 'moi' ? 6e4 : 9e3), 0);
    const tendances = () => TAGS.map((t, i) => [i, 2e3 + h('tag' + i, jour()) % 9e5 + vagues(t[0])]).sort((a, b) => b[1] - a[1]);
    const chauds = () => tendances().slice(0, 3).map(x => x[0]), tagDe = sc => TAGS.findIndex(t => t[0] === sc), estTag = i => chauds().includes(i);
    const puceTag = i => `<button class="v-tag" ${clic('tag', i)}>${L(...TAGS[i][2])}${estTag(i) ? ' 🔥' : ''}</button>`;

    // ───────── LES PETITS PLUS D'UNE PUBLICATION ─────────
    const cle = x => x.cle || 't' + x.t, ailleurs = new Map(), trouver = k => ailleurs.get(k) || T().fil.find(x => cle(x) === k);
    const nbComs = x => (x.qui === 'moi' ? (x.com || []).length : Math.max(3, Math.round(x.cible * .06))) + (x.mes || []).length;
    const garde = x => V().sav.some(y => y.cle === cle(x));
    const media = (x, html) => {
        if (x.pensee !== undefined) return `<div class="v-pensee" style="background:${COULEURS[x.pensee % 5]}"><p>${dire(x.txt)}</p></div>`;
        if (x.suite) { const l = [html, ...x.suite.map(sc => image(sc, x.sujet || x.qui, { fixe: 1 }))]; html = `<div class="v-carr" onscroll="this.nextElementSibling.textContent=Math.round(Math.abs(this.scrollLeft)/this.clientWidth)+1+'/${l.length}'">${l.join('')}</div><u class="v-num">1/${l.length}</u>`; }
        if (!html) return '';
        return `<div class="v-media" ondblclick="Vibz.coeur(this,'${cle(x)}')">${html}${x.fx ? voile(x.fx) : ''}${x.son ? `<small class="v-son">🎵 ${proteger(x.son)}</small>` : ''}</div>`;
    };
    // L'effet choisi pour un clip : quelques emojis animés par le navigateur
    const voile = id => { const e = window.Catalogue.EFFETS.find(x => x.id === id); return e ? `<div class="v-fx ${e.haut ? 'haut' : ''}">${[0, 1, 2, 3, 4, 5].map(i => `<i style="left:${(i * 37 + 8) % 88}%;animation-delay:-${i * .6}s;font-size:${22 + i * 5 % 14}px">${e.l[i % e.l.length]}</i>`).join('')}</div>` : ''; };
    const outils = x => { const k = cle(x), g = garde(x); return `<button ${clic('coms', k)} aria-label="${L('Commentaires', 'Comments', 'Comentários', 'Kommentare')}">💬 <b>${nbCourt(nbComs(x))}</b></button><button class="${x.pa ? 'is-on' : ''}" ${clic('partager', k)} aria-label="${L('Partager', 'Share', 'Compartilhar', 'Teilen')}">📤</button><button class="v-garder ${g ? 'is-on' : ''}" ${clic('garder', k)} aria-label="${L('Enregistrer', 'Save', 'Salvar', 'Speichern')}">${g ? '📌' : '🔖'}</button>`; };
    const plus = x => `<button class="v-plus" ${clic('menu', cle(x))} aria-label="${L('Options', 'Options', 'Opções', 'Optionen')}">⋯</button>`;
    const sous = x => `${x.rp ? ` · 🔁 ${nom(x.rp)}` : ''}${x.clip ? ' · 🎬' : ''}${x.une ? ' · 📌' : ''}${x.pousse ? ' · 🚀' : ''}${x.spons ? ` · 🤝 ${L('Partenariat', 'Paid partnership', 'Parceria paga', 'Bezahlte Partnerschaft')}` : ''}`;
    const tags = x => { const i = x.mot || x.af || x.pensee !== undefined ? -1 : tagDe(x.sc); return i < 0 ? '' : `<div class="v-tags">${puceTag(i)}</div>`; };
    const tous = x => `<button class="v-tous" ${clic('coms', cle(x))}>${L('Voir les commentaires', 'See the comments', 'Ver os comentários', 'Kommentare ansehen')} (${nbCourt(nbComs(x))})</button>`;
    const pied = x => x.qui !== 'moi' || x.pousse || x.rp ? '' : `<button class="v-pousser" ${clic('pousser', cle(x))}>🚀 ${L('Booster cette publication', 'Boost this post', 'Impulsionar esta publicação', 'Beitrag pushen')}</button>`;

    // Un petit panneau qui monte du bas du téléphone
    function fermerPanneau() { document.querySelectorAll('.v-panneau').forEach(e => e.remove()); }
    function panneau(titre, l, haut = '') {
        fermerPanneau(); const z = document.createElement('div'); z.className = 'v-panneau';
        z.innerHTML = `<div><h4>${titre}</h4>${haut}<section>${l.map((x, i) => `<button data-i="${i}" ${x.off ? 'disabled' : ''}>${x.tete || `<i>${x.ic}</i>`}<span>${x.nom}</span>${x.c ? `<b>${x.c}</b>` : ''}</button>`).join('')}</section></div>`;
        z.onclick = e => { const b = e.target.closest('button[data-i]'); if (b) { fermerPanneau(); l[+b.dataset.i].fn(); } else if (e.target === z) fermerPanneau(); };
        $('tel').append(z); X.visages();
    }
    const alarme = () => { X.fermer(); Boutique.ouvrir('pieces'); };
    const payer = (n, fn) => { if (S().pieces < n) return alarme(); S().pieces -= n; fn(); };
    const video = fn => { if (Boutique.reste() <= 0) return notify(L('🎬 Plus de vidéos pour aujourd’hui', '🎬 No more videos today', '🎬 Acabaram os vídeos de hoje', '🎬 Für heute keine Videos mehr')); Boutique.video(fn); };

    function coeur(e, k) {
        const x = trouver(k), c = document.createElement('i'); c.className = 'v-coeur'; c.textContent = '❤️'; e.append(c); setTimeout(() => c.remove(), 700);
        if (x && x.qui !== 'moi' && !x.aime) setTimeout(() => ailleurs.has(k) ? aimerClip(k) : X.aimer(T().fil.indexOf(x)), 500);
    }
    function garder(k) {
        const x = trouver(k), v = V(); if (!x) return;
        if (garde(x)) v.sav = v.sav.filter(y => y.cle !== k); else { v.sav.unshift({ qui: x.qui, sc: x.sc || 'scene', txt: x.txt, cible: x.cible, t: x.t, cle: k, pensee: x.pensee, son: x.son, clip: x.clip, sujet: x.sujet, avec: x.avec, h: 1 }); v.sav.length = Math.min(v.sav.length, 30); fait('garder'); notify(`🔖 ${L('Enregistré', 'Saved', 'Salvo', 'Gespeichert')}`, 'success'); }
        sonne(); rafraichir();
    }
    const rafraichir = () => { sauver(); if ($('v-clips')) return majClips(); X.redessiner(); };

    // ⋯ : ce qu'on peut faire d'une publication
    function menu(k) {
        const x = trouver(k); if (!x) return; const moi = x.qui === 'moi', retirer = () => { T().fil = T().fil.filter(y => y !== x); sauver(); X.va('vibz'); };
        panneau(nom(x.qui), moi ? [
            { ic: '📌', nom: x.une ? L('Ne plus épingler', 'Unpin', 'Desafixar', 'Lösen') : L('Épingler en haut du profil', 'Pin to profile', 'Fixar no perfil', 'Oben im Profil anheften'), fn: () => { const n = !x.une; T().fil.forEach(y => { delete y.une; }); if (n) x.une = 1; rafraichir(); } },
            { ic: '🚀', nom: L('Booster', 'Boost', 'Impulsionar', 'Pushen'), off: x.pousse || x.rp, fn: () => pousser(k) }, { ic: '📤', nom: L('Partager', 'Share', 'Compartilhar', 'Teilen'), fn: () => partager(k) }, { ic: '🗑️', nom: L('Supprimer', 'Delete', 'Excluir', 'Löschen'), fn: retirer }
        ] : [
            { ic: '👤', nom: L('Voir le profil', 'View profile', 'Ver perfil', 'Profil ansehen'), fn: () => X.va('profil', x.qui) }, { ic: '🔖', nom: garde(x) ? L('Retirer des enregistrés', 'Remove from saved', 'Remover dos salvos', 'Aus Gespeichert entfernen') : L('Enregistrer', 'Save', 'Salvar', 'Speichern'), fn: () => garder(k) },
            { ic: '🙈', nom: L('Pas intéressé', 'Not interested', 'Não tenho interesse', 'Nicht interessiert'), fn: () => { ailleurs.delete(k); retirer(); notify(L('🙈 Tu verras moins de publications comme ça', '🙈 You will see fewer posts like this', '🙈 Você verá menos publicações assim', '🙈 Du siehst weniger solche Beiträge')); } },
            { ic: N.suivi(x.qui) ? '➖' : '➕', nom: N.suivi(x.qui) ? L('Ne plus suivre', 'Unfollow', 'Deixar de seguir', 'Nicht mehr folgen') : L('Suivre', 'Follow', 'Seguir', 'Folgen'), fn: () => N.suivre(x.qui) }
        ]);
    }

    // 📤 : story, republication ou message à un ami
    const RIRES = [['😂😂 Tu me connais trop', '😂😂 You know me too well', '😂😂 Você me conhece demais', '😂😂 Du kennst mich zu gut'], ['Je l’envoie à tout le monde', 'Sending it to everyone', 'Vou mandar pra todo mundo', 'Das schick ich allen'], ['On fait pareil samedi ?', 'Shall we do this on Saturday?', 'Fazemos igual no sábado?', 'Machen wir das am Samstag auch?'], ['J’étais justement en train de regarder ça !', 'I was just watching that!', 'Eu estava vendo isso agora!', 'Genau das hab ich gerade geschaut!'], ['😍 Merci, j’avais besoin de ça', '😍 Thanks, I needed that', '😍 Valeu, eu precisava disso', '😍 Danke, das hab ich gebraucht']];
    function partager(k) {
        const x = trouver(k); if (!x) return; const v = V(), moi = x.qui === 'moi'; x.env = x.env || {};
        panneau(L('Partager', 'Share', 'Compartilhar', 'Teilen'), [
            ...(moi ? [] : [{ ic: '⭕', nom: L('Dans ma story', 'To my story', 'No meu story', 'In meine Story'), c: x.pa ? '✓' : '', off: x.pa, fn: () => { x.pa = 1; T().st.unshift({ qui: 'moi', sujet: x.sujet || x.qui, sc: x.sc || 'scene', img: x.img || '', txt: `🔁 ${X.nom(x.qui)}`, vues: Math.round(p().fans * .3) + 3 }); fait('partager'); X.gagner({ ami: 2, social: 2 }, x.qui); rafraichir(); } },
                { ic: '🔁', nom: L('Republier sur mon profil', 'Repost to my profile', 'Republicar no meu perfil', 'Auf meinem Profil teilen'), c: v.d.rp >= 2 ? L('Demain', 'Tomorrow', 'Amanhã', 'Morgen') : '', off: v.d.rp >= 2 || x.mot, fn: () => { v.d.rp = (v.d.rp || 0) + 1; T().fil.push({ qui: 'moi', sujet: x.sujet || x.qui, rp: x.qui, avec: x.avec || '', t: X.now(), sc: x.sc, img: x.img || '', pensee: x.pensee, txt: x.txt, cible: Math.round(6 + p().fans * .012), com: [] }); N.note(x.qui, '🔁', ['te remercie d’avoir republié', 'thanks you for the repost', 'agradece por republicar', 'dankt dir fürs Teilen']); fait('partager'); X.gagner({ ami: 3, social: 2, fans: .1 }, x.qui); rafraichir(); } }]),
            ...amis().slice(0, 7).map(g => ({ tete: X.tete(g), nom: nom(g), c: flamme(g) || (x.env[g] ? '✓' : ''), off: x.env[g], fn: () => { x.env[g] = 1; fait('partager'); flammer(g); X.gagner({ ami: 2, social: 1 }, g); setTimeout(() => { X.recevoirTexte(g, au(RIRES)); notify(`💬 ${X.nom(g)}`); }, 1500); rafraichir(); } }))
        ]);
    }

    // 🔥 : un jour de plus à chaque jour où tu parles avec un ami. Sept jours de suite rapportent des pièces.
    const flamme = q => { const f = V().fl[q]; return f && f.j >= jour() - 1 && f.n > 1 ? `🔥 ${f.n}` : ''; };
    function flammer(q) { if (!/^g\d/.test(q)) return; const v = V(), f = v.fl[q] = v.fl[q] || { n: 0, j: -9 }; if (f.j === jour()) return; f.n = f.j === jour() - 1 ? f.n + 1 : 1; f.j = jour(); if (f.n % 7 === 0) { X.gagner({ pieces: 10, ami: 5 }, q); notify(`🔥 ${f.n} ${L('jours de suite avec', 'days in a row with', 'dias seguidos com', 'Tage in Folge mit')} ${X.nom(q)}`, 'success'); } }

    // ───────── TOUS LES COMMENTAIRES ─────────
    const lui = (q, t, k, i, x) => { const on = x.cl && x.cl[i]; return `<div class="v-com">${X.tete(q)}<p><b onclick="Telephone.va('profil','${proteger(q)}')">${nom(q)}${N.badge(q)}${q === x.qui ? ` <em>${L('Auteur', 'Author', 'Autor', 'Autor')}</em>` : ''}</b>${t}</p>${q === 'moi' ? '' : `<button class="${on ? 'is-on' : ''}" ${clic('aimerCom', k, i)}>${on ? '❤️' : '🤍'}<small>${h(k + i) % 90 + (on ? 1 : 0)}</small></button>`}</div>`; };
    X.ECRANS.coms = k => {
        const x = trouver(k); if (!x) return X.va('vibz'); let i = 0;
        const siens = x.qui === 'moi' ? (x.com || []).filter(c => x.t + c.a <= X.now()).map(c => { c.v = 1; return lui(c.q || fan(h(c.n)), dire(c.t), k, 'c' + i++, x) + (c.r ? lui('moi', proteger(c.r), k, 'r' + i, x) : ''); }) : x.mot ? [] : Array.from({ length: Math.min(12, nbComs(x)) }, (_, n) => lui(fan(Math.floor(x.t) * 7 + n * 53 + x.cible), dire(X.ADMIRE[(x.cible + n * 3) % X.ADMIRE.length]), k, 'c' + i++, x));
        X.ecran(`💬 ${nbCourt(nbComs(x))}`, `<div class="v-coms">${(x.mes || []).map((m, n) => lui('moi', proteger(m.t), k, 'm' + n, x) + (m.r ? lui(m.q, dire(m.r), k, 'q' + n, x) : '')).reverse().join('')}${(x.disc || []).map(([q, t], n) => X.nom(q) ? lui(q, dire(t), k, 'd' + n, x) : '').join('')}${siens.join('') || `<p class="t-rien">${L('Sois la première personne à commenter !', 'Be the first to comment!', 'Seja a primeira pessoa a comentar!', 'Schreib den ersten Kommentar!')}</p>`}</div>
            <div class="v-ecrire"><div class="v-emo">${['❤️', '😂', '🔥', '👏', '😍', '🤔', '😱', '🎉'].map(e => `<button onclick="document.getElementById('v-texte').value+='${e}'">${e}</button>`).join('')}</div><form class="t-ecrire" onsubmit="event.preventDefault();Vibz.commenter('${k}')"><input id="v-texte" maxlength="90" autocomplete="off" placeholder="${L('Ajoute un commentaire…', 'Add a comment…', 'Adicione um comentário…', 'Kommentar hinzufügen…')}"><button class="rond" aria-label="${L('Envoyer', 'Send', 'Enviar', 'Senden')}">➤</button></form></div>`, 'vibz');
        sauver();
    };
    function commenter(k) {
        const x = trouver(k), v = V(), t = nettoyer($('v-texte').value).slice(0, 90); if (!x || !t) return;
        const m = { t }; (x.mes = x.mes || []).push(m); x.mes = x.mes.slice(-8); fait('commenter'); flammer(x.qui); sonne();
        v.d.com = (v.d.com || 0) + 1; if (v.d.com <= R.comsPayes) X.gagner({ social: 2, ami: x.qui === 'moi' ? 0 : N.celebre(x.qui) ? 3 : 2 }, x.qui);
        X.va('coms', k);
        setTimeout(() => { const auteur = x.qui !== 'moi' && !x.qui.startsWith('m:') && Math.random() < (N.celebre(x.qui) ? .35 : .8); m.q = auteur ? x.qui : N.public(1)[0]; m.r = window.Social.libre(t); if ($('v-texte') && !$('v-texte').value && X.ouvert()) X.va('coms', k); else sauver(); if (auteur && N.celebre(x.qui)) { N.note(x.qui, '💬', ['a répondu à ton commentaire', 'replied to your comment', 'respondeu seu comentário', 'hat auf deinen Kommentar geantwortet']); X.badge(); } }, 1600);
    }
    function aimerCom(k, i) { const x = trouver(k); if (!x) return; x.cl = x.cl || {}; if (x.cl[i]) delete x.cl[i]; else { x.cl[i] = 1; sonne(900); fait('coms'); } sauver(); X.redessiner(); }

    // ───────── LES CLIPS : on fait défiler, comme en vrai ─────────
    const CLIPS = [
        ['danse', ['Attends la fin… 😱', 'Wait for the end… 😱', 'Espera o final… 😱', 'Warte bis zum Schluss… 😱']], ['danse', ['J’ai appris ça en deux jours', 'I learned this in two days', 'Aprendi isso em dois dias', 'In zwei Tagen gelernt']], ['dansevue', ['Ma ville est ma scène', 'My city is my stage', 'Minha cidade é meu palco', 'Meine Stadt ist meine Bühne']], ['dansevue', ['Les passants ont applaudi !', 'People passing by clapped!', 'Quem passava aplaudiu!', 'Die Leute haben geklatscht!']],
        ['vague', ['La vague de l’été 🌊', 'The wave of the summer 🌊', 'A onda do verão 🌊', 'Die Welle des Sommers 🌊']], ['foot', ['Célébration numéro 47', 'Celebration number 47', 'Comemoração número 47', 'Jubel Nummer 47']], ['basket', ['Une main, un panier, zéro stress', 'One hand, one hoop, zero stress', 'Uma mão, uma cesta, zero estresse', 'Eine Hand, ein Korb, null Stress']], ['gym', ['Jour 1. Je ne sens plus mes jambes.', 'Day 1. I cannot feel my legs.', 'Dia 1. Não sinto as pernas.', 'Tag 1. Ich spür meine Beine nicht.']],
        ['skate', ['50 essais pour ces 5 secondes', '50 tries for these 5 seconds', '50 tentativas pra estes 5 segundos', '50 Versuche für diese 5 Sekunden']], ['podium', ['Marche comme si le bus t’attendait', 'Walk like the bus is waiting', 'Desfile como se o ônibus te esperasse', 'Lauf, als würde der Bus warten']], ['dj', ['Le voisin a demandé le titre', 'The neighbour asked for the title', 'O vizinho perguntou o nome da música', 'Der Nachbar wollte den Titel wissen']], ['duodanse', ['Mon binôme a oublié les pas. Moi aussi.', 'My partner forgot the steps. So did I.', 'Minha dupla esqueceu os passos. Eu também.', 'Mein Partner hat die Schritte vergessen. Ich auch.']],
        ['danse', ['Version pyjama', 'Pyjama version', 'Versão pijama', 'Pyjama-Version']], ['foot', ['Il fallait le voir en vrai', 'You had to be there', 'Tinha que ver ao vivo', 'Das musste man live sehen']], ['vague', ['Mamie m’a battu', 'Grandma beat me', 'A vovó ganhou de mim', 'Oma hat mich geschlagen']], ['dj', ['Mets le son. Plus fort.', 'Turn it up. Louder.', 'Aumenta o som. Mais.', 'Mach lauter. Noch lauter.']]
    ];
    const TUBES = ['Banana Boogie', 'Kitchen Disco', 'Moonwalk Mambo', 'Lollipop Drift', 'Tokyo Slippers', 'Mama Samba', 'Coco Riddim', 'Pizza Funk'];
    const mesSons = () => p().inventory.released.map(x => x.name).slice(0, 4), tubes = () => [0, 1, 2].map(i => TUBES[(jour() + i * 3) % TUBES.length]);
    function clip(i) {
        const suivis = Object.keys(T().suivis || {}).filter(q => N.suivi(q) && X.nom(q)), [sc, txt] = au(CLIPS), sons = mesSons(), perso = sons.length && Math.random() < .3;
        const qui = i % 3 === 0 && suivis.length ? au(suivis) : i % 3 === 1 ? 's:' + au(Object.keys(N.STARS)) : fan(Math.floor(Math.random() * 900));
        const x = { qui, sc, txt, clip: 1, son: perso ? au(sons) : au(TUBES), perso, avec: sc === 'duodanse' ? fan(Math.floor(Math.random() * 900)) : '', cible: Math.round(300 + Math.random() ** 3 * 9e5), t: X.now() - 1e4 - i, cle: 'k' + Date.now().toString(36) + i };
        ailleurs.set(x.cle, x); return x;
    }
    const cote = x => { const k = cle(x), g = garde(x); return `<button onclick="Telephone.va('profil','${proteger(x.qui)}')">${X.tete(x.qui)}</button><button ${clic('aimerClip', k)}>${x.aime ? '❤️' : '🤍'}<small>${nbCourt(x.cible + (x.aime ? 1 : 0))}</small></button><button ${clic('coms', k)}>💬<small>${nbCourt(nbComs(x))}</small></button><button ${clic('partager', k)}>📤<small>${nbCourt(x.cible * .02)}</small></button><button ${clic('garder', k)}>${g ? '📌' : '🔖'}</button>`; };
    let serie = [];
    X.ECRANS.clips = suite => {
        if (suite === 1 || !serie.length) { serie.forEach(x => ailleurs.delete(x.cle)); serie = Array.from({ length: 9 }, (_, i) => clip(i)); }
        X.ecran('', `<div id="v-clips">${serie.map(x => `<section data-k="${x.cle}" ondblclick="Vibz.coeur(this,'${x.cle}')">${image(x.sc, x.qui, { avec: x.avec, grand: 1 })}<aside>${cote(x)}</aside><footer><b>${nom(x.qui)}${N.badge(x.qui)}</b>${N.suivi(x.qui) ? '' : N.bouton(x.qui)}<p>${dire(x.txt)}</p><small>🎵 ${proteger(x.son)}${x.perso ? ` <em>${L('Ton son !', 'Your song!', 'Sua música!', 'Dein Song!')}</em>` : ''}</small></footer></section>`).join('')}<section class="fin"><i>🎬</i><h3>${L('Encore ?', 'More?', 'Mais?', 'Mehr?')}</h3><button class="btn" onclick="Telephone.va('clips',1)">${L('D’autres clips', 'More clips', 'Mais clipes', 'Mehr Clips')}</button><button class="btn second" onclick="Telephone.va('creer')">🎵 ${L('Créer mon clip', 'Make my clip', 'Criar meu clipe', 'Eigenen Clip machen')}</button></section></div>${N.nav('clips')}`, 'vibz clips');
        const z = $('v-clips'); let vu = -1;
        const voir = () => { const i = Math.round(z.scrollTop / z.clientHeight), x = serie[i]; if (i === vu || !x) return; vu = i; if (x.vu) return; x.vu = 1; fait('clips'); const d = V().d; d.cl = (d.cl || 0) + 1; if (d.cl <= 8) { S().besoins.inspi = Math.min(100, S().besoins.inspi + 1); S().besoins.moral = Math.min(100, S().besoins.moral + 1); } if (x.perso && !d.perso) { d.perso = 1; X.gagner({ buzz: 2, moral: 3 }); notify(`🎵 ${L('Ton son sert dans un clip !', 'Your song is in a clip!', 'Sua música está num clipe!', 'Dein Song läuft in einem Clip!')}`, 'success'); } };
        z.addEventListener('scroll', voir, { passive: true }); voir();
        if (suite && suite !== 1) z.scrollTop = Math.max(0, serie.findIndex(x => x.cle === suite)) * z.clientHeight;
    };
    function majClips() { document.querySelectorAll('#v-clips section[data-k]').forEach(e => { const x = trouver(e.dataset.k); if (x) e.querySelector('aside').innerHTML = cote(x); }); X.visages2(); }
    function aimerClip(k) { const x = trouver(k); if (!x || x.aime) return; x.aime = 1; sonne(880); fait('aimer'); if (N.celebre(x.qui) || /^g/.test(x.qui)) X.gagner({ ami: 2 }, x.qui); rafraichir(); }

    // Créer un clip : un décor, un son, un effet
    const DECORS = [['danse', '🕺', 0], ['dansevue', '🏙️', 0], ['scene', '🎤', 0], ['vague', '🌊', 0], ['foot', '⚽', 0], ['basket', '🏀', 0], ['dj', '🎧', 500], ['skate', '🛹', 2e3], ['podium', '👠', 1e4]];
    let br = null;
    X.ECRANS.creer = () => {
        br = br || { sc: DECORS[jour() % 6][0], son: mesSons()[0] || tubes()[0], fx: null }; const v = V(), n = v.d.crees || 0, plein = n >= R.clipsParJour, i = tagDe(br.sc);
        const ligne = l => `<div class="t-vignettes">${l.map(([on, off, action, html]) => `<button class="${on ? 'is-on' : ''}" ${off ? 'disabled' : `onclick="${action}"`}>${html}</button>`).join('')}</div>`;
        X.ecran(`🎵 ${L('Mon clip', 'My clip', 'Meu clipe', 'Mein Clip')}`, `<div class="t-post"><div class="v-media">${image(br.sc, 'moi')}${br.fx ? voile(br.fx) : ''}<small class="v-son">🎵 ${proteger(br.son)}</small></div></div>
            ${ligne(DECORS.map(([sc, ic, f]) => [sc === br.sc, p().fans < f, `Vibz.regler('sc','${sc}')`, p().fans < f ? `🔒<small>${nbCourt(f)}</small>` : ic]))}${i >= 0 && estTag(i) ? `<p class="t-tend">🔥 <b>${L(...TAGS[i][2])}</b> ×1,5</p>` : ''}
            <h4 class="t-sous">🎵 ${L('Le son', 'The sound', 'O som', 'Der Sound')}</h4><div class="v-choix">${[...mesSons().map(s => [s, 1]), ...tubes().map(s => [s, 0])].map(([s, mien]) => `<button class="${s === br.son ? 'is-on' : ''}" ${clic('regler', 'son', s)}>${mien ? '⭐' : '🔥'} ${proteger(s)}</button>`).join('')}</div>
            <h4 class="t-sous">✨ ${L('Effet', 'Effect', 'Efeito', 'Effekt')}</h4>${ligne([[!br.fx, 0, `Vibz.regler('fx','')`, '🚫'], ...window.Catalogue.EFFETS.map(e => { const a = window.Style.a(e); return [br.fx === e.id, 0, a ? `Vibz.regler('fx','${e.id}')` : 'Vibz.effets()', a ? e.ic : `${e.ic}<small>🔒</small>`]; })])}
            <form class="t-ecrire" onsubmit="event.preventDefault();Vibz.publierClip()"><input id="v-titre" maxlength="60" autocomplete="off" placeholder="${L('Une phrase pour ton clip…', 'A line for your clip…', 'Uma frase pro seu clipe…', 'Ein Satz zu deinem Clip…')}"></form>
            <button class="btn large" onclick="Vibz.publierClip()">${plein ? `🎬 ${L('Une vidéo, un clip de plus', 'One video, one more clip', 'Um vídeo, mais um clipe', 'Ein Video, ein Clip mehr')}` : `${L('Publier', 'Post', 'Postar', 'Posten')} −5⚡ (${R.clipsParJour - n})`}</button>`, 'vibz');
    };
    function regler(k, v) { br[k] = v || null; const t = $('v-titre') ? $('v-titre').value : ''; X.redessiner(); $('v-titre').value = t; }
    function publierClip() {
        const v = V(), txt = nettoyer($('v-titre').value), faire = () => {
            if (!X.depenser(5)) return; const i = tagDe(br.sc), mien = mesSons().includes(br.son), force = (i >= 0 && estTag(i) ? 1.5 : 1) * (mien ? 1.25 : 1) * (br.fx ? 1.2 : 1) * (.7 + Math.random() * .8);
            v.d.crees = (v.d.crees || 0) + 1; T().fil.push({ qui: 'moi', clip: 1, t: X.now(), sc: br.sc, son: br.son, fx: br.fx, txt: txt || au(CLIPS.filter(c => c[0] === br.sc).concat([[0, ['Mon nouveau clip !', 'My new clip!', 'Meu clipe novo!', 'Mein neuer Clip!']]]))[1], cible: Math.round((14 + p().fans * .05) * force), com: X.commentaires(5) });
            br = null; fait('creer'); N.abonner(2); X.gagner({ fans: force, buzz: force > 1.4 ? 5 : 3, inspi: 3, social: 3 }); if (force > 1.5) { triggerConfetti(); notify(`🚀 ${L('Ton clip décolle !', 'Your clip is taking off!', 'Seu clipe decolou!', 'Dein Clip geht ab!')}`, 'success'); } X.son(660, .12); X.son(990, .2, .1); X.va('vibz');
        };
        (v.d.crees || 0) >= R.clipsParJour ? video(faire) : faire();
    }

    // ───────── BOOSTER : une vidéo ou quelques pièces, et la publication part plus loin ─────────
    function pousser(k) {
        const x = trouver(k); if (!x || x.pousse) return;
        const go = n => { x.pousse = 1; const fans = Math.round(x.cible * .02 * n) + 2; x.cible = Math.round(x.cible * n); (x.com = x.com || []).push(...X.commentaires(2).map(c => Object.assign(c, { a: X.now() - x.t + 3 + Math.random() * 30 }))); p().fans += fans; notify(`🚀 ×${n}  ⭐+${nbCourt(fans)}`, 'success'); triggerConfetti(); updateUI(); rafraichir(); };
        panneau(`🚀 ${L('Booster cette publication', 'Boost this post', 'Impulsionar esta publicação', 'Beitrag pushen')}`, [
            { ic: '🎬', nom: `${L('Regarder une vidéo', 'Watch a video', 'Assistir um vídeo', 'Video ansehen')} : ×${R.pousseVideo} ❤️`, off: Boutique.reste() <= 0, fn: () => video(() => go(R.pousseVideo)) }, { ic: '🪙', nom: `${L('Grand boost', 'Big boost', 'Superimpulso', 'Großer Push')} : ×${R.pousseOr} ❤️`, c: `🪙 ${R.prixPousse}`, fn: () => payer(R.prixPousse, () => go(R.pousseOr)) }
        ]);
    }

    // ───────── PUBLIER : tout ce qu'on peut créer ─────────
    X.ECRANS.nouveau = () => {
        const v = V(), t = T(), c = (ic, a, b, e, off) => `<button ${off ? 'disabled' : `onclick="${e}"`}><i>${ic}</i><b>${a}</b><small>${b}</small></button>`;
        X.ecran(`➕ ${L('Créer', 'Create', 'Criar', 'Erstellen')}`, `<div class="v-creer">${[
            c('📸', L('Photo', 'Photo', 'Foto', 'Foto'), L('Un lieu, une pose, une phrase', 'A place, a pose, a line', 'Um lugar, uma pose, uma frase', 'Ein Ort, eine Pose, ein Satz'), `Telephone.va('publier')`), c('🎵', L('Clip', 'Clip', 'Clipe', 'Clip'), L('Danse sur ton son', 'Dance to your song', 'Dance sua música', 'Tanz zu deinem Song'), `Telephone.va('creer')`),
            c('⭕', 'Story', L('Pour la journée', 'For the day', 'Só por hoje', 'Für heute'), 'Reseau.maStory()'), c('💭', L('Pensée', 'Thought', 'Pensamento', 'Gedanke'), L('Des mots, une couleur', 'Words and a colour', 'Palavras e uma cor', 'Worte und eine Farbe'), `Telephone.va('pensee')`, v.d.pensee),
            c('🔴', L('Direct', 'Live', 'Ao vivo', 'Live'), t.direct ? L('Demain', 'Tomorrow', 'Amanhã', 'Morgen') : L('Parle à tes fans', 'Talk to your fans', 'Fale com seus fãs', 'Sprich mit deinen Fans'), `Telephone.va('direct')`), c('📊', L('Sondage', 'Poll', 'Enquete', 'Umfrage'), L('Fais voter', 'Let them vote', 'Deixe votarem', 'Lass abstimmen'), 'Social.monSondage()', t.sondJ === jour()),
            c('❓', L('Questions', 'Questions', 'Perguntas', 'Fragen'), `${Math.min(3, v.d.q)}/3`, `Telephone.va('questions')`, v.d.q >= 3), c('💥', 'Clash', L('Pour rire', 'Just for fun', 'Só de brincadeira', 'Nur zum Spaß'), 'Buzz.choisir()')].join('')}</div><button class="v-carteclub c-carte" onclick="Telephone.va('createur')"><i>🚀</i><span><b>${L('Espace créateur', 'Creator space', 'Espaço do criador', 'Creator-Bereich')}</b><small>${L('Série, défi, salon vocal, produits, ligue', 'Show, challenge, voice room, merch, league', 'Série, desafio, sala de voz, produtos, liga', 'Serie, Challenge, Sprachraum, Fanartikel, Liga')}</small></span><em>›</em></button>${N.nav('nouveau')}`, 'vibz');
    };
    let teinte = 0;
    X.ECRANS.pensee = () => X.ecran(`💭 ${L('Pensée', 'Thought', 'Pensamento', 'Gedanke')}`, `<div class="v-pensee" id="v-apercu" style="background:${COULEURS[teinte]}"><textarea id="v-idee" maxlength="110" placeholder="${L('À quoi tu penses ?', 'What’s on your mind?', 'No que você está pensando?', 'Was denkst du gerade?')}"></textarea></div><div class="t-vignettes">${COULEURS.map((c, i) => `<button style="background:${c}" onclick="Vibz.colorer(${i})" aria-label="${i + 1}"></button>`).join('')}</div><button class="v-tous" onclick="Vibz.inspirer()">🎲 ${L('Donne-moi une idée', 'Give me an idea', 'Me dá uma ideia', 'Gib mir eine Idee')}</button><button class="btn large" onclick="Vibz.penser()">${L('Publier', 'Post', 'Postar', 'Posten')}</button>`, 'vibz');
    function colorer(i) { teinte = i; $('v-apercu').style.background = COULEURS[i]; }
    function inspirer() { $('v-idee').value = L(...au(PENSEES)); }
    function penser() { const v = V(), t = nettoyer($('v-idee').value); if (!t) return $('v-idee').focus(); if (v.d.pensee) return; v.d.pensee = 1; T().fil.push({ qui: 'moi', t: X.now(), sc: 'cafe', pensee: teinte, txt: t, cible: Math.round((7 + p().fans * .02) * (.7 + Math.random())), com: X.commentaires(3) }); fait('publier'); X.gagner({ social: 4, moral: 2, fans: .5 }); X.va('vibz'); }

    // ───────── QUESTIONS DES FANS ─────────
    X.QUESTIONS.push(
        [['Tu dors combien d’heures ?', 'How many hours do you sleep?', 'Quantas horas você dorme?', 'Wie viele Stunden schläfst du?'], ['Avec les siestes ? Vingt.', 'Naps included? Twenty.', 'Com as sonecas? Vinte.', 'Mit Nickerchen? Zwanzig.'], ['Huit, c’est sacré', 'Eight, it is sacred', 'Oito, é sagrado', 'Acht, das ist heilig']], [['Chocolat ou vanille ?', 'Chocolate or vanilla?', 'Chocolate ou baunilha?', 'Schoko oder Vanille?'], ['Les deux. Dans le même bol.', 'Both. In the same bowl.', 'Os dois. Na mesma tigela.', 'Beides. In einer Schüssel.'], ['Chocolat, sans hésiter', 'Chocolate, no doubt', 'Chocolate, sem dúvida', 'Schoko, ganz klar']],
        [['Quel est ton plus grand rêve ?', 'What is your biggest dream?', 'Qual é seu maior sonho?', 'Was ist dein größter Traum?'], ['Un stade qui chante avec moi', 'A stadium singing with me', 'Um estádio cantando comigo', 'Ein Stadion, das mitsingt'], ['Une piscine de confiture', 'A swimming pool of jam', 'Uma piscina de geleia', 'Ein Pool voller Marmelade']], [['Qui t’inspire ?', 'Who inspires you?', 'Quem te inspira?', 'Wer inspiriert dich?'], ['Ma famille, tous les jours', 'My family, every day', 'Minha família, todo dia', 'Meine Familie, jeden Tag'], ['Mon chat. Il assume tout.', 'My cat. Zero regrets.', 'Meu gato. Zero arrependimento.', 'Meine Katze. Null Reue.']],
        [['Tu ranges ta chambre ?', 'Do you tidy your room?', 'Você arruma o quarto?', 'Räumst du dein Zimmer auf?'], ['Je pousse tout sous le lit', 'I push it all under the bed', 'Empurro tudo pra baixo da cama', 'Alles kommt unters Bett'], ['Chaque dimanche, en musique', 'Every Sunday, with music', 'Todo domingo, com música', 'Jeden Sonntag, mit Musik']], [['Ton premier concert, c’était comment ?', 'What was your first show like?', 'Como foi seu primeiro show?', 'Wie war dein erster Auftritt?'], ['Six personnes, dont ma mère', 'Six people, my mum included', 'Seis pessoas, contando minha mãe', 'Sechs Leute, meine Mama inklusive'], ['J’ai pleuré de joie', 'I cried with joy', 'Chorei de alegria', 'Ich hab vor Freude geweint']]
    );
    X.ECRANS.questions = () => {
        const v = V(), i = h('q' + jour(), v.d.q) % X.QUESTIONS.length, q = X.QUESTIONS[i], f = fan(h('qf' + jour(), v.d.q));
        X.ecran(`❓ ${L('Questions de tes fans', 'Questions from your fans', 'Perguntas dos seus fãs', 'Fragen deiner Fans')}`, v.d.q >= 3 ? `<div class="t-fin"><i>💌</i><p>${L('Tu as répondu à tout. Demain, il y en aura d’autres !', 'All answered. There will be more tomorrow!', 'Respondeu tudo. Amanhã tem mais!', 'Alles beantwortet. Morgen gibt es neue!')}</p><button class="btn" onclick="Telephone.va('vibz')">OK</button></div>`
            : `<div class="v-question">${X.tete(f)}<b>${nom(f)}</b><p>${L(...q[0])}</p></div><div class="t-choix">${[1, 2].map(n => `<button ${clic('repondre', i, n)}>${L(...q[n])}</button>`).join('')}</div><p class="t-tend">${v.d.q + 1}/3</p>`, 'vibz');
    };
    function repondre(i, n) { const v = V(), q = X.QUESTIONS[i]; v.d.q++; T().st.unshift({ qui: 'moi', sc: au(['cafe', 'studio', 'livre']), txt: `${L(...q[0])} ${L(...q[n])}`, vues: Math.round(p().fans * .3) + 4 }); fait('questions'); X.gagner({ fans: .25, social: 3, moral: 1 }); sonne(); X.va('questions'); }

    // ───────── LES DIRECTS DES AUTRES ─────────
    const CHAT = [['Je suis en retard, j’ai raté quoi ?', 'I’m late, what did I miss?', 'Cheguei tarde, o que perdi?', 'Bin zu spät, was hab ich verpasst?'], ['Coucou de ma cuisine !', 'Hello from my kitchen!', 'Oi da minha cozinha!', 'Hallo aus meiner Küche!'], ['Chante la chanson du pigeon !', 'Sing the pigeon song!', 'Canta a música do pombo!', 'Sing das Taubenlied!'], ['On est combien ??', 'How many are we??', 'Somos quantos??', 'Wie viele sind wir??'], ['Mon wifi pleure', 'My wifi is crying', 'Meu wifi tá chorando', 'Mein WLAN weint'], ['Dis bonjour à ma sœur !', 'Say hi to my sister!', 'Manda oi pra minha irmã!', 'Grüß meine Schwester!'], ['Le chien derrière 😂', 'The dog in the back 😂', 'O cachorro lá atrás 😂', 'Der Hund da hinten 😂'], ['Meilleur direct de la semaine', 'Best live of the week', 'Melhor live da semana', 'Bester Live der Woche']];
    const directs = () => { const s = N.parRang(), l = s.filter(N.suivi), a = amis().filter(q => N.suivi(q)); return [...new Set([l[h('d1', jour()) % (l.length || 1)], s[h('d2', jour()) % s.length], a[h('d3', jour()) % (a.length || 1)], s[h('d4', jour()) % s.length]].filter(Boolean))]; };
    const enDirect = () => `<div class="t-stories v-directs">${directs().map(q => `<button onclick="Telephone.va('regarder','${q}')">${X.tete(q)}<u>LIVE</u><small>${nom(q).split(' ')[0]}</small></button>`).join('')}</div>`;
    X.ECRANS.regarder = q => {
        const v = V(), sc = ['dj', 'danse', 'scene', 'vague'][h(q, jour()) % 4], celebre = N.celebre(q), vues = celebre ? 4e3 + h(q, jour()) % 9e5 : 20 + h(q) % 300; let n = 0;
        X.ecran(`<b class="t-live">LIVE</b> ${nom(q)}${N.badge(q)}`, `<div class="v-live">${image(sc, q, { grand: 1 })}<b class="v-vues">👁 ${nbCourt(vues)}</b><div id="v-chat"></div><button class="v-bat" onclick="Vibz.battre()" aria-label="❤️">❤️</button></div><div class="v-dons">${R.dons.map(([ic, c, a], i) => `<button ${clic('offrir', q, i)} ${!c && v.d.rose === q ? 'disabled' : ''}><i>${ic}</i><b>${c ? `🪙 ${c}` : L('Offert', 'Free', 'Grátis', 'Gratis')}</b><small>${celebre ? '🌟' : '👥'}+${a}</small></button>`).join('')}</div>${N.nav('')}`, 'vibz');
        const parler = () => ecrire(fan(Math.floor(Math.random() * 900)), L(...au([...CHAT, ...X.GENTILS.slice(4, 5)]))); parler();
        const t = setInterval(() => { if (!$('v-chat')) return; n++ % 4 === 3 ? ecrire(q, L(...au([['Merci d’être là !', 'Thanks for being here!', 'Valeu por estarem aqui!', 'Danke, dass ihr da seid!'], ['Je vous entends chanter d’ici', 'I can hear you singing from here', 'Ouço vocês cantando daqui', 'Ich hör euch bis hierher singen'], ['Encore une et je mange', 'One more, then I eat', 'Mais uma e vou comer', 'Noch eins, dann ess ich']]))) : parler(); }, 1900);
        X.enJeu(false, () => clearInterval(t)); fait('live'); sauver();
    };
    const ecrire = (q, t) => { const z = $('v-chat'); if (!z) return; const e = document.createElement('p'); e.innerHTML = `<b>${nom(q)}</b> ${t}`; z.append(e); while (z.children.length > 5) z.firstChild.remove(); };
    function battre() { const z = document.querySelector('.v-live'); if (!z || z.querySelectorAll('.v-vole').length > 12) return; const e = document.createElement('i'); e.className = 'v-vole'; e.textContent = au(['❤️', '💛', '💜', '🌟']); e.style.right = 8 + Math.random() * 46 + 'px'; z.append(e); sonne(500 + Math.random() * 500); setTimeout(() => e.remove(), 1300); }
    function offrir(q, i) {
        const [ic, c, a] = R.dons[i], v = V(), go = () => { if (!c) v.d.rose = q; for (let k = 0; k < 6; k++) setTimeout(battre, k * 90); ecrire('moi', ic); X.gagner({ ami: a, moral: 2 }, q); setTimeout(() => ecrire(q, `${ic} ${F(['Merci {moi} !!', 'Thank you {moi}!!', 'Valeu {moi}!!', 'Danke {moi}!!'])}`), 700); if (!c) { const b = document.querySelector('.v-dons button'); if (b) b.disabled = true; } };
        c ? payer(c, go) : go();
    }

    // ───────── LES GROUPES ─────────
    // [icône, nom, décor, sujets : question, puis deux réponses avec la réaction du groupe]
    const GROUPES = {
        musique: ['🎹', ['Sons de chambre', 'Bedroom producers', 'Produtores de quarto', 'Schlafzimmer-Sounds'], 'studio', [
            [['Votre astuce contre la page blanche ?', 'Your cure for writer’s block?', 'Sua dica contra o bloqueio criativo?', 'Euer Tipp gegen Schreibblockade?'], [['Une promenade sans téléphone', 'A walk without a phone', 'Uma volta sem celular', 'Spaziergang ohne Handy'], ['J’essaie ce soir !', 'Trying it tonight!', 'Vou tentar hoje!', 'Probier ich heute Abend!']], [['J’enregistre mon grille-pain', 'I record my toaster', 'Gravo minha torradeira', 'Ich nehme meinen Toaster auf'], ['Le kick du siècle 😂', 'Kick of the century 😂', 'O kick do século 😂', 'Kick des Jahrhunderts 😂']]],
            [['Refrain d’abord ou couplet d’abord ?', 'Chorus first or verse first?', 'Refrão primeiro ou verso primeiro?', 'Erst Refrain oder erst Strophe?'], [['Refrain ! Toujours.', 'Chorus! Always.', 'Refrão! Sempre.', 'Refrain! Immer.'], ['Équipe refrain 🙌', 'Team chorus 🙌', 'Time refrão 🙌', 'Team Refrain 🙌']], [['Le titre. Le reste suivra.', 'The title. The rest will follow.', 'O título. O resto vem depois.', 'Der Titel. Der Rest kommt schon.'], ['Méthode audacieuse', 'Bold method', 'Método ousado', 'Mutige Methode']]]]],
        animaux: ['🐾', ['Mon animal est une star', 'My pet is a star', 'Meu bicho é uma estrela', 'Mein Tier ist ein Star'], 'chien', [
            [['Il dort où, le vôtre ?', 'Where does yours sleep?', 'Onde o seu dorme?', 'Wo schläft eures?'], [['Sur moi. En diagonale.', 'On me. Diagonally.', 'Em cima de mim. Na diagonal.', 'Auf mir. Diagonal.'], ['Pareil ! Je n’ai plus de lit.', 'Same! I have no bed left.', 'Igual! Não tenho mais cama.', 'Genauso! Ich hab kein Bett mehr.']], [['Dans son panier, comme un ange', 'In a basket, like an angel', 'Na caminha, como um anjo', 'Im Körbchen, wie ein Engel'], ['On ne te croit pas 😂', 'We don’t believe you 😂', 'Ninguém acredita 😂', 'Glauben wir nicht 😂']]],
            [['Le nom le plus drôle ?', 'Funniest pet name?', 'O nome mais engraçado?', 'Der lustigste Name?'], [['Monsieur Moustache', 'Mister Whiskers', 'Senhor Bigode', 'Herr Schnurrbart'], ['Il a l’air d’un notaire', 'He sounds like a lawyer', 'Parece nome de advogado', 'Klingt wie ein Notar']], [['Patate', 'Potato', 'Batata', 'Kartoffel'], ['PATATE ❤️❤️❤️', 'POTATO ❤️❤️❤️', 'BATATA ❤️❤️❤️', 'KARTOFFEL ❤️❤️❤️']]]]],
        cuisine: ['🍳', ['Cuisine et catastrophes', 'Cooking and disasters', 'Cozinha e desastres', 'Kochen und Katastrophen'], 'cuisine', [
            [['Votre plus grosse catastrophe ?', 'Your biggest disaster?', 'Seu maior desastre?', 'Eure größte Katastrophe?'], [['Sucre et sel, inversés', 'Swapped sugar and salt', 'Troquei açúcar e sal', 'Zucker und Salz vertauscht'], ['Le classique des classiques', 'A true classic', 'Um clássico', 'Der Klassiker']], [['J’ai fait brûler de l’eau', 'I burned water', 'Queimei água', 'Ich hab Wasser anbrennen lassen'], ['Un talent rare 😱', 'A rare talent 😱', 'Um talento raro 😱', 'Ein seltenes Talent 😱']]],
            [['Pâtes ou riz ?', 'Pasta or rice?', 'Massa ou arroz?', 'Nudeln oder Reis?'], [['Pâtes', 'Pasta', 'Massa', 'Nudeln'], ['Avec beaucoup de fromage !', 'With loads of cheese!', 'Com muito queijo!', 'Mit ganz viel Käse!']], [['Riz', 'Rice', 'Arroz', 'Reis'], ['Le riz unit le monde', 'Rice unites the world', 'O arroz une o mundo', 'Reis verbindet die Welt']]]]],
        danse: ['💃', ['Ça danse ici', 'We dance here', 'Aqui se dança', 'Hier wird getanzt'], 'danse', [
            [['Comment apprendre un pas difficile ?', 'How do you learn a hard step?', 'Como aprender um passo difícil?', 'Wie lernt man einen schweren Schritt?'], [['Lentement, puis plus vite', 'Slowly, then faster', 'Devagar, depois mais rápido', 'Langsam, dann schneller'], ['Le meilleur conseil du groupe', 'Best tip in the group', 'A melhor dica do grupo', 'Bester Tipp der Gruppe']], [['Je tombe, je me relève, je salue', 'I fall, get up and bow', 'Caio, levanto e agradeço', 'Hinfallen, aufstehen, verbeugen'], ['Standing ovation 👏', 'Standing ovation 👏', 'Aplausos de pé 👏', 'Standing Ovations 👏']]],
            [['Vous dansez où ?', 'Where do you dance?', 'Onde vocês dançam?', 'Wo tanzt ihr?'], [['Dans la cuisine', 'In the kitchen', 'Na cozinha', 'In der Küche'], ['Le vrai dancefloor', 'The real dance floor', 'A verdadeira pista', 'Die wahre Tanzfläche']], [['Partout. Même au supermarché.', 'Everywhere. Even at the shop.', 'Em todo lugar. Até no mercado.', 'Überall. Sogar im Supermarkt.'], ['Rayon yaourts, 18 h ?', 'Yoghurt aisle, 6 pm?', 'Corredor dos iogurtes, 18h?', 'Joghurtregal, 18 Uhr?']]]]],
        voyage: ['🧳', ['Valises perdues', 'Lost suitcases', 'Malas perdidas', 'Verlorene Koffer'], 'kyoto', [
            [['La première chose dans votre valise ?', 'First thing in your suitcase?', 'A primeira coisa na sua mala?', 'Das Erste in eurem Koffer?'], [['Douze paires de chaussettes', 'Twelve pairs of socks', 'Doze pares de meia', 'Zwölf Paar Socken'], ['Pour trois jours. Logique.', 'For three days. Of course.', 'Pra três dias. Lógico.', 'Für drei Tage. Logisch.']], [['Mon oreiller', 'My pillow', 'Meu travesseiro', 'Mein Kissen'], ['Une personne sage', 'A wise person', 'Uma pessoa sábia', 'Ein weiser Mensch']]],
            [['Mer, ville ou montagne ?', 'Sea, city or mountains?', 'Mar, cidade ou montanha?', 'Meer, Stadt oder Berge?'], [['Là où il y a à manger', 'Wherever the food is', 'Onde tiver comida', 'Da, wo es Essen gibt'], ['Quelqu’un me comprend enfin', 'Someone finally gets me', 'Alguém me entende', 'Endlich versteht mich jemand']], [['La mer, pour écrire', 'The sea, to write songs', 'O mar, pra compor', 'Das Meer, zum Schreiben'], ['Envoie-nous une chanson !', 'Send us a song!', 'Manda uma música!', 'Schick uns einen Song!']]]]],
        rire: ['😂', ['Blagues de papa', 'Dad jokes', 'Piadas de tio', 'Papa-Witze'], 'cinema', [
            [['Blague du jour ? Allez-y !', 'Joke of the day? Go!', 'Piada do dia? Vai!', 'Witz des Tages? Los!'], [['Que fait une fraise sur un cheval ? Tagada !', 'What do you call a sleeping dinosaur? A dino-snore!', 'O que o pato disse pra pata? Vem quá!', 'Was ist gelb und schießt? Eine Banone!'], ['Je quitte le groupe 😂', 'I am leaving this group 😂', 'Vou sair do grupo 😂', 'Ich verlasse die Gruppe 😂']], [['Je la garde pour mon concert', 'Saving it for my show', 'Vou guardar pro meu show', 'Die heb ich mir fürs Konzert auf'], ['On prend nos billets !', 'Buying tickets now!', 'Já vamos comprar ingresso!', 'Wir kaufen schon Karten!']]],
            [['Qui rit le plus fort chez vous ?', 'Who laughs loudest at home?', 'Quem ri mais alto na sua casa?', 'Wer lacht bei euch am lautesten?'], [['Ma tante. On l’entend au port.', 'My aunt. You can hear her at the harbour.', 'Minha tia. Dá pra ouvir do porto.', 'Meine Tante. Man hört sie am Hafen.'], ['Invite-la !', 'Invite her!', 'Convida ela!', 'Lad sie ein!']], [['Moi. Avant la fin de la blague.', 'Me. Before the joke ends.', 'Eu. Antes de a piada acabar.', 'Ich. Noch vor der Pointe.'], ['Le meilleur public', 'The best audience', 'O melhor público', 'Das beste Publikum']]]]]
    };
    const membres = k => 12e3 + h(k) % 48e4;
    const bandeGroupes = () => `<h4 class="t-sous">👥 ${L('Groupes', 'Groups', 'Grupos', 'Gruppen')}</h4><div class="v-groupes">${Object.entries(GROUPES).map(([k, g]) => { const v = V(), dedans = v.gr[k] !== undefined; return `<button onclick="Telephone.va('groupe','${k}')"><i>${g[0]}</i><b>${L(...g[1])}</b><small>${nbCourt(membres(k))} 👤${dedans ? v.d.gr[k] ? ' · ✓' : ' · 💬 1' : ''}</small></button>`; }).join('')}</div>`;
    X.ECRANS.groupe = k => {
        const g = GROUPES[k], v = V(), dedans = v.gr[k] !== undefined, s = g[3][(jour() + h(k)) % g[3].length], fait_ = v.d.gr[k], a = [0, 1, 2].map(i => fan(h(k, jour() + i))), pts = v.gr[k] || 0;
        X.ecran(`${g[0]} ${L(...g[1])}`, `<p class="t-tend">${nbCourt(membres(k) + (dedans ? 1 : 0))} 👤${dedans ? ` · ${pts >= 5 ? `🌟 ${L('Membre star', 'Star member', 'Membro estrela', 'Star-Mitglied')}` : `🌟 ${pts}/5`}` : ''}</p>
            ${dedans ? '' : `<button class="btn large" ${clic('rejoindre', k)}>➕ ${L('Rejoindre le groupe', 'Join the group', 'Entrar no grupo', 'Gruppe beitreten')}</button>`}
            <article class="t-post mot"><header><button class="t-qui" onclick="Telephone.va('profil','${a[0]}')">${X.tete(a[0])}<span><b>${nom(a[0])}</b><small>${L('Sujet du jour', 'Topic of the day', 'Assunto do dia', 'Thema des Tages')}</small></span></button></header><div class="t-barre"><p>${L(...s[0])}</p></div><div class="b-bloc"><div class="b-dit">${X.tete(a[1])}<span>${L(...s[fait_ === 1 ? 2 : 1][0])}</span></div>
            ${fait_ ? `<div class="b-dit moi"><span>${L(...s[fait_][0])}</span></div><div class="b-dit">${X.tete(a[2])}<span>${L(...s[fait_][1])}</span></div>` : dedans ? `<div class="b-choix">${[1, 2].map(n => `<button ${clic('parlerGroupe', k, n)}>${L(...s[n][0])}</button>`).join('')}</div>` : ''}</div></article>
            <div class="t-grille">${[0, 1, 2, 3, 4, 5].map(i => { const q = fan(h(k + i, jour() >> 1)); return `<button onclick="Telephone.va('profil','${q}')" aria-label="${nom(q)}">${image(g[2], q, { fixe: 1 })}</button>`; }).join('')}</div>${N.nav('')}`, 'vibz');
    };
    function rejoindre(k) { V().gr[k] = 0; X.son(880, .1); X.gagner({ social: 3 }); X.va('groupe', k); }
    function parlerGroupe(k, n) { const v = V(); if (v.d.gr[k]) return; v.d.gr[k] = n; v.gr[k]++; fait('groupe'); X.gagner(v.gr[k] === 5 ? { pieces: 10, fans: 1, social: 5 } : { social: 4, moral: 3, fans: .15 }); if (v.gr[k] === 5) triggerConfetti(); X.va('groupe', k); }

    // ───────── LE FAN-CLUB ─────────
    const CLUB = [['mot', '💌', ['Écrire un mot doux', 'Write a sweet note', 'Escrever um recadinho', 'Liebe Zeilen schreiben'], 0, 4], ['affiche', '🖼️', ['Envoyer des affiches', 'Send posters', 'Enviar pôsteres', 'Poster verschicken'], 1500, 8], ['ecoute', '🎧', ['Écoute tous ensemble', 'Listening party', 'Ouvir todos juntos', 'Gemeinsam Musik hören'], 0, 6], ['gouter', '🧁', ['Organiser un goûter', 'Host a snack party', 'Fazer um lanche', 'Ein Kaffeekränzchen geben'], 6000, 14]];
    const niveau = () => Math.floor(Math.sqrt(V().club.xp / 12)) + 1, seuil = n => (n - 1) ** 2 * 12, membresClub = () => Math.max(4, Math.round(p().fans * .04)) + V().club.xp * 3;
    const nomClub = () => { const i = V().club.nom || 0; return F([['Team {moi}', 'Team {moi}', 'Team {moi}', 'Team {moi}'], ['La bande à {moi}', 'The {moi} Crew', 'A turma de {moi}', 'Die {moi}-Bande'], ['Les Étoiles de {moi}', '{moi}’s Stars', 'Estrelas de {moi}', '{moi}s Sterne'], ['Planète {moi}', 'Planet {moi}', 'Planeta {moi}', 'Planet {moi}']][i]); };
    X.ECRANS.club = () => {
        const v = V(), c = v.club, n = niveau(), du = c.nv < n - 1, tops = N.public(5);
        X.ecran(`💜 ${L('Fan-club', 'Fan club', 'Fã-clube', 'Fanclub')}`, `<div class="v-club"><i>💜</i><h3>${proteger(nomClub())}</h3><button ${clic('nommer')}>✏️ ${L('Changer de nom', 'Change name', 'Mudar o nome', 'Name ändern')}</button><p>${nbCourt(membresClub())} ${L('membres', 'members', 'membros', 'Mitglieder')} · ${L('Niveau', 'Level', 'Nível', 'Level')} ${n}</p><div class="t-but"><div><i style="width:${(c.xp - seuil(n)) / (seuil(n + 1) - seuil(n)) * 100}%"></i></div></div></div>
            ${du ? `<button class="btn large" ${clic('cadeauClub')}>🎁 ${L('Cadeau de niveau', 'Level gift', 'Presente de nível', 'Level-Geschenk')} · 🪙 ${10 * (c.nv + 1)}</button>` : ''}
            <div class="t-choix v-actions">${CLUB.map(([k, ic, t, prix, xp]) => `<button ${v.d.club[k] ? 'disabled' : clic('animer', k)}>${ic} ${L(...t)}<em>${v.d.club[k] ? '✓' : `${prix ? Monde.prix(prix) + ' · ' : ''}💜+${xp}`}</em></button>`).join('')}</div>
            <h4 class="t-sous">🏅 ${L('Tes plus grands fans', 'Your biggest fans', 'Seus maiores fãs', 'Deine größten Fans')}</h4><div class="t-liste">${tops.map((q, i) => `<div><b>${['🥇', '🥈', '🥉', '4', '5'][i]}</b><button class="t-qui" onclick="Telephone.va('profil','${q}')">${X.tete(q)}<span><b>${nom(q)}</b><small>❤️ ${nbCourt(900 - i * 140 + c.xp)}</small></span></button></div>`).join('')}</div>
            <h4 class="t-sous">🎨 ${L('Créations de fans', 'Fan creations', 'Criações dos fãs', 'Kreationen deiner Fans')}</h4><div class="t-grille">${['gateau', 'danse', 'mode', 'scene', 'studio', 'guitare'].map((sc, i) => { const q = fan(h('art' + i, jour())); return `<button onclick="Telephone.va('profil','${q}')" aria-label="${nom(q)}">${image(sc, q, { fixe: 1 })}</button>`; }).join('')}</div>${N.nav('')}`, 'vibz');
    };
    function animer(k) {
        const v = V(), [, ic, , prix, xp] = CLUB.find(x => x[0] === k); if (v.d.club[k]) return; const n = convertPrice(prix); if (p().cash < n) { X.fermer(); return Guide.manque('argent', n); }
        p().cash -= n; v.d.club[k] = 1; const avant = niveau(); v.club.xp += xp; fait('club'); X.gagner({ fans: xp / 10, moral: 3, buzz: k === 'ecoute' ? 3 : 0 }); if (niveau() > avant) { triggerConfetti(); notify(`💜 ${L('Niveau', 'Level', 'Nível', 'Level')} ${niveau()} !`, 'success'); } else notify(`${ic} 💜+${xp}`, 'success'); X.redessiner();
    }
    function cadeauClub() { const c = V().club, n = 10 * (c.nv + 1); if (c.nv >= niveau() - 1) return; c.nv++; triggerConfetti(); X.gagner({ pieces: n }); X.redessiner(); }
    function nommer() { const c = V().club; c.nom = ((c.nom || 0) + 1) % 4; sauver(); X.redessiner(); }

    // ───────── STATISTIQUES, PALIERS ET MARQUES ─────────
    const RANGS = [['Petit compte', 'Small account', 'Conta pequena', 'Kleiner Account'], ['Compte qui monte', 'Rising account', 'Conta em alta', 'Aufsteiger'], ['Compte repéré', 'Spotted account', 'Conta notada', 'Entdeckt'], ['Compte vérifié', 'Verified account', 'Conta verificada', 'Verifiziert'], ['Influence nationale', 'National influence', 'Influência nacional', 'Landesweit bekannt'], ['Star mondiale', 'Global star', 'Estrela mundial', 'Weltstar'], ['Légende de Vibz', 'Vibz legend', 'Lenda do Vibz', 'Vibz-Legende']];
    const rang = () => R.paliers.filter(x => p().fans >= x[0]).length, offres = () => { const l = window.SPONSORS || []; return [0, 1].map(i => l[(jour() + i * 3) % l.length]).filter(Boolean); }, cachet = i => convertPrice(4000 + i * 5000 + p().fans * .4);
    X.ECRANS.stats = () => {
        const v = V(), miens = T().fil.filter(x => x.qui === 'moi' && !x.rp), hist = [...v.hist.filter(x => x[0] < jour()).slice(-6), [jour(), p().fans]], max = Math.max(...hist.map(x => x[1]), 1), min = Math.min(...hist.map(x => x[1])) * .92, top = [...miens].sort((a, b) => b.cible - a.cible)[0], total = miens.reduce((s, x) => s + x.cible, 0), r = rang(), suite = R.paliers[r], du = v.pal < r;
        const c = (ic, n, t) => `<div><i>${ic}</i><b>${n}</b><small>${t}</small></div>`, dernier = hist.length > 1 ? hist[hist.length - 1][1] - hist[hist.length - 2][1] : 0;
        X.ecran(`📈 ${L('Mes statistiques', 'My stats', 'Minhas estatísticas', 'Meine Statistiken')}`, `<div class="v-courbe"><p><b>${nbCourt(p().fans)}</b> ${L('abonnés', 'followers', 'seguidores', 'Follower')} <em>${dernier >= 0 ? '▲' : '▼'} ${nbCourt(Math.abs(dernier))}</em></p><div>${hist.map(([j, n]) => `<span><i style="height:${Math.max(6, (n - min) / (max - min || 1) * 100)}%"></i><small>${j + 1}</small></span>`).join('')}</div></div>
            <div class="v-chiffres">${c('👁️', nbCourt(total * 9 + p().fans * .4), L('vues', 'views', 'visualizações', 'Aufrufe'))}${c('❤️', nbCourt(total), L('j’aime', 'likes', 'curtidas', 'Likes'))}${c('💬', nbCourt(miens.reduce((s, x) => s + nbComs(x), 0)), L('réponses', 'replies', 'respostas', 'Antworten'))}${c('🔁', nbCourt(total * .03), L('partages', 'shares', 'compartilhamentos', 'Teilungen'))}</div>
            ${top ? `<h4 class="t-sous">🏆 ${L('Ta meilleure publication', 'Your best post', 'Sua melhor publicação', 'Dein bester Beitrag')}</h4><button class="v-top" onclick="Telephone.va('voir','${cle(top)}')">${top.pensee !== undefined ? `<div class="v-pensee" style="background:${COULEURS[top.pensee % 5]}"></div>` : top.img ? `<img src="${top.img}" alt="">` : image(top.sc, top.sujet || 'moi', { avec: top.avec, fixe: 1 })}<span>${dire(top.txt)}<b>❤️ ${nbCourt(top.cible)}</b></span></button>` : ''}
            <h4 class="t-sous">🎖️ ${L(...RANGS[r])}</h4>${suite ? `<div class="t-objectif"><b>${L('Prochain palier', 'Next milestone', 'Próxima meta', 'Nächste Stufe')} : ${L(...RANGS[r + 1])} · 🪙 ${suite[1]}</b><div class="t-but"><span>⭐</span><div><i style="width:${Math.min(100, p().fans / suite[0] * 100)}%"></i></div><b>${nbCourt(p().fans)}/${nbCourt(suite[0])}</b></div></div>` : ''}${du ? `<button class="btn large" ${clic('palier')}>🎁 ${L(...RANGS[v.pal + 1])} · 🪙 ${R.paliers[v.pal][1]}</button>` : ''}
            <h4 class="t-sous">🤝 ${L('Marques du jour', 'Brands today', 'Marcas do dia', 'Marken heute')}</h4><div class="t-liste">${offres().map((m, i) => { const min_ = 300 * (1 + i * 9), ok = p().fans >= min_, f = (v.d.mq || {})[i]; return `<div class="v-marque"><span><b>${proteger(m.name)}</b><small>${f ? `✓ ${L('Publié', 'Posted', 'Publicado', 'Gepostet')}` : ok ? `💰 ${nbCourt(cachet(i))} ${window.CURRENCY && CURRENCY.symbol || ''}` : `🔒 ⭐ ${nbCourt(min_)}`}</small></span>${f || !ok ? '' : `<button class="t-suivre" ${clic('marque', i)}>${L('Accepter', 'Accept', 'Aceitar', 'Annehmen')}</button>`}</div>`; }).join('')}</div>${N.nav('')}`, 'vibz');
    };
    function palier() { const v = V(); if (v.pal >= rang()) return; const n = R.paliers[v.pal][1]; v.pal++; triggerConfetti(); X.gagner({ pieces: n, moral: 5 }); X.redessiner(); }
    function marque(i) {
        const m = offres()[i], n = cachet(i);
        panneau(`🤝 ${proteger(m.name)}`, [['😎', ['Texte classe', 'Classy caption', 'Texto elegante', 'Stilvoller Text'], ['Avec {a}, tout va plus loin.', 'With {a}, everything goes further.', 'Com {a}, tudo vai mais longe.', 'Mit {a} geht alles weiter.'], { buzz: 2 }, 1.2], ['😂', ['Texte drôle', 'Funny caption', 'Texto engraçado', 'Lustiger Text'], ['{a} m’a payé, et j’ai tout dépensé en goûters.', '{a} paid me and I spent it all on snacks.', '{a} me pagou e gastei tudo em lanche.', '{a} hat mich bezahlt, ich hab alles für Snacks ausgegeben.'], { fans: .8, moral: 3 }, 1]].map(([ic, t, txt, fx, k]) => ({ ic, nom: L(...t), c: `💰 ${nbCourt(n * k)}`, fn: () => {
            const v = V(); v.d.mq = v.d.mq || {}; if (v.d.mq[i]) return; v.d.mq[i] = 1; p().cash += Math.round(n * k); T().fil.push({ qui: 'moi', t: X.now(), sc: au(['mode', 'cafe', 'gym', 'repas']), spons: m.name, txt: F(txt, { a: m.name }), cible: Math.round(10 + p().fans * .035), com: X.commentaires(4) }); X.gagner(fx); X.va('vibz');
        } })));
    }

    // ───────── MISSIONS DU JOUR ─────────
    const MISSIONS = {
        aimer: ['❤️', 5, ['Aime 5 publications', 'Like 5 posts', 'Curta 5 publicações', 'Like 5 Beiträge']], commenter: ['💬', 2, ['Laisse 2 commentaires', 'Leave 2 comments', 'Deixe 2 comentários', 'Schreib 2 Kommentare']], clips: ['🎬', 5, ['Regarde 5 clips', 'Watch 5 clips', 'Assista a 5 clipes', 'Schau 5 Clips']], suivre: ['➕', 1, ['Suis une nouvelle personne', 'Follow someone new', 'Siga alguém novo', 'Folge jemand Neuem']], publier: ['📸', 1, ['Publie quelque chose', 'Post something', 'Publique algo', 'Poste etwas']],
        creer: ['🎵', 1, ['Crée un clip', 'Make a clip', 'Crie um clipe', 'Mach einen Clip']], serie: ['📺', 1, ['Tourne un épisode de ta série', 'Film an episode of your show', 'Grave um episódio da sua série', 'Dreh eine Folge deiner Serie']], salon: ['🎙️', 1, ['Ouvre un salon vocal', 'Host a voice room', 'Abra uma sala de voz', 'Öffne einen Sprachraum']], garder: ['🔖', 2, ['Enregistre 2 publications', 'Save 2 posts', 'Salve 2 publicações', 'Speichere 2 Beiträge']], partager: ['📤', 1, ['Partage une publication', 'Share a post', 'Compartilhe uma publicação', 'Teile einen Beitrag']], live: ['🔴', 1, ['Regarde un direct', 'Watch a live', 'Assista a uma live', 'Schau einen Live-Stream']], groupe: ['👥', 1, ['Réponds dans un groupe', 'Answer in a group', 'Responda num grupo', 'Antworte in einer Gruppe']], club: ['💜', 1, ['Anime ton fan-club', 'Cheer up your fan club', 'Anime seu fã-clube', 'Kümmer dich um deinen Fanclub']], questions: ['❓', 3, ['Réponds à 3 fans', 'Answer 3 fans', 'Responda a 3 fãs', 'Antworte 3 Fans']]
    };
    const missions = () => { const k = Object.keys(MISSIONS), l = []; for (let i = 0; l.length < 3; i++) { const m = k[h('m' + i, jour()) % k.length]; if (!l.includes(m)) l.push(m); } return l; }, avance = m => Math.min(MISSIONS[m][1], V().d.n[m] || 0), finie = m => avance(m) >= MISSIONS[m][1];
    function fait(m) { if (!MISSIONS[m]) return; Createur.geste(m); const d = V().d, avant = finie(m); d.n[m] = (d.n[m] || 0) + 1; if (!avant && finie(m) && missions().includes(m)) { X.son(1046, .12); notify(`🎯 ${L(...MISSIONS[m][2])} ✓`, 'success'); } }
    const bandeMissions = () => { const l = missions(), d = V().d, n = l.filter(finie).length, du = l.some(m => finie(m) && !d.pris[m]) || (n === 3 && !d.pris.bonus); return d.pris.bonus ? '' : `<button class="v-missions ${du ? 'du' : ''}" onclick="Telephone.va('missions')"><b>🎯 ${L('Missions du jour', 'Daily missions', 'Missões do dia', 'Tagesmissionen')}</b><span>${l.map(m => `<i class="${finie(m) ? 'ok' : ''}">${MISSIONS[m][0]}</i>`).join('')}</span><u>${du ? '🎁' : `${n}/3`}</u></button>`; };
    X.ECRANS.missions = () => {
        const d = V().d, l = missions(), tout = l.every(finie), prix = (k, n, ok) => d.pris[k] ? '<b>✓</b>' : ok ? `<span class="v-prix"><button ${clic('prendre', k, 1)}>🪙 ${n}</button><button ${clic('prendre', k, 3)}>🎬 ×3</button></span>` : `<b>🪙 ${n}</b>`;
        X.ecran(`🎯 ${L('Missions du jour', 'Daily missions', 'Missões do dia', 'Tagesmissionen')}`, `<div class="t-liste v-mis">${l.map(m => `<div class="${finie(m) ? 'is-on' : ''}"><i>${MISSIONS[m][0]}</i><span><b>${L(...MISSIONS[m][2])}</b><div class="t-but"><div><i style="width:${avance(m) / MISSIONS[m][1] * 100}%"></i></div><b>${avance(m)}/${MISSIONS[m][1]}</b></div></span>${prix(m, R.mission, finie(m))}</div>`).join('')}<div class="${tout ? 'is-on' : ''}"><i>🎁</i><span><b>${L('Les trois missions', 'All three missions', 'As três missões', 'Alle drei Missionen')}</b></span>${prix('bonus', R.bonus, tout)}</div></div>${N.nav('')}`, 'vibz');
    };
    function prendre(k, n) { const d = V().d, ok = k === 'bonus' ? missions().every(finie) : finie(k); if (!ok || d.pris[k]) return; const go = () => { if (d.pris[k]) return; d.pris[k] = 1; triggerConfetti(); X.gagner({ pieces: (k === 'bonus' ? R.bonus : R.mission) * n }); X.redessiner(); }; n > 1 ? video(go) : go(); }

    // ───────── LE FIL ─────────
    let onglet = 'pour', limite = 14;
    const coin = () => `<span class="v-haut"><button onclick="Telephone.va('notes')" aria-label="${L('Notifications', 'Notifications', 'Notificações', 'Mitteilungen')}">🔔${N.nouvelles() ? `<u>${N.nouvelles()}</u>` : ''}</button><button onclick="Telephone.va('messages')" aria-label="${L('Messages', 'Messages', 'Mensagens', 'Nachrichten')}">✉️${X.nonLusMsg() ? `<u>${X.nonLusMsg()}</u>` : ''}</button></span>`;
    const apercuClips = () => { if (!serie.length) serie = Array.from({ length: 9 }, (_, i) => clip(i)); return `<h4 class="t-sous">🎬 ${L('Clips pour toi', 'Clips for you', 'Clipes pra você', 'Clips für dich')}</h4><div class="t-bande v-bande">${serie.slice(0, 5).map(x => `<button onclick="Telephone.va('clips','${x.cle}')">${image(x.sc, x.qui, { avec: x.avec, fixe: 1 })}<small>▶ ${nbCourt(x.cible * 7)}</small></button>`).join('')}</div>`; };
    X.ECRANS.vibz = () => {
        const tout = X.parus(), l = onglet === 'abo' ? tout.filter(x => x.qui === 'moi' || N.suivi(x.qui)) : tout, posts = l.slice(0, limite).map(X.post), mettre = (i, html) => { if (html) posts.splice(Math.min(i, posts.length), 0, html); };
        if (onglet === 'pour') { mettre(12, bandeGroupes()); mettre(8, X.carteClub()); mettre(5, N.suggestions()); mettre(2, apercuClips()); if (window.EnLigne) mettre(1, EnLigne.carteVibz()); }
        X.ecran(`📸 Vibz ${coin()}`, `${N.stories()}${bandeMissions()}${window.Buzz.bandeau()}${Createur.onglets(onglet)}${posts.join('') || `<p class="t-rien">${L('Suis des gens pour remplir ce fil.', 'Follow people to fill this feed.', 'Siga pessoas para encher este feed.', 'Folge Leuten, um diesen Feed zu füllen.')}</p>`}${l.length > limite ? `<button class="btn second large" ${clic('encore')}>${L('Voir plus', 'See more', 'Ver mais', 'Mehr sehen')}</button>` : `<p class="t-rien">✅ ${L('Tu es à jour !', 'You’re all caught up!', 'Você está em dia!', 'Du bist auf dem neuesten Stand!')}</p>`}${N.nav('vibz')}`, 'vibz');
        X.badge(); sauver();
    };
    function voirOnglet(k) { onglet = k; limite = 14; X.va('vibz'); }
    function encore() { limite += 14; X.redessiner(); }
    X.carteClub = () => `<button class="v-carteclub" onclick="Telephone.va('club')"><i>💜</i><span><b>${proteger(nomClub())}</b><small>${nbCourt(membresClub())} ${L('membres t’attendent', 'members are waiting for you', 'membros te esperam', 'Mitglieder warten auf dich')}</small></span><em>›</em></button>`;

    // ───────── EXPLORER ET HASHTAGS ─────────
    const explorer = () => `<h4 class="t-sous">🔴 ${L('En direct', 'Live now', 'Ao vivo agora', 'Jetzt live')}</h4>${enDirect()}<h4 class="t-sous">🔥 ${L('Tendances', 'Trending', 'Em alta', 'Trends')}</h4><div class="v-tendances">${tendances().slice(0, 6).map(([i, n], r) => `<button ${clic('tag', i)}><b>${r + 1}</b><span>${L(...TAGS[i][2])}<small>${nbCourt(n)} ${L('publications', 'posts', 'publicações', 'Beiträge')}</small></span><i>${TAGS[i][1]}</i></button>`).join('')}</div>${bandeGroupes()}`;
    const tag = i => X.va('tag', i);
    X.ECRANS.tag = i => {
        const v = V(), t = TAGS[i], n = tendances().find(x => x[0] === i)[1], chaud = estTag(i), on = v.tags[i], miens = X.parus().filter(x => x.sc === t[0] && !x.mot && x.pensee === undefined && !x.af).slice(0, 4);
        X.ecran(L(...t[2]), `<div class="v-club"><i>${t[1]}</i><h3>${L(...t[2])}</h3><p>${nbCourt(n)} ${L('publications', 'posts', 'publicações', 'Beiträge')}${chaud ? ' · 🔥 ×1,5' : ''}</p></div><div class="t-duo"><button class="btn" ${clic('participer', i)}>${t[1]} ${L('Participer', 'Join in', 'Participar', 'Mitmachen')}</button><button class="t-suivre ${on ? 'oui' : ''}" ${clic('suivreTag', i)}>${on ? '✓ ' + L('Suivi', 'Following', 'Seguindo', 'Gefolgt') : '＋ ' + L('Suivre', 'Follow', 'Seguir', 'Folgen')}</button></div>
            <div class="t-grille">${Array.from({ length: 9 }, (_, k) => { const q = k % 4 === 1 ? 's:' + Object.keys(N.STARS)[h(i + 'x' + k, jour()) % Object.keys(N.STARS).length] : fan(h(i + 'y' + k, jour())); return `<button onclick="Telephone.va('profil','${q}')" aria-label="${nom(q)}">${image(t[0], q, { fixe: 1 })}</button>`; }).join('')}</div>${miens.map(X.post).join('')}${N.nav('chercher')}`, 'vibz');
    };
    function suivreTag(i) { const v = V(); if (v.tags[i]) delete v.tags[i]; else v.tags[i] = 1; sonne(); sauver(); X.redessiner(); }
    function participer(i) { X.va('publier'); X.lieu(TAGS[i][0]); }

    // ───────── PROFIL ─────────
    const HUMEURS = [['🎤', ['Je chante, donc je suis', 'I sing, therefore I am', 'Canto, logo existo', 'Ich singe, also bin ich']], ['🚀', ['Direction les étoiles', 'Heading for the stars', 'Rumo às estrelas', 'Auf zu den Sternen']], ['🍕', ['Payable en pizza', 'I accept pizza', 'Aceito pagamento em pizza', 'Bezahlung in Pizza möglich']], ['😴', ['Talent naturel pour la sieste', 'Naturally gifted napper', 'Talento natural pra soneca', 'Naturtalent im Schlafen']], ['💃', ['Je danse même assis', 'I dance even sitting down', 'Danço até sentado', 'Ich tanze sogar im Sitzen']], ['🎧', ['Le volume à fond, le cœur aussi', 'Volume up, heart open', 'Volume no máximo, coração também', 'Volle Lautstärke, volles Herz']], ['🌍', ['Bientôt dans ta ville', 'Coming to your town soon', 'Em breve na sua cidade', 'Bald in deiner Stadt']], ['🦄', ['Unique en son genre', 'One of a kind', 'Peça única', 'Ein echtes Unikat']]];
    const profil = q => {
        if (q !== 'moi') { const f = flamme(q), l = q.startsWith('s:') ? N.parRang().filter(x => x !== q && !N.suivi(x)).slice(h(q) % 6).slice(0, 5) : []; return `${f ? `<p class="t-tend">${f} ${L('jours de suite', 'days in a row', 'dias seguidos', 'Tage in Folge')}</p>` : ''}${directs().includes(q) ? `<button class="btn large" onclick="Telephone.va('regarder','${q}')">🔴 ${L('Regarder le direct', 'Watch the live', 'Assistir à live', 'Live ansehen')}</button>` : ''}${l.length ? `<h4 class="t-sous">✨ ${L('Comptes similaires', 'Similar accounts', 'Contas parecidas', 'Ähnliche Accounts')}</h4><div class="t-stories">${l.map(x => `<button onclick="Telephone.va('profil','${x}')">${X.tete(x)}<small>${nom(x).split(' ')[0]}</small></button>`).join('')}</div>` : ''}`; }
        const v = V(), e = HUMEURS[v.hum]; const b = (ic, t, ec, n) => `<button onclick="Telephone.va('${ec}')"><i>${ic}</i>${t}${n ? `<u>${n}</u>` : ''}</button>`;
        return `<button class="v-humeur" ${clic('humeur')}>${e ? `${e[0]} ${L(...e[1])}` : `✏️ ${L('Ajoute une bio', 'Add a bio', 'Adicione uma bio', 'Bio hinzufügen')}`}</button><div class="v-raccourcis">${b('📈', L('Stats', 'Stats', 'Dados', 'Statistik'), 'stats', v.pal < rang() ? '🎁' : '')}${b('💜', L('Fan-club', 'Fan club', 'Fã-clube', 'Fanclub'), 'club', v.club.nv < niveau() - 1 ? '🎁' : '')}${b('🔖', L('Enregistrés', 'Saved', 'Salvos', 'Gespeichert'), 'gardes')}${b('🎯', L('Missions', 'Missions', 'Missões', 'Missionen'), 'missions')}</div>`;
    };
    function humeur() { panneau(L('Ta bio', 'Your bio', 'Sua bio', 'Deine Bio'), HUMEURS.map(([ic, t], i) => ({ ic, nom: L(...t), c: V().hum === i ? '✓' : '', fn: () => { V().hum = i; rafraichir(); } }))); }
    X.ECRANS.gardes = () => X.ecran(`🔖 ${L('Enregistrés', 'Saved', 'Salvos', 'Gespeichert')}`, `<div class="t-grille">${V().sav.map(x => `<button ${clic('rouvrir', x.cle)} aria-label="${nom(x.qui)}">${x.pensee !== undefined ? `<div class="v-pensee" style="background:${COULEURS[x.pensee % 5]}"><p>${dire(x.txt)}</p></div>` : image(x.sc, x.sujet || x.qui, { avec: x.avec, fixe: 1 })}</button>`).join('') || `<p class="t-rien">${L('Touche 🔖 sous une publication pour la retrouver ici.', 'Tap 🔖 under a post to find it here.', 'Toque em 🔖 numa publicação para achá-la aqui.', 'Tippe unter einem Beitrag auf 🔖, um ihn hier zu finden.')}</p>`}</div>${N.nav('profil')}`, 'vibz');
    function rouvrir(k) { if (!T().fil.some(x => cle(x) === k)) { const x = V().sav.find(y => y.cle === k); if (x) T().fil.push(Object.assign({}, x)); } X.va('voir', k); }

    // ───────── NOTIFICATIONS PAR TYPE ─────────
    let tri = 'tout'; const TRI = { tout: () => 1, coeur: n => '❤️😍🔁📤'.includes(n.ic), com: n => '💬📣'.includes(n.ic), gens: n => '👤🌟'.includes(n.ic) };
    X.ECRANS.notes = () => {
        const l = T().notes || [], vus = l.filter(n => X.nom(n.q) && TRI[tri](n));
        X.ecran(`🔔 ${L('Notifications', 'Notifications', 'Notificações', 'Mitteilungen')}`, `<div class="puces v-puces">${[['tout', L('Tout', 'All', 'Tudo', 'Alle')], ['coeur', '❤️'], ['com', '💬'], ['gens', '👤']].map(([k, t]) => `<button class="${k === tri ? 'is-on' : ''}" ${clic('trier', k)}>${t}</button>`).join('')}</div><div class="t-liste">${vus.map(n => `<div class="${n.v ? '' : 'is-on'}"><button class="t-qui" onclick="Telephone.va('profil','${proteger(n.q)}')">${X.tete(n.q)}<span><b>${nom(n.q)}${N.badge(n.q)}</b><small>${n.ic} ${L(...n.t)}</small></span></button>${n.q.startsWith('f:') ? N.bouton(n.q) : ''}</div>`).join('') || `<p class="t-rien">${L('Rien pour l’instant.', 'Nothing yet.', 'Nada por enquanto.', 'Noch nichts.')}</p>`}</div>${N.nav('')}`, 'vibz');
        if (tri === 'tout') l.forEach(n => { n.v = 1; }); X.badge(); sauver();
    };
    function trier(k) { tri = k; X.va('notes'); }
    const NOTES = [['❤️', ['a aimé ta publication', 'liked your post', 'curtiu sua publicação', 'gefällt dein Beitrag']], ['📣', ['a parlé de toi dans un commentaire', 'mentioned you in a comment', 'mencionou você num comentário', 'hat dich in einem Kommentar erwähnt']], ['🔁', ['a republié ta publication', 'reposted your post', 'republicou sua publicação', 'hat deinen Beitrag geteilt']], ['😍', ['a réagi à ta story', 'reacted to your story', 'reagiu ao seu story', 'hat auf deine Story reagiert']], ['📤', ['a envoyé ton profil à un ami', 'sent your profile to a friend', 'enviou seu perfil a um amigo', 'hat dein Profil weitergeschickt']]];

    // ───────── CHAQUE MATIN ─────────
    function matin(dans) {
        const v = V(), t = T(), pub = (qui, o, a, b) => t.fil.push(Object.assign({ qui, t: dans(a, b), sc: 'cafe', cible: 30 + Math.floor(Math.random() * 900) }, o));
        if (!v.hist.length || v.hist[v.hist.length - 1][0] < jour()) v.hist.push([jour(), p().fans]); v.hist = v.hist.slice(-8);
        const pe = melange(PENSEES), g = melange(amis()), inf = melange(INFOS), gens = melange(Array.from({ length: 900 }, (_, i) => i)).slice(0, 8).map(fan), stars = melange(Object.keys(N.STARS)).map(k => 's:' + k);
        [gens[0], g[0] || gens[1], gens[2]].forEach((q, i) => pub(q, { txt: pe[i], pensee: Math.floor(Math.random() * 5) }, i * 150 - 80, i * 190 + 60));
        inf.filter((x, i) => inf.findIndex(y => y[0] === x[0]) === i).slice(0, 2).forEach(([q, sc, txt], i) => pub(q, { sc, txt, cible: 9e3 + Math.floor(Math.random() * 9e4) }, i * 240 - 100, i * 260 + 60));
        // Un carrousel de vacances et deux clips
        const voy = melange(['plage', 'kyoto', 'londres', 'newyork', 'paris', 'agra', 'siam', 'pekin', 'montgolfiere']); pub(g[1] || stars[0], { sc: voy[0], suite: voy.slice(1, 3), txt: ['Souvenirs de vacances, fais défiler 👉', 'Holiday memories, swipe 👉', 'Lembranças de férias, passe pro lado 👉', 'Urlaubserinnerungen, wisch weiter 👉'], cible: 200 + Math.floor(Math.random() * 4e3) }, -60, 200);
        [stars[1], gens[3]].forEach((q, i) => { const [sc, txt] = au(CLIPS.filter(c => c[0] !== 'duodanse')); pub(q, { sc, txt, clip: 1, son: au([...TUBES, ...mesSons()]), cible: i ? 800 : 6e4 }, i * 200, 220 + i * 200); });
        if (t.fil.some(x => x.qui === 'moi')) melange(NOTES).slice(0, p().fans > 500 ? 3 : 1).forEach(([ic, m]) => N.note(N.public(1)[0], ic, m));
        // Les hashtags que tu suis
        Object.keys(v.tags).slice(0, 3).forEach((i, k) => pub(gens[4 + k], { sc: TAGS[i][0], txt: X.ADMIRE.length ? TAGS[i][2] : '' }, k * 100, k * 140 + 90));
    }

    // Les gestes déjà connus comptent pour les missions et les flammes
    const suivi_ = (o, k, avant, apres) => { const f = o[k]; o[k] = (...a) => { const c = avant(...a), r = f(...a); if (c) apres(...a, c); return r; }; };
    suivi_(X, 'aimer', i => T().fil[i] && !T().fil[i].aime && T().fil[i], (i, x) => { fait('aimer'); flammer(x.qui); }); suivi_(X, 'commenter', i => T().fil[i] && !T().fil[i].dit && T().fil[i], (i, k, x) => { fait('commenter'); flammer(x.qui); });
    suivi_(X, 'publier', () => T().fil.length ? T().fil[T().fil.length - 1].t + '|' + T().pubs : '|' + T().pubs, (k, avant) => { if (+String(avant).split('|')[1] === T().pubs) return; fait('publier'); const x = T().fil.filter(y => y.qui === 'moi').pop(), i = x ? tagDe(x.sc) : -1; if (x && !x.img && i >= 0 && estTag(i)) { x.cible = Math.round(x.cible * 1.5); notify(`🔥 ${L(...TAGS[i][2])} ×1,5`, 'success'); } });
    suivi_(N, 'suivre', q => !N.suivi(q), () => fait('suivre'));

    window.Vibz = { fait, MISSIONS, media, outils, plus, sous, tags, tous, pied, coeur, garder, menu, partager, coms: k => X.va('coms', k), commenter, aimerCom, aimerClip, regler, publierClip, effets: () => { X.fermer(); window.Catalogue.effets(); }, pousser, colorer, inspirer, penser, repondre, battre, offrir, rejoindre, parlerGroupe, animer, cadeauClub, nommer, palier, marque, prendre, voirOnglet, encore, tag, suivreTag, participer, explorer, profil, humeur, rouvrir, trier, matin, fait, flamme, fermerPanneau };
})();
