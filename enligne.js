/**
 * STARLIFE — Les vrais joueurs
 * Chaque joueur devient un artiste comme les autres : on le voit dans les charts, dans Vibz, en battle et en feat.
 * Entre deux joueurs du même groupe d'âge et d'accord tous les deux, de vrais messages ; sinon des phrases toutes prêtes.
 * Toutes les règles sont vérifiées par le serveur : changer ce fichier ne sert à rien.
 * Rien n'est en direct : une petite visite au serveur de temps en temps, et le jeu marche toujours sans réseau.
 * Aucune donnée personnelle : un nom de scène fait de deux mots du jeu, des codes de couleurs, des nombres. Jamais la photo.
 * Le serveur est dans le dossier « serveur » du projet.
 */
window.REGLAGES_ENLIGNE = {
    serveur: 'https://starlife.kwenistudio.workers.dev',        // l'adresse du serveur ; vide = tout ceci reste invisible
    heures: 4,          // une visite automatique au plus toutes les 4 heures quand le monde est grand (bien plus souvent quand il est petit)
    minutes: 1,         // attente entre deux visites demandées à la main
    ecoute: 8,          // secondes entre deux relevés quand une conversation est ouverte
    vibz: .45,          // part des publications écrites par de vrais joueurs
    envois: 6           // messages par visite
};

(function () {
    'use strict';
    const R = window.REGLAGES_ENLIGNE, L = (...a) => window.T(a), $ = id => document.getElementById(id), S = () => Sim.etat(), p = () => game.player, X = window.Telephone, N = window.Reseau, A = window.Artistes, G = window.Regions, au = l => l[Math.floor(Math.random() * l.length)], borne = (x, a, b) => Math.max(a, Math.min(b, x));
    // Pour les essais, sur l'ordinateur seulement : ?serveur=8790
    const essai = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]serveur=(\d+)/.exec(location.search), URL_ = essai ? `http://localhost:${essai[1]}` : R.serveur;
    const M1 = 'Nova,Luna,Zuri,Kito,Mila,Rio,Aya,Neo,Lila,Sol,Yuna,Tito,Maya,Enzo,Nia,Kai,Zoé,Milo,Inaya,Leo,Suki,Bao,Amara,Theo,Lina,Noa,Kenzo,Jade,Malik,Iris,Oumy,Hugo,Selma,Ravi,Dina,Yan,Awa,Nino,Kira,Omar,Lola,Tao,Zina,Max,Emi,Sami,Rosa,Ife'.split(',');
    const M2 = 'Soleil,Comète,Velvet,Tempo,Mango,Galaxie,Tonnerre,Corail,Cactus,Neon,Safran,Vinyle,Papaya,Lagune,Confetti,Jazz,Turbo,Cannelle,Bolero,Orbit,Cobalt,Samba,Praline,Zenith,Tornado,Melody,Kiwi,Aurora,Panda,Echo,Baobab,Lotus,Disco,Citron,Phoenix,Tango,Pixel,Topaze,Mambo,Everest,Caramel,Polka,Jungle,Saturne,Origami,Fiesta,Koala,Cosmos'.split(',');
    // Ce qu'on peut dire à tout le monde : des phrases toutes prêtes, donc toujours gentilles
    const DITS = [
        ['studio', ['Nouveau son en préparation, tenez-vous prêts !', 'New song in the works, get ready!', 'Música nova a caminho, preparem-se!', 'Neuer Song in Arbeit, macht euch bereit!']], ['scene', ['Merci au public de ce soir, vous étiez fous !', 'Thank you to tonight’s crowd, you were wild!', 'Obrigado ao público de hoje, vocês arrasaram!', 'Danke ans Publikum heute, ihr wart der Wahnsinn!']],
        ['repas', ['Je mange, puis je deviens une légende', 'First I eat, then I become a legend', 'Primeiro eu como, depois viro lenda', 'Erst essen, dann Legende werden']], ['mode', ['Nouveau look ! Vous validez ?', 'New look! Do you approve?', 'Visual novo! Aprovam?', 'Neuer Look! Gefällt er euch?']],
        ['danse', ['Qui danse avec moi ?', 'Who’s dancing with me?', 'Quem dança comigo?', 'Wer tanzt mit mir?']], ['studio', ['Je cherche quelqu’un pour un feat !', 'Looking for someone for a duet!', 'Procuro alguém para um feat!', 'Ich suche jemanden für ein Feature!']],
        ['scene', ['Qui ose me défier en battle ?', 'Who dares to battle me?', 'Quem tem coragem de me desafiar?', 'Wer traut sich, gegen mich anzutreten?']], ['gym', ['Séance de sport terminée. Où sont mes jambes ?', 'Workout done. Where are my legs?', 'Treino feito. Cadê minhas pernas?', 'Training fertig. Wo sind meine Beine?']],
        ['cafe', ['Un petit boulot aujourd’hui, le studio demain', 'Side job today, studio tomorrow', 'Bico hoje, estúdio amanhã', 'Heute Nebenjob, morgen Studio']], ['fete', ['Merci pour tout votre soutien ! 💛', 'Thank you for all your support! 💛', 'Obrigado por todo o apoio! 💛', 'Danke für eure Unterstützung! 💛']],
        ['plage', ['Pause plage. Le tube attendra.', 'Beach break. The hit can wait.', 'Pausa na praia. O hit pode esperar.', 'Strandpause. Der Hit kann warten.']], ['studio', ['J’ai rêvé d’un refrain. Je l’ai oublié.', 'I dreamed of a chorus. I forgot it.', 'Sonhei com um refrão. Esqueci.', 'Ich habe einen Refrain geträumt. Vergessen.']],
        ['mode', ['Maquillage terminé : 3 minutes. D’accord, 3 heures.', 'Make-up done: 3 minutes. Okay, 3 hours.', 'Maquiagem pronta: 3 minutos. Tá, 3 horas.', 'Make-up fertig: 3 Minuten. Okay, 3 Stunden.']], ['chien', ['Mon chien est mon premier fan', 'My dog is my number one fan', 'Meu cachorro é meu fã nº 1', 'Mein Hund ist mein größter Fan']],
        ['scene', ['Objectif : le sommet des charts !', 'Goal: the top of the charts!', 'Meta: o topo das paradas!', 'Ziel: die Spitze der Charts!']], ['fete', ['Bonjour à tous les pays du monde !', 'Hello to every country in the world!', 'Oi para todos os países do mundo!', 'Hallo an alle Länder der Welt!']]
    ];

    // Les textos : des phrases toutes prêtes, envoyées par leur numéro. Chacun les lit dans sa langue. C'est tout ce qu'on peut dire à quelqu'un d'un autre groupe d'âge.
    // On en ajoute seulement à la fin : l'ordre est le même pour tous les joueurs.
    const TEXTOS = [
        ['Coucou ! 👋', 'Hey there! 👋', 'Oi, oi! 👋', 'Huhu! 👋'], ['Ça va, toi ?', 'How’s it going?', 'Como você está?', 'Wie geht’s dir?'], ['Super, et toi ?', 'Great, and you?', 'Ótimo, e você?', 'Super, und dir?'], ['On fait un feat ?', 'Shall we record a duet?', 'Vamos gravar um feat?', 'Machen wir ein Feature?'],
        ['On se fait une battle ? 🔥', 'Up for a battle? 🔥', 'Bora uma batalha? 🔥', 'Lust auf ein Battle? 🔥'], ['Oui, avec plaisir !', 'Yes, with pleasure!', 'Sim, com prazer!', 'Ja, sehr gern!'], ['Pas maintenant, plus tard !', 'Not now, later!', 'Agora não, mais tarde!', 'Jetzt nicht, später!'], ['Merci beaucoup ! 💛', 'Thank you so much! 💛', 'Muito obrigado! 💛', 'Vielen Dank! 💛'],
        ['Bravo pour ton classement ! 🏆', 'Congrats on your ranking! 🏆', 'Parabéns pela sua posição! 🏆', 'Glückwunsch zu deinem Rang! 🏆'], ['J’adore ton style ! 👗', 'I love your style! 👗', 'Adoro seu estilo! 👗', 'Ich liebe deinen Stil! 👗'], ['Tes sons sont géniaux ! 🎵', 'Your songs are great! 🎵', 'Suas músicas são demais! 🎵', 'Deine Songs sind genial! 🎵'], ['Ma revanche arrive ! 😄', 'My revenge is coming! 😄', 'Minha revanche vem aí! 😄', 'Meine Revanche kommt! 😄'],
        ['Bien joué !', 'Well played!', 'Mandou bem!', 'Gut gespielt!'], ['Haha ! 😂', 'Haha! 😂', 'Hahaha! 😂', 'Haha, stark! 😂'], ['Bonne chance pour ton concert !', 'Good luck with your show!', 'Boa sorte no seu show!', 'Viel Glück bei deinem Konzert!'], ['Je suis au studio 🎙️', 'I’m at the studio 🎙️', 'Estou no estúdio 🎙️', 'Ich bin im Studio 🎙️'],
        ['Je suis au travail 💼', 'I’m at work 💼', 'Estou no trabalho 💼', 'Ich bin bei der Arbeit 💼'], ['Tu me suis ? Je te suis !', 'Follow me? I’ll follow you!', 'Me segue? Eu te sigo!', 'Folgst du mir? Ich folge dir!'], ['Comment tu gagnes autant de fans ?', 'How do you win so many fans?', 'Como você ganha tantos fãs?', 'Wie gewinnst du so viele Fans?'], ['Publie souvent, et dors bien !', 'Post often, and sleep well!', 'Poste sempre e durma bem!', 'Poste oft und schlaf gut!'],
        ['Écris un bon refrain !', 'Write a good chorus!', 'Escreva um bom refrão!', 'Schreib einen guten Refrain!'], ['Bonjour de mon pays ! 🌍', 'Hello from my country! 🌍', 'Um abraço do meu país! 🌍', 'Grüße aus meinem Land! 🌍'], ['Bonne nuit ! 🌙', 'Good night! 🌙', 'Boa noite! 🌙', 'Gute Nacht! 🌙'], ['À bientôt !', 'See you soon!', 'Até logo!', 'Bis bald!']
    ];

    // ───────── QUI SUIS-JE ─────────
    const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* plus de place : on garde l'ancien */ } };
    const tire = (n, l) => { const b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => l[x % l.length]).join(''); }, nouveau = () => ({ id: tire(10, 'abcdefghijkmnpqrstuvwxyz23456789'), cle: tire(32, '0123456789abcdef'), n: [Math.floor(Math.random() * 48), Math.floor(Math.random() * 48)] });
    let moi = lire('starlife_moi') || nouveau(), vue = lire('starlife_vue') || {}, occupe = false, defaut = '';
    const E = () => S().enl = S().enl || { on: 0, env: [], vu: 0, t: 0, mot: -1, feats: [], faits: [], vus: [] }, dispo = () => !!URL_, actif = () => dispo() && !!game.sim && !!E().on;
    const nomDe = x => `${M1[x.n[0] % 48]} ${M2[x.n[1] % 48]} #${x.i.slice(0, 4).toUpperCase()}`, monNom = () => nomDe({ n: moi.n, i: moi.id });

    // ───────── L'ÂGE ─────────
    // Demandé une fois, jamais montré. Même calcul que le serveur : 0 trop jeune, 1 mineur, 2 majeur.
    const an = () => S().an || lire('starlife_an') || 0, groupe = a => { const n = new Date().getFullYear() - a - 1; return n < 13 ? 0 : n < 18 ? 1 : 2; };
    // Les vrais messages restent sur cet appareil, à part de la partie : ils ne partent pas avec le compte
    let mots = lire('starlife_mots') || {}, decal = 0; const garder = () => { Object.values(mots).forEach(x => { x.l = x.l.slice(-80); }); ecrire('starlife_mots', mots); }, avecLui = i => mots[i] = mots[i] || { etat: '', l: [] };

    // ───────── UN JOUEUR DEVIENT UN ARTISTE ─────────
    const COUL = /^#[0-9a-f]{6}$/i, prend = (o, k, ok) => { const v = o && o[k]; return typeof v === 'string' && ok(v) ? v : undefined; };
    function spec(a) {
        const x = a.vrai, k = x.k || {}, v = k.v || {}, t = k.t || {}, w = Visage.auHasard(x.s, a.gr % 5000, a.pays), O = Visage.OPTIONS;
        ['peau', 'chev', 'iris', 'tissu'].forEach(q => { const c = prend(v, q, y => COUL.test(y)); if (c) w[q] = c; }); Object.keys(O).forEach(q => { const c = prend(v, q, y => O[q].includes(y)); if (c) w[q] = c; });
        const f = {}; Object.entries(k.f || {}).forEach(([q, id]) => { if (/^[klpbex]$/.test(q) && (id === '' || Beaute.TOUS.some(y => y.id === id))) f[q] = id; }); delete w.fard; if (Object.keys(f).length) w.fard = Beaute.resoudre(f);
        const ens = Modes.MONDE.find(y => y.id === t.ens), fem = x.s === 'f', m = prend(t, 'm', y => fem ? /^femme[1-6]$/.test(y) : /^homme[1-7]$/.test(y)) || (fem ? 'femme' : 'homme') + (1 + a.gr % 6), r = Object.assign({ m }, ens ? Modes.look(ens, x.s) : {}, { peau: w.peau, chev: w.chev, visage: w, sexe: x.s, h: fem ? 1.68 : 1.77 });
        if (!r.haut || !ens) r.haut = prend(t, 'haut', y => COUL.test(y)) || '#1767B3'; ['bas', 'pied'].forEach(q => { const c = !ens && prend(t, q, y => COUL.test(y)); if (c) r[q] = c; });
        r.porte = (Array.isArray(k.p) ? k.p : []).filter(id => Sim.donnees.OBJETS.some(o => o[0] === id && o[2] === 'look')).slice(0, 4); return r;
    }
    const bloques = () => S().enlB = S().enlB || [], juste = x => x && typeof x === 'object' && /^[a-z2-9]{10}$/.test(x.i) && !bloques().includes(x.i) && Array.isArray(x.n) && x.n.every(Number.isFinite) && /^[a-z]{2}$/.test(x.c) && Number.isFinite(x.f) && x.i !== moi.id;
    const Modele = G.LISTE[0].constructor, connus = () => S().enlC = S().enlC || {};
    let poses = [], PAR_ID = {};
    function poser(x, cache) {
        if (!juste(x)) return null; const c = G.pays(x.c) || G.pays(x.c === 'gb' ? 'uk' : 'fr') || G.PAYS[0], n = nomDe(x); let a = G.PAR['r:' + n];
        if (!a) { a = new Modele(n, 6, c, x.s === 'm' ? 'm' : 'f'); G.PAR[a.q] = a; } a.P = c; a.s = x.s === 'm' ? 'm' : 'f'; a.vrai = Object.assign({}, x, { s: a.s, f: borne(Math.floor(x.f), 0, 5e8), p: borne(x.p | 0, 1, 13), l: borne(x.l | 0, 1, 200) }); PAR_ID[x.i] = a;
        if (!cache && !poses.includes(a)) { poses.push(a); G.LISTE.push(a); G.DU[c.id].push(a); } return a;
    }
    // On remplace d'un coup les joueurs de la dernière visite
    function integrer() {
        const vieux = new Set(poses); if (vieux.size) { [G.LISTE, ...G.PAYS.map(c => G.DU[c.id])].forEach(l => { let k = 0; for (const a of l) if (!vieux.has(a)) l[k++] = a; l.length = k; }); poses.forEach(a => delete G.PAR[a.q]); poses = []; }
        PAR_ID = {}; if (actif()) { [...(vue.monde || []), ...(vue.pays || []), ...(vue.gens || [])].forEach(x => poser(x)); Object.values(connus()).forEach(x => poser(x, true)); } A.oublier();
    }
    // Ceux qu'on suit ou qui nous écrivent restent dans la partie
    function retenir(a) { const c = connus(); c[a.vrai.i] = a.vrai; const l = Object.keys(c); if (l.length > 40) l.slice(0, l.length - 40).forEach(k => delete c[k]); }

    // ───────── LA VISITE ─────────
    const numero = t => { const l = Monde.titres(), i = l.indexOf(t); return i >= 0 ? i : [...String(t)].reduce((s, c) => s + c.charCodeAt(0), 0) % l.length; };
    function ma() {
        const s = S(), v = Object.assign({}, s.visage || window.visageDepart(s.profil)), t = Object.assign({}, Monde.base(), s.tenue), e = E(), look = { v: {}, f: Object.assign({}, v.fk), t: {}, p: (s.porte || []).slice(0, 4) };
        ['peau', 'chev', 'iris', 'tissu', 'forme', 'yeux', 'sourcils', 'nez', 'bouche', 'cheveux', 'barbe', 'detail'].forEach(k => { if (typeof v[k] === 'string') look.v[k] = v[k]; }); ['ens', 'm', 'haut', 'bas', 'pied'].forEach(k => { if (typeof t[k] === 'string') look.t[k] = t[k]; });
        const sons = (p().inventory.released || []).filter(x => x.streams > 0).sort((a, b) => b.streams - a.streams).slice(0, 3);
        return { v: 1, id: moi.id, cle: moi.cle, n: moi.n, pays: window.PAYS_ACTIF.id, sexe: Monde.sexe(), fans: Math.round(p().fans), niv: p().level, force: borne(3 + Math.floor(p().level / 3) + Math.floor(s.talents.scene / 25), 1, 13), mot: e.mot, an: an() || undefined, titres: sons.map(x => [numero(x.name), Math.round(x.streams)]), look, envois: e.env.slice(0, R.envois), vu: e.vu };
    }
    async function poster(b) { const c = new AbortController(), h = setTimeout(() => c.abort(), 12000); try { const r = await fetch(URL_, { method: 'POST', body: JSON.stringify(b), signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); return await r.json(); } finally { clearTimeout(h); } }
    // Petit monde : on passe souvent, pour voir vite les nouveaux. Grand monde : on espace, le serveur reste gratuit.
    const delai = () => Math.min(R.heures * 36e5, Math.max(10, (vue.n || 1) / 25) * 6e4), delaiMots = () => Math.max(1, (vue.n || 1) / 200) * 6e4;
    // Le même message peut être relevé deux fois : on se souvient de ceux qu'on a déjà lus
    function relever(r) { const e = E(), lus = e.recus = e.recus || []; (r.courrier || []).forEach(m => { const c = m && m.de && `${m.de.i}${m.k}${m.t}`; if (!c || lus.includes(c)) return; lus.push(c); recevoir(m); }); e.recus = lus.slice(-120); decal = r.t - Date.now(); e.vu = Math.max(0, r.t - 5000); e.mots = Date.now(); }
    let enRoute = false;
    // Seulement le courrier : rapide et léger
    async function ecouter(plus) {
        for (let k = 0; plus && (occupe || enRoute) && k < 40; k++) await new Promise(f => setTimeout(f, 150));
        if (!actif() || occupe || enRoute || navigator.onLine === false) return null; const e = E(), l = e.env.slice(0, R.envois), sb = (e.sb || []).slice(0, 5), q = devant(dernier) ? dernier : '', f = q && X.T().conv[q], i = plus && plus.avec || f && f.i; enRoute = true;
        try {
            const r = await poster({ id: moi.id, cle: moi.cle, leger: 1, vu: e.vu, envois: l, an: an() || undefined, avec: i || undefined, bloque: sb.length ? sb : undefined, ...plus }); if (r.non === 'age') { tropJeune(); return null; } if (r.non === 'inconnu') { e.t = 0; return null; } if (!r.ok) return null;
            e.env = e.env.filter(x => !l.includes(x)); if (sb.length) e.sb = e.sb.filter(x => !sb.includes(x)); relever(r);
            if (i && r.avec && r.avec.etat) { const x = avecLui(i), change = x.etat !== r.avec.etat; x.etat = r.avec.etat; garder(); if (change && q && f.i === i) X.va('conv', q); } sauver(); return r;
        } catch (x) { return null; /* on réessaiera */ } finally { enRoute = false; }
    }
    async function visiter(main) {
        if (!actif() || occupe || navigator.onLine === false) { if (main === true) dire('📡'); return false; } const e = E(), d = Date.now() - e.t; if (d >= 0 && d < (main ? R.minutes * 6e4 : delai()) && !essai) { if (main === true) dire(`⏳ ${Math.ceil((R.minutes * 6e4 - d) / 6e4)} min`); return false; }
        occupe = true; defaut = ''; const b = ma(), n = b.envois.length;
        try {
            const r = await poster(b); if (r.non === 'age') { tropJeune(); return false; } if (r.non === 'pris') { moi = nouveau(); ecrire('starlife_moi', moi); e.t = 0; return false; }
            if (!r.ok) { if (r.attends) e.t = Date.now() - R.minutes * 6e4 + r.attends; defaut = '⏳'; return false; }
            e.t = Date.now(); e.env.splice(0, n); vue = { t: r.t, n: r.n, monde: r.monde, pays: r.pays, gens: r.gens }; ecrire('starlife_vue', vue); integrer(); relever(r); sauver(); return true;
        } catch (x) { defaut = '📡'; return false; } finally { occupe = false; if (X.ouvert() && X.ici && X.ici() === 'enligne') X.va('enligne'); }
    }
    const dire = t => notify(t === '📡' ? `📡 ${L('Pas de réseau. Tout le reste du jeu marche.', 'No network. The rest of the game still works.', 'Sem rede. O resto do jogo funciona.', 'Kein Netz. Der Rest des Spiels läuft.')}` : t);
    // Un message part avec la prochaine visite
    function envoyer(a, k, v = 1) { if (!actif() || !a || !a.vrai) return false; const e = E(), i = a.vrai.i; e.env = e.env.filter(x => !(x.a === i && x.k === k)); e.env.push({ a: i, k, v }); if (e.env.length > 18) e.env.shift(); retenir(a); sauver(); return true; }

    // ───────── LE COURRIER ─────────
    const TEXTES = {
        c1: ['🔥', ['t’a battu en battle. Prends ta revanche !', 'beat you in a battle. Get your revenge!', 'venceu você na batalha. Peça revanche!', 'hat dich im Battle besiegt. Hol dir die Revanche!']], c0: ['🛡️', ['t’a défié, mais ton public t’a défendu !', 'challenged you, but your fans defended you!', 'desafiou você, mas seu público te defendeu!', 'hat dich herausgefordert, aber deine Fans haben dich verteidigt!']],
        f: ['🎤', ['te propose un feat !', 'wants to record a duet with you!', 'quer gravar um feat com você!', 'möchte ein Feature mit dir!']], o: ['🤝', ['accepte ton feat !', 'accepted your duet!', 'aceitou seu feat!', 'nimmt dein Feature an!']], l: ['💛', ['te suit maintenant !', 'now follows you!', 'agora segue você!', 'folgt dir jetzt!']],
        d: ['✍️', ['veut t’écrire de vrais messages', 'wants to write you real messages', 'quer te escrever mensagens de verdade', 'möchte dir echte Nachrichten schreiben']], a: ['✍️', ['accepte : vous pouvez vous écrire !', 'accepted: you can write to each other!', 'aceitou: vocês podem se escrever!', 'hat angenommen: Ihr könnt euch schreiben!']]
    };
    function recevoir(m) {
        const a = m && poser(m.de, !PAR_ID[(m.de || {}).i]); if (!a) return; if (/^t[0-9]$/.test(m.k)) return texto(a, TEXTOS[m.v], m.t); if (m.k === 'x') return libre(a, m); if (m.k === 'd' || m.k === 'a') { avecLui(a.vrai.i).etat = m.k === 'd' ? 'recu' : 'ami'; garder(); return texto(a, TEXTES[m.k][1], m.t); } const e = E(), T_ = TEXTES[m.k === 'c' ? 'c' + (m.v ? 1 : 0) : m.k]; if (!T_) return; retenir(a);
        const fans = Math.round(20 + Math.sqrt(p().fans) * 2); if (m.k === 'c') { if (!m.v) { p().fans += fans; p().buzz = Math.min(100, p().buzz + 4); } } else if (m.k === 'l') { p().fans += Math.round(fans / 2); const s = X.T().stars = X.T().stars || {}; s[a.q] = Object.assign({ l: 0 }, s[a.q], { f: 1 }); }
        if (m.k === 'f') { if (!e.feats.includes(a.vrai.i)) e.feats.push(a.vrai.i); } if (m.k === 'o') { p().fans += fans * 2; p().buzz = Math.min(100, p().buzz + 8); if (!e.faits.includes(a.vrai.i)) e.faits.push(a.vrai.i); }
        e.feats = e.feats.slice(-8); e.faits = e.faits.slice(-8); N.note(a.q, T_[0], T_[1]); addNews(`${T_[0]} ${a.n} ${L(...T_[1])}`, m.k === 'c' && m.v ? 'info' : 'success'); updateUI(); X.badge();
    }
    // ───────── LES TEXTOS ─────────
    const fil = a => { const c = X.T().conv, f = c[a.q] = c[a.q] || { l: [], q: '', non: 0 }; f.i = a.vrai.i; return f; }, devant = q => X.ouvert() && X.ici() === 'conv' && dernier === q;
    let dernier = '', tente = 0;
    function libre(a, m) { if (typeof m.x !== 'string') return; retenir(a); const f = fil(a); avecLui(a.vrai.i).l.push({ x: m.x.slice(0, 220), moi: 0, h: m.t }); garder(); f.non = 1; f.le = X.now(); X.badge(); annonce(a, f, proteger(m.x.slice(0, 60))); }
    function annonce(a, f, t) { if (devant(a.q)) { f.non = 0; X.badge(); if (!peindre(a.q)) X.va('conv', a.q); } else notify(`💬 ${proteger(a.n)} : ${t}`); updateUI(); }
    function texto(a, t, h) {
        if (!t) return; retenir(a); X.recevoirTexte(a.q, t); const f = fil(a); f.l[f.l.length - 1].h = h;
        if (devant(a.q)) { f.non = 0; X.va('conv', a.q); } else notify(`💬 ${proteger(a.n)} : ${L(...t)}`); updateUI();
    }
    // Un vrai joueur, même s'il n'est plus dans les listes : jamais de fausse réponse à sa place
    const vrai = q => /^r:.+ #[A-Z0-9]{4}$/.test(q);
    function textoter(q, k) {
        const a = A.fiche(q); if (!a || !a.vrai || !TEXTOS[k]) return; const f = fil(a); f.no = ((f.no === undefined ? -1 : f.no) + 1) % 10;
        if (!envoyer(a, 't' + f.no, k)) return; f.l.push({ t: TEXTOS[k], moi: 1, h: Date.now() + decal }); while (f.l.length > 24) f.l.shift(); f.le = X.now(); sauver(); X.va('conv', q); ecouter();
    }
    // Les phrases toutes prêtes et les vrais messages, dans l'ordre
    const tout = (q, f) => [...f.l, ...((mots[f.i] || {}).l || [])].map((m, k) => [m, k]).sort((x, y) => (x[0].h || 0) - (y[0].h || 0) || x[1] - y[1]).map(x => x[0]);
    const bulles = (q, f) => tout(q, f).map(m => `<p class="${m.moi ? 'moi' : ''}">${m.x !== undefined ? proteger(m.x) : Array.isArray(m.t) ? L(...m.t) : proteger(m.t)}</p>`).join('') || '<p class="t-rien">👋</p>';
    // Un message arrive pendant qu'on écrit : on ne touche pas au clavier
    function peindre(q) { const z = document.querySelector('#tel .t-chat'), f = X.T().conv[q]; if (!z || !f || !$('el-libre')) return false; z.innerHTML = bulles(q, f); z.scrollTop = 1e6; return true; }
    const fin = q => { const f = X.T().conv[q], m = f && tout(q, f).pop(); return m && { t: m.x !== undefined ? m.x : m.t, moi: m.moi }; };
    let pretes = false, vuA = 0;
    function conversation(q, f) {
        const avant = $('el-libre'), garde = avant && dernier === q ? [avant.value, document.activeElement === avant] : ['', false]; if (dernier !== q) { pretes = false; vuA = 0; }
        dernier = q; const a = A.fiche(q), la = actif() && a && a.vrai, Q = proteger(q), etat = la ? (mots[f.i] || {}).etat : '', ami = etat === 'ami', bouton = (t, fn, c = '') => `<button class="btn large ${c}" onclick="${fn}">${t}</button>`;
        const vrais = !la ? '' : !an() ? bouton(`✍️ ${L('Écrire de vrais messages', 'Write real messages', 'Escrever mensagens de verdade', 'Echte Nachrichten schreiben')}`, "Telephone.va('age')") : etat === 'libre' ? bouton(`✍️ ${L('Écrire de vrais messages', 'Write real messages', 'Escrever mensagens de verdade', 'Echte Nachrichten schreiben')}`, `EnLigne.lier('${Q}','oui')`)
            : etat === 'demande' ? `<p class="el-info">⏳ ${L('Demande envoyée. Vous pourrez vous écrire si cette personne accepte.', 'Request sent. You can write to each other if they accept.', 'Pedido enviado. Vocês poderão se escrever se a pessoa aceitar.', 'Anfrage gesendet. Ihr könnt euch schreiben, wenn die Person annimmt.')}</p>`
            : etat === 'recu' ? `<p class="el-info">✍️ ${L('Cette personne veut t’écrire de vrais messages.', 'This person wants to write you real messages.', 'Esta pessoa quer te escrever mensagens de verdade.', 'Diese Person möchte dir echte Nachrichten schreiben.')}</p><div class="t-duo el-bas"><button class="btn" onclick="EnLigne.lier('${Q}','oui')">✓ ${L('Accepter', 'Accept', 'Aceitar', 'Annehmen')}</button><button class="t-suivre oui" onclick="EnLigne.lier('${Q}','non')">⛔ ${L('Refuser', 'Decline', 'Recusar', 'Ablehnen')}</button></div>`
            : etat === 'muet' ? `<p class="el-info">🛡️ ${L('Tu ne peux plus écrire librement pour le moment : on t’a signalé. Une erreur ? kwenistudio@gmail.com, avec ton nom de scène.', 'You can’t write freely for now: you were reported. A mistake? kwenistudio@gmail.com, with your stage name.', 'Você não pode escrever livremente por enquanto: houve denúncia. Foi engano? kwenistudio@gmail.com, com seu nome artístico.', 'Du kannst vorerst nicht frei schreiben: Du wurdest gemeldet. Ein Irrtum? kwenistudio@gmail.com, mit deinem Künstlernamen.')}</p>` : '';
        const ecrire_ = ami ? `<form class="t-ecrire el-bas" onsubmit="event.preventDefault();EnLigne.dire('${Q}')"><button type="button" class="rond ${pretes ? 'is-on' : ''}" aria-label="${L('Phrases toutes prêtes', 'Ready-made phrases', 'Frases prontas', 'Fertige Sätze')}" onclick="EnLigne.pretes('${Q}')">💬</button><input id="el-libre" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${L('Écris un message…', 'Write a message…', 'Escreva uma mensagem…', 'Nachricht schreiben…')}"><button class="rond" aria-label="${L('Envoyer', 'Send', 'Enviar', 'Senden')}">➤</button></form>` : '';
        X.ecran(`${X.tete(q)} ${proteger(X.nom(q))}`, `${ami && groupe(an()) === 1 ? `<p class="el-info">🛡️ ${L('Ne donne jamais ton adresse, ton école ni ton numéro. Quelqu’un te met mal à l’aise ? Signale-le.', 'Never share your address, school or number. Someone makes you uncomfortable? Report them.', 'Nunca passe seu endereço, escola ou número. Alguém te deixou desconfortável? Denuncie.', 'Gib nie deine Adresse, Schule oder Nummer weiter. Fühlst du dich unwohl? Melde die Person.')}</p>` : ''}<div class="t-chat el-fil">${bulles(q, f)}</div>
            ${la && (!ami || pretes) ? `<div class="t-reponses el-textos">${TEXTOS.map((t, k) => `<button onclick="EnLigne.ecrire('${Q}',${k})">${L(...t)}</button>`).join('')}</div>` : ''}${ecrire_}${vrais}
            ${la ? `<div class="t-duo el-bas"><button class="t-suivre oui" onclick="Telephone.va('profil','${Q}')">📸 ${L('Voir son profil', 'See profile', 'Ver perfil', 'Profil ansehen')}</button><button class="t-suivre oui" onclick="EnLigne.bloquer('${Q}')">🚫 ${L('Bloquer', 'Block', 'Bloquear', 'Blockieren')}</button>${ami || ((mots[f.i] || {}).l || []).some(m => !m.moi) ? `<button class="t-suivre oui" onclick="Telephone.va('signaler','${Q}')">🚨 ${L('Signaler', 'Report', 'Denunciar', 'Melden')}</button>` : ''}</div>` : ''}`, 'chat');
        const l = document.querySelector('#tel .el-textos'); if (l) l.scrollTop = defile; if (l) l.onscroll = () => { defile = l.scrollTop; }; const z = document.querySelector('#tel .t-chat'); if (z) z.scrollTop = 1e6;
        const c = $('el-libre'); if (c && (garde[0] || garde[1])) { c.value = garde[0]; if (garde[1]) c.focus(); }
        if (la && an() && Date.now() - vuA > 7000) { vuA = Date.now(); setTimeout(ecouter, 60); }
    }
    const REFUS = { contact: ['Pas de numéro, d’adresse, de lien ni de réseau social ici.', 'No numbers, addresses, links or social networks here.', 'Nada de números, endereços, links ou redes sociais aqui.', 'Keine Nummern, Adressen, Links oder sozialen Netzwerke hier.'], mots: ['Ce message contient un mot interdit.', 'This message contains a forbidden word.', 'Esta mensagem tem uma palavra proibida.', 'Diese Nachricht enthält ein verbotenes Wort.'], danger: ['Pour ta sécurité et celle des autres, on ne parle pas de ça ici.', 'For your safety and others’, we don’t talk about that here.', 'Para sua segurança e a dos outros, não falamos disso aqui.', 'Zu deiner und der Sicherheit anderer sprechen wir hier nicht darüber.'], trop: ['Doucement ! Réessaie un peu plus tard.', 'Slow down! Try again a bit later.', 'Calma! Tente de novo mais tarde.', 'Langsam! Versuch es etwas später wieder.'] };
    const refuse = k => notify(`🛡️ ${L(...(REFUS[k] || REFUS.trop))}`, 'danger');
    let parle = false;
    async function dire_(q) {
        const c = $('el-libre'), f = X.T().conv[q], x = c && c.value.trim(); if (!x || parle || !f) return c && c.focus(); parle = true;
        try { const r = await ecouter({ avec: f.i, dire: x }), y = r && r.avec; if (!y) return dire('📡'); if (y.dit !== undefined) { avecLui(f.i).l.push({ x: y.dit, moi: 1, h: y.h }); garder(); f.le = X.now(); sauver(); const d = $('el-libre'); if (d) { d.value = ''; d.focus(); } peindre(q); } else if (REFUS[y.refus]) refuse(y.refus); }
        finally { parle = false; }
    }
    async function lier(q, oui) {
        const f = X.T().conv[q]; if (!f) return; if (oui === 'oui' && !E().regles) return X.va('regles', q);
        const r = await ecouter({ avec: f.i, lien: oui }); if (!r) return dire('📡'); if (r.avec && r.avec.refus) refuse(r.avec.refus); if (devant(q)) X.va('conv', q);
    }
    // Les règles, acceptées une fois avant le premier vrai message
    X.ECRANS.regles = q => X.ecran(`🛡️ ${L('Les règles', 'The rules', 'As regras', 'Die Regeln')}`, `<div class="t-liste el-promesses">${[['💛', L('On se parle avec respect. Ni insulte, ni menace, ni propos sexuel.', 'We speak with respect. No insults, threats or sexual talk.', 'A gente fala com respeito. Sem insultos, ameaças ou conteúdo sexual.', 'Wir reden respektvoll. Keine Beleidigungen, Drohungen oder sexuellen Inhalte.')], ['🔒', L('On ne donne ni ne demande de numéro, d’adresse, de photo ou de réseau social.', 'We never share or ask for numbers, addresses, photos or social networks.', 'Não passamos nem pedimos número, endereço, foto ou rede social.', 'Wir teilen und erfragen keine Nummern, Adressen, Fotos oder sozialen Netzwerke.')], ['🚨', L('Tu peux bloquer ou signaler. Les messages signalés sont lus par une IA ou par le studio.', 'You can block or report. Reported messages are read by an AI or by the studio.', 'Você pode bloquear ou denunciar. Mensagens denunciadas são lidas por uma IA ou pelo estúdio.', 'Du kannst blockieren oder melden. Gemeldete Nachrichten liest eine KI oder das Studio.')], ['⏳', L('Les messages sont effacés du serveur après 14 jours.', 'Messages are deleted from the server after 14 days.', 'As mensagens são apagadas do servidor após 14 dias.', 'Nachrichten werden nach 14 Tagen vom Server gelöscht.')]].map(([i, t]) => `<div><i>${i}</i><span>${t}</span></div>`).join('')}</div><button class="btn large" onclick="EnLigne.jure('${proteger(q)}')">✓ ${L('J’accepte les règles', 'I accept the rules', 'Aceito as regras', 'Ich akzeptiere die Regeln')}</button>`);
    function jure(q) { E().regles = 1; sauver(); X.va('conv', q); lier(q, 'oui'); }
    const RAISONS = [['insultes', '🤬', ['Insultes ou menaces', 'Insults or threats', 'Insultos ou ameaças', 'Beleidigungen oder Drohungen']], ['sexe', '🔞', ['Propos sexuels', 'Sexual talk', 'Conteúdo sexual', 'Sexuelle Inhalte']], ['adulte', '🚸', ['Une personne qui ment sur son âge', 'Someone lying about their age', 'Alguém que mente a idade', 'Jemand lügt über sein Alter']], ['arnaque', '💸', ['Arnaque ou demande d’argent', 'Scam or asking for money', 'Golpe ou pedido de dinheiro', 'Betrug oder Geldforderung']], ['autre', '❗', ['Autre chose', 'Something else', 'Outra coisa', 'Etwas anderes']]];
    X.ECRANS.signaler = q => X.ecran(`🚨 ${L('Signaler', 'Report', 'Denunciar', 'Melden')}`, `<p class="el-info">${L('Les derniers messages de cette personne seront lus. Elle sera aussi bloquée. Elle ne saura pas que c’est toi.', 'This person’s last messages will be read. They will also be blocked. They won’t know it was you.', 'As últimas mensagens dessa pessoa serão lidas. Ela também será bloqueada e não saberá que foi você.', 'Die letzten Nachrichten dieser Person werden gelesen. Sie wird auch blockiert und erfährt nicht, dass du es warst.')}</p><div class="t-choix">${RAISONS.map(([k, i, t]) => `<button onclick="EnLigne.signaler('${proteger(q)}','${k}')">${i} ${L(...t)}</button>`).join('')}</div>`);
    async function signaler(q, k) { const a = A.fiche(q), f = X.T().conv[q]; if (!f || !a) return; const r = await ecouter({ avec: f.i, signale: k }); if (!r) return dire('📡'); chasser(q, f.i); X.va('messages'); notify(`🛡️ ${L('Merci. C’est signalé et bloqué.', 'Thank you. Reported and blocked.', 'Obrigado. Denunciado e bloqueado.', 'Danke. Gemeldet und blockiert.')}`, 'success'); }
    // Bloquer : ici et sur le serveur, plus rien n'arrive
    function chasser(q, i) { const e = E(); if (!bloques().includes(i)) bloques().push(i); e.sb = [...(e.sb || []), i]; e.env = e.env.filter(x => x.a !== i); e.feats = e.feats.filter(x => x !== i); e.faits = e.faits.filter(x => x !== i); delete connus()[i]; delete X.T().conv[q]; delete mots[i]; garder(); integrer(); sauver(); X.badge(); ecouter(); }
    // L'année de naissance : aucune réponse proposée d'avance, et rien ne dit laquelle ouvre quoi
    X.ECRANS.age = () => { const y = new Date().getFullYear(); X.ecran(`🎂 ${L('Ton année de naissance', 'Your birth year', 'Seu ano de nascimento', 'Dein Geburtsjahr')}`, `<p class="el-info">${L('Pour que chacun parle avec des gens de son âge. Aucun joueur ne la verra. Réponds bien : tu ne pourras plus la changer.', 'So everyone talks with people their own age. No player will see it. Answer carefully: you can’t change it later.', 'Para cada um falar com gente da sua idade. Nenhum jogador verá. Responda com atenção: não dá para mudar depois.', 'Damit alle mit Gleichaltrigen reden. Kein Spieler sieht es. Antworte genau: Du kannst es später nicht ändern.')}</p><select id="el-an" class="el-an" aria-label="${L('Ton année de naissance', 'Your birth year', 'Seu ano de nascimento', 'Dein Geburtsjahr')}"><option value="">…</option>${Array.from({ length: 97 }, (_, k) => `<option>${y - 3 - k}</option>`).join('')}</select><button class="btn large" onclick="EnLigne.poserAge()">✓ ${L('Valider', 'Confirm', 'Confirmar', 'Bestätigen')}</button>`); };
    function poserAge() { const v = +($('el-an') || {}).value; if (!v || an()) return; S().an = v; ecrire('starlife_an', v); direAge(); sauver(); if (!groupe(v)) return tropJeune(); if (E().on) { X.va('enligne'); ecouter(); } else rejoindre(); }
    // Android règle les pubs selon l'âge ; l'année elle-même ne sort pas du jeu
    function direAge() { try { const v = an(); if (v && window.AndroidBridge && AndroidBridge.setAgeGroup) AndroidBridge.setAgeGroup(groupe(v)); } catch (e) { /* ancienne application */ } }
    function tropJeune() { const etait = E().on; if (etait) poster({ v: 1, id: moi.id, cle: moi.cle, efface: 1 }).catch(() => 0); delete S().enl; delete S().enlC; vue = {}; mots = {}; ['starlife_vue', 'starlife_moi', 'starlife_mots'].forEach(k => localStorage.removeItem(k)); integrer(); sauver(); if (X.ouvert()) X.va('enligne'); }
    let defile = 0;
    function bloquer(q) { const a = A.fiche(q); if (!a || !a.vrai) return; const i = a.vrai.i; Monde.feuille('🚫', `${L('Bloquer', 'Block', 'Bloquear', 'Blockieren')} ${proteger(a.n)} ?`, [{ ic: '🚫', nom: L('Bloquer', 'Block', 'Bloquear', 'Blockieren'), fn: () => { Monde.fermer(); chasser(q, i); notify('✓', 'success'); } }, { ic: '↩️', nom: L('Retour', 'Back', 'Voltar', 'Zurück'), on: true, fn: () => { Monde.fermer(); Telephone.ouvrir('conv', q); } }]); X.fermer(); }
    function debloquer() { S().enlB = []; E().sb = []; integrer(); sauver(); ecouter({ debloque: 1 }); X.va('enligne'); }
    const qui = i => PAR_ID[i];
    function accepter(i) { const e = E(), a = qui(i); e.feats = e.feats.filter(x => x !== i); if (!a) return X.va('enligne'); envoyer(a, 'o'); p().fans += Math.round(20 + Math.sqrt(p().fans) * 2); studio(a); }
    function studio(a) { if (typeof a === 'string') { E().faits = E().faits.filter(x => x !== a); a = qui(a); } if (!a) return; if (!Ensemble.ajouter(a.q) && !Ensemble.invites().includes(a.q)) return notify(`🎤 Feat ${Ensemble.invites().length}/${REGLAGES_ENSEMBLE.feats}`); X.fermer(); notify(`🎤 ${proteger(a.n)} ${L('t’attend au studio', 'awaits you in the studio', 'te espera no estúdio', 'wartet im Studio')}`, 'success'); updateUI(); sauver(); Monde.aller('studio'); }
    function refuser(i) { E().feats = E().feats.filter(x => x !== i); sauver(); X.va('enligne'); }
    function proposer(q) { const a = A.fiche(q); if (!envoyer(a, 'f')) return; notify(`🎤 ${L('Proposition envoyée ! La réponse arrive quand cette personne joue.', 'Offer sent! The answer comes when they play.', 'Proposta enviada! A resposta chega quando a pessoa jogar.', 'Anfrage gesendet! Die Antwort kommt, wenn die Person spielt.')}`, 'success'); X.va('profil', q); }
    // Sur la page d'un joueur
    function bloc(a) { const Q = proteger(a.q), parti = E().env.some(x => x.a === a.vrai.i && x.k === 'f'); return `<button class="btn large" onclick="Telephone.va('conv','${Q}')">💬 ${L('Envoyer un texto', 'Send a text', 'Mandar mensagem', 'Nachricht senden')}</button><button class="btn large" ${parti ? 'disabled' : `onclick="EnLigne.proposer('${Q}')"`}>🎤 ${L('Proposer un feat', 'Offer a duet', 'Propor um feat', 'Feature anfragen')} ${parti ? '✓' : ''}</button>`; }

    // ───────── DANS LE JEU ─────────
    // Quelques vrais joueurs de ta force parmi les adversaires
    const adversaires = () => { if (!actif()) return []; const n = p().level, d = S().duels || {}; return poses.filter(a => Math.abs(a.vrai.l - n) < 12).sort((a, b) => Math.abs(a.vrai.l - n) - Math.abs(b.vrai.l - n) || a.gr - b.gr).slice(0, 6).map(a => ({ name: a.n, pays: a.P.id, base: a.vrai.p, req: 1, vrai: 1, d: d[a.n] || { v: 0, d: 0 }, power: a.vrai.p })); };
    const clashFini = (t, gagne) => { const a = A.fiche('r:' + t.name); if (a && a.vrai) envoyer(a, 'c', gagne ? 1 : 0); };
    const suivi = q => { const a = A.fiche(q); if (a && a.vrai) envoyer(a, 'l'); };
    // Vibz : une partie du fil vient des vrais joueurs
    const base = Flux.locale;
    Flux.brancher({ lire(n) {
        const l = base.lire(n); if (!actif()) return l; const e = E();
        return l.map(x => { if (Math.random() > R.vibz) return x; const c = poses.filter(a => a.vrai.m >= 0 && a.vrai.m < DITS.length && !e.vus.includes(a.vrai.i + a.vrai.m)); if (!c.length) return x; const a = au(c), d = DITS[a.vrai.m]; e.vus = [...e.vus, a.vrai.i + a.vrai.m].slice(-150); return Object.assign({}, x, { qui: a.q, txt: d[1], pensee: undefined, sc: window.PLATEAUX[d[0]] ? d[0] : 'cafe', cible: Math.round(20 + Math.sqrt(a.vrai.f) * 8) }); });
    } });

    // ───────── L'ÉCRAN ─────────
    function changerNom() { moi.n = [Math.floor(Math.random() * 48), Math.floor(Math.random() * 48)]; X.va('enligne'); }
    async function rejoindre() { if (!an()) return X.va('age'); ecrire('starlife_moi', moi); E().on = 1; E().t = 0; X.va('enligne'); const ok = await visiter(true); if (ok) { triggerConfetti(); X.va('enligne'); } }
    function dit(i) { E().mot = i; E().t = Math.min(E().t, Date.now() - R.minutes * 6e4); sauver(); X.va('enligne'); }
    function partir() { Monde.feuille('🗑️', L('Quitter et effacer ma fiche ?', 'Leave and erase my profile?', 'Sair e apagar meu perfil?', 'Verlassen und mein Profil löschen?'), [{ ic: '🗑️', nom: L('Effacer', 'Erase', 'Apagar', 'Löschen'), fn: async () => { Monde.fermer(); try { const r = await poster({ v: 1, id: moi.id, cle: moi.cle, efface: 1 }); if (!r.ok) throw 0; } catch (e) { return dire('📡'); } delete S().enl; delete S().enlC; vue = {}; mots = {}; ['starlife_vue', 'starlife_moi', 'starlife_mots'].forEach(k => localStorage.removeItem(k)); moi = nouveau(); integrer(); sauver(); notify('✓', 'success'); } }, { ic: '↩️', nom: L('Rester', 'Stay', 'Ficar', 'Bleiben'), on: true, fn: () => { Monde.fermer(); Telephone.ouvrir('enligne'); } }]); X.fermer(); }
    const rangMoi = l => 1 + (l || []).filter(x => x.i !== moi.id && x.f > p().fans).length, ligne = (a, plus = '') => `<div><button class="t-qui" onclick="Telephone.va('profil','${proteger(a.q)}')">${X.tete(a.q)}<span><b>${proteger(a.n)}${N.badge(a.q)}</b><small>${a.pays.flag} ⭐ ${nbCourt(a.vrai.f)}</small></span></button>${plus || `<button class="t-suivre el-mot" aria-label="${L('Envoyer un texto', 'Send a text', 'Mandar mensagem', 'Nachricht senden')}" onclick="Telephone.va('conv','${proteger(a.q)}')">💬</button>${N.bouton(a.q)}`}</div>`;
    X.ECRANS.enligne = () => {
        const titre = `🌐 ${L('Vrais joueurs', 'Real players', 'Jogadores reais', 'Echte Spieler')}`; if (!dispo()) return X.va('accueil'); if (an() && !groupe(an())) return X.ecran(titre, `<p class="t-rien">🎮 ${L('Ce mode n’est pas encore ouvert pour toi. Tout le reste du jeu t’attend !', 'This mode isn’t open for you yet. The rest of the game is waiting!', 'Este modo ainda não está aberto para você. O resto do jogo te espera!', 'Dieser Modus ist für dich noch nicht offen. Der Rest des Spiels wartet!')}</p>`); if (actif() && !an()) return X.va('age');
        const carte = `<div class="bt-carte" style="background:#1767B3">${X.tete('moi')}<div><b>${proteger(monNom())}</b><span>${window.PAYS_ACTIF.flag} ⭐ ${nbCourt(p().fans)}</span></div></div>`;
        if (!actif()) return X.ecran(titre, `${carte}<button class="btn large second" onclick="EnLigne.changerNom()">🎲 ${L('Un autre nom de scène', 'Another stage name', 'Outro nome artístico', 'Anderer Künstlername')}</button>
            <div class="t-liste el-promesses">${[['🏆', L('Des joueurs du monde entier dans tes charts et dans Vibz', 'Players from all over the world in your charts and on Vibz', 'Jogadores do mundo todo nas suas paradas e no Vibz', 'Spieler aus aller Welt in deinen Charts und auf Vibz')], ['🎤', L('Des battles et des feats avec eux', 'Battles and duets with them', 'Batalhas e feats com eles', 'Battles und Features mit ihnen')], ['✍️', L('De vrais messages, entre gens du même âge et d’accord tous les deux', 'Real messages, between people of the same age who both agree', 'Mensagens de verdade, entre pessoas da mesma idade e se os dois aceitarem', 'Echte Nachrichten, unter Gleichaltrigen und wenn beide zustimmen')], ['🔒', L('On partage seulement : ce nom, ton pays, ton personnage dessiné, tes scores. Jamais ta photo, jamais ton vrai nom.', 'We only share: this name, your country, your drawn character and your scores. Never your photo, never your real name.', 'Só compartilhamos: este nome, seu país, seu personagem desenhado e seus pontos. Nunca sua foto, nunca seu nome real.', 'Geteilt werden nur: dieser Name, dein Land, deine gezeichnete Figur und deine Punkte. Nie dein Foto, nie dein echter Name.')], ['🗑️', L('Tu peux tout effacer quand tu veux', 'You can erase everything any time', 'Você pode apagar tudo quando quiser', 'Du kannst jederzeit alles löschen')]].map(([i, t]) => `<div><i>${i}</i><span>${t}</span></div>`).join('')}</div><button class="btn large" onclick="EnLigne.rejoindre()">🌐 ${L('Rejoindre', 'Join', 'Entrar', 'Mitmachen')}</button>`);
        if (!occupe && Date.now() - E().t > R.minutes * 6e4 && Date.now() - tente > 3e4) { tente = Date.now(); setTimeout(() => visiter('doux'), 60); }
        const e = E(), feats = e.feats.map(qui).filter(Boolean), faits = e.faits.map(qui).filter(Boolean), gens = (vue.gens || []).map(x => PAR_ID[x.i]).filter((a, i, l) => a && l.indexOf(a) === i).slice(0, 12), rw = rangMoi(vue.monde), rp = rangMoi(vue.pays), petit = (t, f, c = '') => `<button class="t-suivre ${c}" onclick="${f}">${t}</button>`;
        X.ecran(titre, `${carte}<p class="t-tend">${occupe ? '⏳' : defaut || '✅'} ${vue.n ? `👥 <b>${nbCourt(vue.n)}</b> ${L('joueurs', 'players', 'jogadores', 'Spieler')}` : ''} ${e.env.length ? `· 💌 ${e.env.length}` : ''}</p>
            <div class="t-duo"><button class="btn" onclick="Artistes.voir('vrais')">🏆 ${rw > 60 ? '60+' : L('N°', 'No.', 'Nº', 'Nr. ') + rw}</button><button class="t-suivre" onclick="Telephone.va('artistes','${window.PAYS_ACTIF.id}')">${window.PAYS_ACTIF.flag} ${rp > 25 ? '25+' : L('N°', 'No.', 'Nº', 'Nr. ') + rp}</button></div>
            ${feats.length ? `<h4 class="t-sous">🎤 ${L('On te propose un feat', 'Duet offers', 'Propostas de feat', 'Feature-Anfragen')}</h4><div class="t-liste">${feats.map(a => ligne(a, petit('✓', `EnLigne.accepter('${a.vrai.i}')`) + petit('✕', `EnLigne.refuser('${a.vrai.i}')`, 'oui'))).join('')}</div>` : ''}
            ${faits.length ? `<h4 class="t-sous">🤝 ${L('Feats acceptés', 'Accepted duets', 'Feats aceitos', 'Angenommene Features')}</h4><div class="t-liste">${faits.map(a => ligne(a, petit('🎙️', `EnLigne.studio('${a.vrai.i}')`))).join('')}</div>` : ''}
            ${gens.length ? `<h4 class="t-sous">👋 ${L('Les joueurs', 'The players', 'Os jogadores', 'Die Spieler')}</h4><div class="t-liste">${gens.map(a => ligne(a)).join('')}</div>` : ''}
            <h4 class="t-sous">📣 ${L('Dire au monde entier', 'Tell the whole world', 'Dizer ao mundo todo', 'Der ganzen Welt sagen')}</h4><div class="t-liste el-dits">${DITS.map((d, i) => `<button class="${e.mot === i ? 'is-on' : ''}" onclick="EnLigne.dit(${i})"><span>${L(...d[1])}</span>${e.mot === i ? '<b>✓</b>' : ''}</button>`).join('')}</div>
            ${bloques().length ? `<button class="btn large second" onclick="EnLigne.debloquer()">🚫 ${bloques().length} · ${L('Débloquer', 'Unblock', 'Desbloquear', 'Freigeben')}</button>` : ''}
            <button class="btn large" onclick="EnLigne.visiter(true)">🔄 ${L('Actualiser', 'Refresh', 'Atualizar', 'Aktualisieren')}</button><button class="btn large second" onclick="EnLigne.partir()">🗑️ ${L('Quitter et effacer ma fiche', 'Leave and erase my profile', 'Sair e apagar meu perfil', 'Verlassen und mein Profil löschen')}</button>`);
    };
    // Une carte dans Vibz tant qu'on n'a pas rejoint, puis les nouvelles des joueurs
    const carteVibz = () => !dispo() || S().tuto !== 'fini' ? '' : `<button class="v-carteclub" style="background:#1767B3" onclick="Telephone.va('enligne')"><i>🌐</i><span><b>${L('Vrais joueurs', 'Real players', 'Jogadores reais', 'Echte Spieler')}</b><small>${actif() ? `👥 ${nbCourt(vue.n || 1)}${E().feats.length ? ` · 🎤 ${E().feats.length}` : ''}` : L('Joue avec le monde entier', 'Play with the whole world', 'Jogue com o mundo todo', 'Spiel mit der ganzen Welt')}</small></span><em>›</em></button>`;

    window.EnLigne = { serveur: () => URL_, vrai, ecrire: textoter, dire: dire_, lier, jure, signaler, poserAge, fin, an, pretes: q => { pretes = !pretes; X.va('conv', q); }, conversation, bloquer, debloquer, ecouter, TEXTOS, dispo, actif, spec, adversaires, clashFini, suivi, bloc, carteVibz, changerNom, rejoindre, visiter, dit, partir, accepter, refuser, studio: i => studio(i), proposer, nouveautes: () => actif() ? E().feats.length + E().faits.length : 0, etat: E, moi: () => moi, poses: () => poses, vue: () => vue };
    // Au démarrage, puis de temps en temps
    if (dispo()) { const debut = setInterval(() => { if (!game.sim) return; clearInterval(debut); integrer(); direAge(); }, 400); setInterval(() => { if (!game.sim || document.hidden || S().tuto !== 'fini') return; visiter(); if (actif() && Date.now() - (E().mots || 0) > delaiMots()) ecouter(); }, 15000);
        // Une conversation ouverte : on enRoute souvent, puis de moins en moins si rien ne bouge
        let tours = 0, fois = 0, q0 = ''; setInterval(() => { if (!game.sim || document.hidden || !X.ouvert() || X.ici() !== 'conv' || !vrai(dernier)) { tours = fois = 0; return; } if (q0 !== dernier) { q0 = dernier; tours = fois = 0; } if (++tours >= 1 + Math.floor(fois / 15)) { tours = 0; fois++; ecouter(); } }, R.ecoute * 1000); }
})();
