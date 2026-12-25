/**
 * STARLIFE — Ensemble
 * Manger, aller au ciné et sortir à plusieurs ; enregistrer un feat avec un ou plusieurs artistes.
 */
window.REGLAGES_ENSEMBLE = {
    invites: 3,                 // à table ou au cinéma, en plus de toi
    amiMin: 5, amiFeat: 40,     // amitié qu'il faut pour sortir, puis pour chanter ensemble
    feats: 4, featEnPlus: 25,   // artistes invités sur un son ; pièces pour un artiste qui ne te connaît pas encore
    qualite: 3, echo: .14,      // par invité en plus : points de qualité, écoutes
    propositions: 4             // jours entre deux propositions de feat
};

(function () {
    'use strict';
    const R = window.REGLAGES_ENSEMBLE, L = (...a) => window.T(a), S = () => Sim.etat(), p = () => game.player, X = window.Telephone, N = window.Reseau, B = () => S().besoins, borne = v => Math.max(0, Math.min(100, v)), au = l => l[Math.floor(Math.random() * l.length)], pause = ms => new Promise(ok => setTimeout(ok, document.hidden ? 0 : ms));
    const contacts = () => Monde.contacts(), ami = q => /^g\d/.test(q) ? contacts()[+q.slice(1)] : null, chere = () => p().relations.partner, moitie = q => q === 'amour' || !!(ami(q) && chere().name && ami(q).n === chere().name);
    const nom = q => q === 'fam' ? L('Tata', 'Auntie', 'Titia', 'Tantchen') : X.nom(q), spec = q => /^(g\d|fam|amour)/.test(q) ? Monde.specDe(q) : N.spec(q);
    const lien = q => ami(q) ? ami(q).ami : (q === 'fam' ? p().relations.family : chere()).affection || 0;
    // Qui peut venir : ta moitié, tes amis, ta famille
    function proches() {
        const l = contacts().map((c, i) => 'g' + i).filter(q => (ami(q).ami >= R.amiMin || moitie(q)) && !ami(q).fache).sort((a, b) => (moitie(b) - moitie(a)) || lien(b) - lien(a));
        if (chere().name && !l.some(moitie)) l.unshift('amour');
        return [...l, 'fam'];
    }

    // ───────── AVEC QUI ? ─────────
    let choix = [];
    // apres({ l: invités, moi: vrai si tu invites tout le monde })
    function avecQui(ic, titre, prix, apres) {
        if (S().tuto !== 'fini') return apres({ l: [] });
        const l = proches(), deja = [...(S().avec >= 0 ? ['g' + S().avec] : []), ...(S().bande || [])].filter(q => l.includes(q)).slice(0, R.invites); choix = deja;
        const montrer = () => {
            const n = choix.length, go = moi => { Monde.fermer(); apres({ l: choix.slice(), moi }); }, cout = convertPrice(prix || 0) * (n + 1);
            const tete = n ? [{ ic: '✅', nom: L('C’est parti', 'Let’s go', 'Bora', 'Los geht’s'), note: prix ? L('Chacun sa part', 'Everyone pays their own', 'Cada um paga o seu', 'Jeder zahlt selbst') : `👥 ${n + 1}`, v: prix ? Monde.prix(prix) : '▶', on: true, off: p().cash < convertPrice(prix || 0), fn: () => go(false) },
                ...(prix ? [{ ic: '🎁', nom: L('C’est moi qui invite', 'My treat', 'Eu pago', 'Ich lade ein'), note: '👥 ×2', v: Monde.prix(prix * (n + 1)), off: p().cash < cout, aide: () => Guide.manque('argent', cout), fn: () => go(true) }] : [])]
                : [{ ic: '🙂', nom: L('En solo', 'On my own', 'Só eu', 'Allein'), v: prix ? Monde.prix(prix) : '▶', off: p().cash < convertPrice(prix || 0), fn: () => go(false) }];
            Monde.feuille(ic, titre, [...tete, ...l.map(q => { const on = choix.includes(q); return { img: Monde.VIDE, nom: proteger(nom(q)), note: moitie(q) ? '❤️' : '', jauge: lien(q), on, v: on ? '✓' : '＋', off: !on && n >= R.invites, fn: () => { choix = on ? choix.filter(x => x !== q) : [...choix, q]; montrer(); } }; })], `<p class="aide">${L('Avec qui ? Choisis jusqu’à trois personnes.', 'Who’s coming? Pick up to three people.', 'Com quem? Escolha até três pessoas.', 'Mit wem? Wähle bis zu drei Personen.')}</p>`);
            Monde.portraits(l.map((q, i) => [i + tete.length, spec(q)]));
        };
        montrer();
    }
    // Le moment partagé rapproche tout le monde
    function lierTous(avec, n) {
        const k = avec.moi ? 2 : 1;
        avec.l.forEach(q => {
            const v = Math.max(1, Math.round(n * k)), c = ami(q), a = acteur(q); if (c) { c.ami = Math.max(1, borne(c.ami + v)); c.semaine = S().tours; }
            if (moitie(q)) chere().affection = borne((chere().affection || 0) + v); if (q === 'fam') { const f = p().relations.family; f.affection = borne((f.affection || 0) + v); }
            if (a) Monde.flotte(a, `${moitie(q) ? '❤️' : q === 'fam' ? '🏡' : '👥'} +${v}`);
        });
        B().social = borne(B().social + 7 * avec.l.length); B().moral = borne(B().moral + 4 * avec.l.length); updateUI(); sauver();
    }
    const cle = q => q === 'fam' ? 'famille' : q, acteur = q => Stage3D.acteur(cle(q));

    // ───────── À TABLE ─────────
    // Chacun s'assoit autour de la table (ou se tient près de toi) et mange avec toi
    async function attabler(r, avec, geste, plat, taille) {
        const lieu = Stage3D.lieu(), c = r.siege && r.boite ? { x: (r.boite.min.x + r.boite.max.x) / 2, z: (r.boite.min.z + r.boite.max.z) / 2 } : null, d = lieu === 'cafe' ? .75 : .85, m = Stage3D.moi().objet.position;
        const places = c ? [[c.x + 2 * d, c.z, -90, 0], [c.x + d, c.z + d, 180, 1], [c.x + d, c.z - d, 0, 1]] : [[m.x + .85, m.z + .3, -25], [m.x - .85, m.z + .3, 25], [m.x + 1.6, m.z + .75, -45]];
        const T = await Promise.all(avec.l.map(async (q, i) => {
            const [x, z, ry, chaise] = places[i], o = chaise ? await Stage3D.objet('meubles/chair_A', { x, z, ry }) : null, a = await Stage3D.inviter(cle(q), spec(q), { x, z, ry, pose: c ? geste : '' });
            const main = a && plat ? await Stage3D.tenir(a, plat, taille).catch(() => null) : null; if (a && !c) Stage3D.geste(a, geste, 30); return { a, o, main };
        })).catch(() => []);
        return { bouchee: i => T.forEach(t => t.main && t.main.g.scale.setScalar(t.main.k * (1 - i * .19))), parler: () => { const l = [...T.map(t => t.a), Stage3D.moi()].filter(Boolean); if (l.length) Monde.bulle(au(l), au(['😂', '😋', '🤤', '💬', '👌', '🥰']), 900); },
            fin: () => { T.forEach(t => { if (t.a) { Stage3D.lacherObjet(t.a); Stage3D.liberer(t.a); } if (t.o) Stage3D.oter(t.o); }); } };
    }

    // ───────── AU CINÉMA ─────────
    let seance = null, rangee = null;
    const cinema = r => avecQui('🎬', L('Cinéma', 'Cinema', 'Cinema', 'Kino'), window.REGLAGES_FILMS.place, avec => { seance = avec.l.length ? avec : null; Films.choisir('cinema', r); });
    const places = () => seance && seance.moi ? seance.l.length + 1 : 1;
    async function asseoir(r) { if (!seance || !r.boite) return; const x = (r.boite.min.x + r.boite.max.x) / 2, z = (r.boite.min.z + r.boite.max.z) / 2, l = [[x + 1.6, z], [x - 1.6, z], [x, z - 1.55]]; rangee = Promise.all(seance.l.map((q, i) => Stage3D.inviter(cle(q), spec(q), { x: l[i][0], z: l[i][1], ry: 180, pose: 'assis' }))).catch(() => []); await rangee; }
    async function sortie(part) { const l = await (rangee || []); rangee = null; if (!seance) return; if (part >= .08) lierTous(seance, Math.round(12 * part)); l.forEach(a => a && Stage3D.liberer(a)); seance = null; }
    const annuler = () => { seance = null; };

    // ───────── SORTIR EN BANDE ─────────
    // Toute la bande te suit en ville jusqu'au soir
    function sortir() { avecQui('👥', L('Sortir ensemble', 'Go out together', 'Sair juntos', 'Zusammen ausgehen'), 0, avec => { const s = S(), g = avec.l.filter(q => /^g/.test(q)); s.avec = g.length ? +g[0].slice(1) : -1; s.bande = avec.l.filter(q => q !== g[0]); s.rdv = 0; sauver(); Monde.sorties(); }); }
    const suite = lieu => S().bande && S().bande.length && lieu !== 'maison' && lieu !== 'salle' && lieu !== 'sdb' ? S().bande.map((q, k) => ({ id: cle(q), spec: spec(q), x: [1.1, -1.7][k % 2], z: 1.9, ry: 0, suiveur: true, ...(ami(q) ? { act: 'gens', ic: moitie(q) ? '❤️' : '👥' } : {}) })) : [];

    // ───────── LES FEATS ─────────
    // Le premier invité garde son ancienne place (duo, duoArt) ; les suivants s'ajoutent
    const premier = () => { const s = S(); return s.duoArt ? s.duoQui : s.duo >= 0 && contacts()[s.duo] ? 'g' + s.duo : ''; }, invites = () => [premier(), ...(S().featPlus || [])].filter(Boolean);
    function ajouter(q) { const s = S(), l = invites(); if (l.includes(q) || l.length >= R.feats) return false; if (!l.length) { if (ami(q)) { s.duo = +q.slice(1); s.duoArt = s.duoQui = ''; } else { s.duo = -1; s.duoArt = X.nom(q); s.duoQui = q; } } else s.featPlus = [...(s.featPlus || []), q]; s.duoMois = 1; sauver(); return true; }
    function retirer(q) { const l = invites().filter(x => x !== q), s = S(); s.duo = -1; s.duoArt = s.duoQui = ''; s.featPlus = []; l.forEach(ajouter); sauver(); }
    const liste = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} & ${l[l.length - 1]}`;
    const amical = q => ami(q) ? ami(q).ami >= R.amiFeat : !!(N.lienDe(q) || {}).f, coutDe = q => amical(q) ? 0 : R.featEnPlus;
    let tirage = null;
    function candidats() {
        const s = S(); if (!tirage || tirage.j !== s.tours) { const t = Artistes.LISTE.map(a => a.q), r = Object.keys(N.STARS).map(k => 's:' + k).filter(Artistes.chante); tirage = { j: s.tours, l: [...Array.from({ length: 3 }, () => au(r)), ...Array.from({ length: 5 }, () => au(t))] }; }
        const suivis = Object.keys(X.T().stars || {}).filter(q => Artistes.chante(q) && amical(q));
        return [...new Set([...invites(), ...contacts().map((c, i) => 'g' + i).filter(amical), ...suivis.slice(0, 8), ...tirage.l])];
    }
    function fFeat() {
        const l = invites(), c = candidats();
        Monde.feuille('🎤', `Feat ${l.length}/${R.feats}`, [{ ic: '🎙️', nom: L('Enregistrer', 'Record', 'Gravar', 'Aufnehmen'), note: l.length ? `🎵 +${8 + R.qualite * (l.length - 1)} · ▶ +${Math.round(l.length * R.echo * 100)} %` : '', v: '▶', on: l.length > 0, fn: () => Monde.instrus() },
            ...c.map(q => { const on = l.includes(q), k = coutDe(q); return { img: Monde.VIDE, nom: proteger(X.nom(q)), note: ami(q) ? '👥' : `${((Artistes.PAR(q) || {}).pays || {}).flag || '⭐'}`, on, v: on ? '✓' : k ? Boutique.tarif('fe', k) : '−10⚡', off: !on && l.length >= R.feats, fn: () => {
                if (on) { retirer(q); return fFeat(); }
                const ok = () => { delete S().pubsPour.fe; ajouter(q); notify(`🎤 ${proteger(X.nom(q))} ✓`, 'success'); updateUI(); fFeat(); if (Stage3D.lieu() === 'studio') Stage3D.aller('studio'); };
                if (k) return Boutique.payer('fe', k, ok, fFeat); if (p().energy < 10) return Guide.manque('energie', 10); p().energy -= 10; ok();
            } }; }), { ic: '🔎', nom: L('Un autre artiste', 'Another artist', 'Outro artista', 'Jemand anderes'), note: L('Dans le monde entier', 'All over the world', 'No mundo inteiro', 'Aus aller Welt'), fn: () => Telephone.ouvrir('artistes') }],
            `<p class="aide">${L('Jusqu’à quatre invités sur le même son : chacun amène ses fans.', 'Up to four guests on one song: each one brings their fans.', 'Até quatro convidados na mesma música: cada um traz seus fãs.', 'Bis zu vier Gäste auf einem Song: Alle bringen ihre Fans mit.')}</p>`);
        Monde.portraits(c.map((q, i) => [i + 1, spec(q)]));
    }
    const bouton = () => { const l = invites(); return S().tuto !== 'fini' ? '' : `<button class="feat-plus ${l.length ? 'is-on' : ''}" onclick="Ensemble.feat()">🎤 Feat ${l.length}/${R.feats} ${l.length ? `<b>${proteger(liste(l.map(X.nom)))}</b>` : '＋'}</button>`; };
    // Au moment où le son est fini : le titre, la qualité, puis l'amitié
    function signer() {
        const l = invites(); if (!l.length) return null; const s = S(), noms = l.map(X.nom);
        l.forEach(q => { const c = ami(q); if (c) { c.ami = borne(c.ami + 10); c.semaine = s.tours; } else { p().buzz = Math.min(100, p().buzz + 4); if (N.celebre(q)) N.lier(q, 12); } });
        s.duo = -1; s.duoArt = s.duoQui = ''; s.featPlus = []; return { l, titre: ` feat. ${liste(noms)}`, bonus: 8 + R.qualite * (l.length - 1) };
    }
    const echo = son => son.feat ? 1 + son.feat.length * R.echo : 1;
    // À la sortie, chaque invité en parle sur Vibz
    function annoncer(son) {
        if (!son || !son.feat) return; const F = t => { const x = t.replace('{t}', son.name).replace('{moi}', p().name); return [x, x, x, x]; };
        son.feat.filter(q => X.nom(q)).forEach((q, i) => X.T().fil.push({ qui: q, avec: 'moi', t: X.now() + i * 7, sc: au(['duo', 'duodanse', 'scene']), txt: au([F(L('Notre son est sorti ! {t} 🔥', 'Our song is out! {t} 🔥', 'Nossa música saiu! {t} 🔥', 'Unser Song ist da! {t} 🔥')), F(L('Merci {moi} pour ce feat, quelle énergie !', 'Thanks {moi} for this feat, what energy!', 'Valeu {moi} por esse feat, que energia!', 'Danke {moi} für dieses Feature, was für eine Energie!'))]), cible: Math.round(200 + p().fans * .1 + (ami(q) ? 0 : 9000)), disc: [], com: X.commentaires(3) }));
    }

    // ───────── LES ARTISTES CHANTENT AUSSI ENTRE EUX ─────────
    const h = (q, n) => { let v = 7 + n; for (const c of q) v = (v * 31 + c.charCodeAt(0)) >>> 0; return v; };
    // Un titre sur deux d'un artiste a des invités, toujours les mêmes
    function invitesDe(q, i) { const n = h(q, i * 17) % 8, k = n < 3 ? 1 : n === 3 ? 2 : n === 4 ? 3 : 0, t = Artistes.LISTE; return Array.from({ length: k }, (_, j) => t[h(q, i * 31 + j * 7 + 3) % t.length].q).filter((x, j, l) => x !== q && l.indexOf(x) === j); }
    const suffixe = (q, i) => { const l = invitesDe(q, i); return l.length ? ` feat. ${liste(l.map(X.nom))}` : ''; };
    function matin() {
        const s = S(); s.bande = []; if (s.tuto !== 'fini') return;
        // Une collaboration du monde entier fait l'actualité
        if (Math.random() < .55) {
            const l = [...new Set(Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => Math.random() < .35 ? au(Object.keys(N.STARS).map(k => 's:' + k).filter(Artistes.chante)) : au(Artistes.LISTE).q))], n = au(Monde.titres()), noms = l.map(X.nom);
            if (l.length > 1) { const [q, ...a] = l, t = x => x.replace('{t}', n).replace('{a}', liste(noms.slice(1))); X.T().fil.push({ qui: q, avec: a[0], t: X.now() + 5, sc: au(['duo', 'duodanse', 'scene']), txt: Array(4).fill(t(L('Nouveau son avec {a} : « {t} » 🎶', 'New song with {a}: “{t}” 🎶', 'Música nova com {a}: “{t}” 🎶', 'Neuer Song mit {a}: „{t}“ 🎶'))), cible: Math.round(4000 + Math.random() * 2e5), disc: [], com: X.commentaires(4) }); X.actu(`🎤 ${liste(noms)} : « ${n} »`); }
        }
    }
    // De temps en temps, c'est un artiste qui te propose un feat, parfois à trois
    setInterval(() => {
        if (document.hidden || !game.sim) return; const s = S(); if (s.tuto !== 'fini' || s.tours < 4 || p().fans < 300 || invites().length || s.duoMois || s.tours - (s.propFeat ?? 0) < R.propositions || !Temps.libre() || Parcours.parle() || Telephone.ouvert() || $('feuille').classList.contains('show') || $('roue').classList.contains('show')) return;
        s.propFeat = s.tours; sauver(); if (Math.random() < .35) return;
        const l = [...new Set(Array.from({ length: Math.random() < .4 ? 2 : 1 }, () => au(Artistes.LISTE).q))], noms = liste(l.map(X.nom));
        Monde.feuille('🎤', proteger(noms), [...l.map(q => ({ img: Monde.VIDE, nom: proteger(X.nom(q)), note: ((Artistes.PAR(q) || {}).pays || {}).flag || '', fn: () => {} })), { ic: '🤝', nom: L('Accepter', 'Accept', 'Aceitar', 'Annehmen'), v: '🎙️', on: true, fn: () => { l.forEach(ajouter); Monde.fermer(); Monde.aller('studio'); } }, { ic: '👋', nom: L('Pas cette fois', 'Not this time', 'Agora não', 'Diesmal nicht'), fn: () => Monde.fermer() }],
            `<p class="aide">${l.length > 1 ? L('« On prépare un son, il ne manque que toi ! »', '“We are making a song and only you are missing!”', '“A gente está fazendo uma música e só falta você!”', '„Wir machen einen Song, nur du fehlst noch!“') : L('« J’adore ta voix. On fait un son ensemble ? »', '“I love your voice. Shall we make a song together?”', '“Adoro sua voz. Vamos gravar juntos?”', '„Ich liebe deine Stimme. Machen wir einen Song?“')}</p>`);
        Monde.portraits(l.map((q, i) => [i, spec(q)]));
    }, 7000);
    const $ = id => document.getElementById(id);
    // Au studio, tous les invités sont là, autour du micro
    const auStudio = () => invites().filter(q => ami(q) ? +q.slice(1) !== S().avec : q !== S().duoQui).map((q, k) => ({ id: ami(q) ? q : 'art' + k, spec: spec(q), x: [-1.05, 2, -1.9, 1.05][k], z: [.55, .1, .1, .7][k], ry: [35, -45, 45, -35][k], danse: k === 1 }));

    window.Ensemble = { avecQui, lierTous, attabler, cinema, places, asseoir, sortie, annuler, sortir, suite, invites, ajouter, retirer, feat: fFeat, bouton, signer, echo, annoncer, suffixe, invitesDe, matin, auStudio, proches };
})();
