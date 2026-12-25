/**
 * STARLIFE — Le monde vivant
 * Les lieux, les gens, ce qui se passe quand on touche quelqu'un ou quelque chose, les battles.
 * Règle d'écran : une icône, un chiffre, un mot. Les phrases sont réservées aux paroles de chansons.
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const p = () => game.player, B = () => Sim.etat().besoins;
    const borne = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
    const au = l => l[Math.floor(Math.random() * l.length)];
    const attendre = ms => new Promise(ok => setTimeout(ok, document.hidden ? 0 : ms));
    // Pas d'image fournie avec le modèle : le jeu la photographie lui-même (voir peindre)
    const SANS_APERCU = ['maison', 'roue', 'villa', 'tour1', 'ordinateur', 'enceinte', 'platine', 'micro', 'trophee', 'projecteur', 'petitescene', 'scene', 'tele', 'credits', 'immeuble1', 'immeuble2', 'lampe'], IMMEUBLES = { immeuble1: 'ville/building_B', immeuble2: 'ville/building_G' };
    const VIDE = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22/%3E';
    const ap = n => SANS_APERCU.includes(n) || (window.MODELES_FAITS && window.MODELES_FAITS[n]) ? VIDE + '#' + n : `assets/3d/apercus/${n}.webp`;
    function peindre(z) { z.querySelectorAll('img[src*="#"]').forEach(e => { const n = e.src.split('#')[1]; Stage3D.vignette(IMMEUBLES[n] || n).then(u => { if (u) e.src = u; }); }); }
    const prix = n => n ? nbCourt(convertPrice(n)) + ' ' + symbole() : '';

    // ───────── LES GENS ─────────
    // [prénoms de femmes], [prénoms d'hommes]
    const PRENOMS = {
        ci: [['Aya', 'Mariam', 'Adjoua', 'Fatou'], ['Kader', 'Yao', 'Koffi', 'Ismaël']], fr: [['Camille', 'Inès', 'Manon', 'Awa'], ['Lucas', 'Karim', 'Hugo', 'Théo']],
        us: [['Taylor', 'Jasmine', 'Riley', 'Emma'], ['Jordan', 'Marcus', 'Diego', 'Ethan']], uk: [['Amelia', 'Priya', 'Poppy', 'Zoe'], ['Alfie', 'Jamal', 'Oliver', 'Reece']],
        br: [['Bia', 'Luana', 'Camila', 'Dandara'], ['Rafa', 'Tiago', 'João', 'Caio']], ng: [['Ife', 'Ngozi', 'Amaka', 'Zainab'], ['Tobi', 'Chidi', 'Emeka', 'Musa']],
        de: [['Mila', 'Leonie', 'Elif', 'Hanna'], ['Luca', 'Finn', 'Emre', 'Jonas']], jp: [['Aoi', 'Yui', 'Sakura', 'Hina'], ['Haru', 'Ren', 'Sota', 'Kaito']],
        kr: [['Ji-woo', 'Seo-yeon', 'Ha-eun', 'Yuna'], ['Min-jun', 'Hyun', 'Do-yun', 'Joon']], cn: [['Mei', 'Lan', 'Xiu', 'Ying'], ['Jun', 'Tao', 'Wei', 'Hao']],
        in: [['Diya', 'Meera', 'Ananya', 'Priya'], ['Arjun', 'Rohan', 'Kabir', 'Dev']], th: [['Mali', 'Ploy', 'Fah', 'Nok'], ['Ton', 'Krit', 'Arthit', 'Non']],
        id: [['Putri', 'Sari', 'Ayu', 'Indah'], ['Budi', 'Dewa', 'Rizky', 'Agus']]
    };
    const FONCE = ['#4A2C1A', '#5C3A21', '#6B4428', '#3B2417'], CLAIR = ['#F0CBA3', '#E3B58C', '#D6A57C', '#F2D3B3'], MOYEN = ['#B98255', '#A06B42', '#C99468', '#8A5A36'];
    const PEAUX = { ci: FONCE, ng: FONCE, jp: CLAIR, kr: CLAIR, cn: CLAIR, th: MOYEN, id: MOYEN, in: MOYEN, med: [...CLAIR, ...MOYEN], lat: [...CLAIR, ...MOYEN], eur: CLAIR };
    const NOIRS = ['#120C0A', '#1C1310', '#241812'], CHEV = ['#120C0A', '#3B2416', '#6B4423', '#B98A4A', '#8A3B1E'];
    const HAUTS = ['#E23B2E', '#FFB81C', '#12804F', '#1767B3', '#8A5BD6', '#E86AA6', '#17A2A2', '#F2F2EA', '#F77F00', '#3A4A8C'];
    const FEMMES = ['femme1', 'femme2', 'femme3', 'femme4', 'femme5', 'femme6'], HOMMES = ['homme1', 'homme2', 'homme3', 'homme4', 'homme5', 'homme6', 'homme7'];
    // ou : le pays de la personne, quand elle ne vient pas d'ici
    function habit(graine, s, ou) {
        const P_ = ou || window.PAYS_ACTIF, pays = P_.peau || P_.id, g = n => (graine * 7 + n * 13) % 97;
        const peaux = PEAUX[pays] || [...CLAIR, ...MOYEN, ...FONCE], l = s === 'f' ? FEMMES : HOMMES;
        const r = { m: l[graine % l.length], peau: peaux[g(1) % peaux.length], chev: PEAUX[pays] ? NOIRS[g(2) % 3] : CHEV[g(2) % 5], haut: HAUTS[g(3) % HAUTS.length], sexe: s, visage: window.Visage.auHasard(s, graine, P_), h: s === 'f' ? 1.66 + g(4) % 8 / 100 : 1.74 + g(4) % 9 / 100 };
        r.peau = r.visage.peau; r.chev = r.visage.chev; if (s === 'f' && window.Beaute) Beaute.passant(r.visage, g(9));
        // Une partie des gens s'habille à la mode de sa région
        if (window.Modes && (graine * 37 + 11) % 100 < window.REGLAGES_MODES.passants) Object.assign(r, Modes.deRegion(P_.id, s, graine));
        return r;
    }
    // Huit habitants par pays, toujours les mêmes : ce sont eux qu'on apprend à connaître
    function contacts() {
        const s = Sim.etat();
        if (!s.gens || !s.gens.length) {
            const [f, h] = window.PAYS_ACTIF.gens || PRENOMS[window.PAYS_ACTIF.id];
            s.gens = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ n: i % 2 ? h[i >> 1] : f[i >> 1], s: i % 2 ? 'm' : 'f', ami: 0, vu: 0 }));
        }
        return s.gens;
    }
    const specContact = i => habit(i + 3 + window.PAYS_ACTIF.id.charCodeAt(0) * 8, contacts()[i].s);
    // t : un rival (son nom sert de graine s'il vient d'ailleurs) ou un ami avec qui on se clashe
    const specRival = t => { if (t.ami !== undefined) return specContact(t.ami); let i = window.PAYS_ACTIF.rivaux.indexOf(t.name); if (i < 0) i = 6 + [...t.name].reduce((s, x) => s + x.charCodeAt(0), 0) % 60; const a = window.Artistes.fiche('r:' + t.name); if (a && a.vrai) return EnLigne.spec(a); return habit(i * 5 + 21, window.Artistes.sexe(t.name) || (i % 2 ? 'm' : 'f'), a && a.pays); };
    // Les intérieurs du centre-ville
    const DEDANS = ['resto', 'cinema', 'jeux', 'salon', 'cafe', 'sport', 'disco', 'boutique', 'gala'], EN_VILLE = [...DEDANS, 'ferme'];
    const humeur = a => a >= 80 ? '💖' : a >= 50 ? '💛' : a >= 20 ? '😊' : a > 0 ? '🙂' : '👋';
    // Animaux : icône, taille, prix, nom
    const ANIMAUX = window.ANIMAUX;
    const icone = c => Clash.icone(c) || (c.fache) ? Clash.icone(c) || '😤' : c.n === p().relations.partner.name ? '❤️' : c.envie ? '💭' : humeur(c.ami);
    const copains = () => contacts().map((c, i) => i).filter(i => contacts()[i].ami >= 30);
    const mois = () => Sim.etat().tours || 0; // change chaque jour

    const PLACES = { rue: [[1.5, -.7, -15], [-1.7, .5, 25]], parc: [[1.1, -.2, -20], [-1.7, .9, 25]], plage: [[1, -.9, -10], [-.9, .1, 20]], marche: [[1.9, -.5, -25], [-1.7, -.7, 20]], ville: [[1.6, .2, -20], [-1.8, .4, 25]], ferme: [[2, -.4, -20]], quartier: [[1.8, -.2, -20], [-2, .3, 25]], cafe: [[.2, -.4, 10]], disco: [[1.7, .9, -40], [-1.8, 1, 40]] };
    // Les passants : ils vont et viennent sur les trottoirs
    const TROTTOIRS = { rue: [[-7, 7, -5.6], [9, -6, -7.6], [-3, 9, 2.9]], ville: [[-8, 8, -6.9], [9, -7, -7.4], [-9, 6, -.3], [7, -8, 3], [-26, -11, -7], [-12, -25, -.2], [11, 27, -7.2], [25, 12, -.4]], marche: [[-7, 6, -6.4], [7, -5, 2.8]], parc: [[-8, 8, -2.9]], plage: [[8, -8, -5.6]] };
    function gens(lieu) {
        const s = Sim.etat(), R = p().relations, l = [], c = contacts();
        if (!s.profil) return l;
        const rang = Object.keys(PLACES).indexOf(lieu);
        if (rang >= 0) {
            PLACES[lieu].forEach(([x, z, ry], k) => { const i = (rang * 2 + k + mois() * 3) % 8; if (i !== s.invite && i !== s.avec && !(k && Artistes.croise(lieu))) l.push({ id: 'g' + i, spec: specContact(i), x, z, ry, act: 'gens', ic: icone(c[i]) }); });
            // Plus tu es célèbre, plus on t'attend
            const F = p().fans, nb = F >= 100000 ? 3 : F >= 2000 ? 2 : F >= 40 ? 1 : 0;
            [[2.7, .9, -50], [-3, 1.3, 50], [3.5, -.4, -60]].slice(0, nb).forEach(([x, z, ry], k) => { if (!(s.fansVus || []).includes(lieu + 'fan' + k)) l.push({ id: 'fan' + k, spec: habit(mois() * 5 + rang * 3 + 40 + k * 17, (mois() + rang + k) % 2 ? 'm' : 'f'), x, z, ry, act: 'fan', ic: '⭐', danse: nb === 3 }); });
        }
        if (s.avec >= 0 && lieu !== 'maison') l.push({ id: 'g' + s.avec, spec: specContact(s.avec), x: -1, z: 1.4, ry: 20, suiveur: lieu !== 'salle', act: 'gens', ic: icone(c[s.avec]) });
        if (s.compagnon && lieu !== 'maison' && lieu !== 'salle' && !(DEDANS.includes(lieu) && ANIMAUX[s.compagnon][1] > 1)) l.push({ id: 'compagnon', spec: { m: s.compagnon, animal: true, h: ANIMAUX[s.compagnon][1] }, x: .9, z: 1.7, ry: -20, suiveur: true, act: 'animal', ic: ANIMAUX[s.compagnon][0] });
        (TROTTOIRS[lieu] || []).forEach(([a, b, z], k) => l.push({ id: 'passant' + k, spec: habit(mois() + 60 + k * 9 + rang * 5, (mois() + k) % 2 ? 'f' : 'm'), x: a + (b - a) * ((mois() * 3 + k * 5) % 7) / 8, z, ry: 90, ronde: [a, b], sansPause: true }));
        // Les clients : assis au restaurant et au cinéma, debout à la salle de jeux
        const CLIENTS = { resto: [[-3.75, -1.2, 90], [-2.05, -1.2, -90], [-.65, -1.5, 90], [1.05, -1.5, -90], [4.05, -1.2, -90]], cinema: [[-2.4, -1.5, 180], [.8, -1.5, 180], [2.4, .05, 180], [-2.4, 1.6, 180]], cafe: [[1.85, -1.6, 90], [3.35, -1.6, -90], [2.45, 1, -90]], salon: [[-2.6, -1.75, 180]] }[lieu];
        if (CLIENTS) CLIENTS.forEach(([x, z, ry], k) => l.push({ id: 'client' + k, spec: habit(mois() * 3 + 80 + k * 7, (k + mois()) % 2 ? 'f' : 'm'), x, z, ry, pose: 'assis' }));
        if (lieu === 'resto') l.push({ id: 'cuisinier', spec: Object.assign(habit(91, 'm'), { haut: '#F2F2EA' }), x: 1.7, z: -2.5, ry: 0 });
        if (lieu === 'jeux') [[3.9, -.6, -90], [-4, -.2, 80], [-2.5, -2.3, 180]].forEach(([x, z, ry], k) => l.push({ id: 'client' + k, spec: habit(mois() * 3 + 90 + k * 7, (k + mois()) % 2 ? 'f' : 'm'), x, z, ry }));
        const autre = (id, k, x, z, ry, o) => l.push(Object.assign({ id, spec: habit(mois() * 3 + 70 + k * 7, (k + mois()) % 2 ? 'f' : 'm'), x, z, ry }, o));
        if (lieu === 'salon') { autre('coiffeuse', 1, 1, -1.5, -60); l[l.length - 1].spec = Object.assign(habit(94, 'f'), { haut: '#D6246E' }); autre('coiffeur2', 4, -2.1, -.95, 205, { pose: 'coiffer' }); }
        if (lieu === 'cafe') { autre('serveur', 2, -1.6, -2.85, 0); l[l.length - 1].spec = Object.assign(habit(92, 'm'), { haut: '#12804F' }); }
        if (lieu === 'sport') { autre('sportif0', 1, -2.2, -2.3, 0, { pose: 'course' }); autre('sportif1', 2, .9, -2.2, 0, { pose: 'pedaler' }); autre('sportif2', 3, 1.6, 1.4, -10, { pose: 'yoga' }); }
        if (lieu === 'disco') { autre('dj', 5, 0, -3.65, 0, { pose: 'platines' }); [[-2, -.9, 30], [-.9, -1.3, 10], [1.1, -1.2, -15], [2.1, -.5, -40], [-2.3, .4, 60]].forEach(([x, z, ry], k) => autre('danseur' + k, k + 8, x, z, ry, { danse: true })); }
        if (lieu === 'boutique') autre('vendeuse', 6, 1.4, -1.1, -15);
        if (lieu === 'ferme') {
            const bete = (id, m, x, z, ry, o) => l.push(Object.assign({ id, spec: { m, animal: true, h: ANIMAUX[m] ? ANIMAUX[m][1] : 1.75 }, x, z, ry }, o));
            bete('cheval', 'cheval', -2.4, -2.4, 40, { act: 'cheval', ic: '🐴' }); bete('blanc', 'chevalblanc', 2.2, -5.6, -30, { ronde: [-1, 4] }); bete('vache0', 'vache', -4.6, -6, 60, { ronde: [-6, -2] });
            bete('lapin0', 'lapin2', .9, -2.1, 15, { act: 'chien', ic: '🐰' }); bete('lapin1', 'lapin2', 1.5, -3, -40, { ronde: [.4, 2.6] });
            autre('fermier', 7, -3.8, -.9, 40, { act: 'animalerie', ic: '🐾' });
        }
        // Le mariage : tes amis dansent autour de vous
        if (s.noce && lieu === 'parc') { copains().filter(i => i !== s.avec).slice(0, 5).forEach((i, k) => { if (!l.some(x => x.id === 'g' + i)) l.push({ id: 'g' + i, spec: specContact(i), x: [-2.6, 2.4, -3.3, 3.2, 0][k], z: [-.6, -.8, 1, .8, -1.4][k], ry: [60, -60, 80, -80, 0][k], danse: true, act: 'gens', ic: icone(c[i]) }); }); }
        if (lieu === 'parc') l.push({ id: 'chien', spec: { m: mois() % 2 ? 'chien' : 'husky', animal: true, h: .72 }, x: -.6, z: -1.6, ry: 30, ronde: [-2, 2.2], act: 'chien', ic: '🐶' });
        // Le rival du jour : au marché, et jusque devant chez toi s'il te défie
        if (!p().clashDoneThisWeek && (lieu === 'marche' || (lieu === 'rue' && Clash.defie()))) l.push({ id: 'rival', spec: specRival(Clash.duJour()), x: lieu === 'marche' ? -.4 : 3.1, z: lieu === 'marche' ? -4.4 : .9, ry: lieu === 'marche' ? 5 : -35, act: 'rival', ic: '🔥' });
        l.push(...Artistes.gens(lieu)); if (lieu === 'studio') l.push(...Ensemble.auStudio()); Ensemble.suite(lieu).forEach(x => { if (!l.some(y => y.id === x.id)) l.push(x); }); Rencontres.gens(lieu, l, habit); Decor.gens(lieu, l, specContact, icone); Showbiz.gens(lieu, l); Metiers.gens(lieu, l, habit);
        if (lieu === 'maison') {
            if (s.maison === 0) l.push({ id: 'famille', spec: specFamille(), x: -.6, z: -1.3, ry: 10, act: 'famille', ic: '🏡' });
            else if (R.partner.name) l.push({ id: 'amour', spec: specAmour(), x: 1.1, z: -1.3, ry: -10, act: 'amour', ic: '❤️' });
            if (s.invite >= 0) l.push({ id: 'g' + s.invite, spec: specContact(s.invite), x: 1.4, z: .8, ry: -40, act: 'gens', ic: icone(c[s.invite]) });
            if (s.fete) copains().filter(i => i !== s.invite).slice(0, 4).forEach((i, k) => l.push({ id: 'g' + i, spec: specContact(i), x: [-1.6, 1.8, -.2, 2.6][k], z: [.6, -.5, 2, 1.2][k], ry: [60, -50, 180, -70][k], danse: true, act: 'gens', ic: icone(c[i]) }));
            (s.animaux || []).forEach((id, k) => ANIMAUX[id][1] < 1 && l.push({ id: 'animal' + k, spec: { m: id, animal: true, h: ANIMAUX[id][1] }, x: -1.8 + k * 1.1, z: 1.9 - k % 2 * .7, ry: 30, ronde: [-2.2 + k * .5, 1.6 + k * .3], act: 'animal', ic: ANIMAUX[id][0] }));
            if (s.chat) l.push({ id: 'chat', spec: { m: 'chat', animal: true, h: .34 }, x: -1, z: 1.5, ry: 30, ronde: [-1.6, .6], act: 'chat', ic: '🐱' });
        }
        return l;
    }
    const specMoi = () => window.specJoueur(Sim.etat().profil);
    // La famille te ressemble : même teint, mêmes cheveux
    function specFamille() { const h = habit(33, 'f'), m = specMoi(), k = m.visage || h.visage; return Object.assign(h, { m: 'femme4', haut: '#8A5BD6', peau: k.peau, chev: k.chev, visage: Object.assign({}, h.visage, { peau: k.peau, chev: k.chev, cheveux: 'chignon' }) }); }
    function specAmour() {
        const n = p().relations.partner.name, i = contacts().findIndex(c => c.n === n);
        return i >= 0 ? specContact(i) : habit(n.length + 11, (window.AVATARS.find(a => a.id === Sim.etat().profil) || {}).sexe === 'f' ? 'm' : 'f');
    }
    const foule = n => Array.from({ length: n }, (_, i) => ({ id: 'foule' + i, spec: habit(i * 11 + mois(), i % 2 ? 'm' : 'f'), x: (i % 4 - 1.5) * 1.9 + (i > 3 ? .8 : 0), z: 3.3 + Math.floor(i / 4) * 1.2, ry: 180 + (i % 3 - 1) * 12, danse: true }));

    // ───────── EFFETS ─────────
    function flotte(a, txt, mal) {
        const e = document.createElement('div');
        e.className = 'flotte' + (mal ? ' mal' : '');
        e.innerHTML = `<b>${txt}</b>`;
        if (a) Stage3D.suivre(e, a); else return notify(txt);
        setTimeout(() => e.remove(), 1900);
    }
    function bulle(a, ic, ms = 1100) {
        if (!a) return;
        const e = document.createElement('div');
        e.className = 'bulle'; e.large = String(ic).includes('dit');
        e.innerHTML = `<b>${ic}</b>`;
        Stage3D.suivre(e, a);
        setTimeout(() => e.remove(), ms);
    }
    const NOMS_BESOINS = { forme: '💪', faim: '🍽️', propre: '🧼', moral: '😊', social: '👥', inspi: '💡' };
    // e : énergie, h : temps que ça prend (x 45 min), prix, b : besoins, buzz, fans, xp, talent
    function faire(o) {
        const J = p();
        if (o.e > 0 && J.energy < o.e) { Guide.manque('energie', o.e); return false; }
        const c = convertPrice(o.prix || 0);
        if (J.cash < c) { Guide.manque('argent', c); return false; }
        J.cash -= c; J.energy = borne(J.energy - (o.e || 0), 0, J.energyMax);
        if (o.h) Temps.avancer(o.h * 45);
        const fx = [];
        Object.entries(o.b || {}).forEach(([k, v]) => { B()[k] = borne(B()[k] + v); fx.push(`${NOMS_BESOINS[k]}${v > 0 ? '+' : '−'}${Math.abs(v)}`); });
        if (o.buzz) { J.buzz += o.buzz; fx.push(`🔥+${o.buzz}`); }
        if (o.fans) { J.fans += o.fans; fx.push(`⭐+${nbCourt(o.fans)}`); }
        // Le sport fait transpirer
        if (o.e >= 8 && (o.b || {}).forme >= 12) B().propre = borne(B().propre - 10);
        if (o.e < 0) fx.push(`⚡+${-o.e}`);
        if (o.talent) { const t = Sim.etat().talents; t[o.talent] = borne(t[o.talent] + (o.nt || 1)); fx.push('🎓+' + (o.nt || 1)); }
        if (o.xp) addXP(o.xp);
        Sim.verifierCarriere();
        flotte(Stage3D.moi(), fx.join(' '));
        updateUI(); sauver();
        return true;
    }

    // ───────── ROUE D'ICÔNES ─────────
    // choix : { ic, nom, c (coût), off, fn }
    function roue(r, choix) {
        fermer();
        const z = $('roue'), h = $('main-dashboard'), l = h.clientWidth, haut = h.clientHeight, R = choix.length > 6 ? 130 : choix.length > 4 ? 106 : 88, bas = haut <= 560, Ry = Math.min(R, haut / 2 - 58), Rx = bas ? R * 1.3 : Math.min(R, l / 2 - 50);
        const m = r && r.el ? r.el.getBoundingClientRect() : null, b = h.getBoundingClientRect(), k = b.width / l || 1;
        const cx = Math.max(Rx + 50, Math.min(l - Rx - (bas ? 130 : 50), m ? (m.left - b.left) / k : l / 2)), cy = bas ? haut / 2 : Math.max(R + 150, Math.min(haut - R - 190, m ? (m.top - b.top) / k : haut / 2));
        z.style.left = cx + 'px'; z.style.top = cy + 'px';
        z.innerHTML = '';
        choix.forEach((c, i) => {
            const a = choix.length === 1 ? 0 : -Math.PI / 2 + i / choix.length * Math.PI * 2, e = document.createElement('button');
            const d = choix.length === 1 ? 0 : 1;
            e.className = 'part';
            e.style.setProperty('--x', Math.cos(a) * d * Rx + 'px'); e.style.setProperty('--y', Math.sin(a) * d * Ry + 'px');
            e.disabled = !!c.off;
            e.innerHTML = `<i>${c.ic}</i><b>${c.nom}</b>${c.c ? `<small>${c.c}</small>` : ''}`;
            e.onclick = ev => { ev.stopPropagation(); fermer(); c.fn(); };
            z.appendChild(e);
        });
        z.classList.add('show');
    }
    function fermer() { Telephone.fermer(); $('roue').classList.remove('show'); $('feuille').classList.remove('show'); }
    const cout = o => [o.e > 0 ? `−${o.e}⚡` : '', o.prix ? prix(o.prix) : ''].filter(Boolean).join(' ');

    // ───────── FEUILLE D'IMAGES ─────────
    // tuiles : { img, ic, nom, v, note, jauge, on, off, fn }
    function feuille(ic, titre, tuiles, tete = '') {
        Telephone.fermer();
        $('roue').classList.remove('show');
        const f = $('feuille');
        $('feuille-titre').innerHTML = `<i>${ic}</i> ${titre}`;
        const z = $('feuille-corps');
        z.innerHTML = `${tete}<div class="tuiles">${tuiles.map((t, i) => `<button class="tuile ${t.on ? 'is-on' : ''}" data-i="${i}" ${t.off || !t.fn ? 'aria-disabled="true"' : ''}>${t.img ? `<img src="${t.img}" alt="">` : `<i>${t.ic}</i>`}${t.nom ? `<b>${t.nom}</b>` : ''}${t.note ? `<small>${t.note}</small>` : ''}${t.jauge !== undefined ? `<u><s style="width:${borne(t.jauge)}%"></s></u>` : ''}${t.v ? `<em>${t.v}</em>` : ''}</button>`).join('')}</div>`;
        z.querySelectorAll('.tuile').forEach(e => { const t = tuiles[e.dataset.i]; e.onclick = () => { if (t.off && t.aide) return t.aide(); if (t.off || !t.fn) { e.classList.remove('non'); void e.offsetWidth; e.classList.add('non'); return; } t.fn(); }; });
        f.classList.add('show');
        z.scrollTop = 0;
        peindre(z);
    }
    // Portraits : l'image arrive dès que le modèle est lu
    function portraits(liste, entier) { liste.forEach(([i, spec]) => Stage3D[entier ? 'silhouette' : 'portrait'](spec).then(u => { const e = $('feuille-corps').querySelector(`.tuile[data-i="${i}"] img`); if (e && u) e.src = u; })); }

    // ───────── PARLER ─────────
    async function approcher(id) {
        const a = Stage3D.acteur(id), m = Stage3D.moi();
        if (!a) return null;
        a.occupe = true; a.but = null;
        const q = a.objet.position;
        await Stage3D.marcher(q.x, q.z, 1.05);
        if (m) { Stage3D.regarder(m, a); Stage3D.regarder(a, m); Stage3D.gros(a); }
        return a;
    }
    function lacher(a) { if (a) a.occupe = false; Stage3D.gros(null); }
    async function dialogue(a, suite) {
        const m = Stage3D.moi();
        for (let i = 0; i < suite.length; i++) {
            const qui = i % 2 ? a : m;
            Stage3D.jouer(qui, 'parle', 1); bulle(qui, suite[i]);
            await attendre(950);
        }
    }
    const ENVIES = { '🍦': 1500, '🍔': 3000, '📚': 5000, '🎧': 15000 };
    const SUJETS = ['🎵', '⚽', '🍜', '🌴', '🎬', '😂', '✈️', '👟', '🐶', '🌧️', '📱', '🎂', '🎤', '💭'];
    let enCours = false;
    const seul = fn => async (...a) => { if (enCours) return; enCours = true; $('reperes').classList.add('occupe'); try { await fn(...a); } finally { enCours = false; $('reperes').classList.remove('occupe'); } };

    const L = (...a) => window.T(a);
    const REL = {
        parler: { ic: '💬', nom: () => L('Discuter', 'Chat', 'Papo', 'Reden'), e: 4, min: 0, plus: 8, b: { social: 10, moral: 3 } },
        blague: { ic: '😂', nom: () => L('Blague', 'Joke', 'Piada', 'Witz'), e: 4, min: 0, plus: 14, b: { social: 8, moral: 6 }, risque: .3 },
        selfie: { ic: '🤳', nom: () => 'Selfie', e: 5, min: 10, plus: 6, b: { social: 6 }, buzz: 2 },
        jouer: { ic: '🎸', nom: () => L('Musique', 'Jam', 'Som', 'Musik'), e: 10, min: 25, plus: 12, b: { social: 10, inspi: 12 }, xp: 8 },
        cadeau: { ic: '🎁', nom: () => L('Cadeau', 'Gift', 'Presente', 'Geschenk'), e: 0, prix: 15000, min: 20, plus: 20, b: { moral: 5 } }
    };
    const relationner = seul(async (i, k) => {
        const o = REL[k], c = contacts()[i], a = await approcher('g' + i);
        if (!faire({ e: o.e, prix: o.prix })) return lacher(a);
        c.vu++; c.semaine = Sim.etat().tours;
        const rate = o.risque && Math.random() < o.risque;
        if (k === 'selfie') { Stage3D.jouer(Stage3D.moi(), 'salut', 1.6); Stage3D.jouer(a, 'salut', 1.6); eclair(); await attendre(1200); }
        else if (k === 'jouer') { Stage3D.danser(Stage3D.moi(), 2.6); Stage3D.danser(a, 2.6); bulle(Stage3D.moi(), '🎵', 1300); bulle(a, '🎶', 2200); await attendre(2500); }
        else await dialogue(a, k === 'cadeau' ? ['🎁', '😍'] : k === 'blague' ? ['😜', rate ? '😐' : '🤣'] : [au(SUJETS), au(SUJETS), au(SUJETS)]);
        c.ami = borne(c.ami + (rate ? -4 : o.plus));
        if (!rate) faire({ b: o.b, buzz: o.buzz, xp: o.xp });
        p().relations.crew.affection = Math.max(...contacts().map(x => x.ami), p().relations.crew.affection);
        flotte(a, rate ? '💔' : `${humeur(c.ami)} +${o.plus}`, rate);
        majGens(); sauver();
        await attendre(500); lacher(a);
    });
    // ───────── AMITIÉ ET AMOUR ─────────
    // La vie de cœur reste toute douce : compliments, fleurs, sorties, main dans la main, câlin, demande
    const enCouple = i => { const R = p().relations.partner; return !!R.name && R.name === contacts()[i].n; };
    const coeur = i => enCouple(i) ? p().relations.partner.affection : contacts()[i].coeur || 0;
    function aimer(i, n, a) {
        const c = contacts()[i];
        if (enCouple(i)) { const R = p().relations.partner; R.affection = borne(R.affection + n); } else c.coeur = borne((c.coeur || 0) + n);
        c.ami = borne(c.ami + Math.ceil(n / 3)); c.semaine = Sim.etat().tours;
        if (a) flotte(a, `❤️ +${n}`); sauver();
    }
    const TENDRE = [
        // id, icône, nom, cœur demandé, gain, coût, geste à deux
        ['compliment', '😊', ['Compliment', 'Compliment', 'Elogio', 'Kompliment'], 0, 8, { e: 2, b: { social: 6 } }],
        ['fleurs', '💐', ['Fleurs', 'Flowers', 'Flores', 'Blumen'], 8, 14, { prix: 5000, b: { moral: 6 } }],
        ['mains', '🤝', ['Main dans la main', 'Hold hands', 'Mãos dadas', 'Händchen halten'], 30, 10, { b: { moral: 10 } }, 'mains'],
        ['calin', '🤗', ['Câlin', 'Hug', 'Abraço', 'Umarmung'], 40, 12, { b: { moral: 14, social: 6 } }, 'calin'],
        ['danser', '💃', ['Danser à deux', 'Slow dance', 'Dançar a dois', 'Zusammen tanzen'], 45, 14, { e: 6, b: { moral: 14, forme: 4 } }, 'mains']
    ];
    // Un moment à deux, corps contre corps, puis chacun reprend sa place
    async function aDeuxCorps(a, g, s, ics) {
        const m = Stage3D.moi();
        await Stage3D.rapprocher(a, g === 'calin' ? .42 : .74);
        Stage3D.regarder(m, a); Stage3D.regarder(a, m);
        Stage3D.geste(m, g, s); Stage3D.geste(a, g, s);
        for (const ic of ics) { bulle(a, ic, 900); bulle(m, ic, 900); await attendre(s * 1000 / ics.length); }
        await Stage3D.rapprocher(a, 1.05);
    }
    const tendre = seul(async (r, i, o) => {
        const [id, ic, , min, gain, couts, g] = o, c = contacts()[i], a = await approcher(r.qui);
        if (!faire(couts)) return lacher(a);
        c.tendre = (c.tendre || 0) + 1;
        if (id === 'fleurs') { const m = Stage3D.moi(); await Stage3D.tenir(m, 'fleur', .42).catch(() => {}); Stage3D.geste(m, 'mains', 2); await attendre(1100); Stage3D.lacherObjet(m); await Stage3D.tenir(a, 'fleur', .42).catch(() => {}); Stage3D.geste(a, 'telephone', 2.2); bulle(a, '😍', 1500); await attendre(1700); Stage3D.lacherObjet(a); }
        else if (g) { if (id === 'danser') battre(8); await aDeuxCorps(a, g, id === 'danser' ? 4 : 2.6, id === 'danser' ? ['🎶', '❤️', '🎶'] : id === 'calin' ? ['🤗', '🥰'] : ['☺️', '❤️']); }
        else await dialogue(a, [ic, au(['☺️', '🥰', '😄'])]);
        aimer(i, gain, a); await attendre(600); lacher(a);
    });
    // Un rendez-vous : on part ensemble quelque part, et la sortie fait grandir le lien
    function partirAvec(i, ou, rdv) { const s = Sim.etat(); s.avec = i; if (s.invite === i) s.invite = -1; s.rdv = rdv ? 1 : 0; notify(`${rdv ? '❤️' : '🚶'} ${contacts()[i].n}`, 'success'); sauver(); aller(ou); }
    const SORTIES = [['resto', '🍽️', 'Restaurant', 'Restaurant', 'Restaurante', 'Restaurant'], ['cinema', '🎬', 'Cinéma', 'Cinema', 'Cinema', 'Kino'], ['cafe', '☕', 'Café', 'Café', 'Café', 'Café'], ['jeux', '🎱', 'Jeux', 'Games', 'Jogos', 'Spiele'], ['disco', '🪩', 'Disco', 'Disco', 'Disco', 'Disco'], ['ferme', '🐴', 'Ferme', 'Farm', 'Fazenda', 'Farm'], ['parc', '🌳', 'Parc', 'Park', 'Parque', 'Park'], ['plage', '🏖️', 'Plage', 'Beach', 'Praia', 'Strand']];
    const IMG_LIEUX = { quartier: 'villa', resto: 'pizza', cinema: 'camera', cafe: 'tasse', jeux: 'billard', disco: 'disco', ferme: 'cheval', parc: 'fontaine', plage: 'parasol', salon: 'seche', sport: 'barre', boutique: 'vestiaire', ville: 'taxi2', rue: 'maison', marche: 'foodtruck' };
    function fSorties(i, rdv) { feuille(rdv ? '❤️' : '🚶', contacts()[i].n, SORTIES.map(([l, , ...n]) => ({ img: ap(IMG_LIEUX[l]), nom: L(...n), fn: () => partirAvec(i, l, rdv) }))); }
    function fDestinations() { feuille('👥', L('On va où ?', 'Where to?', 'Vamos aonde?', 'Wohin gehen wir?'), SORTIES.map(([l, , ...n]) => ({ img: ap(IMG_LIEUX[l]), nom: L(...n), fn: () => aller(l) }))); }
    function choixAmour(r, i) {
        const c = contacts()[i], k = coeur(i), R = p().relations.partner, couple = enCouple(i), fini = (c.tendre || 0) >= 3, s = Sim.etat();
        const l = TENDRE.map(o => ({ ic: k < o[3] ? '🔒' : o[1], nom: L(...o[2]), c: k < o[3] ? `❤️ ${o[3]}` : cout(o[5]), off: fini || k < o[3], fn: () => tendre(r, i, o) }));
        l.push({ ic: '🌹', nom: L('Rendez-vous', 'Date', 'Encontro', 'Date'), off: k < 15, c: k < 15 ? '❤️ 15' : '', fn: () => fSorties(i, true) });
        if (!couple) l.push({ ic: k < 60 ? '🔒' : '💞', nom: L('En couple ?', 'Be together?', 'Namorar?', 'Zusammen sein?'), c: k < 60 ? '❤️ 60' : '', off: k < 60, fn: seul(async () => {
            const a = await approcher(r.qui); await dialogue(a, ['💞', '😳', '❤️']);
            Object.assign(R, { name: c.n, status: 'couple', affection: 60 }); Sim.noter(`❤️ ${c.n}`); Buzz.presse('amour', c.n); await aDeuxCorps(a, 'calin', 2.4, ['🥰', '❤️']); faire({ b: { moral: 30, social: 15 } }); triggerConfetti(); majGens(); sauver(); lacher(a);
        }) });
        else if (R.status !== 'marié') { const v = k >= 85 && s.tours >= 98; l.push({ ic: v ? '💍' : '🔒', nom: L('Demande', 'Propose', 'Pedir em casamento', 'Antrag'), c: k < 85 ? '❤️ 85' : s.tours < 98 ? `📅 ${98 - s.tours}` : prix(150000), off: !v, fn: () => demander(r, i) }); }
        roue(r, l);
        bulle(r.acteur, fini ? '😴' : `❤️ ${Math.round(k)}`, 1900);
    }
    // La demande, puis la fête au parc avec les amis
    const demander = seul(async (r, i) => {
        const c = contacts()[i], s = Sim.etat(), a = await approcher(r.qui), m = Stage3D.moi();
        if (!faire({ prix: 150000 })) return lacher(a);
        Stage3D.geste(m, 'genou', 3.4); bulle(m, '💍', 3000); await attendre(1500); Stage3D.geste(a, 'fete', 2); bulle(a, '😭❤️', 1800); await attendre(2100);
        await aDeuxCorps(a, 'calin', 2.2, ['🥰', '❤️']); triggerConfetti(); lacher(a);
        Object.assign(p().relations.partner, { status: 'marié', affection: 100 }); Sim.noter(`💍 ${c.n}`);
        s.avec = i; s.invite = -1; s.noce = 1; sauver(); aller('parc'); await Stage3D.pret(); await attendre(1400); triggerConfetti();
        const b2 = Stage3D.acteur('g' + i); battre(12); Stage3D.danser(Stage3D.moi(), 6); Stage3D.danser(b2, 6);
        Stage3D.acteurs().forEach((x, k) => setTimeout(() => bulle(x, au(['🎉', '🥳', '❤️', '💐', '🎂']), 1500), 300 + k * 260));
        await attendre(5000); faire({ b: { moral: 50, social: 40 }, buzz: 10 }); triggerConfetti();
    });
    const pardon = seul(async (r, i) => { const c = contacts()[i], a = await approcher(r.qui); await dialogue(a, ['🙏', '😤', '🌸', '😊']); const n = c.paix || c.clash ? 18 : 6; c.fache = c.jaloux = c.clash = c.paix = 0; c.semaine = Sim.etat().tours; await aDeuxCorps(a, 'calin', 1.8, ['🤗']); c.ami = borne(c.ami + n); faire({ b: { moral: 8, social: 8 } }); flotte(a, `💛 +${n}`); majGens(); lacher(a); });
    // Amitiés : de nouvelles choses à faire à chaque palier
    function choixGens(r) {
        const i = +r.qui.slice(1), c = contacts()[i], s = Sim.etat(), R = p().relations.partner, fini = c.vu >= 3, l = [], rel = k => ({ ic: REL[k].ic, nom: REL[k].nom(), c: cout(REL[k]), off: fini, fn: () => relationner(i, k) });
        // Jaloux : on le rassure tout de suite, sinon ça finit en clash
        if (c.jaloux || c.clash) { bulle(r.acteur, Clash.plainte(), 2600); return roue(r, [
            ...(c.jaloux ? [{ ic: '💬', nom: L('Rassurer', 'Reassure', 'Acalmar', 'Beruhigen'), fn: () => pardon(r, i) }, { ic: '🎁', nom: L('Cadeau', 'Gift', 'Presente', 'Geschenk'), c: prix(5000), fn: seul(async () => { const a = await approcher(r.qui); if (!faire({ prix: 5000 })) return lacher(a); await dialogue(a, ['🎁', '🥹', '💛']); c.jaloux = 0; c.ami = borne(c.ami + 12); flotte(a, '💛 +12'); majGens(); sauver(); lacher(a); }) }] : []),
            { ic: '🔥', nom: 'Clash', c: '−30⚡', off: p().clashDoneThisWeek, fn: () => { c.jaloux = 0; c.clash = 1; battle(Clash.ami(i)); } }
        ]); }
        if (c.paix) { bulle(r.acteur, '💔', 1900); return roue(r, [{ ic: '🤝', nom: L('Faire la paix', 'Make peace', 'Fazer as pazes', 'Frieden schließen'), fn: () => pardon(r, i) }]); }
        if (c.fache) { bulle(r.acteur, `${c.n} 😤`, 1900); return roue(r, [{ ic: '🙏', nom: L("S'excuser", 'Say sorry', 'Pedir desculpa', 'Entschuldigen'), fn: () => pardon(r, i) }]); }
        l.push(rel('parler'), rel('blague'));
        if (c.ami >= 10) l.push({ ic: '🎁', nom: L('Offrir', 'Offer', 'Oferecer', 'Schenken'), c: c.envie ? '💭' + c.envie : '', fn: () => roue(r, [...(c.envie ? [{ ic: c.envie, nom: L('Son envie', 'Wish', 'Desejo', 'Wunsch'), c: prix(ENVIES[c.envie]), fn: seul(async () => {
            const a = await approcher(r.qui);
            if (!faire({ prix: ENVIES[c.envie], b: { social: 12, moral: 6 } })) return lacher(a);
            const e = c.envie; c.envie = '';
            await dialogue(a, [e, '🤩']);
            c.ami = borne(c.ami + 18); flotte(a, `${humeur(c.ami)} +18`); majGens(); sauver(); lacher(a);
        }) }] : []), ...(c.ami >= 20 ? [rel('cadeau')] : []), { ic: '🧁', nom: L('Goûter', 'Treat', 'Lanche', 'Snack'), c: prix(1500), off: fini, fn: seul(async () => { const a = await approcher(r.qui); if (!faire({ prix: 1500, b: { faim: 12, social: 8 } })) return lacher(a); c.vu++; await Promise.all([Stage3D.tenir(a, 'donut', .16), Stage3D.tenir(Stage3D.moi(), 'donut', .16)]).catch(() => {}); Stage3D.geste(a, 'manger', 3); Stage3D.geste(Stage3D.moi(), 'manger', 3); await attendre(3000); Stage3D.lacherObjet(a); Stage3D.lacherObjet(Stage3D.moi()); c.ami = borne(c.ami + 8); flotte(a, `${humeur(c.ami)} +8`); sauver(); lacher(a); }) }]) });
        if (c.ami >= 10) l.push({ ic: '🙌', nom: L('Ensemble', 'Together', 'Juntos', 'Zusammen'), fn: () => roue(r, [
            rel('selfie'),
            { ic: '✋', nom: L('Tape m’en 5', 'High five', 'Toca aqui', 'High Five'), off: fini, fn: seul(async () => { const a = await approcher(r.qui); if (!faire({ e: 2, b: { social: 6, moral: 4 } })) return lacher(a); c.vu++; await aDeuxCorps(a, 'mains', 1.2, ['✋']); c.ami = borne(c.ami + 7); flotte(a, `${humeur(c.ami)} +7`); sauver(); lacher(a); }) },
            { ic: '🕺', nom: L('Danser', 'Dance', 'Dançar', 'Tanzen'), c: '−6⚡', off: fini, fn: seul(async () => { const a = await approcher(r.qui); if (!faire({ e: 6, b: { social: 10, moral: 6, forme: 4 } })) return lacher(a); c.vu++; const k = au(DANSES)[0]; [a, Stage3D.moi()].forEach(x => { x.style = k; Stage3D.danser(x, 3.6); }); battre(7); await attendre(3700); c.ami = borne(c.ami + 10); flotte(a, `${humeur(c.ami)} +10`); sauver(); lacher(a); }) },
            ...(c.ami >= 25 ? [rel('jouer')] : []),
            ...(c.ami >= 60 ? [{ ic: '🎤', nom: 'Feat', c: '−10⚡', off: (s.duoMois && !Ensemble.invites().length) || Ensemble.invites().includes('g' + i) || Ensemble.invites().length >= REGLAGES_ENSEMBLE.feats, fn: seul(async () => {
                const a = await approcher(r.qui);
                if (!faire({ e: 10, b: { inspi: 10 } })) return lacher(a);
                Stage3D.danser(a, 2.4); Stage3D.danser(Stage3D.moi(), 2.4); bulle(a, '🎶', 1600); await attendre(2200);
                Ensemble.ajouter('g' + i); s.avec = i; if (s.invite === i) s.invite = -1; sauver(); lacher(a); aller('studio');
            }) }] : [])
        ]) });
        if (c.ami >= 25) l.push({ ic: '🚶', nom: L('Sortir', 'Hang out', 'Sair', 'Ausgehen'), fn: () => fSorties(i) });
        if (Decor.ouvert(i) && !(Stage3D.lieu() === 'chez' && s.chez === i)) l.push({ ic: '🏘️', nom: L('Aller chez {lui}', 'Visit {lui}', 'Visitar {lui}', '{lui} besuchen').replace('{lui}', c.n), fn: () => Decor.chez(i) });
        if (c.ami >= 50 && s.invite !== i) l.push({ ic: '🏠', nom: L('Inviter', 'Invite', 'Convidar', 'Einladen'), fn: () => { s.invite = i; notify(`🏠 ${c.n}`, 'success'); sauver(); aller('maison'); } });
        if (enCouple(i) || (c.ami >= 45 && !R.name)) l.push({ ic: '❤️', nom: L('Tendresse', 'Romance', 'Carinho', 'Romantik'), c: `❤️ ${Math.round(coeur(i))}`, fn: () => choixAmour(r, i) });
        roue(r, l);
        bulle(r.acteur, fini ? '😴' : `${c.n} ${humeur(c.ami)} ${c.envie ? '💭' + c.envie : ''}`, 1900);
        Stage3D.jouer(r.acteur, 'salut', 1.5);
    }    function eclair() { const e = $('eclair'); e.classList.remove('show'); void e.offsetWidth; e.classList.add('show'); }
    // Met à jour les icônes sans recharger le décor
    function majGens() { Stage3D.reperes().forEach(r => { if (r.act === 'gens') { r.el.querySelector('i').textContent = icone(contacts()[+r.qui.slice(1)]); habiller(r); } }); }
    function habiller(r) {
        if (r.act !== 'gens') return;
        const c = contacts()[+r.qui.slice(1)];
        let b = r.el.querySelector('b');
        if (c.ami > 0) { if (!b) { b = document.createElement('b'); r.el.appendChild(b); } b.textContent = c.n; }
    }

    const fan = seul(async (r, k) => {
        const a = await approcher(r.qui);
        if (!faire({ e: 5 })) return lacher(a);
        Stage3D.danser(a, 2.5); bulle(a, '😍', 1500);
        await attendre(700);
        if (k === 'selfie') eclair(); else bulle(Stage3D.moi(), k === 'chanter' ? '🎶' : '✍️');
        await attendre(1200);
        const s = Sim.etat(); (s.fansVus = s.fansVus || []).push(Stage3D.lieu() + r.qui);
        faire({ b: { moral: 8, social: 6 }, buzz: k === 'autographe' ? 1 : 3, fans: Math.max(5, Math.floor(p().fans * .004)) });
        r.el.remove(); r.act = 'rien';
        lacher(a); a.but = { x: 9, z: 1.5 };
    });
    const relation = seul(async (id, cle, icones, o, gain) => {
        const R = p().relations[cle], a = await approcher(id);
        if (!faire(o)) return lacher(a);
        await dialogue(a, icones);
        R.affection = borne(R.affection + gain);
        flotte(a, `❤️ +${gain}`); sauver();
        await attendre(500); lacher(a);
    });
    function choixProche(r, id, cle) {
        const R = p().relations[cle], n = R.vu || 0, pas = n >= 3, go = (ic, g, o) => () => { R.vu = n + 1; relation(id, cle, ic, o, g); };
        roue(r, [
            { ic: '💬', nom: L('Discuter', 'Chat', 'Papo', 'Reden'), c: '−4⚡', off: pas, fn: go([au(SUJETS), au(SUJETS)], 8, { e: 4, b: { social: 10, moral: 4 } }) },
            { ic: '🤗', nom: L('Câlin', 'Hug', 'Abraço', 'Umarmen'), off: pas, fn: go(['🤗', '🥰'], 10, { b: { moral: 12 } }) },
            { ic: '🎁', nom: L('Cadeau', 'Gift', 'Presente', 'Geschenk'), c: prix(30000), off: pas, fn: go(['🎁', '😍'], 20, { prix: 30000, b: { moral: 8 } }) },
            { ic: '🍲', nom: L('Repas', 'Meal', 'Refeição', 'Essen'), c: prix(3000), off: pas, fn: go(['🍲', '😋'], 12, { prix: 3000, b: { faim: 40, social: 8 } }) }
        ]);
        bulle(r.acteur, (cle === 'partner' ? R.name + ' ' : '') + `❤️ ${Math.round(R.affection)}`, 1600);
    }
    const soigner = seul(async (r, k) => {
        const s = Sim.etat(), a = await approcher(r.qui), n = s.soins = s.soins || {}, id = r.qui === 'compagnon' ? s.compagnon : s.animaux[+r.qui.slice(6)];
        if (k === 'nourrir' && !faire({ prix: 500, b: { moral: 8 } })) return lacher(a);
        Stage3D.jouer(a, 'parle', 2); bulle(a, k === 'nourrir' ? '😋' : '❤️', 1500);
        if (k === 'caresse' && !n[id]) { n[id] = 1; faire({ b: { moral: 12 } }); }
        await attendre(1300); lacher(a);
    });
    const animal = seul(async (r, ic) => {
        const s = Sim.etat(); s.caresse = s.caresse || {};
        const a = await approcher(r.qui); bulle(a, ic, 1500); Stage3D.jouer(a, 'parle', 1.6);
        if (!s.caresse[r.qui]) { s.caresse[r.qui] = 1; faire({ b: { moral: 10 } }); }
        await attendre(1000); lacher(a);
    });

    // ───────── TOUCHER UN OBJET ─────────
    const act = id => window.ACTIONS_POOL.find(a => a.id === id);
    async function activite(id, r) {
        const a = act(id);
        if (Temps.dejaFait(id)) return Guide.manque('demain');
        if (p().energy < a.energy) return Guide.manque('energie', a.energy);
        await rejoindre(r);
        const G = { n1_rue: ['guitare', 'guitare', 1, { buste: 1, y: -.12, z: .2, rz: -1.1 }], n1_tiktok: ['afro'], n1_openmic: ['micro'], gombo: ['clavier'], n2_live: ['selfie', 'telephone', .17] }[id], m0 = Stage3D.moi();
        if (G && m0) { m0.angle = 0; if (G[1]) await Stage3D.tenir(m0, G[1], G[2], G[3]).catch(() => {}); Stage3D.geste(m0, G[0], 3.4); battre(6); setTimeout(() => Stage3D.lacherObjet(m0), 3500); }
        const f = p().fans, c = p().cash;
        performAction(a);
        const df = p().fans - f, dc = p().cash - c;
        flotte(Stage3D.moi(), [a.buzz > 0 ? `🔥+${a.buzz}` : '', df > 0 ? `⭐+${nbCourt(df)}` : '', dc > 0 ? `💰+${nbCourt(dc)}` : ''].filter(Boolean).join(' '));
    }
    const rejoindre = r => r && r.x !== undefined ? Stage3D.marcher(r.x, r.z, .1) : Promise.resolve();
    const partA = (id, ic) => { const a = act(id); return { ic, nom: a.title, c: Temps.dejaFait(id) ? '✓ ☀️' : `−${a.energy}⚡`, off: p().level < a.reqLevel || Temps.dejaFait(id) }; };
    // Objet simple : un ou plusieurs choix, chacun avec ses effets
    const simple = l => r => roue(r, choixSimple(l, r));
    // Un vrai mini-jeu sur place : on paie, on joue, et le score décide de ce qu'on gagne
    const choixVrai = (l, o) => r => l.map(id => ({ ic: Jeux.JEUX[id].ic, nom: Jeux.JEUX[id].nom(), c: cout(o), fn: async () => { let ok; await seul(async () => { await rejoindre(r); ok = faire({ h: o.h, e: o.e, prix: o.prix }); })(); if (ok) Jeux.surPlace(id, o.b); } }));
    const enVrai = (l, o) => r => roue(r, choixVrai(l, o)(r));
    const choixSimple = (l, r) => l.map(o => ({ ic: o.ic, nom: L(...o.nom), c: cout(o), fn: seul(async () => { await rejoindre(r); if (!faire(o)) return; if (o.marche) await Stage3D.flaner(); else if (o.geste) await agir(o.geste, 3, ...(o.tient || [])); else if (o.place) await Stage3D.installer(r, o.place, 3, o.place === 'couche' ? { y: .36 } : {}); else Stage3D.jouer(Stage3D.moi(), o.anim || 'parle', 1.6); }) }));
    const TOUCHE = {
        gens: choixGens, artiste: r => Artistes.rencontre(r),
        fan: r => roue(r, [['autographe', '✍️', 'Autographe', 'Autograph', 'Autógrafo', 'Autogramm'], ['selfie', '🤳', 'Selfie', 'Selfie', 'Selfie', 'Selfie'], ['chanter', '🎶', 'Chanter', 'Sing', 'Cantar', 'Singen']].map(([k, ic, ...n]) => ({ ic, nom: L(...n), c: '−5⚡', fn: () => fan(r, k) }))),
        famille: r => choixProche(r, 'famille', 'family'),
        amour: r => { const i = contacts().findIndex(c => c.n === p().relations.partner.name); if (i < 0) choixProche(r, 'amour', 'partner'); else choixAmour(r, i); },
        animal: r => {
            const s = Sim.etat(), id = r.qui === 'compagnon' ? s.compagnon : s.animaux[+r.qui.slice(6)], avec = s.compagnon === id;
            roue(r, [{ ic: '🐾', nom: L('Caresser', 'Pet', 'Carinho', 'Streicheln'), fn: () => soigner(r, 'caresse') }, { ic: '🦴', nom: L('Nourrir', 'Feed', 'Alimentar', 'Füttern'), c: prix(500), fn: () => soigner(r, 'nourrir') },
                { ic: avec ? '🏠' : '🚶', nom: avec ? L('Rentrer', 'Go home', 'Voltar', 'Heim') : L('Promener', 'Walk', 'Passear', 'Gassi'), fn: () => { s.compagnon = avec ? null : id; sauver(); aller(avec ? 'maison' : 'parc'); } }]);
        },
        animalerie: () => fAnimaux(), bain: r => roue(r, [{ ic: '🛁', nom: L('Bain', 'Bath', 'Banho', 'Baden'), c: '−3⚡', fn: seul(async () => { const i = Stage3D.installer(r, 'assis', 3.2, { y: .02, long: 0, tourne: 90 }); await attendre(1600); ['🫧', '🦆', '🫧'].forEach((x, k) => setTimeout(() => bulle(Stage3D.moi(), x, 700), k * 750)); await i; faire({ e: 3, b: { forme: 14, moral: 10 } }); }) }]),
        courir: r => roue(r, [{ ic: '🏃', nom: L('Courir', 'Run', 'Correr', 'Laufen'), c: '−15⚡', fn: seul(async () => { if (!faire({ h: 1, e: 15, b: { forme: 40 } })) return; await Stage3D.installer(r, 'course', 4, { long: 0, tourne: 0 }); }) }]),
        muscu: r => roue(r, [{ ic: '🏋️', nom: L('Muscu', 'Lift', 'Malhar', 'Training'), c: '−10⚡', fn: seul(async () => { if (!faire({ e: 10, b: { forme: 16 } })) return; await rejoindre(r); await agir('halteres', 3.4, 'halteres', .34); }) }]),
        tele: r => Films.choisir('tele', r),
        jouer_guitare: r => musique(r, 'guitare', '🎸'), jouer_piano: r => musique(r, 'pianiste', '🎹'), jouer_batterie: r => musique(r, 'batteur', '🥁'),
        chien: r => animal(r, '🐾'), chat: r => animal(r, '😻'),
        rival: r => { const t = Clash.duJour(); bulle(r.acteur, Clash.defie() ? Clash.pique() : t.name, 2600); roue(r, [{ ic: '🔥', nom: 'Battle', c: '−30⚡', fn: () => battle(t) }, { ic: '📋', nom: L('Tous', 'All', 'Todos', 'Alle'), fn: choisirRival }, { ic: '👏', nom: L('Féliciter', 'Praise', 'Elogiar', 'Loben'), fn: seul(async () => { const a = await approcher('rival'); await dialogue(a, ['👏', '😊']); if (!p().bravo) { p().bravo = true; faire({ b: { social: 10 } }); } lacher(a); }) }]); },
        moi: r => roue(r, [
            { ic: '💃', nom: L('Danser', 'Dance', 'Dançar', 'Tanzen'), c: '−6⚡', fn: () => roue(r, DANSES.map(([k, ic, ...n]) => ({ ic, nom: L(...n), fn: () => danse(k) }))) },
            { ic: '👕', nom: L('Habits', 'Outfit', 'Roupas', 'Outfit'), fn: () => fHabits('tenue') },
            { ic: '🤳', nom: 'Selfie', c: '−3⚡', fn: seul(async () => { const m = Stage3D.moi(); m.angle = 0; await agir('selfie', 1.8, 'telephone', .17, 1100); eclair(); const s = Sim.etat(); faire({ e: 3, buzz: (s.selfies = (s.selfies || 0) + 1) < 3 ? 1 : 0, b: { moral: 3 } }); await attendre(600); }) },
            { ic: '🎤', nom: L('Impro', 'Improv', 'Improviso', 'Impro'), c: '−10⚡', fn: launchImproRapide },
            { ic: '✨', nom: L('Talents', 'Skills', 'Talentos', 'Talente'), c: p().perkPoints ? `✨${p().perkPoints}` : '', fn: fTalents },
            { ic: '🏆', nom: L('Carrière', 'Career', 'Carreira', 'Karriere'), fn: fCarriere }
        ]),
        // Rue
        maison: r => roue(r, [{ ic: '🚪', nom: L('Entrer', 'Go in', 'Entrar', 'Rein'), fn: () => aller('maison') }, { ic: '🌳', nom: L('Jardin', 'Garden', 'Jardim', 'Garten'), fn: () => aller('jardin') }, { ic: '🏰', nom: L('Résidences', 'Residences', 'Residências', 'Residenzen'), fn: () => Style.ouvrir('residence') }, { ic: '🏡', nom: L('Déménager', 'Move', 'Mudar', 'Umziehen'), fn: () => Style.ouvrir('logement') }]),
        garage: r => Sim.voiture() ? roue(r, [{ ic: '🛣️', nom: L('Balade', 'Drive', 'Passeio', 'Ausfahrt'), c: '−10⚡', fn: seul(async () => { if (!faire({ h: 1, e: 10, b: { inspi: 35, moral: 12 } })) return; await Stage3D.rouler(r); }) }, { ic: '🔑', nom: 'Garage', fn: () => fObjets('voiture') }]) : fObjets('voiture'),
        courrier: () => { const s = Sim.etat(); if (s.courrier) return notify('📭'); s.courrier = 1; const m = au([['💌', { b: { moral: 10 } }], ['🎫', { buzz: 3 }], ['💡', { b: { inspi: 12 } }]]); notify(m[0]); faire(m[1]); },
        // Parc
        fontaine: simple([{ ic: '🌠', nom: ['Vœu', 'Wish', 'Desejo', 'Wunsch'], prix: 500, b: { inspi: 6, moral: 3 } }, { ic: '🚶', nom: ['Balade', 'Walk', 'Passeio', 'Spaziergang'], marche: 1, h: 1, e: 10, b: { inspi: 35, moral: 6 } }]),
        balancoire: simple([{ ic: '🎠', nom: ['Balançoire', 'Swing', 'Balanço', 'Schaukel'], e: 5, b: { moral: 6 } }]),
        sport: r => roue(r, [...choixVrai(['basket'], { h: 1, e: 15, b: { forme: 38, moral: 8 } })(r), ...choixSimple([{ ic: '🏃', nom: ['Courir', 'Run', 'Correr', 'Joggen'], h: 1, e: 20, b: { forme: 45 } }], r)]),
        piquenique: simple([{ ic: '🧺', nom: ['Pique-nique', 'Picnic', 'Piquenique', 'Picknick'], h: 1, e: 5, prix: 6000, b: { social: 35, faim: 30, moral: 12 } }]),
        rue: r => roue(r, [Object.assign(partA('n1_rue', '🎸'), { fn: () => activite('n1_rue', r) }), Object.assign(partA('n2_ecole', '🧒'), { fn: () => activite('n2_ecole', r) })]),
        // Plage
        bronzer: simple([{ ic: '😎', nom: ['Bronzer', 'Relax', 'Relaxar', 'Sonnen'], h: 1, e: -25, b: { moral: 14, forme: 8 }, place: 'couche' }]),
        surf: simple([{ ic: '🏄', nom: ['Surf', 'Surf', 'Surfe', 'Surfen'], h: 1, e: 20, b: { forme: 30, moral: 18 } }, { ic: '🏊', nom: ['Nager', 'Swim', 'Nadar', 'Baden'], h: 1, e: 12, b: { forme: 25, moral: 8 } }]),
        video: r => roue(r, [Object.assign(partA('n1_tiktok', '📹'), { fn: () => activite('n1_tiktok', r) })]),
        // Marché
        manger2: r => fRepas(r),
        look: () => fHabits('tenue'),
        boulot: r => roue(r, [Object.assign(partA('gombo', '💼'), { fn: () => activite('gombo', r) }), ...(Sim.etat().tuto === 'fini' ? [{ ic: '💼', nom: L('Tous les métiers', 'All jobs', 'Todos os trabalhos', 'Alle Jobs'), fn: () => Metiers.liste() }] : [])]),
        arcade: enVrai(['saut', 'attrape', 'piano', 'jongles'], { prix: 1000, e: 3, b: { moral: 12 } }),
        foot: () => Telephone.ouvrir('football'),
        openmic: r => roue(r, [Object.assign(partA('n1_openmic', '🎤'), { fn: () => activite('n1_openmic', r) }), { ic: '🔥', nom: 'Battle', c: '−30⚡', fn: launchTargetedClash }]),
        // Maison
        // Le soir, on dort jusqu'à 7 h et un nouveau jour commence. En journée, une sieste de deux heures.
        dormir: r => { const soir = Temps.nuit(); roue(r, [
            { ic: '🌙', nom: L('Bonne nuit', 'Good night', 'Boa noite', 'Gute Nacht'), c: soir ? `⚡${p().energyMax}` : '19:00', off: !soir, fn: () => dormir(r, true) },
            { ic: '💤', nom: L('Sieste', 'Nap', 'Cochilo', 'Nickerchen'), c: '2 h · +40⚡', off: soir || Sim.etat().sieste, fn: () => dormir(r, false) }
        ]); },        manger: r => fRepas(r),
        repos: r => {
            const n = copains().length, o = { h: 1, e: -25, b: { forme: 15, moral: 5 } }, f = { h: 1, e: 15, prix: 20000, b: { social: 60, moral: 25 } }, l = [{ ic: '💤', nom: L('Repos', 'Rest', 'Descanso', 'Ausruhen'), c: '+25⚡', fn: seul(async () => { if (faire(o)) await Stage3D.installer(r, Stage3D.lieu() === 'plage' ? 'couche' : 'assis', 3, Stage3D.lieu() === 'plage' ? { y: .5, long: 0, tourne: 90 } : {}); }) }];
            l.push({ ic: '📱', nom: L('Amis', 'Friends', 'Amigos', 'Freunde'), fn: fAmis });
            if (Stage3D.lieu() === 'maison') l.push({ ic: '🎉', nom: L('Fête', 'Party', 'Festa', 'Party'), c: n < 2 ? `💛 ${n}/2` : cout(f), off: n < 2, fn: seul(async () => {
                if (!faire(f)) return;
                const s = Sim.etat(); s.fete = true; copains().forEach(i => contacts()[i].ami = borne(contacts()[i].ami + 6));
                sauver(); updateUI(); await Stage3D.pret(); triggerConfetti(); Stage3D.danser(Stage3D.moi(), 5);
                copains().slice(0, 4).forEach((i, k) => setTimeout(() => bulle(Stage3D.acteur('g' + i), au(['🎶', '🥳', '💃', '🍰'])), 500 + k * 700));
                await attendre(3500);
            }) });
            roue(r, l);
        },
        saut: simple([{ ic: '🤸', nom: ['Sauter', 'Bounce', 'Pular', 'Hüpfen'], e: 8, b: { forme: 10, moral: 8 }, geste: 'lancer' }]),
        grill: r => fRepas(r, ['poulet', 'burger', 'sandwich', 'banane', 'soda']), glace: r => fRepas(r, ['cornet', 'gateau', 'donut', 'banane', 'soda']), boisson: r => fRepas(r, ['soda', 'tasse', 'donut', 'sandwich']),
        volley: simple([{ ic: '🏐', nom: ['Volley', 'Volleyball', 'Vôlei', 'Volleyball'], e: 10, b: { forme: 14, social: 8 }, geste: 'lancer', tient: ['ballonplage', .28] }]),
        flechettes: enVrai(['flechettes'], { e: 3, b: { moral: 9, social: 5 } }),
        // Centre-ville
        ...Object.fromEntries(EN_VILLE.map(l => [l, () => aller(l)])), plan: () => fPlan(),
        // Salon : la coupe choisie est faite devant toi, puis portée partout
        coiffeur: r => roue(r, [['cheveux', '✂️', 8000, 'Coupe', 'Haircut', 'Corte', 'Schnitt'], ['chev', '🎨', 12000, 'Couleur', 'Colour', 'Cor', 'Farbe'], ...(sexe() === 'm' ? [['barbe', '🧔', 4000, 'Barbe', 'Beard', 'Barba', 'Bart']] : [])].map(([k, ic, c, ...n]) => ({ ic, nom: L(...n), c: prix(c), fn: () => coiffer(r, k, c) }))),
        tablecafe: r => fRepas(Object.assign({}, r, { siege: 1 }), ['tasse', 'soda', 'donut', 'gateau', 'cornet', 'sandwich', 'salade']),
        jus: r => fRepas(r, ['soda', 'cornet', 'frites', 'hotdog']),
        velo: r => roue(r, [{ ic: '🚴', nom: L('Pédaler', 'Cycle', 'Pedalar', 'Radeln'), c: '−12⚡', fn: seul(async () => { if (!faire({ e: 12, b: { forme: 22 } })) return; await Stage3D.installer(r, 'pedaler', 4.5, { long: -.12 }); }) }]),
        barre: r => roue(r, [{ ic: '🏋️', nom: L('Soulever', 'Lift', 'Levantar', 'Stemmen'), c: '−14⚡', fn: seul(async () => { if (!faire({ e: 14, b: { forme: 26, moral: 4 } })) return; await rejoindre(r); r.objet.visible = false; const m = Stage3D.moi(); m.angle = 0; await Stage3D.tenir(m, 'barre', 1.5, { x: .28, z: .06 }).catch(() => {}); Stage3D.geste(m, 'barre', 5); await attendre(5000); Stage3D.lacherObjet(m); r.objet.visible = true; bulle(m, '💪', 1200); }) }]),
        yoga: r => roue(r, [{ ic: '🧘', nom: L('Yoga', 'Yoga', 'Ioga', 'Yoga'), c: '−5⚡', fn: seul(async () => { if (!faire({ e: 5, b: { forme: 10, moral: 14, inspi: 8 } })) return; await rejoindre(r); const m = Stage3D.moi(); m.angle = 0; Stage3D.geste(m, 'yoga', 5.5); await attendre(5500); }) }]),
        piste: r => roue(r, DANSES.map(([k, ic, ...n]) => ({ ic, nom: L(...n), c: '−6⚡', fn: async () => { await danse(k); if (Sim.etat().avec >= 0) aDeux(6); } }))),
        dj: r => roue(r, [{ ic: '🎧', nom: 'Mix', c: '−15⚡', fn: seul(async () => { if (!faire({ h: 1, e: 15, b: { moral: 10, social: 15 }, buzz: Temps.dejaFait('mix') ? 0 : 4, talent: Temps.dejaFait('mix') ? null : 'composition', nt: 2 })) return; Temps.fait('mix'); await rejoindre(r); const m = Stage3D.moi(); m.angle = 0; Stage3D.geste(m, 'platines', 6); battre(12); Stage3D.acteurs().forEach((a, k) => a !== m && setTimeout(() => bulle(a, au(['🙌', '🔥', '🎶', '💃']), 1400), k * 420)); await attendre(6000); }) }]),
        couleurs: () => fHabits('couleur'), accessoires: () => fHabits('accessoire'),
        cheval: r => roue(r, [{ ic: '🐎', nom: L('Monter', 'Ride', 'Cavalgar', 'Reiten'), c: `${prix(3000)} −8⚡`, fn: seul(async () => { if (!faire({ prix: 3000, e: 8, b: { moral: 24, forme: 10, inspi: 12 } })) return; await Stage3D.monter('cheval'); aDeux(12); }) }, { ic: '🥕', nom: L('Nourrir', 'Feed', 'Alimentar', 'Füttern'), c: prix(300), fn: seul(async () => { const a = await approcher('cheval'); if (faire({ prix: 300, b: { moral: 8 } })) { Stage3D.geste(Stage3D.moi(), 'mains', 1.8); Stage3D.jouer(a, 'parle', 2); bulle(a, '😋', 1500); await attendre(1800); } lacher(a); }) }]),
        perroquet: r => roue(r, [{ ic: '🦜', nom: L('Faire répéter', 'Teach a word', 'Ensinar', 'Nachsprechen'), fn: seul(async () => { await rejoindre(r); bulle(Stage3D.moi(), '🎵', 900); await attendre(1000); notify('🦜 ' + au(['🎵 la la la !', '⭐ Star !', '😂 Ha ha ha !']), 'success'); const s = Sim.etat(); if (!s.soins || !s.soins.perroquet) { (s.soins = s.soins || {}).perroquet = 1; faire({ b: { moral: 10 } }); } }) }]),
        table: r => fRepas(Object.assign({}, r, { siege: 1 })),
        seance: r => Ensemble.cinema(r),
        billard: enVrai(['billard'], { prix: 1000, e: 4, b: { moral: 10, social: 12 } }),
        pingpong: enVrai(['pingpong'], { e: 8, b: { forme: 16, social: 10 } }),
        skate: simple([{ ic: '🛹', nom: ['Skate', 'Skate', 'Skate', 'Skaten'], e: 8, b: { forme: 14, moral: 8 }, geste: 'vague' }]),
        cours: () => fCours(), amis: () => fAmis(),
        instrument: r => roue(r, [{ ic: '🎵', nom: L('Jouer', 'Play', 'Tocar', 'Spielen'), c: '−8⚡', off: (Sim.etat().joue || 0) >= 2, fn: seul(async () => { await rejoindre(r); if (faire({ e: 8, b: { inspi: 8 }, talent: 'composition' })) { Sim.etat().joue = (Sim.etat().joue || 0) + 1; Stage3D.danser(Stage3D.moi(), 2); } }) }, { ic: '🎹', nom: L('Acheter', 'Buy', 'Comprar', 'Kaufen'), fn: () => fObjets('instrument') }, { ic: '🪑', nom: L('Déco', 'Decor', 'Decoração', 'Deko'), fn: () => fObjets('deco') }]),
        // Studio
        enregistrer: r => { Stage3D.marcher(r.x, r.z, .1); fInstrus(); },
        materiel: () => fMateriel(), publier: () => fSons(),
        album: () => Telephone.ouvrir('carriere', 'albums'),
        // Salle
        concert: () => fSalles(), equipe: () => fPromo(), chiffres: () => fChiffres()
    };
    // Un geste, avec un objet dans la main
    async function agir(g, s, objet, taille, ms) {
        const m = Stage3D.moi(); if (!m) return;
        if (objet) await Stage3D.tenir(m, objet, taille).catch(() => {});
        Stage3D.geste(m, g, s);
        await attendre(ms || s * 1000);
        if (ms) setTimeout(() => Stage3D.lacherObjet(m), s * 1000 - ms + 200); else Stage3D.lacherObjet(m);
    }
    // Les plats : [nom, prix, faim, taille en main, effets, boisson]
    const PLATS = {
        plat: [null, 3000, 55, .3, { moral: 5 }], riz: [['Riz', 'Rice', 'Arroz', 'Reis'], 1500, 34, .22], poulet: [['Poulet', 'Chicken', 'Frango', 'Hähnchen'], 2500, 42, .22], ramen: [['Nouilles', 'Ramen', 'Lámen', 'Ramen'], 2800, 42, .24], sushi: [['Sushi', 'Sushi', 'Sushi', 'Sushi'], 3500, 34, .15, { moral: 4 }],
        banchan: [['Petits plats', 'Side dishes', 'Banchan', 'Beilagen'], 4000, 48, .32, { moral: 5 }], spaghetti: [['Pâtes', 'Pasta', 'Massa', 'Nudeln'], 2500, 40, .24], burger: [['Burger', 'Burger', 'Hambúrguer', 'Burger'], 2500, 40, .18, { moral: 4, forme: -2 }], pizza: [['Pizza', 'Pizza', 'Pizza', 'Pizza'], 2000, 34, .22, { moral: 4 }], burrito: [['Wrap', 'Wrap', 'Wrap', 'Wrap'], 2000, 34, .2],
        sandwich: [['Sandwich', 'Sandwich', 'Sanduíche', 'Sandwich'], 1200, 26, .18], salade: [['Salade', 'Salad', 'Salada', 'Salat'], 1800, 24, .24, { forme: 6 }], banane: [['Banane', 'Banana', 'Banana', 'Banane'], 400, 12, .19, { forme: 2 }], donut: [['Donut', 'Donut', 'Rosquinha', 'Donut'], 700, 12, .16, { moral: 5 }], gateau: [['Gâteau', 'Cake', 'Bolo', 'Kuchen'], 1500, 18, .2, { moral: 8 }], cornet: [['Glace', 'Ice cream', 'Sorvete', 'Eis'], 1000, 12, .24, { moral: 8 }],
        hotdog: [['Hot-dog', 'Hot dog', 'Cachorro-quente', 'Hotdog'], 1500, 28, .2, { moral: 4 }], frites: [['Frites', 'Fries', 'Batata frita', 'Pommes'], 1000, 20, .17, { moral: 4 }],
        soda: [['Soda', 'Soda', 'Refri', 'Limo'], 600, 6, .14, { moral: 3 }, 1], tasse: [['Café', 'Coffee', 'Café', 'Kaffee'], 800, 4, .13, { inspi: 5 }, 1]
    };
    const LOCAUX = { ci: ['poulet', 'riz', 'banane'], ng: ['riz', 'poulet', 'banane'], jp: ['ramen', 'sushi', 'riz'], kr: ['banchan', 'ramen', 'riz'], cn: ['ramen', 'riz', 'poulet'], th: ['ramen', 'riz', 'banane'], id: ['riz', 'poulet', 'banane'], in: ['riz', 'banchan', 'banane'], us: ['burger', 'donut', 'pizza'], br: ['riz', 'burrito', 'banane'], fr: ['sandwich', 'gateau', 'salade'], de: ['sandwich', 'gateau', 'poulet'], uk: ['sandwich', 'poulet', 'tasse'] };
    function fRepas(r, liste) {
        const chez = Stage3D.lieu() === 'maison', k = chez ? .5 : r.siege ? 1.5 : 1;
        liste = liste || [...new Set(['plat', ...(LOCAUX[window.PAYS_ACTIF.mets || window.PAYS_ACTIF.id] || []), ...Object.keys(PLATS)])].slice(0, 18);
        feuille('🍽️', `${Math.round(B().faim)}`, liste.map(id => { const [n, c, f] = PLATS[id], pr = chez && Sim.etat().maison === 0 ? 0 : Math.round(c * k); return { img: ap(id), nom: n ? L(...n) : window.PAYS_ACTIF.food, note: `🍽️+${f}`, v: pr ? prix(pr) : '🏡', off: p().cash < convertPrice(pr), fn: () => { fermer(); Ensemble.avecQui('🍽️', n ? L(...n) : window.PAYS_ACTIF.food, pr, avec => manger(r, id, pr, avec)); } }; }));
    }
    // La coupe : le fauteuil, les ciseaux, puis le résultat
    function coiffer(r, k, c) {
        const s = Sim.etat(), base = window.PROVISOIRES[s.profil] || window.PROVISOIRES.nouchi, avant = s.visage || window.visageDepart(s.profil);
        if (window.PERSONNAGES_3D[s.profil]) return notify('💇 ✓');
        if (p().cash < convertPrice(c)) return Guide.manque('argent', convertPrice(c));
        Visage.ouvrir(avant, Object.assign({}, base, s.tenue, { sexe: sexe() }), seul(async v => {
            if (v.cheveux === avant.cheveux && v.chev === avant.chev && v.barbe === avant.barbe) return;
            if (!faire({ prix: c, b: { moral: 18 } })) return;
            const pro = Stage3D.acteur('coiffeuse'), assis = Stage3D.installer(r, 'assis', 6.5, { long: 0 });
            await attendre(1500);
            if (pro) { pro.occupe = true; const m = Stage3D.moi().objet.position; pro.objet.position.set(m.x + .62, 0, m.z + .3); pro.angle = -1.9; await Stage3D.tenir(pro, k === 'chev' ? 'seche' : 'peigne', .24).catch(() => {}); Stage3D.geste(pro, 'coiffer', 5); }
            for (const ic of k === 'chev' ? ['🎨', '💨', '🎨', '💨'] : ['✂️', '💇', '✂️', '💨']) { bulle(Stage3D.moi(), ic, 1000); await attendre(1150); }
            s.visage = v; sauver(); await assis; if (pro) { Stage3D.lacherObjet(pro); pro.occupe = false; }
            await essayer(); majPortrait();
            const m = Stage3D.moi(); Stage3D.gros(m); Stage3D.geste(m, 'fete', 1.6); bulle(m, '🤩', 1500); if (pro) { pro.objet.position.x += .7; Stage3D.regarder(pro, m); bulle(pro, '👏', 1500); }
            await attendre(1900); Stage3D.gros(null);
        }), ['cheveux', 'chev', 'barbe'].includes(k) ? [k] : null);
    }
    // Le plan de la ville : tout est à un doigt
    function fPlan() { const F = Decor.fete(); feuille('🗺️', '', [{ ic: '👥', nom: L('Sortir ensemble', 'Go out together', 'Sair juntos', 'Zusammen ausgehen'), note: L('Toi et tes amis', 'You and your friends', 'Você e seus amigos', 'Du und deine Freunde'), fn: () => Ensemble.sortir() }, { ic: F.ic, nom: L(...F.nom), on: Sim.etat().feteJ !== mois(), fn: Decor.versFete }, { img: ap('villa'), nom: L('Quartier des amis', 'Friends’ street', 'Rua dos amigos', 'Straße der Freunde'), note: Decor.soiree() >= 0 ? `🎉 ${contacts()[Decor.soiree()].n}` : '', fn: () => aller('quartier') }, { ic: '🥂', nom: L('Soirée VIP', 'VIP party', 'Festa VIP', 'VIP-Party'), v: Showbiz.ouvert() ? '' : `⭐ ${window.REGLAGES_SHOWBIZ.fansGala}`, off: !Showbiz.ouvert(), fn: () => Showbiz.gala() }].concat([['salon', 'Coiffure', 'Hair salon', 'Cabeleireiro', 'Friseur'], ['boutique', 'Mode', 'Fashion', 'Moda', 'Mode'], ['sport', 'Sport', 'Gym', 'Academia', 'Fitness'], ...SORTIES.slice(0, 6).map(([l, , ...n]) => [l, ...n])].map(([l, ...n]) => ({ img: ap(IMG_LIEUX[l]), nom: L(...n), fn: () => aller(l) })))); }
    // Une sortie à deux fait grandir l'amitié, et le cœur quand c'est un rendez-vous
    function aDeux(n) { const s = Sim.etat(); if (contacts()[s.avec] && (s.rdv || enCouple(s.avec))) { aimer(s.avec, n + 6, Stage3D.acteur('g' + s.avec)); return 1; } return aDeuxAmis(n); }
    function aDeuxAmis(n) { const s = Sim.etat(), c = contacts()[s.avec]; if (!c) return 0; c.ami = borne(c.ami + n); const a = Stage3D.acteur('g' + s.avec); if (a) flotte(a, `${humeur(c.ami)} +${n}`); return 1; }
    const manger = seul(async (r, id, pr, avec = { l: [] }) => {
        const bande = avec.l.length > 0; if (bande && avec.moi) pr *= avec.l.length + 1;
        const [, , f, taille, plus, boit] = PLATS[id];
        if (B().faim > 97 && !boit) return notify('😋 100');
        if (p().cash < convertPrice(pr)) return Guide.manque('argent', convertPrice(pr));
        if (!r.siege) await rejoindre(r);
        if (!faire({ prix: pr, b: Object.assign({ faim: f }, plus, r.siege ? { moral: ((plus || {}).moral || 0) + 8 } : null) })) return;
        const m = Stage3D.moi(); if (!m) return;
        m.angle = 0; if (!bande) Stage3D.gros(m);
        const o = await Stage3D.tenir(m, id, taille).catch(() => null);
        const assis = r.siege ? Stage3D.installer(r, boit ? 'boire_assis' : 'manger_assis', 5.6, { long: 0 }) : Stage3D.geste(m, boit ? 'boire' : 'manger', 4);
        if (r.siege) await attendre(1400);
        const table = bande ? await Ensemble.attabler(r, avec, r.siege ? boit ? 'boire_assis' : 'manger_assis' : boit ? 'boire' : 'manger', id, taille) : null;
        // Bouchée après bouchée, le plat disparaît
        for (let i = 1; i <= 4; i++) { await attendre(900); if (o && !boit) o.g.scale.setScalar(o.k * (1 - i * .19)); if (table) { if (!boit) table.bouchee(i); table.parler(); } }
        Stage3D.lacherObjet(m); bulle(m, au(['😋', '🤤', '👌']), 1200); if (r.siege) await assis; if (table) { Ensemble.lierTous(avec, r.siege ? 9 : 6); await attendre(900); table.fin(); }
        const s = Sim.etat(); s.repas = (s.repas || 0) + 1; sauver();
        await attendre(500); Stage3D.gros(null);
    });

    // Danser : les gens autour s'y mettent aussi
    const DANSES = [['afro', '🕺', 'Afro', 'Afro', 'Afro', 'Afro'], ['vague', '🌊', 'Vague', 'Wave', 'Onda', 'Welle'], ['tube', '🪩', 'Disco', 'Disco', 'Disco', 'Disco'], ['fete', '🙌', 'Ambiance', 'Hype', 'Festa', 'Party']];
    const danse = seul(async k => {
        const s = Sim.etat(), m = Stage3D.moi(); if (!m) return;
        s.danses = (s.danses || 0) + 1; s.dansesSem = (s.dansesSem || 0) + 1;
        const autour = Stage3D.acteurs().filter(a => a !== m && !a.spec.animal);
        if (!faire({ e: 6, b: { moral: 9, forme: 4, social: autour.length ? 5 : 0 }, buzz: autour.length > 1 && s.dansesSem < 4 ? 1 : 0, talent: s.dansesSem < 4 ? 'danse' : null })) return;
        m.angle = 0; m.style = k; Stage3D.danser(m, 5); battre(9);
        await attendre(1100);
        autour.forEach((a, i) => setTimeout(() => { a.style = k; Stage3D.danser(a, 3.4); bulle(a, au(['🎶', '🔥', '😄', '🙌']), 1300); }, i * 220));
        await attendre(3900); m.style = null;
    });
    function battre(n) { for (let i = 0; i < n; i++) setTimeout(() => battement(i % 4 === 0), i * 480); }
    // Jouer d'un instrument, pour de vrai
    function musique(r, g, ic) {
        const s = Sim.etat();
        roue(r, [{ ic, nom: L('Jouer', 'Play', 'Tocar', 'Spielen'), c: '−8⚡', fn: seul(async () => {
            const m = Stage3D.moi(), gain = (s.joue || 0) < 3;
            if (!faire({ e: 8, b: { inspi: 10, moral: 3 }, talent: gain ? 'composition' : null })) return;
            s.joue = (s.joue || 0) + 1;
            battre(8);
            if (g === 'guitare') { await rejoindre(r); m.angle = 0; r.objet.visible = false; await Stage3D.tenir(m, 'guitare', 1, { buste: 1, y: -.12, z: .2, rz: -1.1 }); Stage3D.geste(m, 'guitare', 4); bulle(m, '🎶', 1800); await attendre(4000); Stage3D.lacherObjet(m); r.objet.visible = true; }
            else { const i = Stage3D.installer(r, g, 4, g === 'pianiste' ? { long: .75, tourne: 180 } : { long: -.5 }); setTimeout(() => bulle(m, '🎶', 1800), 1200); await i; }
        }) }, { ic: '🛒', nom: L('Acheter', 'Buy', 'Comprar', 'Kaufen'), fn: () => fObjets('instrument') }]);
    }

    // Garde-robe : tenues, couleurs, accessoires portés
    const PRIX_TENUES = [0, 12000, 30000, 60000, 120000, 250000, 500000];
    const sexe = () => (window.AVATARS.find(a => a.id === Sim.etat().profil) || {}).sexe === 'f' ? 'f' : 'm';
    async function essayer() { sauver(); await Stage3D.rhabiller(); const m = Stage3D.moi(); if (m) { m.angle = 0; Stage3D.jouer(m, 'salut', 1.4); } }
    function fHabits(o) {
        const s = Sim.etat(), base = window.PROVISOIRES[s.profil] || window.PROVISOIRES.nouchi, onglets = [['visage', '🙂'], ['monde', '🌍'], ['ensemble', '✨'], ['tenue', '👗'], ['couleur', '🎨'], ['motif', '🦓'], ['accessoire', '🧢']];
        s.tenue = s.tenue || {}; s.tenues = s.tenues || [base.m]; s.porte = s.porte || [];
        const tete = `<div class="puces">${onglets.map(x => `<button class="${x[0] === o ? 'is-on' : ''}" onclick="Monde.habits('${x[0]}')">${x[1]}</button>`).join('')}</div>`, perso = [].concat(window.PERSONNAGES_3D[s.profil] || []);
        const fini = async () => { s.change = 1; s.lookD = s.tours; fHabits(o); await essayer(); };
        if (o === 'visage') { fermer(); return changerVisage(fini); }
        if (o === 'ensemble') return Style.ensembles(sexe(), base, tete, fini);
        if (o === 'monde') return Modes.garde(sexe(), base, tete, fini);
        if (o === 'motif') return Style.motifs(tete, fini);
        if (o === 'tenue') {
            const l = perso.length ? perso.map((u, i) => [i, { url: u, h: 1.75 }]) : [base.m, ...(sexe() === 'f' ? FEMMES : HOMMES).filter(m => m !== base.m)].map((m, i) => [i, Object.assign({}, base, s.tenue, { m }), m]);
            feuille('👕', '', l.map(([i, , m]) => { const a = !m || s.tenues.includes(m), on = m ? (s.tenue.m || base.m) === m : (s.tenueNo || 0) === i, c = PRIX_TENUES[i] || 0; return { img: VIDE, nom: '', on, v: on ? '✓' : a ? '👕' : prix(c), off: on || (!a && p().cash < convertPrice(c)), fn: () => { if (m) { if (!a) { p().cash -= convertPrice(c); s.tenues.push(m); faire({ b: { moral: 8 } }); } s.tenue.m = m; delete s.tenue.coupe; } else s.tenueNo = i; fini(); } }; }), tete);
            portraits(l.map(([i, spec]) => [i, spec]), true);
        } else if (o === 'couleur') feuille('🎨', '', [...HAUTS, '#111418', '#F6B7C8', '#8FD3B6', '#8FB8E8', '#8C1F2E', '#C9B48A', '#6B4B3A', '#4B5B6B', '#24355F', '#FFE27A'].map(c => ({ ic: `<span class="teinte" style="background:${c}"></span>`, on: (s.tenue[partie] || (partie === 'haut' ? base.haut : '')) === c, fn: () => { s.tenue[partie] = c; s.tenue.ens = null; fini(); } })), tete + `<div class="puces parties">${[['haut', '👕'], ['bas', '👖'], ['pied', '👟'], ['c2', '🦓']].map(x => `<button class="${x[0] === partie ? 'is-on' : ''}" onclick="Monde.partie('${x[0]}')">${x[1]}</button>`).join('')}</div>`);
        else feuille('👕', '', Sim.donnees.OBJETS.filter(x => x[2] === 'look').map(x => { const a = s.objets.includes(x[0]), on = s.porte.includes(x[0]); return { img: ap(x[0]), nom: L(...x[3]), on, v: on ? '✓' : a || (x[5] && Monet.possede(x[5])) ? '👕' : x[5] ? '💎 Pack' : x[4] ? Boutique.tarif(x[0], x[4]) : prix(x[1]), off: !a && !x[4] && !x[5] && p().cash < convertPrice(x[1]), aide: a || x[4] || x[5] ? null : () => Guide.manque('argent', convertPrice(x[1])), fn: () => {
            if (!a && x[5]) { if (!Monet.possede(x[5])) return Monet.fiche(x[5]); s.objets.push(x[0]); }
            else if (!a && x[4]) return Boutique.payer(x[0], x[4], () => { s.objets.push(x[0]); triggerConfetti(); sauver(); updateUI(); fHabits(o); }, () => fHabits(o));
            else if (!a && !acheterObjet(x[0])) return;
            if (on) s.porte = s.porte.filter(y => y !== x[0]); else { const memes = MEMES.find(g => g.includes(x[0])) || []; s.porte = [...s.porte.filter(y => !memes.includes(y)), x[0]]; }
            fini();
        } }; }), tete);
    }
    let partie = 'haut'; const choisirPartie = q => { partie = q; fHabits('couleur'); };
    async function changerVisage(suite) {
        const s = Sim.etat(), base = window.PROVISOIRES[s.profil] || window.PROVISOIRES.nouchi;
        if (window.PERSONNAGES_3D[s.profil]) return notify('🙂 ✓');
        Visage.ouvrir(s.visage || window.visageDepart(s.profil), Object.assign({}, base, s.tenue, { sexe: sexe() }), async v => { s.visage = v; majPortrait(); await essayer(); if (suite) s.change = 1; }, ['peau', 'forme', 'yeux', 'iris', 'sourcils', 'nez', 'bouche', 'detail']);
    }
    // La photo de profil, en haut à gauche et sur la carte à partager
    async function majPortrait() {
        const u = await Stage3D.portrait(Object.assign({}, specMoi(), { porte: [] }), 360);
        if (u) { p().avatarUrl = u; afficherAvatar(); sauver(); }
    }
    const MEMES = [['casquette', 'chapeau', 'bonnet', 'couronne', 'casque', 'bonnetchat', 'grenouille', 'sombrero', 'hautdeforme', 'halo', 'oreilles', 'licorne', 'fleurs', 'bandeau'], ['lunettes', 'lunettesfete', 'aviateur', 'coeurs', 'etoiles'], ['sac', 'sacados', 'cape', 'ailes', 'ailespapillon'], ['collier', 'noeudpap', 'echarpe']];
    const aAnimal = id => { const s = Sim.etat(), c = ANIMAUX[id][2]; return (s.animaux || []).includes(id) || (s.acquis || []).includes('b_' + id) || !!(c.k && Monet.possede(c.k)); };
    function fAnimaux() {
        const s = Sim.etat(); s.animaux = s.animaux || []; s.acquis = s.acquis || [];
        // Six au plus vivent à la maison ; les autres attendent au refuge et reviennent quand tu veux
        const la = s.animaux.length;
        feuille('🐾', `${la}/6 🏠`, Object.entries(ANIMAUX).map(([id, [ic, , c, n]]) => { const dedans = s.animaux.includes(id), eu = aAnimal(id), x = { id: 'b_' + id, c }; return { img: ap(id), nom: L(...n), on: dedans, v: dedans ? '🏠' : eu ? '👋' : Style.etiquette(x), off: !dedans && (la > 5 || !eu && Style.manque(x)), aide: () => la > 5 ? notify('🏠 6/6') : Guide.manque('argent', convertPrice(c)), fn: () => {
            if (dedans) { if (!s.acquis.includes(x.id)) s.acquis.push(x.id); s.animaux = s.animaux.filter(y => y !== id); if (s.compagnon === id) s.compagnon = null; sauver(); return fAnimaux(); }
            const entre = () => { if (!s.acquis.includes(x.id)) s.acquis.push(x.id); s.animaux.push(id); s.compagnon = id; faire({ b: { moral: 20 } }); Sim.noter(`${ic} ${L(...n)}`); fermer(); aller(Stage3D.lieu()); };
            eu ? entre() : Style.debloquer(x, entre, fAnimaux);
        } }; }));
    }
    // Une vraie nuit : on se couche, les heures défilent, l'énergie remonte, le soleil se lève
    const dormir = seul(async (r, nuitee) => {
        const J = p(), e0 = J.energy, z = $('horloge'), depart = game.world.min, duree = nuitee ? 1440 - depart : 120;
        const but = nuitee ? J.energyMax : Math.min(J.energyMax, e0 + 40), DUREE = document.hidden ? 1 : (nuitee ? REGLAGES_TEMPS.nuit : REGLAGES_TEMPS.sieste) * 1000;
        const lit = Stage3D.installer(r, 'couche', DUREE / 1000 + 2.4);
        await attendre(1600);
        z.classList.add('show');
        // Les rêves passent : en attraper donne de l'inspiration
        let pris = 0;
        const reves = setInterval(() => {
            bulle(Stage3D.moi(), '💤', 1500);
            const e = document.createElement('button'); e.className = 'reve'; e.textContent = au(['🎤', '🎶', '⭐', '🏝️', '🚀', '🎸', '🦄', '🍩']);
            e.style.left = 12 + Math.random() * 62 + '%'; e.style.top = 34 + Math.random() * 34 + '%';
            e.onclick = v => { v.stopPropagation(); if (e.dataset.pris) return; e.dataset.pris = 1; pris++; e.textContent = '✨'; B().inspi = borne(B().inspi + 1); setTimeout(() => e.remove(), 350); };
            z.appendChild(e); setTimeout(() => e.remove(), 4200);
        }, 2300);
        // Bouton ⏩ : la nuit passe deux fois plus vite
        let k = 0, vite = 1; const av = $('h-vite'); av.classList.remove('is-on'); av.onclick = v => { v.stopPropagation(); vite = vite === 1 ? 2 : 1; av.classList.toggle('is-on', vite === 2); };
        await new Promise(ok => { let t0 = performance.now(); const b = setInterval(() => {
            const t = performance.now(); k = Math.min(1, k + (t - t0) / DUREE * vite); t0 = t;
            $('h-heure').textContent = Temps.texte((depart + k * duree + 420) % 1440); $('h-jour').textContent = '💤 ' + $('h-heure').textContent;
            $('h-astre').textContent = !nuitee ? '☀️' : k < .86 ? '🌙' : '🌅'; $('h-astre').style.left = 6 + k * 88 + '%'; $('h-astre').style.top = 46 - Math.sin(k * Math.PI) * 40 + 'px';
            const e = Math.round(e0 + (but - e0) * k); $('h-energie').textContent = `⚡ ${e}`; $('stat-energy').textContent = e;
            Stage3D.nuit(nuitee ? Math.min(1, .75 + k * 5, (1 - k) * 6) : Math.min(.3, k * 2, (1 - k) * 2));
            if (k >= 1) { clearInterval(b); ok(); }
        }, 50); });
        clearInterval(reves); Stage3D.nuit(0); Stage3D.lever(); await lit;
        z.classList.remove('show'); z.querySelectorAll('.reve').forEach(e => e.remove());
        if (pris) flotte(Stage3D.moi(), `✨ ${pris} 💡+${pris}`);
        Temps.avancer(duree, true); J.energy = Math.max(J.energy, but);
        B().forme = borne(B().forme + (nuitee ? 45 : 12)); B().moral = borne(B().moral + (nuitee ? 14 : 4));
        const m = Stage3D.moi(); if (m) { m.angle = 0; Stage3D.geste(m, 'fete', 1.5); bulle(m, nuitee ? '☀️' : '😌', 1500); }
        if (!nuitee) Sim.etat().sieste = 1;
        updateUI(); sauver();
        await attendre(1300);
        if (nuitee) processNextWeek(true, true);
    });
    // Un nouveau jour : son numéro, les jours de la semaine, et ce que la nuit a rapporté
    function nuit(bilan = '') { const e = $('nuit'), j = Temps.jour(), n = (game.world.week - 1) % 7; e.innerHTML = `<span>🌅</span><b>${Temps.date(j)}</b><p>${Array.from({ length: 7 }, (_, i) => `<i style="${i < n ? 'background:var(--souci)' : ''}${i === n ? 'animation-delay:.7s' : ';animation:none'}"></i>`).join('')}</p><em>${bilan}</em>`; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show'); }    function toucher(r) { if (enCours || !TOUCHE[r.act]) return; TOUCHE[r.act](r); }

    // ───────── LES FEUILLES ─────────
    const TAL = { chant: '🎤', danse: '💃', ecriture: '✍️', composition: '🎹', scene: '🎪' };
    function fCours() {
        const s = Sim.etat(), D = Sim.donnees;
        feuille('🎓', L('Cours', 'Lessons', 'Aulas', 'Kurse'), D.TALENTS.map(([id, n]) => { const v = s.talents[id]; return { ic: TAL[id], nom: L(...n), jauge: v, on: D.TALENTS_FAMILLE[D.famille(s.genre)].includes(id), v: v >= 100 ? 'MAX' : prix(5000 + Math.round(v * v * 60)) + ' −20⚡', off: v >= 100, fn: () => { if (apprendre(id)) { flotte(Stage3D.moi(), '🎓+'); fCours(); } } }; }));
    }
    function fLogements(tete) {
        const s = Sim.etat(), IMG = ['maison', 'immeuble1', 'immeuble2', 'villa', 'tour1'];
        feuille('🏡', '', Sim.donnees.LOGEMENTS.map((l, i) => ({ img: ap(IMG[i]), nom: L(...l[4]), note: l[2] ? `🔁 ${prix(l[2])}` : '', on: i === s.maison, v: i === s.maison ? '✓' : i > s.maison ? prix(l[1]) : '', off: i <= s.maison || p().cash < convertPrice(l[1]), fn: () => { if (demenager(i)) { Sim.etat().residence = null; fermer(); triggerConfetti(); } } })), tete);
    }
    const ONGLETS = [['voiture', '🚗'], ['instrument', '🎸'], ['deco', '🪑']];
    function fObjets(type, tete) {
        const s = Sim.etat();
        feuille(ONGLETS.find(o => o[0] === type)[1], '', Sim.donnees.OBJETS.filter(o => o[2] === type).map(o => {
            const a = s.objets.includes(o[0]), c = s.voiture === o[0], pose = a && Style.EXTRAS.some(x => x[0] === o[0]), range = pose && (s.ranges || []).includes(o[0]), pack = !a && o[5];
            return { img: ap(o[0]), nom: L(...o[3]), on: a && !range, v: pack ? (Monet.possede(pack) ? '🎁' : '💎 Pack') : pose ? (range ? '📦' : '✓') : a ? (type === 'voiture' ? (c ? '🔑' : '🔄') : '✓') : o[4] ? Boutique.tarif(o[0], o[4]) : prix(o[1]), off: a ? !pose && (type !== 'voiture' || c) : !o[4] && !pack && p().cash < convertPrice(o[1]), aide: a ? null : () => Guide.manque('argent', convertPrice(o[1])), fn: () => { const fait = () => { if (tete && Stage3D.lieu() === 'maison') aller('maison'); fObjets(type, tete); }; if (pack) { if (!Monet.possede(pack)) return Monet.fiche(pack); s.objets.push(o[0]); if (type === 'voiture') s.voiture = o[0]; sauver(); return fait(); } if (pose) { s.ranges = range ? s.ranges.filter(x => x !== o[0]) : [...(s.ranges || []), o[0]]; sauver(); return fait(); } if (!a && o[4]) return Boutique.payer(o[0], o[4], () => { Sim.etat().objets.push(o[0]); if (type === 'voiture') Sim.etat().voiture = o[0]; triggerConfetti(); sauver(); updateUI(); fait(); }, fait); if (a) conduire(o[0]); else if (acheterObjet(o[0])) flotte(Stage3D.moi(), '😍'); fait(); } };
        }), tete || `<div class="puces">${ONGLETS.map(o => `<button class="${o[0] === type ? 'is-on' : ''}" onclick="Monde.objets('${o[0]}')">${o[1]}</button>`).join('')}</div>`);
    }
    function fAmis() {
        const c = contacts(), R = p().relations, l = [], specs = [];
        const ajoute = (t, spec) => { specs.push([l.length, spec]); l.push(Object.assign({ img: VIDE }, t)); };
        ajoute({ nom: L('Famille', 'Family', 'Família', 'Familie'), jauge: R.family.affection, v: '📞', off: R.family.tel, fn: () => appeler(R.family, '🏡') }, specFamille());
        if (R.partner.name) ajoute({ nom: proteger(R.partner.name) + ' ❤️', jauge: R.partner.affection, v: '📞', off: R.partner.tel, fn: () => appeler(R.partner, '❤️') }, specAmour());
        if (R.manager.name) ajoute({ nom: proteger(R.manager.name) + ' 💼', jauge: R.manager.affection, v: '📞', off: R.manager.tel, fn: () => { appeler(R.manager, '💼'); faire({ buzz: 4 }); } }, habit(14, 'm'));
        c.map((x, i) => [x, i]).filter(([x]) => x.ami > 0).sort((a, b) => b[0].ami - a[0].ami).forEach(([x, i]) => ajoute({ nom: `${x.n} ${icone(x)}`, jauge: x.ami, on: !!Clash.icone(x), v: Decor.ouvert(i) ? i === Decor.soiree() ? '🎉' : '🏘️' : '📞', off: !Decor.ouvert(i) && x.tel, fn: () => { if (Decor.ouvert(i)) Decor.chez(i); else { x.tel = 1; x.ami = borne(x.ami + 3); faire({ b: { social: 5 } }); fAmis(); } } }, specContact(i)));
        l.push({ ic: '🔎', nom: L('Sortir', 'Go out', 'Sair', 'Rausgehen'), fn: () => { fermer(); aller('parc'); } });
        feuille('📱', '', l);
        portraits(specs);
    }
    function appeler(r, ic) { r.tel = 1; r.affection = borne(r.affection + 6); notify(`${ic} +6`, 'success'); faire({ b: { social: 6, moral: 4 } }); fAmis(); }

    const IMG_INSTRU = ['ordinateur', 'enceinte', 'casque', 'guitare', 'platine', 'micro', 'trophee', 'piano'];
    let genreSon = null;
    function fInstrus(g) {
        genreSon = g || genreSon || Sim.etat().genre;
        if (!Carriere.miens().includes(genreSon)) genreSon = Sim.etat().genre;
        feuille('🎙️', '', window.BEATS_POOL.map((b, i) => ({ img: ap(IMG_INSTRU[i]), nom: '★'.repeat(Math.max(1, Math.round((b.qualityMin + b.qualityMax) / 40))), note: b.name, v: b.price ? nbCourt(prixInstru(b)) + ' ' + symbole() : L('Gratuit', 'Free', 'Grátis', 'Gratis'), off: Temps.voix() || p().cash < prixInstru(b) || p().energy < 50, aide: () => Temps.voix() ? Guide.manque('voix') : p().energy < 50 ? Guide.manque('energie', 50) : Guide.manque('argent', prixInstru(b)), fn: () => { fermer(); startRecording(i, genreSon); } })),
            `<div class="puces">${Carriere.miens().map(g => `<button class="${g === genreSon ? 'is-on' : ''}" onclick="Monde.instrus('${g}')">${Sim.nomGenre(g)} ${Sim.donnees.famille(g) === Carriere.mode().oui ? '🔥' : ''}</button>`).join('')}<button onclick="Telephone.ouvrir('carriere','styles')">＋ 🎼</button><span>${Temps.voix() ? '🍯 ☀️' : '−50⚡'}</span></div>${Ensemble.bouton()}${Temps.voix() ? `<p class="aide">${L('Deux sons aujourd’hui, bravo ! Ta voix se repose jusqu’à demain.', 'Two songs today, well done! Your voice rests until tomorrow.', 'Duas músicas hoje, parabéns! Sua voz descansa até amanhã.', 'Zwei Songs heute, super! Deine Stimme ruht bis morgen.')}</p>` : ''}`);
    }
    function fSons() {
        const i = p().inventory, C = { Or: '🥇', Platine: '🏅', Diamant: '💎' };
        if (!i.songs.length && !i.released.length) return feuille('💿', '', [{ ic: '🎙️', nom: L('Enregistrer', 'Record', 'Gravar', 'Aufnehmen'), fn: fInstrus }]);
        const disque = s => `<span class="vinyle ${s.isAlbum ? 'album' : ''}">${s.quality}</span>`;
        feuille('💿', '', [...(Sim.etat().tuto === 'fini' ? [Distrib.tuile()] : []), ...i.songs.slice().sort((a, b) => b.quality - a.quality).map(s => ({ ic: disque(s), nom: proteger(s.name), v: `▶ ${L('Publier', 'Release', 'Lançar', 'Raus damit')}`, on: Distrib.reste() > 0, fn: () => { fermer(); releaseSong(s.id); } })),
            ...i.released.map(s => ({ ic: disque(s), nom: proteger(s.name), note: `▶ ${nbCourt(s.streams)} ${(s.certifications || []).map(c => C[c]).join('')}` }))]);
    }
    const IMG_MAT = { item_ringlight: 'projecteur', item_mic: 'micro', item_velo: 'velo', item_instrument: 'guitare', item_drip: 'sac', item_camera: 'camera', item_coach: 'casque', item_homestudio: 'ordinateur', item_cm: 'telephone', item_van: 'van', item_danseurs: 'petitescene', item_studio_pro: 'platine', item_fondation: 'piano' };
    const ICT = { fans_multiplier: '⭐', quality_boost: '🎵', energy_max: '⚡', xp_multiplier: '📈' };
    function fMateriel() {
        feuille('🎛️', '', window.SHOP_ITEMS.map(o => {
            const a = p().inventory.items.includes(o.id), prixO = convertPrice(o.price), etat = (p().itemConditions || {})[o.id] ?? 100, rep = Math.floor(prixO * .3 * (100 - etat) / 100);
            return { img: ap(IMG_MAT[o.id]), nom: o.name, note: `${ICT[o.type]} +${o.boost < 1 ? Math.round(o.boost * 100) + '%' : o.boost}`, on: a, jauge: a ? etat : undefined, v: !a ? nbCourt(prixO) + ' ' + symbole() : etat < 100 ? `🔧 ${nbCourt(rep)}` : '✓', off: a ? etat >= 100 || p().cash < rep : p().cash < prixO, fn: () => { if (a) repairItem(o.id, prixO); else buyItem(o.id); fMateriel(); } };
        }));
    }
    const IMG_SALLES = ['cafe', 'petitescene', 'immeuble1', 'scene', 'scene', 'avion', 'avion', 'avion'];
    function fSalles(tete) {
        const reste = MAX_CONCERTS - p().concertsThisYear;
        feuille('🎤', '🎫'.repeat(Math.max(0, reste)) || '0', [{ img: ap('van'), nom: L('Tournées', 'Tours', 'Turnês', 'Touren'), note: L('Ville après ville', 'City after city', 'Cidade por cidade', 'Stadt für Stadt'), v: '🗺️', on: !!Carriere.etat().tour, fn: () => Telephone.ouvrir('carriere', 'tournee') }].concat(window.CONCERT_VENUES.map((v, i) => {
            const c = Math.floor(convertPrice(v.cost) * remiseSalle()), m = [p().level < v.reqLevel ? `📈${v.reqLevel}` : '', p().fans < v.reqFans ? `⭐${nbCourt(v.reqFans)}` : '', p().inventory.released.length < v.reqSongs ? `🎵${v.reqSongs}` : ''].filter(Boolean);
            return { img: ap(IMG_SALLES[i]), nom: v.name, note: `👥 ${nbCourt(v.capacity)}`, v: m.length ? `🔒 ${m.join(' ')}` : `${nbCourt(c)} ${symbole()} −80⚡`, off: m.length || p().cash < c || !Temps.concertPossible() || p().energy < 80, aide: () => m.length || Temps.concertPossible() ? Guide.salle(v, i) : Monet.depannage('date') || Guide.manque(reste > 0 ? 'demain' : 'dates'), fn: () => { fermer(); bookConcert(v.id); } };
        })), typeof tete === 'string' ? tete : '');
    }
    const IC_ACT = { promo_playlist: ['casque'], radio: ['micro'], n3_tv: ['tele'], n3_clip: ['camera'], n3_caritatif: ['petitescene'], n4_feat: ['avion'], n4_doc: ['camera'], n5_label: ['trophee'], n5_tournee: ['van'], n2_live: ['telephone'], n2_ecole: ['guitare'] };
    function fPromo() {
        feuille('📣', '', Object.keys(IC_ACT).map(act).sort((a, b) => a.reqLevel - b.reqLevel).map(a => {
            const c = a.cash < 0 ? -convertPrice(-a.cash) : gainAct(a), f = p().level < a.reqLevel;
            return { img: ap(IC_ACT[a.id][0]), nom: a.title, note: [`🔥+${a.buzz}`, a.fans ? `⭐+${nbCourt(a.fans)}` : ''].join(' '), v: f ? `🔒 📈${a.reqLevel}` : Temps.dejaFait(a.id) ? '✓ ☀️' : `−${a.energy}⚡ ${c ? (c > 0 ? '+' : '−') + nbCourt(Math.abs(c)) + symbole() : ''}`, off: f || Temps.dejaFait(a.id) || p().energy < a.energy || p().cash < -c, aide: () => Temps.dejaFait(a.id) ? Guide.manque('demain') : f ? notify(`📈 ${a.reqLevel}`) : p().energy < a.energy ? Guide.manque('energie', a.energy) : Guide.manque('argent', -c), fn: () => { fermer(); activite(a.id); } };
        }));
    }
    function fChiffres() {
        const J = p(), S = (J.sponsors || []).map(s => s.weekly);
        feuille('📊', '', [{ img: ap('casque'), nom: nbCourt(J.streams), note: `▶ ${L('écoutes', 'streams', 'streams', 'Streams')}` }, { img: ap('platine'), nom: `${nbCourt(J.dernierRevenu || 0)} ${symbole()}`, note: '▶ / ' + L('jour', 'day', 'dia', 'Tag') }, { img: ap('tele'), nom: `${nbCourt(Sponsors.parJour())} ${symbole()}`, fn: Sponsors.fiche, note: '🤝 / ' + L('jour', 'day', 'dia', 'Tag') },
            ...window.SOCIAL_NETWORKS.map((n, i) => ({ img: ap(['telephone', 'camera', 'ordinateur', 'couronne'][i]), nom: nbCourt(J.fans * n.fanRatio), note: ['🎞️', '📷', '📺', '💌'][i] })), { img: ap('trophee'), nom: String(game.stats.concertsDone), note: '🎤' }]);
    }
    function fCarriere() {
        const s = Sim.etat(), E = Sim.donnees.ETAPES;
        feuille('🏆', Sim.nomEtape(), Sim.objectifs().map(o => { const v = Math.floor(o[1]()), ok = v >= o[2]; return { img: ap(o[3]), nom: ok ? '✓' : `${nbCourt(v)} / ${nbCourt(o[2])}`, note: o[0], jauge: o[2] ? v / o[2] * 100 : 100, on: ok }; }).concat([['💽', 'albums', L('Disques', 'Records', 'Discos', 'Platten')], ['🎼', 'styles', L('Styles', 'Styles', 'Estilos', 'Stile')], ['🤝', 'label', L('Label', 'Label', 'Gravadora', 'Label')], ['🚐', 'tournee', L('Tournées', 'Tours', 'Turnês', 'Touren')], ['📊', 'top', L('Top 10', 'Top 10', 'Top 10', 'Top 10')], ['🏆', 'prix', L('Trophées', 'Trophies', 'Troféus', 'Trophäen')]].map(([ic, k, nom]) => ({ ic, nom, v: '👉', fn: () => Telephone.ouvrir('carriere', k) }))),
            `<div class="etapes">${E.map((e, i) => `<i class="${i < s.etape ? 'ok' : i === s.etape ? 'ici' : ''}" title="${L(...e[0])}">${i < s.etape ? '✓' : i + 1}</i>`).join('')}</div>`);
    }
    function fTalents() {
        const N = { flow: ['casque', '🎵'], lyrics: ['micro', '✍️'], charisme: ['couronne', '▶'], biz: ['montre', '💰'] };
        feuille('✨', String(p().perkPoints), Object.keys(PERKS_TREE).map(k => { const n = p().skills[k], c = PERKS_TREE[k].cost[n]; return { img: ap(N[k][0]), nom: uiStr(NOMS_TALENTS[k] + 'Name'), note: `${N[k][1]} +`, jauge: n * 25, v: c ? `✨${c}` : 'MAX', off: !c || p().perkPoints < c, fn: () => { upgradePerk(k); fTalents(); } }; }));
    }
    function fReglages() {
        feuille('☰', '', [{ ic: isMusicPlaying ? '🔊' : '🔇', nom: L('Musique', 'Music', 'Música', 'Musik'), fn: () => { toggleMusic(); fReglages(); } }, { ic: '💾', nom: L('Sauver', 'Save', 'Salvar', 'Speichern'), fn: saveGame }, { ic: '📸', nom: L('Ma carte', 'My card', 'Cartão', 'Karte'), fn: () => { fermer(); showShareCardMenu(); } },
            { ic: '🌍', nom: L('Pays', 'Country', 'País', 'Land'), fn: changerPays }, { ic: '🗣️', nom: L('Langue', 'Language', 'Idioma', 'Sprache'), fn: Langues.changer }, { ic: '📜', nom: L('Crédits', 'Credits', 'Créditos', 'Credits'), fn: () => { fermer(); openMenu('credits'); } }, { ic: '🗑️', nom: L('Recommencer', 'Start over', 'Recomeçar', 'Neu anfangen'), fn: () => $('reset-overlay').classList.remove('hidden') }, ...Compte.reglage(), ...Parcours.reglage(), ...Monet.reglages()]);
    }

    // ───────── BATTLE ─────────
    // Le public montre ce qu'il veut, puis se cache. À toi de t'en souvenir et de choisir.
    const STYLES = ['🔥', '😂', '❤️', '💃'];
    const choisirRival = () => Clash.choisir();
    async function battle(t) {
        if (p().clashDoneThisWeek || cinema) return;
        if (p().energy < 30) return Guide.manque('energie', 30);
        if (!Stage3D.canPlay()) return executeFinalClash(t);
        cinema = true;
        fermer();
        const F = foule(6).map(f => Object.assign(f, { z: f.z - .6, x: f.x * .82 }));
        Stage3D.spectacle('battle', [...F, { id: 'rival', spec: specRival(t), x: 1.6, z: -1.6, ry: -20 }], [-1.6, -1.6, 20]);
        const z = $('battle');
        $('b-moi').textContent = p().name; $('b-lui').textContent = t.name;
        z.classList.add('show');
        await Promise.race([Stage3D.pret(), attendre(8000)]);
        // On se chambre avant de commencer
        $('b-choix').innerHTML = '<b>🎤</b>';
        bulle(Stage3D.acteur('rival'), t.ami !== undefined ? Clash.plainte() : Clash.pique(), 2300); Stage3D.geste(Stage3D.acteur('rival'), 'micro', 2);
        await attendre(2400);
        bulle(Stage3D.moi(), Clash.pique(), 2300); Stage3D.geste(Stage3D.moi(), 'micro', 2);
        await attendre(2400);
        let moi = 0, lui = 0;
        const jauge = () => { $('b-jauge').style.width = (moi + lui ? moi / (moi + lui) * 100 : 50) + '%'; };
        jauge();
        for (let m = 0; m < 3; m++) {
            const veut = au(STYLES), avis = F.map((_, i) => i < 3 ? veut : au(STYLES)).sort(() => Math.random() - .5);
            $('b-manche').innerHTML = [0, 1, 2].map(i => `<i class="${i < m ? 'ok' : i === m ? 'ici' : ''}"></i>`).join('');
            $('b-choix').innerHTML = '<b>👀</b>';
            await attendre(500);
            F.forEach((f, i) => bulle(Stage3D.acteur(f.id), avis[i], (1600 - m * 250) * (1 - Math.min(.45, t.power * .045))));
            const compte = s => avis.filter(x => x === s).length;
            await attendre(1650 - m * 250);
            const choix = await new Promise(ok => {
                $('b-choix').innerHTML = '';
                STYLES.forEach(s => { const e = document.createElement('button'); e.textContent = s; e.setAttribute('aria-label', s); e.onclick = () => ok(s); $('b-choix').appendChild(e); });
            });
            $('b-choix').innerHTML = `<b>${choix}</b>`;
            const J = Stage3D.moi(), A = Stage3D.acteur('rival'), max = Math.max(...STYLES.map(compte)), juste = compte(choix) === max;
            if (choix === '💃') { J.style = 'afro'; Stage3D.danser(J, 1.9); } else Stage3D.geste(J, 'micro', 2);
            bulle(J, choix, 1500);
            await attendre(1100);
            moi += (juste ? 34 : 10 + compte(choix) * 4) + Sim.etat().talents.scene * .08 + Math.random() * 6;
            F.forEach(f => bulle(Stage3D.acteur(f.id), juste ? au(['👏', '🙌', '😍']) : au(['😐', '🙂']), 900));
            jauge();
            await attendre(900);
            Stage3D.geste(A, au(['micro', 'afro', 'fete']), 1.6); bulle(A, au(STYLES), 1200);
            await attendre(1200);
            lui += 17 + t.power * 1.7 + Math.random() * 8;
            jauge();
            await attendre(500);
        }
        const gagne = moi > lui;
        Stage3D.danser(gagne ? Stage3D.moi() : Stage3D.acteur('rival'), 2.5);
        $('b-choix').innerHTML = `<b>${gagne ? '🏆' : '🤝'}</b>`;
        if (gagne) triggerConfetti();
        await attendre(1800);
        z.classList.remove('show');
        Stage3D.spectacle(null);
        cinema = false;
        executeFinalClash(t, gagne);
    }

    // ───────── LE RYTHME ─────────
    // Un cercle se referme sur la cible : touche au bon moment. Rend une note de 0 à 1.
    let son = null;
    function battement(fort) {
        if (!isMusicPlaying) return;
        try {
            son = son || new AudioContext();
            const o = son.createOscillator(), g = son.createGain(), t = son.currentTime;
            o.frequency.setValueAtTime(fort ? 190 : 120, t); o.frequency.exponentialRampToValueAtTime(45, t + .16);
            g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .2);
            o.connect(g).connect(son.destination); o.start(t); o.stop(t + .21);
        } catch (e) { /* pas de son : le jeu continue */ }
    }
    async function rythme(n, auCoup) {
        if (!Stage3D.canPlay()) return .5;
        const z = $('rythme'), anneau = $('r-anneau'), note = $('r-note'), points = $('r-points');
        points.innerHTML = Array.from({ length: n }, () => '<i></i>').join('');
        note.textContent = '👆'; z.classList.add('show');
        await attendre(500);
        let total = 0;
        for (let i = 0; i < n; i++) {
            const duree = 1050 - Math.min(400, i * 60);
            const v = await new Promise(ok => {
                const t0 = performance.now(); let fini = false;
                const clore = q => { if (fini) return; fini = true; clearInterval(h); z.onpointerdown = null; ok(q); };
                const pas = () => { const k = (performance.now() - t0) / duree; anneau.style.transform = `scale(${Math.max(.6, 2.6 - k * 1.6)})`; if (k > 1.28) clore(0); };
                const h = setInterval(pas, 16);
                z.onpointerdown = () => { const e = Math.abs(performance.now() - t0 - duree); clore(e < 95 ? 1 : e < 210 ? .6 : 0); };
            });
            total += v; battement(v === 1);
            points.children[i].className = v === 1 ? 'top' : v ? 'bon' : 'rate';
            note.textContent = v === 1 ? '🤩' : v ? '🙂' : '😬';
            const m = Stage3D.moi(); if (m) Stage3D.geste(m, v === 1 && i % 3 === 2 ? 'fete' : 'micro', 1.6);
            if (auCoup) auCoup(v);
            await attendre(170);
        }
        await attendre(350);
        z.classList.remove('show');
        return total / n;
    }

    // ───────── PREMIERS PAS ─────────
    // Un doigt montre où toucher. Chaque étape se valide en la faisant, pas en lisant.
    // Les étapes sont dans parcours.js
    let veille = 0, montre = '';
    function tuto() {
        const s = Sim.etat();
        clearInterval(veille); veille = 0;
        if (!s.profil || s.tuto === 'fini') return Parcours.ecran(), $('tuto').classList.remove('show');
        if (s.tuto === undefined && (s.tours > 0 || p().inventory.released.length)) { s.tuto = 'fini'; return; }
        s.tuto = s.tuto || 0;
        suivreTuto(); veille = setInterval(suivreTuto, 250);
    }
    function suivreTuto() {
        const s = Sim.etat(), z = $('tuto');
        const libre = !cinema && !modaleOuverte && $('onboarding-overlay').classList.contains('hidden') && $('createur').classList.contains('hidden') && $('genre-screen').classList.contains('hidden') && $('lyrics-overlay').classList.contains('hidden') && !$('rythme').classList.contains('show') && !enCours;
        while (s.tuto < Parcours.ETAPES.length && libre && Parcours.ETAPES[s.tuto][4]()) {
            s.tuto++; montre = ''; fermer();
            if (s.tuto === Parcours.ETAPES.length) { clearInterval(veille); s.tuto = 'fini'; z.classList.remove('show'); triggerConfetti(); faire({ b: { moral: 20 } }); p().cash += convertPrice(20000); s.pieces = (s.pieces || 0) + 20; updateUI(); sauver(); Parcours.fini(); return notify(`🎁 +${prix(20000)} +🪙 20`, 'success'); }
            bulle(Stage3D.moi(), '✅', 1000); sauver();
        }
        // Ta tante explique d'abord, le doigt montre ensuite
        const ecoute = libre && Parcours.etape(s.tuto);
        z.classList.remove('sans'); z.classList.toggle('show', libre && !ecoute);
        if (!libre || ecoute) return;
        const [lieu, act, ic, txt] = Parcours.ETAPES[s.tuto], cle = s.tuto + '';
        // Dernière étape : le soleil se couche
        if (act === 'dormir' && !Temps.nuit()) { game.world.min = 800; Temps.afficher(); }
        if (z.dataset.e !== cle) { z.dataset.e = cle; $('tuto-ic').textContent = ic; $('tuto-txt').textContent = L(...txt); $('tuto-no').innerHTML = Parcours.ETAPES.map((_, i) => `<i class="${i < s.tuto ? 'ok' : i === s.tuto ? 'ici' : ''}"></i>`).join(''); }
        poserDoigt(lieu, act, cle);
    }
    // Suit une seule consigne, demandée depuis l'objectif ou le guide
    let cible = null, piste = 0;
    function guider(lieu, act) {
        fermer();
        if (Sim.etat().tuto !== 'fini' && veille) return;
        cible = { lieu, act, t: Date.now(), cle: 'g' + Date.now() };
        clearInterval(piste); piste = setInterval(suivrePiste, 200); suivrePiste();
    }
    function suivrePiste() {
        const z = $('tuto'), ouvert = $('roue').classList.contains('show') || $('feuille').classList.contains('show');
        if (ouvert || enCours || cinema || modaleOuverte || Date.now() - cible.t > 20000 || (cible.tours !== undefined && cible.tours !== Sim.etat().tours)) { clearInterval(piste); piste = 0; z.classList.remove('show', 'sans'); return; }
        cible.tours = Sim.etat().tours;
        z.classList.add('show', 'sans');
        poserDoigt(cible.lieu, cible.act, cible.cle);
    }
    function poserDoigt(lieu, act, cle) {
        const doigt = $('doigt');
        // Où poser le doigt : le bouton du lieu, puis l'objet, puis le premier choix
        let e = null;
        if ($('roue').classList.contains('show')) e = document.querySelector('#roue .part:not(:disabled)');
        else if ($('feuille').classList.contains('show')) e = document.querySelector('#feuille .tuile:not([aria-disabled])');
        else if (!lieu) e = $('btn-jour');
        else if (lieu === 'sdb' && Stage3D.lieu() === 'maison') { const r = Stage3D.reperes().find(x => x.act === 'sdb'); e = r && r.el; if (r && montre !== cle + 'p') { montre = cle + 'p'; Stage3D.montrer(r); } }
        else if (Stage3D.lieu() !== lieu) e = lieu === 'sdb' ? $('nav-vie') : lieu === 'maison' ? $('nav-vie') : lieu === 'studio' ? $('nav-studio') : lieu === 'salle' ? $('nav-biz') : document.querySelector('.app-container').dataset.lieu === 'dedans' ? $('nav-home') : document.querySelector(`#lieux [data-ou=${lieu}]`);
        else {
            const r = Stage3D.reperes().find(x => x.act === act); e = r && r.el;
            if (r && montre !== cle) { montre = cle; Stage3D.montrer(r); }
        }
        const b = e && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect(), h = document.querySelector('.app-container').getBoundingClientRect();
        doigt.style.display = b && b.width ? 'block' : 'none';
        if (b) doigt.style.transform = `translate(${b.left - h.left + b.width / 2}px,${b.top - h.top + b.height * .62}px)`;
    }

    // ───────── DÉPLACEMENTS ─────────
    const DEHORS = [['rue', 'maison'], ['ville', 'immeuble2'], ['parc', 'fontaine'], ['plage', 'parasol'], ['marche', 'foodtruck']];
    function aller(l) {
        fermer();
        if (l !== 'maison') Sim.etat().fete = false;
        if (window.closeAllMenus) closeAllMenus();
        const NAV = { maison: 'nav-vie', sdb: 'nav-vie', studio: 'nav-studio', salle: 'nav-biz' };
        setActiveNav(NAV[l] || 'nav-home');
        document.querySelector('.app-container').dataset.lieu = NAV[l] ? 'dedans' : 'dehors';
        document.querySelectorAll('#lieux button').forEach(b => b.classList.toggle('is-on', b.dataset.ou === (EN_VILLE.includes(l) || l === 'gala' ? 'ville' : ['quartier', 'chez', 'jardin'].includes(l) ? 'rue' : l)));
        Stage3D.aller(l); Decor.annoncer(l); Parcours.arrivee(l);
    }
    const bouton = l => l === 'ville' && Stage3D.lieu() === 'ville' ? fPlan() : aller(l);
    function installer() {
        $('lieux').innerHTML = DEHORS.map(([l, i]) => `<button data-ou="${l}" onclick="Monde.bouton('${l}')" aria-label="${l}"><img src="${ap(i)}" alt=""></button>`).join('');
        peindre($('lieux'));
        aller('rue');
        tuto();
    }
    function passerTuto() { Parcours.taire(); Sim.etat().tuto = 'fini'; sauver(); tuto(); }
    function moisSuivant() {
        const s = Sim.etat();
        contacts().forEach(c => { c.vu = 0; c.tel = 0; c.tendre = 0;
            // Un bon ami qu'on oublie cinq jours finit par bouder
            if (c.ami >= 40 && s.tours - (c.semaine ?? s.tours) >= 5 && Math.random() < .3) { c.fache = 1; c.semaine = s.tours; } if (c.ami > 0 && c.ami < 80) c.ami = Math.max(1, c.ami - 1); });
        Object.assign(s, { faits: {}, soins: {}, sieste: 0, tele: 0, selfies: 0, dansesSem: 0, fansVus: [], caresse: {}, joue: 0, courrier: 0, invite: -1, avec: -1, rdv: 0, noce: 0, fete: false, duoMois: Ensemble.invites().length ? 1 : 0 }); Ensemble.matin(); Magasin.matin(); Batterie.matin(); Beaute.matin();
        contacts().forEach(c => { c.envie = Math.random() < .3 ? au(Object.keys(ENVIES)) : ''; });
        Object.values(p().relations).forEach(r => { r.vu = 0; r.tel = 0; });
        p().bravo = false;
        Clash.matin();
    }
    // Anneaux des besoins, en haut de l'écran
    function besoins() {
        const b = B();
        $('stat-pieces').textContent = Sim.etat().pieces || 0;
        Guide.afficher();
        $('besoins').innerHTML = Sim.donnees.BESOINS.map(([k, c]) => `<i role="button" tabindex="0" aria-label="${k}" onclick="Guide.besoin('${k}')" class="${b[k] < 20 ? 'bas' : ''}" style="--v:${Math.round(b[k])};--c:${b[k] < 20 ? '#D7263D' : c}"><b>${NOMS_BESOINS[k]}</b></i>`).join('');
    }
    const TITRES = [
        ['Nuit dorée', 'Sous la pluie', 'Sans bagage', 'Le grand saut', 'Mon quartier', 'Encore demain', 'Mille feux', 'Rêve debout', 'Dernier bus', 'Soleil levant', 'Tout recommencer', 'Balcon bleu', 'Plus haut', 'Ta voix', 'Minuit passé', 'Le bon moment'],
        ['Golden Night', 'Rainy Bus', 'No Luggage', 'Big Leap', 'My Street', 'One More Day', 'Thousand Lights', 'Daydreamer', 'Last Train', 'Sunrise', 'Start Again', 'Blue Balcony', 'Higher', 'Your Voice', 'Past Midnight', 'Right Time'],
        ['Noite dourada', 'Na chuva', 'Sem bagagem', 'Grande salto', 'Meu bairro', 'Mais um dia', 'Mil luzes', 'Sonho acordado', 'Último ônibus', 'Sol nascente', 'De novo', 'Varanda azul', 'Mais alto', 'Sua voz', 'Depois da meia-noite', 'Hora certa'],
        ['Goldene Nacht', 'Im Regen', 'Ohne Gepäck', 'Großer Sprung', 'Mein Viertel', 'Noch ein Tag', 'Tausend Lichter', 'Tagtraum', 'Letzter Bus', 'Sonnenaufgang', 'Von vorn', 'Blauer Balkon', 'Höher', 'Deine Stimme', 'Nach Mitternacht', 'Der richtige Moment']
    ];
    function titreAuto() {
        const l = window.T(TITRES), pris = [...p().inventory.songs, ...p().inventory.released].map(s => s.name), libres = l.filter(t => !pris.includes(t));
        if (libres.length) return au(libres);
        let n = 2; const t = au(l); while (pris.includes(`${t} ${n}`)) n++;
        return `${t} ${n}`;
    }

    // Le visage de chaque contact du téléphone
    const specDe = q => /^g\d/.test(q) ? specContact(+q.slice(1)) : q === 'fam' ? specFamille() : q === 'amour' ? specAmour() : q === 'manager' ? habit(14, 'm') : specRival({ name: q.slice(2) });
    window.Monde = { sorties: fDestinations, MEMES, sexe, base: () => window.PROVISOIRES[Sim.etat().profil] || window.PROVISOIRES.nouchi, animaux: fAnimaux, aAnimal, faire, aDeux, titres: () => window.T(TITRES), seul, approcher, lacher, dialogue, VIDE, specDe, specRival, portraits, bouton, plan: fPlan, feuille, roue, prix, ap, act, guider, salles: fSalles, majPortrait, gens, toucher, fermer, habiller, aller, installer, moisSuivant, besoins, battle, rythme, choisirRival, foule, titreAuto, bulle, flotte, objets: fObjets, habits: fHabits, passerTuto, nuit, occupe: () => enCours, tuto, instrus: fInstrus, sons: fSons, amis: fAmis, carriere: fCarriere, talents: fTalents, reglages: fReglages, contacts, TOUCHE, simple, logements: fLogements, partie: choisirPartie, peindre };
})();
