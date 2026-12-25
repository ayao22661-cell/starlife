/**
 * STARLIFE — La santé
 * La salle de bains (douche, bain, brosse à dents, lavabo) et les petites maladies : on les évite en prenant soin de soi,
 * et on en guérit toujours gratuitement avec du repos. Payer ou regarder une vidéo va seulement plus vite.
 */
window.REGLAGES_SANTE = {
    debut: 3, pause: 6,                            // pas de maladie avant le 4e jour, ni deux fois dans la même semaine
    risque: { base: .02, sale: .2, fatigue: .14, ventre: .1 }, max: .45,
    sirop: 1500, medecin: 14000, express: 15       // argent du jeu, puis pièces (ou une vidéo)
};

(function () {
    'use strict';
    const R = window.REGLAGES_SANTE, L = (...a) => window.T(a), S = () => Sim.etat(), p = () => game.player, B = () => S().besoins, au = l => l[Math.floor(Math.random() * l.length)], pause = ms => new Promise(ok => setTimeout(ok, document.hidden ? 0 : ms));
    const FAITS = window.MODELES_FAITS, { F, deux, tour } = window.Catalogue.outils;

    // ───────── LES MALADIES ─────────
    // jours : durée sans soin ; e : énergie en moins au réveil ; voix, lit : ce qu'on ne peut plus faire
    const MAUX = {
        rhume: { ic: '🤧', nom: ['Un rhume', 'A cold', 'Um resfriado', 'Schnupfen'], jours: 3, e: 20, dit: ['🤧', '🤧', '💤'], txt: ['Atchoum ! Ton public a cru à un nouveau refrain.', 'Achoo! Your fans thought it was a new chorus.', 'Atchim! Os fãs acharam que era refrão novo.', 'Hatschi! Deine Fans hielten es für einen neuen Refrain.'] },
        gorge: { ic: '😶', nom: ['Extinction de voix', 'Lost voice', 'Sem voz', 'Stimme weg'], jours: 2, e: 10, voix: 1, dit: ['😶', '🤐'], txt: ['Plus un son ne sort. Même ton miroir est surpris.', 'Not a sound comes out. Even your mirror is surprised.', 'Não sai som nenhum. Até o espelho estranhou.', 'Kein Ton kommt raus. Sogar dein Spiegel staunt.'] },
        ventre: { ic: '🤢', nom: ['Mal au ventre', 'Tummy ache', 'Dor de barriga', 'Bauchweh'], jours: 2, e: 25, dit: ['🤢', '😖'], txt: ['On se lave les mains avant de manger, promis ?', 'Wash your hands before you eat, deal?', 'Lavar as mãos antes de comer, combinado?', 'Vor dem Essen Hände waschen, versprochen?'] },
        fievre: { ic: '🤒', nom: ['De la fièvre', 'A fever', 'Febre', 'Fieber'], jours: 3, e: 40, voix: 1, lit: 1, dit: ['🤒', '🥵'], txt: ['Trop de nuits trop courtes. Au lit, la star !', 'Too many short nights. Off to bed, superstar!', 'Noites curtas demais. Já pra cama, estrela!', 'Zu viele kurze Nächte. Ab ins Bett, Superstar!'] }
    };
    const mal = () => S().mal && MAUX[S().mal.id] ? S().mal : null, quoi = () => mal() && MAUX[mal().id];
    const sansVoix = () => !!(quoi() && quoi().voix), auLit = () => !!(quoi() && (quoi().lit || quoi().voix));
    const manque = () => notify(`${quoi().ic} ${L(...quoi().nom)} : ${L('soigne-toi d’abord.', 'get well first.', 'cuide-se primeiro.', 'werd erst gesund.')}`);
    function tomber(id) {
        const s = S(), M = MAUX[id]; if (!M || mal()) return; s.mal = { id, reste: M.jours, soins: {} }; s.maux = (s.maux || 0) + 1; p().energy = Math.max(25, p().energy - M.e);
        addNews(`${M.ic} ${L(...M.nom)}`, 'danger'); sauver(); updateUI();
        setTimeout(() => showEventModal(`${M.ic} ${L(...M.nom)}`, L(...M.txt), [{ val: `⚡ −${M.e}` }, ...(M.voix ? [{ val: '🎤 ✕' }] : []), { val: `💤 ${M.jours} ☀️` }], 'heart'), 900);
    }
    function guerir() {
        const M = quoi(); if (!M) return; S().mal = null; S().gueri = S().tours; B().moral = Math.min(100, B().moral + 12); addNews(`💪 ${L('Tu es en pleine forme !', 'You are back on form!', 'Você está novinho em folha!', 'Du bist wieder fit!')}`, 'success');
        notify(`💪 ${L('Tu es en pleine forme !', 'You are back on form!', 'Você está novinho em folha!', 'Du bist wieder fit!')}`, 'success'); triggerConfetti(); Monde.bulle(Stage3D.moi(), '💪', 1600); updateUI(); sauver();
    }
    function soigner(k, n) { const m = mal(); if (!m) return; if (k) m.soins[k] = 1; m.reste -= n; m.reste <= 0 ? guerir() : (updateUI(), sauver()); }
    // Chaque matin : on guérit un peu, ou on tombe malade si on s'est négligé
    function matin(dormi) {
        const s = S(), m = mal(); s.hyg = {}; if (s.tuto !== 'fini') return;
        if (m) { m.soins = {}; m.reste -= dormi ? 1 : .5; if (m.reste <= 0) return guerir(); p().energy = Math.max(30, p().energy - quoi().e); return; }
        if (s.tours < R.debut || s.tours - (s.gueri ?? -99) < R.pause) return;
        const b = B(), q = R.risque, sale = b.propre < 25, las = b.forme < 20 || !dormi, creux = b.faim < 15, n = Math.min(R.max, q.base + (sale ? q.sale : 0) + (las ? q.fatigue : 0) + (creux ? q.ventre : 0)) * (s.mainsJ === s.tours - 1 ? .5 : 1);
        if (Math.random() < n) tomber(las && Math.random() < .6 ? 'fievre' : sale && Math.random() < .6 ? 'ventre' : (s.sonsHier || 0) > 1 && Math.random() < .5 ? 'gorge' : 'rhume');
    }
    // On tousse, on éternue, on se gratte la tête
    let tic = 0;
    setInterval(() => { if (document.hidden || ++tic % 3 || !S().profil || S().tuto !== 'fini' || Monde.occupe() || window.cinema) return; const M = quoi(); if (M) Monde.bulle(Stage3D.moi(), au(M.dit), 1300); else if (B().propre < 15) Monde.bulle(Stage3D.moi(), '🪰', 1300); }, 3600);

    // ───────── L'ARMOIRE À PHARMACIE ─────────
    function ouvrir() {
        const m = mal(), M = quoi(), s = S(), reste = m ? Math.max(1, Math.ceil(m.reste)) : 0;
        const soin = (k, ic, nom, note, prix, n, fx) => { const pris = m && m.soins[k], c = convertPrice(prix || 0); return { ic, nom, note, on: !!pris, v: pris ? '✓' : prix ? Monde.prix(prix) : L('Gratuit', 'Free', 'Grátis', 'Gratis'), off: !m || pris || p().cash < c, aide: m && !pris ? () => Guide.manque('argent', c) : null, fn: () => { p().cash -= c; if (fx) Object.entries(fx).forEach(([q, v]) => { B()[q] = Math.min(100, B()[q] + v); }); notify(`${ic} ${nom}`, 'success'); soigner(k, n); ouvrir(); } }; };
        const l = m ? [
            soin('miel', '🍯', L('Tisane au miel', 'Honey tea', 'Chá com mel', 'Tee mit Honig'), '−½ ☀️', 0, .5, { moral: 4 }), soin('soupe', '🍲', L('Bonne soupe', 'Hot soup', 'Sopa quentinha', 'Heiße Suppe'), '−½ ☀️ · 🍽️ +20', 600, .5, { faim: 20 }),
            soin('sirop', '🥄', L('Sirop aux plantes', 'Herbal syrup', 'Xarope de ervas', 'Kräutersirup'), '−1 ☀️', R.sirop, 1), soin('medecin', '🩺', L('Visite du médecin', 'Doctor’s visit', 'Visita do médico', 'Arztbesuch'), L('Guéri tout de suite', 'Cured at once', 'Cura na hora', 'Sofort gesund'), R.medecin, 9),
            { ic: '⚡', nom: L('Coup de fouet', 'Quick recovery', 'Recuperação rápida', 'Blitzheilung'), note: L('Guéri et ⚡ +40', 'Cured and ⚡ +40', 'Cura e ⚡ +40', 'Gesund und ⚡ +40'), v: Boutique.tarif('soin', R.express), fn: () => Boutique.payer('soin', R.express, () => { delete s.pubsPour.soin; p().energy = Math.min(p().energyMax, p().energy + 40); guerir(); Monde.fermer(); }, ouvrir) },
            { ic: '🛏️', nom: L('Dormir', 'Sleep', 'Dormir', 'Schlafen'), note: '−1 ☀️', v: '👆', fn: () => Monde.guider('maison', 'dormir') }
        ] : [
            { ic: '🚿', nom: L('Se laver', 'Wash', 'Tomar banho', 'Duschen'), note: `🧼 ${Math.round(B().propre)} %`, jauge: B().propre, v: '👆', fn: () => Monde.guider('sdb', 'douche') }, { ic: '🍽️', nom: L('Bien manger', 'Eat well', 'Comer bem', 'Gut essen'), note: `${Math.round(B().faim)} %`, jauge: B().faim, v: '👆', fn: () => Monde.guider('maison', 'manger') },
            { ic: '🛏️', nom: L('Bien dormir', 'Sleep well', 'Dormir bem', 'Gut schlafen'), note: `💪 ${Math.round(B().forme)} %`, jauge: B().forme, v: '👆', fn: () => Monde.guider('maison', 'dormir') }];
        Monde.feuille(m ? M.ic : '💚', m ? L(...M.nom) : L('Tout va bien', 'All good', 'Tudo bem', 'Alles gut'), l, `<p class="aide">${m ? `${L(...M.txt)} <b>${L('Encore', 'Still', 'Faltam', 'Noch')} ${reste} ☀️</b>` : L('Lave-toi, mange et dors : tu tomberas rarement malade.', 'Wash, eat and sleep, and you will rarely get ill.', 'Tome banho, coma e durma: você quase não vai adoecer.', 'Waschen, essen, schlafen: dann wirst du selten krank.')}</p>`);
    }

    // ───────── LA SALLE DE BAINS ─────────
    const CARREAUX = [{ id: 'sb1', nom: ['Menthe', 'Mint', 'Menta', 'Minze'], m: '#BFE3DA', s: '#F2F2EA' }, { id: 'sb2', nom: ['Corail', 'Coral', 'Coral', 'Koralle'], m: '#F7B7A3', s: '#FFF3E0', c: 15000 }, { id: 'sb3', nom: ['Océan', 'Ocean', 'Oceano', 'Ozean'], m: '#2F86B5', s: '#DDF3FA', c: 40000 },
        { id: 'sb4', nom: ['Zellige', 'Zellige', 'Zellige', 'Zellige'], m: '#17805F', s: '#E8D9B5', c: { p: 35 } }, { id: 'sb5', nom: ['Galaxie', 'Galaxy', 'Galáxia', 'Galaxie'], m: '#2B1B6B', s: '#8A5BD6', c: { p: 50 } }, { id: 'sb6', nom: ['Bain royal', 'Royal bath', 'Banho real', 'Königsbad'], m: '#F7F5EF', s: '#C9962B', or: 1, c: { p: 80 } }];
    const JETS = [{ id: 'jet1', ic: '💧', l: ['💧', '🫧'], nom: ['Eau claire', 'Clear water', 'Água limpa', 'Klares Wasser'] }, { id: 'jet2', ic: '🌸', l: ['🌸', '🫧', '🌺'], nom: ['Pluie de fleurs', 'Flower rain', 'Chuva de flores', 'Blütenregen'], c: 25000 }, { id: 'jet3', ic: '🌈', l: ['🌈', '🫧', '✨'], nom: ['Arc-en-ciel', 'Rainbow', 'Arco-íris', 'Regenbogen'], c: { p: 30 } }, { id: 'jet4', ic: '🎵', l: ['🎵', '🎶', '🫧'], nom: ['Douche karaoké', 'Karaoke shower', 'Ducha karaokê', 'Karaoke-Dusche'], c: { p: 60 } }];
    const carreau = () => CARREAUX.find(x => x.id === S().carreaux && Style.a(x)) || CARREAUX[0], jet = () => JETS.find(x => x.id === S().jet && Style.a(x)) || JETS[0];
    function deco() {
        const s = S(), choix = (l, k, defaut) => l.map(x => { const on = (s[k] || defaut) === x.id; return { ic: x.ic || '', img: x.ic ? undefined : Style.image ? pastille(x) : undefined, nom: L(...x.nom), on, v: on ? '✓' : Style.etiquette(x) || '👆', off: on || Style.manque(x), aide: on ? null : () => Guide.manque('argent', convertPrice(x.c)), fn: () => Style.debloquer(x, () => { s[k] = x.id; sauver(); updateUI(); if (Stage3D.lieu() === 'sdb') Stage3D.aller('sdb'); }, deco) }; });
        Monde.feuille('🎨', L('Ma salle de bains', 'My bathroom', 'Meu banheiro', 'Mein Bad'), [...choix(CARREAUX, 'carreaux', 'sb1'), ...choix(JETS, 'jet', 'jet1')]);
    }
    const pastille = x => { const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'); q.fillStyle = x.m; q.fillRect(0, 0, 96, 96); q.fillStyle = x.s; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) q.fillRect(i * 24, j * 24, 23, 23); return c.toDataURL(); };

    const VERRE = { transparent: true, opacity: .42, roughness: .15 }, DEPOLI = { transparent: true, opacity: .8, roughness: .6 }, CHROME = { metalness: .8, roughness: .2 };
    const robinetterie = or => or ? '#E8B530' : '#C5D0DA';
    Object.assign(FAITS, {
        douche: F(q => { q.b(1.2, .1, 1.2, '#FFFFFF', 0, .05, 0); q.d(.06, '#8C9AA8', 0, .105, 0, [-Math.PI / 2, 0, 0]); q.b(1.2, 1, .03, '#EAF6FA', 0, .62, .6, null, DEPOLI); q.b(1.2, 1, .03, '#DDF3FA', 0, 1.62, .6, null, VERRE); q.b(.03, 2, 1.2, '#DDF3FA', .6, 1.12, 0, null, VERRE); deux(s => q.c(.025, .025, 2.15, '#C5D0DA', s * .6, 1.1, .6, null, CHROME)); q.c(.025, .025, 1.9, '#C5D0DA', -.3, 1.25, -.55, null, CHROME); q.c(.02, .02, .5, '#C5D0DA', -.3, 2.2, -.32, [Math.PI / 2, 0, 0], CHROME); q.c(.2, .12, .06, '#C5D0DA', -.3, 2.16, -.08, null, CHROME); q.b(.4, .04, .18, '#C5D0DA', .25, 1.15, -.5); q.c(.05, .05, .2, '#E2457A', .15, 1.27, -.5); q.c(.05, .05, .24, '#17A2A2', .32, 1.29, -.5); }),
        toilettes: F(q => { q.b(.44, .5, .2, '#FFFFFF', 0, .72, -.24); q.b(.48, .05, .24, '#F2F2EA', 0, .99, -.24); q.d(.045, '#C5D0DA', 0, 1.02, -.24, [-Math.PI / 2, 0, 0]); q.c(.24, .16, .4, '#FFFFFF', 0, .22, .08, null, null, [1, 1, 1.2]); q.t(.21, .045, '#FFFFFF', 0, .44, .08, [Math.PI / 2, 0, 0], null, [1, 1.25, 1]); q.c(.22, .22, .03, '#17A2A2', 0, .47, .08, null, null, [1, 1, 1.25]); }),
        lavabo: F(q => { q.b(1.3, .72, .5, '#FFFFFF', 0, .38, 0); q.b(1.38, .07, .56, '#E8D9B5', 0, .78, .01); q.s(.26, '#FFFFFF', 0, .83, .03, [1.15, .42, .85]); q.s(.2, '#DDEBF2', 0, .88, .03, [1.1, .25, .8]); q.c(.02, .02, .24, '#C5D0DA', 0, .95, -.18, null, CHROME); q.c(.02, .02, .18, '#C5D0DA', 0, 1.06, -.1, [Math.PI / 2, 0, 0], CHROME); q.c(.05, .045, .13, '#17A2A2', .45, .88, 0); q.c(.012, .012, .2, '#E2457A', .44, .98, 0, [0, 0, .2]); q.c(.012, .012, .2, '#FFB81C', .47, .98, .01, [0, 0, -.2]); q.b(.13, .05, .09, '#FBC4D8', -.42, .84, .05); deux(s => q.s(.025, '#C5D0DA', s * .08, .42, .26)); q.b(.01, .6, .01, '#D5DCE2', 0, .38, .255); }),
        pharmacie: F(q => { q.b(.62, .72, .2, '#FFFFFF', 0, .36, 0); q.b(.55, .65, .02, '#F2F7F9', 0, .36, .11); q.s(.075, '#2E9E5B', -.05, .4, .12, [1, 1, .25]); q.s(.075, '#2E9E5B', .05, .4, .12, [1, 1, .25]); q.v(.115, .15, 4, '#2E9E5B', 0, .3, .12, [Math.PI, Math.PI / 4, 0], null, [1, 1, .2]); q.s(.02, '#8C9AA8', .22, .3, .13); }),
        serviettes: F(q => { [.95, 1.35].forEach(y => q.c(.018, .018, .9, '#C5D0DA', 0, y, .06, [0, 0, Math.PI / 2], CHROME)); deux(s => q.c(.02, .02, .7, '#C5D0DA', s * .45, 1.1, .03, null, CHROME)); q.b(.36, .55, .05, '#E2457A', -.2, 1.1, .08); q.b(.34, .5, .05, '#FFD23F', .22, .72, .08); q.b(.36, .06, .055, '#F7F5EF', -.2, .92, .08); }),
        portebain: F(q => { q.b(1.02, 2.12, .06, '#7A4A21', 0, 1.06, 0); q.b(.86, 2.02, .08, '#8FD3C4', 0, 1.02, .01); [.6, 1.45].forEach(y => q.b(.62, .62, .02, '#A9E0D4', 0, y, .055)); q.s(.045, '#E8B530', .34, 1, .08, null, { metalness: .7, roughness: .3 }); q.s(.09, '#3FA7D6', 0, 1.5, .07, [1, 1.1, .3]); q.k(.075, .13, '#3FA7D6', 0, 1.62, .07); })
    });
    Decor.decors.sdb = (g, e, O) => {
        const c = carreau(), T3 = O.THREE, l = 6.6, h = 5.6; O.piece(g, l, h, 3.1, c.m, c.s);
        // Le carrelage : des joints clairs, posés sur les deux murs
        const k = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d'); q.strokeStyle = 'rgba(255,255,255,.75)'; q.lineWidth = 7; q.strokeRect(0, 0, 128, 128); if (c.or) { q.fillStyle = '#E8B530'; q.fillRect(0, 0, 14, 14); }
        const t = new T3.CanvasTexture(k), pan = (w, x, z, ry) => { const u = t.clone(); u.wrapS = u.wrapT = T3.RepeatWrapping; u.repeat.set(w * 2.4, 3.8); const m = new T3.Mesh(new T3.PlaneGeometry(w, 1.6), new T3.MeshBasicMaterial({ map: u, transparent: true, depthWrite: false })); m.position.set(x, .8, z); m.rotation.y = ry; g.add(m); };
        pan(l, 0, -h / 2 + .012, 0); pan(h, -l / 2 + .012, 0, Math.PI / 2);
        Decor.fenetre(T3, g, 'jardin', .1, 2.25, -h / 2 + .03, 1.2, .8);
        const b = e.objets.includes('jacuzzi') ? ['jacuzzi', { h: .8, x: 2.1, z: -1.5, act: 'bain', ic: '🫧' }] : ['baignoire', { l: 1.9, x: 2.1, z: -1.9, act: 'bain', ic: '🛁' }];
        const o = [['douche', { h: 2.2, x: -2.5, z: -2, act: 'douche', ic: '🚿', vx: -1.6, vz: -.7, haut: 1.6 }], ['lavabo', { l: 1.4, x: -.6, z: -2.45, act: 'lavabo', ic: '🪥' }], ['miroir', { h: 1, x: -.6, y: 1.12, z: -2.7 }], ['pharmacie', { h: .72, x: .85, y: 1.3, z: -2.66, act: 'pharmacie', ic: '🩹', vx: .8, vz: -1.6 }], b,
            ['toilettes', { h: 1.02, x: -2.85, z: .1, ry: 90, act: 'toilettes', ic: '🚽', vx: -2, vz: .2 }], ['serviettes', { h: 1.4, x: -3.2, z: 1.3, ry: 90, act: 'decosdb', ic: '🎨', vx: -2.4, vz: 1.3 }], ['canardbain', { h: .24, x: 1.35, z: -.7, ry: 30 }], ['plante', { h: 1, x: 3, z: .2 }], ['linge', { h: .7, x: 2.7, z: 1.5, ry: -30, act: 'lessive', ic: '🧺' }], ['meubles/rug_oval_B', { k: O.M * .9, x: -.3, z: -.6 }]];
        return O.dedans(l, { cible: [-.2, 1.1, -.5], dist: 6.2, haut: 2.7, angle: 14 }, { objets: o, ciel: c.m });
    };
    const cle0 = Decor.cle; Decor.cle = m => m === 'sdb' ? carreau().id : cle0(m);
    // La porte de la salle de bains : chez toi, entre le lit et le chevalet
    const maison0 = Style.dansLaMaison; Style.dansLaMaison = (d, g, e, O) => {
        const n = ['parents', 'studio', 'appart', 'villa', 'penthouse'].indexOf(e.maison), x = -(7.4 + n * .7) / 2; maison0(d, g, e, O);
        d.objets.forEach(o => { if (o[0] === 'lampe') o[1].z = -.42; if (o[0] === 'borne') Object.assign(o[1], { z: 1.65 }); });
        d.objets.push(['portebain', { h: 2.12, x: x + .05, z: .5, ry: 90, act: 'sdb', ic: '🚿', vx: x + .9, vz: .5, haut: 1.7 }]);
    };

    // ───────── SE LAVER ─────────
    const hyg = () => S().hyg = S().hyg || {}, propre = (n, plus) => Monde.faire(Object.assign({ h: .3, b: Object.assign({ propre: n }, plus) }));
    const mousse = (l, n, dt = 420) => { for (let i = 0; i < n; i++) setTimeout(() => Monde.bulle(Stage3D.moi(), au(l), 800), i * dt); };
    Object.assign(Monde.TOUCHE, {
        sdb: () => Monde.aller('sdb'), decosdb: deco, pharmacie: ouvrir,
        douche: r => Monde.roue(r, [
            { ic: '🚿', nom: L('Douche', 'Shower', 'Ducha', 'Duschen'), c: '🧼 100 %', fn: Monde.seul(async () => { const i = Stage3D.installer(r, 'fete', 3.6, { y: .1, long: 0, tourne: 0 }); await pause(900); mousse(jet().l, 7); await i; propre(100, { moral: 6 }); S().douches = (S().douches || 0) + 1; }) },
            { ic: '🎤', nom: L('Chanter dessous', 'Sing in it', 'Cantar no banho', 'Dabei singen'), c: hyg().chant ? '☀️' : '💡 +10', off: hyg().chant || sansVoix(), fn: Monde.seul(async () => { const i = Stage3D.installer(r, 'micro', 12, { y: .1, long: 0, tourne: 0 }); await pause(900); mousse(jet().l, 14, 700); const v = await Monde.rythme(6); Stage3D.lever(); await i; hyg().chant = 1; S().douches = (S().douches || 0) + 1; const n = Math.round(4 + v * 8); propre(100, { moral: 6, inspi: n }); if (v > .8) { S().talents.chant = Math.min(100, S().talents.chant + 1); Monde.flotte(Stage3D.moi(), '🎓 +1'); } }) },
            { ic: jet().ic, nom: L('Changer le jet', 'Change the spray', 'Mudar o jato', 'Strahl wechseln'), fn: deco }]),
        lavabo: r => Monde.roue(r, [
            { ic: '🪥', nom: L('Brosser ses dents', 'Brush teeth', 'Escovar os dentes', 'Zähne putzen'), c: (hyg().dents || 0) >= 2 ? '☀️' : `${hyg().dents || 0}/2`, off: (hyg().dents || 0) >= 2, fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .1); const m = Stage3D.moi(); m.angle = Math.PI; Stage3D.geste(m, 'manger', 3); mousse(['🪥', '🫧', '✨'], 4, 700); await pause(3000); hyg().dents = (hyg().dents || 0) + 1; propre(14, { moral: 4, ...(hyg().dents === 2 ? { social: 4 } : {}) }); m.angle = 0; Monde.bulle(m, '😁', 1500); }) },
            { ic: '🧼', nom: L('Se laver les mains', 'Wash hands', 'Lavar as mãos', 'Hände waschen'), c: S().mainsJ === S().tours ? '✓' : '🤧 −50 %', off: S().mainsJ === S().tours, fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .1); const m = Stage3D.moi(); m.angle = Math.PI; mousse(['🧼', '🫧'], 3, 600); await pause(1900); S().mainsJ = S().tours; propre(10); m.angle = 0; }) },
            { ic: '💄', nom: L('Se maquiller', 'Do my make-up', 'Me maquiar', 'Schminken'), fn: () => Beaute.maquiller() }, { ic: '🧖', nom: L('Mes soins', 'Self-care', 'Meus cuidados', 'Meine Pflege'), c: '☀️', fn: () => Beaute.soins() },
            { ic: '🪞', nom: L('Se coiffer', 'Fix my hair', 'Arrumar o cabelo', 'Frisieren'), fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .1); const m = Stage3D.moi(); m.angle = Math.PI; await pause(1500); Monde.faire({ h: .2, b: hyg().peigne ? {} : { moral: 4 } }); hyg().peigne = 1; m.angle = 0; Stage3D.geste(m, 'fete', 1.4); Monde.bulle(m, au(['😎', '💅', '✨']), 1500); }) }]),
        toilettes: r => Monde.roue(r, [{ ic: '🚽', nom: L('Petite pause', 'Quick break', 'Pausinha', 'Kurze Pause'), c: hyg().wc ? '☀️' : '😊 +4', off: hyg().wc, fn: Monde.seul(async () => { const i = Stage3D.installer(r, 'assis', 3, { y: .02, long: .05, tourne: 0 }); await pause(1200); mousse(['📰', '🎶', '😌'], 3, 600); await i; hyg().wc = 1; Monde.faire({ h: .2, b: { moral: 4 } }); Monde.bulle(Stage3D.moi(), '🧻', 1400); if (S().mainsJ !== S().tours) setTimeout(() => notify(`🧼 ${L('Et on se lave les mains !', 'Now wash those hands!', 'E agora, lavar as mãos!', 'Und jetzt Hände waschen!')}`), 1500); }) }]),
        lessive: r => Monde.roue(r, [{ ic: '🧺', nom: L('Faire une lessive', 'Do the laundry', 'Lavar roupa', 'Wäsche waschen'), c: hyg().linge ? '☀️' : '−4⚡', off: hyg().linge, fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .1); if (!Monde.faire({ e: 4, h: .5, b: { propre: 20, moral: 6 } })) return; hyg().linge = 1; mousse(['👕', '🧦', '🫧'], 4, 500); await pause(1800); Monde.bulle(Stage3D.moi(), L('Il manque une chaussette.', 'One sock is missing.', 'Falta uma meia.', 'Eine Socke fehlt.'), 2200); }) }])
    });
    const bain0 = Monde.TOUCHE.bain; Monde.TOUCHE.bain = r => Monde.roue(r, [{ ic: '🛁', nom: L('Bain', 'Bath', 'Banho', 'Baden'), c: '1 h · 🧼 +90', fn: Monde.seul(async () => { const i = Stage3D.installer(r, 'assis', 4.2, { y: .02, long: 0, tourne: 90 }); await pause(1500); mousse(['🫧', '🦆', '🫧', '🧼'], 5, 520); await i; Monde.faire({ h: 1, b: { propre: 90, forme: 14, moral: 12 } }); S().douches = (S().douches || 0) + 1; }) }]);

    window.Sante = { mal, quoi, MAUX, sansVoix, auLit, manque, tomber, guerir, soigner, matin, ouvrir, deco };
})();
