/**
 * STARLIFE — Beauté
 * Rouge à lèvres, gloss, fards, liner, bijoux de visage, looks complets et soins, pour tout le monde.
 * On essaie tout gratuitement devant le miroir ; on débloque seulement ce qu'on garde.
 * Une célébrité peut aussi lancer sa propre marque.
 * Un produit de plus ? Copie une ligne : { id, nom, c (prix en argent, ou { p: pièces }), puis sa couleur }.
 */
window.REGLAGES_BEAUTE = {
    defi: 3,             // pièces gagnées par le look du jour
    spa: 15,             // pièces (ou une vidéo) pour le spa complet
    marqueFans: 2000,    // fans pour lancer sa marque
    marquePrix: 20000,   // prix d'une collection
    marqueJours: 7       // jours de vente d'une collection
};

(function () {
    'use strict';
    const R = window.REGLAGES_BEAUTE, L = (...a) => window.T(a), $ = id => document.getElementById(id), S = () => Sim.etat(), p = () => game.player, X = window.Telephone, au = l => l[Math.floor(Math.random() * l.length)], pause = ms => new Promise(ok => setTimeout(ok, document.hidden ? 0 : ms));
    const P = (id, nom, c, o) => Object.assign({ id: 'bt_' + id, nom, c }, o);
    // l : lèvres (g : brillant, s : paillettes) · p : paupières · b : joues · e : trait des yeux · x : bijoux
    const LEVRES = [
        P('l1', ['Rose nude', 'Nude pink', 'Rosa nude', 'Nude-Rosa'], 0, { k: '#C9746B' }), P('g1', ['Gloss transparent', 'Clear gloss', 'Gloss transparente', 'Klarer Gloss'], 0, { k: '', g: 1 }),
        P('l2', ['Rouge classique', 'Classic red', 'Vermelho clássico', 'Klassisches Rot'], 4000, { k: '#C4162A' }), P('l3', ['Prune', 'Plum', 'Ameixa', 'Pflaume'], 6000, { k: '#7A2450' }), P('l4', ['Corail', 'Coral', 'Coral', 'Koralle'], 6000, { k: '#F2604A' }), P('l5', ['Chocolat', 'Chocolate', 'Chocolate', 'Schokolade'], 6000, { k: '#6B2E1E' }),
        P('g2', ['Gloss fraise', 'Strawberry gloss', 'Gloss de morango', 'Erdbeer-Gloss'], 8000, { k: '#E8506A', g: 1 }), P('g3', ['Gloss caramel', 'Caramel gloss', 'Gloss de caramelo', 'Karamell-Gloss'], 12000, { k: '#B8693A', g: 1 }), P('l6', ['Fuchsia', 'Fuchsia', 'Fúcsia', 'Fuchsia'], 15000, { k: '#E0218A' }),
        P('g4', ['Gloss pailleté', 'Glitter gloss', 'Gloss com glitter', 'Glitzer-Gloss'], { p: 20 }, { k: '#F08AC0', g: 1, s: 1 }), P('l7', ['Bleu électrique', 'Electric blue', 'Azul elétrico', 'Elektrisches Blau'], { p: 25 }, { k: '#2456D6' }), P('l8', ['Noir velours', 'Velvet black', 'Preto veludo', 'Samtschwarz'], { p: 25 }, { k: '#17131A' }),
        P('g5', ['Gloss arc-en-ciel', 'Rainbow gloss', 'Gloss arco-íris', 'Regenbogen-Gloss'], { p: 45 }, { k: '#C08AF0', k2: '#6FE0E8', g: 1, s: 1 }), P('g6', ['Or liquide', 'Liquid gold', 'Ouro líquido', 'Flüssiges Gold'], { p: 60 }, { k: '#E8B530', g: 1, s: 1 })
    ];
    const FARDS = [
        P('p1', ['Terre', 'Earth', 'Terra', 'Erde'], 0, { k: '#8A5A3C', k2: '#C08A5E' }), P('p2', ['Rose poudré', 'Powder pink', 'Rosa claro', 'Puderrosa'], 5000, { k: '#D9708F', k2: '#F3B6C6' }), P('p3', ['Charbon', 'Smoky', 'Esfumado', 'Smokey'], 8000, { k: '#2A2A33', k2: '#6B6B78' }), P('p4', ['Océan', 'Ocean', 'Oceano', 'Ozean'], 12000, { k: '#1767B3', k2: '#4FD0D8' }), P('p5', ['Forêt', 'Forest', 'Floresta', 'Wald'], 12000, { k: '#12804F', k2: '#B7D66B' }),
        P('p6', ['Coucher de soleil', 'Sunset', 'Pôr do sol', 'Sonnenuntergang'], { p: 20 }, { k: '#E2457A', k2: '#FFB81C' }), P('p7', ['Violette', 'Violet', 'Violeta', 'Veilchen'], { p: 25 }, { k: '#6B2FB3', k2: '#D9A6F5' }), P('p8', ['Or pur', 'Pure gold', 'Ouro puro', 'Reines Gold'], { p: 40 }, { k: '#C9962B', k2: '#FFE58A', s: 1 }), P('p9', ['Galaxie', 'Galaxy', 'Galáxia', 'Galaxie'], { p: 55 }, { k: '#1B1748', k2: '#E2457A', s: 1 })
    ];
    const JOUES = [P('b1', ['Pêche', 'Peach', 'Pêssego', 'Pfirsich'], 0, { k: '#F28A6A' }), P('b2', ['Rose vif', 'Bright pink', 'Rosa vivo', 'Knallrosa'], 5000, { k: '#E8407A' }), P('b3', ['Soleil', 'Sun-kissed', 'Bronzeado', 'Sonnenkuss'], 8000, { k: '#B5622B' }), P('b4', ['Baie', 'Berry', 'Frutas roxas', 'Beere'], 8000, { k: '#9A2650' }), P('b5', ['Lumière', 'Glow', 'Iluminador', 'Highlighter'], { p: 20 }, { k: '#FFE3A8', s: 1 })];
    const TRAITS = [P('e1', ['Trait fin', 'Fine line', 'Traço fino', 'Feiner Strich'], 0, { k: '#1A0F0B', a: 0 }), P('e2', ['Œil de chat', 'Cat eye', 'Olho de gato', 'Katzenauge'], 6000, { k: '#1A0F0B', a: 1 }), P('e3', ['Cils XXL', 'XXL lashes', 'Cílios XXL', 'XXL-Wimpern'], 9000, { k: '#1A0F0B', a: 0, c: 0, cils: 1 }), P('e4', ['Trait blanc', 'White line', 'Traço branco', 'Weißer Strich'], { p: 15 }, { k: '#FFFFFF', a: 1 }), P('e5', ['Trait néon', 'Neon line', 'Traço neon', 'Neonstrich'], { p: 25 }, { k: '#2EE6A8', a: 1 }), P('e6', ['Grand soir', 'Big night', 'Grande noite', 'Großer Abend'], { p: 40 }, { k: '#1A0F0B', a: 1, cils: 1 })];
    TRAITS[2].c = 9000;
    const BIJOUX = [P('x1', ['Taches dorées', 'Gold freckles', 'Sardas douradas', 'Goldene Sommersprossen'], 9000, { t: 'or' }), P('x2', ['Petites étoiles', 'Little stars', 'Estrelinhas', 'Kleine Sterne'], { p: 20 }, { t: 'etoiles' }), P('x3', ['Cristaux', 'Crystals', 'Cristais', 'Kristalle'], { p: 35 }, { t: 'cristaux' }), P('x4', ['Cœurs', 'Hearts', 'Corações', 'Herzen'], { p: 25 }, { t: 'coeurs' }), P('x5', ['Perles', 'Pearls', 'Pérolas', 'Perlen'], { p: 45 }, { t: 'perles' })];
    const K = (id, nom, c, l, f, b, e, x) => P(id, nom, c, { set: { l: l && 'bt_' + l, p: f && 'bt_' + f, b: b && 'bt_' + b, e: e && 'bt_' + e, x: x && 'bt_' + x } });
    const LOOKS = [
        K('k1', ['Tout doux', 'Soft look', 'Bem leve', 'Ganz sanft'], 0, 'g1', '', 'b1', 'e1'), K('k2', ['Bonne mine', 'Fresh face', 'Cara boa', 'Frischer Teint'], 9000, 'l4', 'p1', 'b3', 'e1'), K('k3', ['Grand soir', 'Big night', 'Grande noite', 'Großer Abend'], 24000, 'l2', 'p3', 'b4', 'e2'), K('k4', ['Bonbon', 'Candy', 'Docinho', 'Bonbon'], { p: 35 }, 'g4', 'p2', 'b2', 'e4', 'x4'),
        K('k5', ['Festival', 'Festival', 'Festival', 'Festival'], { p: 50 }, 'g3', 'p6', 'b3', 'e6', 'x3'), K('k6', ['Sirène', 'Mermaid', 'Sereia', 'Meerjungfrau'], { p: 60 }, 'g5', 'p4', 'b5', 'e5', 'x5'), K('k7', ['Rock', 'Rock', 'Rock', 'Rock'], { p: 45 }, 'l8', 'p3', 'b4', 'e6'), K('k8', ['Reine d’or', 'Golden queen', 'Rainha de ouro', 'Goldene Königin'], { p: 90 }, 'g6', 'p8', 'b5', 'e6', 'x1'), K('k9', ['Voie lactée', 'Milky Way', 'Via Láctea', 'Milchstraße'], { p: 90 }, 'l7', 'p9', 'b5', 'e4', 'x2')
    ];
    const RAYON = { k: LOOKS, l: LEVRES, p: FARDS, b: JOUES, e: TRAITS, x: BIJOUX }, TOUS = Object.values(RAYON).flat(), PAR = Object.fromEntries(TOUS.map(x => [x.id, x]));
    const ONGLETS = [['k', '💄', ['Looks complets', 'Full looks', 'Looks completos', 'Komplette Looks']], ['l', '👄', ['Lèvres', 'Lips', 'Lábios', 'Lippen']], ['p', '🎨', ['Paupières', 'Eyelids', 'Pálpebras', 'Lidschatten']], ['e', '👁️', ['Trait des yeux', 'Eyeliner', 'Delineador', 'Eyeliner']], ['b', '☺️', ['Joues', 'Cheeks', 'Bochechas', 'Wangen']], ['x', '💎', ['Bijoux de visage', 'Face gems', 'Joias de rosto', 'Gesichtsschmuck']]];
    const a = x => Style.a(x);

    // ───────── CE QU'ON PORTE ─────────
    // Un choix : { k: look complet, puis l, p, b, e, x pour changer une partie ; '' = rien }
    const partie = (f, q) => f[q] !== undefined ? f[q] : f.k ? PAR[f.k].set[q] || '' : '';
    const resoudre = f => { const o = {}; ['l', 'p', 'b', 'e', 'x'].forEach(q => { const x = PAR[partie(f, q)]; if (x) o[q] = { k: x.k, k2: x.k2, g: x.g, s: x.s, a: x.a, cils: x.cils, t: x.t }; }); return Object.keys(o).length ? o : null; };
    const aPayer = f => Object.values(f).filter(id => id && !a(PAR[id])).map(id => PAR[id]);
    // Les passants aussi aiment se maquiller
    function passant(v, n) { if (v.barbe !== 'aucune' || n % 5 > 2) return v; const t = (l, k) => l[(n >>> k) % l.length].id, f = { l: t(LEVRES.slice(0, 9), 1), ...(n % 3 ? { p: t(FARDS.slice(0, 5), 3) } : {}), ...(n % 2 ? { b: t(JOUES.slice(0, 4), 2) } : {}), ...(n % 4 === 1 ? { e: t(TRAITS.slice(0, 3), 4) } : {}) }; return Object.assign(v, { fard: resoudre(f) }); }

    // ───────── LE MIROIR ─────────
    let f = {}, v = null, onglet = 'k', apres = null;
    const base = () => Object.assign({}, Monde.base(), S().tenue, { sexe: Monde.sexe() });
    const essai = () => Object.assign({}, v, { fard: resoudre(f) });
    const montrer = () => { const q = essai(); Stage3D.mirer(Object.assign({}, base(), { peau: q.peau, chev: q.chev, visage: q })); };
    function installer() {
        if ($('beaute')) return; const z = document.createElement('div'); z.id = 'beaute'; z.className = 'plein hidden payable';
        z.innerHTML = '<canvas id="bt-miroir"></canvas><button class="rond bt-x" onclick="Beaute.fermer()" aria-label="✕">✕</button><div id="bt-onglets"></div><p id="bt-nom"></p><div id="bt-choix"></div><button class="btn large" id="bt-ok" onclick="Beaute.valider()"></button>'; document.querySelector('.app-container').append(z);
    }
    function maquiller(suite) {
        if (S().visage && S().visage.photo) return notify(`📷 ${L('Le maquillage se voit sur un visage dessiné, pas sur une photo.', 'Make-up shows on a drawn face, not on a photo.', 'A maquiagem aparece num rosto desenhado, não numa foto.', 'Make-up sieht man auf einem gezeichneten Gesicht, nicht auf einem Foto.')}`);
        if (window.PERSONNAGES_3D[S().profil]) return; X.fermer(); Monde.fermer(); installer(); apres = typeof suite === 'function' ? suite : null;
        v = Object.assign({}, S().visage || window.visageDepart(S().profil)); f = Object.assign({}, v.fk); onglet = 'k'; $('beaute').classList.remove('hidden'); Stage3D.miroir($('bt-miroir')); montrer(); choix();
    }
    function bouton() {
        const l = aPayer(f), x = l[0], b = $('bt-ok'), id = onglet === 'k' ? f.k : partie(f, onglet), ici = PAR[id];
        $('bt-nom').textContent = ici ? L(...ici.nom) : L(...ONGLETS.find(o => o[0] === onglet)[2]);
        b.innerHTML = x ? `🔓 ${L(...x.nom)} · ${Style.etiquette(x)}` : `✨ ${L('C’est parfait', 'Perfect', 'Perfeito', 'Perfekt')}`;
    }
    function choix() {
        $('bt-onglets').innerHTML = ONGLETS.map(([k, ic, n]) => `<button class="${k === onglet ? 'is-on' : ''}" data-k="${k}" aria-label="${L(...n)}">${ic}</button>`).join('');
        $('bt-onglets').querySelectorAll('button').forEach(b => b.onclick = () => { onglet = b.dataset.k; choix(); });
        const z = $('bt-choix'), l = [null, ...RAYON[onglet]];
        z.innerHTML = l.map(x => `<button data-v="${x ? x.id : ''}" aria-label="${x ? L(...x.nom) : '✕'}">${x ? '<img alt="">' : '<b>✕</b>'}${x && !a(x) ? `<small>${Style.etiquette(x)}</small>` : ''}</button>`).join(''); z.scrollTop = 0;
        const marquer = () => { const id = onglet === 'k' ? f.k || '' : partie(f, onglet); z.querySelectorAll('button').forEach(b => b.classList.toggle('is-on', b.dataset.v === id)); bouton(); };
        z.querySelectorAll('button').forEach(b => {
            const id = b.dataset.v; b.onclick = () => { if (onglet === 'k') f = id ? { k: id } : {}; else f[onglet] = id; marquer(); montrer(); };
            if (id) Stage3D.photoTete(Object.assign({}, v, { fard: resoudre(onglet === 'k' ? { k: id } : { [onglet]: id }) })).then(u => { const i = b.querySelector('img'); if (u && i) i.src = u; });
        });
        marquer();
    }
    function fermer() { $('beaute').classList.add('hidden'); Stage3D.miroir(null); }
    async function valider() {
        const x = aPayer(f)[0];
        if (x) { if (Style.manque(x)) return notify(`💰 ${Monde.prix(x.c)}`); return Style.debloquer(x, choix, choix); }
        const s = S(), neuf = JSON.stringify(f) !== JSON.stringify(v.fk || {}); fermer();
        s.visage = Object.assign({}, v, { fk: Object.assign({}, f), fard: resoudre(f) }); sauver();
        if (neuf) { await Stage3D.rhabiller(); Monde.majPortrait(); }
        if (resoudre(f) && s.fardJ !== s.tours) { s.fardJ = s.tours; Monde.faire({ h: .3, b: { moral: 6, social: 4 } }); }
        Stage3D.geste(Stage3D.moi(), 'fete', 1.4); Monde.bulle(Stage3D.moi(), au(['💄', '💅', '✨']), 1500); defiFait(); if (apres) apres();
    }

    // ───────── LE LOOK DU JOUR ─────────
    const o = () => (S().visage || {}).fard || {}, fk = q => partie((S().visage || {}).fk || {}, q);
    const DEFIS = [
        [['Un look tout simple : deux produits, pas plus', 'Keep it simple: two products at most', 'Bem simples: no máximo dois produtos', 'Ganz einfach: höchstens zwei Produkte'], () => { const n = Object.keys(o()).length; return n > 0 && n < 3; }], [['Des lèvres qui brillent', 'Shiny lips', 'Lábios brilhantes', 'Glänzende Lippen'], () => o().l && o().l.g], [['Un regard de chat', 'A cat’s gaze', 'Olhar de gato', 'Ein Katzenblick'], () => o().e && o().e.a === 1],
        [['Un look haut en couleur : quatre produits ou plus', 'Go bold: four products or more', 'Bem colorido: quatro produtos ou mais', 'Richtig bunt: vier Produkte oder mehr'], () => Object.keys(o()).length > 3], [['Des joues bien roses', 'Rosy cheeks', 'Bochechas rosadas', 'Rosige Wangen'], () => !!o().b], [['De la couleur sur les paupières', 'Colour on your eyelids', 'Cor nas pálpebras', 'Farbe auf den Lidern'], () => o().p && fk('p') !== 'bt_p1'], [['Quelque chose qui scintille', 'Something that sparkles', 'Algo que cintila', 'Etwas, das funkelt'], () => !!o().x || Object.values(o()).some(x => x.s)]
    ];
    const defi = () => DEFIS[(S().tours || 0) % DEFIS.length];
    function defiFait() { const s = S(); if (s.tuto !== 'fini' || s.defiB === s.tours || !defi()[1]()) return; s.defiB = s.tours; s.pieces += R.defi; p().buzz = Math.min(100, p().buzz + 2); updateUI(); sauver(); setTimeout(() => notify(`💄 ${L('Look du jour réussi !', 'Look of the day done!', 'Look do dia completo!', 'Look des Tages geschafft!')} 🪙 +${R.defi}`, 'success'), 900); }

    // ───────── LES SOINS ─────────
    const SOINS = [['creme', '🧴', ['Crème hydratante', 'Moisturiser', 'Creme hidratante', 'Feuchtigkeitscreme'], 0, { propre: 4, moral: 3 }], ['masque', '🥒', ['Masque au concombre', 'Cucumber mask', 'Máscara de pepino', 'Gurkenmaske'], 1500, { moral: 9, forme: 6 }], ['parfum', '🌸', ['Parfum', 'Perfume', 'Perfume', 'Parfüm'], 2500, { social: 12, propre: 5 }], ['huile', '🥥', ['Huile pour les cheveux', 'Hair oil', 'Óleo capilar', 'Haaröl'], 1200, { propre: 8, moral: 4 }], ['ongles', '💅', ['Manucure', 'Manicure', 'Manicure', 'Maniküre'], 2000, { moral: 7, inspi: 5 }]];
    const faits = () => { const s = S(); if (!s.soinsB || s.soinsB.j !== s.tours) s.soinsB = { j: s.tours, l: [] }; return s.soinsB.l; };
    const soigner = (id, ic, c, b) => Monde.seul(async () => {
        if (faits().includes(id) || !Monde.faire({ prix: c, h: .4, b })) return; faits().push(id); const m = Stage3D.moi(), s = S();
        if (id === 'masque' && !(s.visage || {}).photo && !window.PERSONNAGES_3D[s.profil]) { const w = s.visage; s.visage = Object.assign({}, w || window.visageDepart(s.profil), { fard: { m: 1 } }); try { await Stage3D.rhabiller(); } finally { s.visage = w; } Stage3D.gros(Stage3D.moi()); Monde.bulle(Stage3D.moi(), '🥒', 1800); await pause(2600); Stage3D.gros(null); await Stage3D.rhabiller(); }
        else { Stage3D.geste(m, id === 'parfum' ? 'fete' : 'manger', 1.8); Monde.bulle(m, ic, 1400); await pause(1600); }
        Monde.bulle(Stage3D.moi(), '✨', 1300);
    });
    function soins() {
        X.fermer(); const l = faits();
        Monde.feuille('🧖', L('Mes soins', 'Self-care', 'Meus cuidados', 'Meine Pflege'), [...SOINS.map(([id, ic, n, c, b]) => ({ ic, nom: L(...n), note: l.includes(id) ? '☀️' : '', on: l.includes(id), v: l.includes(id) ? '✓' : c ? Monde.prix(c) : L('Gratuit', 'Free', 'Grátis', 'Gratis'), off: l.includes(id), fn: () => { Monde.fermer(); soigner(id, ic, c, b)(); } })),
            { ic: '🛀', nom: L('Spa complet', 'Full spa', 'Spa completo', 'Komplettes Spa'), note: '😊 💪 🧼 100 %', v: l.includes('spa') ? '✓' : Boutique.tarif('spa', R.spa), on: l.includes('spa'), off: l.includes('spa'), fn: () => Boutique.payer('spa', R.spa, () => { delete S().pubsPour.spa; faits().push('spa'); Object.assign(S().besoins, { moral: 100, forme: 100, propre: 100 }); Monde.fermer(); triggerConfetti(); Monde.bulle(Stage3D.moi(), '🧖', 1800); updateUI(); sauver(); }, soins) }]);
    }

    // ───────── MA MARQUE ─────────
    const PRODUITS = [['👄', ['Gloss', 'Gloss', 'Gloss', 'Gloss']], ['🎨', ['Palette', 'Palette', 'Paleta', 'Palette']], ['🌸', ['Parfum', 'Perfume', 'Perfume', 'Parfüm']], ['🧴', ['Crème', 'Cream', 'Creme', 'Creme']]], TONS = ['#E8506A', '#F2A33A', '#17A2A2', '#6B2FB3', '#E8B530'];
    let idee = { t: 0, c: 0 };
    const h = n => { n = Math.imul(n + 11, 2654435761) >>> 0; return n >>> 7; }, semaine = () => Math.floor((S().tours || 0) / 7), vogue = () => ({ t: h(semaine() * 2) % 4, c: h(semaine() * 2 + 1) % 5 }), enVente = () => { const m = S().marque; return m && m.r > 0 ? m : null; };
    const gain = m => Math.round((500 + Math.sqrt(p().fans) * 45) * m.q);
    function idees(k, n) { idee[k] = n; X.va('beaute'); }
    function lancer() {
        const s = S(), c = convertPrice(R.marquePrix), w = vogue(); if (enVente() || p().fans < R.marqueFans) return; if (p().cash < c) return Guide.manque('argent', c);
        p().cash -= c; const q = .8 + (idee.t === w.t ? .5 : 0) + (idee.c === w.c ? .4 : 0) + Math.random() * .3; s.marque = { t: idee.t, c: idee.c, q, r: R.marqueJours, tot: 0, n: ((s.marque || {}).n || 0) + 1 }; p().buzz = Math.min(100, p().buzz + 6);
        X.T().fil.push({ qui: 'moi', t: X.now(), sc: 'mode', txt: ['Ma marque de beauté est là ! 💄', 'My beauty brand is here! 💄', 'Minha marca de beleza chegou! 💄', 'Meine Beauty-Marke ist da! 💄'], cible: Math.round(60 + p().fans * .1), com: X.commentaires(5) });
        triggerConfetti(); updateUI(); sauver(); X.va('beaute');
    }
    function doubler() { const m = enVente(); if (!m || m.x2 === S().tours) return; Boutique.video(() => { const g = convertPrice(gain(m)); m.x2 = S().tours; m.tot += g; p().cash += g; notify(`💄 +${nbCourt(g)} ${symbole()}`, 'success'); updateUI(); sauver(); if (X.ouvert()) X.va('beaute'); }); }
    function matin() {
        const m = enVente(); if (!m || S().tuto !== 'fini') return; const g = convertPrice(gain(m)); m.r--; m.tot += g; p().cash += g;
        addNews(`💄 ${p().name} · ${L(...PRODUITS[m.t][1])} : +${nbCourt(g)} ${symbole()}`, 'success'); if (!m.r) addNews(`💄 ${L('Collection épuisée ! Prépare la suivante.', 'Sold out! Get the next one ready.', 'Coleção esgotada! Prepare a próxima.', 'Ausverkauft! Plane die nächste.')}`, 'info');
    }
    X.ECRANS.beaute = () => {
        const s = S(), m = enVente(), w = vogue(), fait = s.defiB === s.tours, puce = c => `<span class="bt-ton" style="background:${c}"></span>`;
        const marque = p().fans < R.marqueFans ? `<div class="t-but"><span>🔒</span><div><i style="width:${p().fans / R.marqueFans * 100}%"></i></div><b>⭐ ${nbCourt(p().fans)}/${nbCourt(R.marqueFans)}</b></div>`
            : m ? `<div class="bt-carte" style="background:${TONS[m.c]}"><i>${PRODUITS[m.t][0]}</i><div><b>${proteger(p().name)}</b><span>${L(...PRODUITS[m.t][1])} · ${'⭐'.repeat(Math.min(5, Math.max(1, Math.round(m.q * 2.4))))}</span><span>⏳ ${m.r} ${L('j', 'd', 'd', 'T.')} · +${nbCourt(convertPrice(gain(m)))} ${symbole()} / ☀️</span></div></div><button class="btn large" ${m.x2 === s.tours ? 'disabled' : ''} onclick="Beaute.doubler()">🎬 +${nbCourt(convertPrice(gain(m)))} ${symbole()}</button>`
            : `<p class="t-tend">🔥 ${L('Tendance de la semaine', 'This week’s trend', 'Tendência da semana', 'Trend der Woche')} : <b>${PRODUITS[w.t][0]} ${L(...PRODUITS[w.t][1])}</b> ${puce(TONS[w.c])}</p><div class="v-choix">${PRODUITS.map(([ic, n], i) => `<button class="${idee.t === i ? 'is-on' : ''}" onclick="Beaute.idees('t',${i})">${ic} ${L(...n)}</button>`).join('')}</div><div class="v-choix">${TONS.map((c, i) => `<button class="${idee.c === i ? 'is-on' : ''}" onclick="Beaute.idees('c',${i})" aria-label="${i + 1}">${puce(c)}</button>`).join('')}</div><button class="btn large" onclick="Beaute.lancer()">🚀 ${L('Lancer ma collection', 'Launch my collection', 'Lançar minha coleção', 'Meine Kollektion starten')} · ${Monde.prix(R.marquePrix)}</button>`;
        X.ecran(`💄 ${L('Beauté', 'Beauty', 'Beleza', 'Beauty')}`, `<div class="bt-carte" style="background:#D6246E"><i>${fait ? '✅' : '🎯'}</i><div><b>${L('Look du jour', 'Look of the day', 'Look do dia', 'Look des Tages')}</b><span>${L(...defi()[0])}</span><span>🪙 +${R.defi}</span></div></div>
            <button class="btn large" onclick="Beaute.maquiller()">💄 ${L('Se maquiller', 'Do my make-up', 'Me maquiar', 'Schminken')}</button><button class="btn large second" onclick="Beaute.soins()">🧖 ${L('Mes soins', 'Self-care', 'Meus cuidados', 'Meine Pflege')}</button>
            <h4 class="t-sous">🏷️ ${L('Ma marque', 'My brand', 'Minha marca', 'Meine Marke')}</h4>${marque}`);
    };

    window.Beaute = { TOUS, LOOKS, passant, maquiller, choix, fermer, valider, soins, idees, lancer, doubler, matin, resoudre };
})();
