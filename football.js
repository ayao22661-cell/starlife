/**
 * STARLIFE — Le football, en 3D
 * Un vrai match à quatre contre quatre, une coupe en trois tours et les tirs au but.
 * Tes amis jouent avec toi ; en face, les artistes de l'autre pays.
 */
window.REGLAGES_FOOT = {
    duree: 90,                 // secondes pour un match (affichées en minutes)
    energie: 10, energieTirs: 4,
    parJour: 3,                // matchs qui rapportent, par jour
    niveauMax: 6
};

(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), R = window.REGLAGES_FOOT, X = window.Telephone;
    const S = () => Sim.etat(), p = () => game.player, au = l => l[Math.floor(Math.random() * l.length)], borne = (v, a, b) => Math.max(a, Math.min(b, v));
    const ici = () => window.PAYS_ACTIF, pays = id => window.PAYS.find(x => x.id === id), MOI = '#FFB81C';
    // Nous en jaune ; eux dans la couleur de leur pays, sauf si elle ressemble à la nôtre
    const maillot = x => { const [r, v, b] = [1, 3, 5].map(i => parseInt(x.color.slice(i, i + 2), 16)); return (r > 170 && v > 90) || r + v + b > 600 || (v > r && v > b) ? '#1767B3' : x.color; };
    const equiper = (spec, haut) => Object.assign({}, spec, { m: 'homme4', haut, porte: [] });
    const attendre = ms => new Promise(ok => setTimeout(ok, ms));

    // ───────── LA COUPE ─────────
    const TOURS = () => [L('Quart de finale', 'Quarter-final', 'Quartas', 'Viertelfinale'), L('Demi-finale', 'Semi-final', 'Semifinal', 'Halbfinale'), L('Finale', 'Final', 'Final', 'Finale')];
    function coupe() {
        const s = S(); if (!s.coupe) s.coupe = { niv: 0, tour: 0, l: [], gagnees: 0 };
        if (!s.coupe.l.length) { s.coupe.l = window.PAYS.filter(x => x.id !== ici().id).map(x => x.id).sort(() => Math.random() - .5).slice(0, 3); s.coupe.tour = 0; }
        return s.coupe;
    }
    X.ECRANS.football = () => {
        const c = coupe(), a = pays(c.l[c.tour]), jeu = S().foot || {};
        X.ecran(`⚽ ${L('Football', 'Football', 'Futebol', 'Fußball')}`, `<div class="ft-coupe"><b>🏆 ${L('Coupe des Stars', 'Stars Cup', 'Copa das Estrelas', 'Star-Pokal')}${c.gagnees ? ` ×${c.gagnees}` : ''}</b>
            <div class="ft-tours">${c.l.map((id, i) => `<span class="${i < c.tour ? 'ok' : i === c.tour ? 'is-on' : ''}"><i>${i < c.tour ? '✅' : pays(id).flag}</i><small>${TOURS()[i]}</small></span>`).join('')}<span><i>🏆</i><small>🪙 +10</small></span></div>
            <p>${ici().flag} <em>${L('contre', 'vs', 'contra', 'gegen')}</em> ${a.flag} ${a.name}<small>${'🔥'.repeat(1 + Math.min(5, c.niv + c.tour))}</small></p>
            <button class="btn large" onclick="Foot.match('coupe')">▶ ${L('Jouer', 'Play', 'Jogar', 'Spielen')} · −${R.energie}⚡</button></div>
            <div class="t-jeux"><button style="background:#12804F" onclick="Foot.match('amical')"><i>🤝</i><b>${L('Match amical', 'Friendly', 'Amistoso', 'Freundschaftsspiel')}</b><small>−${R.energie}⚡</small></button>
            <button style="background:#1767B3" onclick="Foot.tirs()"><i>🥅</i><b>${L('Tirs au but', 'Penalties', 'Pênaltis', 'Elfmeter')}</b><small>−${R.energieTirs}⚡</small></button>
            <button style="background:#C2541B" onclick="Jeux.presenter('jongles')"><i>🤹</i><b>${L('Jongles', 'Juggling', 'Embaixadinhas', 'Jonglieren')}</b><small>🏆 ${X.T().records.jongles || 0}</small></button>
            <button style="background:#8A5BD6" onclick="Foot.aide()"><i>❓</i><b>${L('Comment jouer', 'How to play', 'Como jogar', 'So geht’s')}</b><small>👆</small></button></div>
            <p class="t-tend">${L('Victoires', 'Wins', 'Vitórias', 'Siege')} ${jeu.v || 0} · ${L('Buts', 'Goals', 'Gols', 'Tore')} ${jeu.b || 0}</p>`);
    };
    X.ECRANS.footaide = () => X.ecran(`❓ ${L('Comment jouer', 'How to play', 'Como jogar', 'So geht’s')}`, `<div class="t-liste ft-aide">${[
        ['🕹️', L('Glisse ton doigt à gauche pour courir', 'Drag on the left to run', 'Arraste à esquerda para correr', 'Links wischen zum Laufen')], ['👟', L('Passe : vers l’ami que tu vises', 'Pass: to the friend you aim at', 'Passe: para quem você mira', 'Pass: zum Freund, auf den du zielst')],
        ['⚽', L('Tir : vise un coin avec le doigt gauche', 'Shoot: aim at a corner with your left finger', 'Chute: mire o canto com o dedo esquerdo', 'Schuss: ziel mit links in eine Ecke')], ['🛡️', L('Sans le ballon, colle l’adversaire pour le prendre', 'Without the ball, stick to the rival to win it', 'Sem a bola, cole no rival para roubar', 'Ohne Ball: bleib am Gegner dran')],
        ['💪', L('Plus ta forme est haute, plus tu cours vite', 'The fitter you are, the faster you run', 'Quanto mais forma, mais rápido', 'Je fitter, desto schneller')], ['⌨️', L('Ordinateur : flèches, X passe, espace tir', 'Computer: arrows, X pass, space shoot', 'Computador: setas, X passe, espaço chute', 'Computer: Pfeile, X Pass, Leertaste Schuss')]
    ].map(([i, t]) => `<div><i>${i}</i><span>${t}</span></div>`).join('')}</div>`);

    // ───────── LES ÉQUIPES ─────────
    function amis(n) { const c = Monde.contacts(); return c.map((x, i) => i).sort((a, b) => c[b].ami - c[a].ami).slice(0, n).map(i => ({ q: 'g' + i, n: c[i].n, spec: equiper(Reseau.spec('g' + i), MOI) })); }
    const eux = x => x.rivaux.slice().sort(() => Math.random() - .5).slice(0, 4).map(n => ({ n, spec: equiper(Reseau.spec('r:' + n), maillot(x)) }));
    const moi = () => ({ moi: 1, n: p().name, spec: window.PERSONNAGES_3D[S().profil] ? window.specJoueur(S().profil) : equiper(window.specJoueur(S().profil), MOI) });

    // ───────── LE DÉCOR DU STADE ─────────
    function toileTexte(THREE, l, h, dessin) { const c = document.createElement('canvas'); c.width = l; c.height = h; dessin(c.getContext('2d'), l, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
    function pelouse(A, l, lon, but) {
        const { THREE } = A, K = 32, W = (l + 6) * K, H = (lon + 8) * K;
        const t = toileTexte(THREE, W, H, x => {
            for (let i = 0; i < H / 64; i++) { x.fillStyle = i % 2 ? '#2F8C45' : '#38994F'; x.fillRect(0, i * 64, W, 64); }
            x.strokeStyle = '#F4FBF4'; x.lineWidth = 4; const X0 = 3 * K, Y0 = 4 * K, w = l * K, h = lon * K; x.strokeRect(X0, Y0, w, h);
            if (but) { x.beginPath(); x.moveTo(X0, H / 2); x.lineTo(X0 + w, H / 2); x.stroke(); x.beginPath(); x.arc(W / 2, H / 2, 2.6 * K, 0, 7); x.stroke(); }
            [Y0, Y0 + h - 4 * K].forEach(y => x.strokeRect(W / 2 - 5 * K, y, 10 * K, 4 * K));
        });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(l + 6, lon + 8), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; A.mettre(m);
        const large = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: '#8CA79A', roughness: 1 })); large.rotation.x = -Math.PI / 2; large.position.y = -.03; A.mettre(large);
    }
    function panneaux(A, places) {
        const { THREE } = A, t = toileTexte(THREE, 1024, 96, (x, w, h) => { x.fillStyle = '#10242B'; x.fillRect(0, 0, w, h); x.font = '600 58px Fredoka, sans-serif'; x.textBaseline = 'middle'; [['STARLIFE', '#FFB81C'], ['★ VIBZ ★', '#FF7BD0'], [ici().city.toUpperCase(), '#7BE8FF']].forEach(([m, c], i) => { x.fillStyle = c; x.fillText(m, 30 + i * 340, h / 2, 310); }); });
        places.forEach(([x, z, l, ry]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, .8, .12), new THREE.MeshBasicMaterial({ map: t })); m.position.set(x, .4, z); m.rotation.y = ry; A.mettre(m); });
    }
    // Les supporters : trois passes de dessin pour tout le monde. Ils sautent quand ça chauffe.
    function supporters(A, places) {
        const { THREE } = A, n = places.length, o = new THREE.Object3D(), c = new THREE.Color(), g = new THREE.Group(), M = () => new THREE.MeshLambertMaterial();
        const corps = new THREE.InstancedMesh(new THREE.CylinderGeometry(.24, .2, .8, 6).translate(0, .4, 0), M(), n), tetes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.18, 1).translate(0, .98, 0), M(), n), chev = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 7, 4, 0, 7, 0, 1.5).translate(0, 1.02, 0), M(), n);
        places.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.updateMatrix(); [corps, tetes, chev].forEach(m => m.setMatrixAt(i, o.matrix)); corps.setColorAt(i, c.set(au(['#FFB81C', '#F77F00', '#FFFFFF', '#1B7FDB', '#E2457A', '#18A66A', '#8A5BD6']))); tetes.setColorAt(i, c.set(au(['#5B3A29', '#8A5A3B', '#C98F66', '#F1C7A5']))); chev.setColorAt(i, c.set(au(['#17110D', '#2A1B12', '#6B4423']))); });
        [corps, tetes, chev].forEach(m => { m.frustumCulled = false; g.add(m); }); A.mettre(g);
        let joie = 0; return { hourra: () => { joie = 1; }, pas: (dt, t) => { joie = Math.max(0, joie - dt * .4); g.position.y = Math.abs(Math.sin(t * (4 + joie * 5))) * (.04 + joie * .28); } };
    }
    function gradins(A, x, z0, z1, rangs) {
        const { THREE } = A, l = [], s = Math.sign(x);
        for (let r = 0; r < rangs; r++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, .5 + r * .5, z1 - z0), new THREE.MeshStandardMaterial({ color: r % 2 ? '#C9D6DA' : '#B4C5CB' })); b.position.set(x + s * r, (.5 + r * .5) / 2, (z0 + z1) / 2); A.mettre(b); for (let z = z0 + .4; z < z1; z += .72) if (Math.random() < .86) l.push([x + s * r, .5 + r * .5, z + Math.random() * .2]); }
        return l;
    }
    async function ballon(A) { const g = await A.poser('ballon', { h: .34 }), b = new A.THREE.Group(); g.position.set(0, -.17, 0); b.add(g); A.S.add(b); return b; }
    // Le but téléchargé, à la bonne taille. Renvoie sa demi-largeur et sa hauteur.
    async function cage(A, z, face, larg) {
        const g = await A.poser('but', { h: 2.3, x: 0, z, ry: face }); g.updateMatrixWorld(true);
        const { THREE } = A; let b = new THREE.Box3().setFromObject(g), t = b.getSize(new THREE.Vector3());
        g.scale.x *= larg / t.x; g.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(g); t = b.getSize(new THREE.Vector3());
        // La ligne de but passe par l'ouverture, le filet part vers l'arrière
        g.position.z = z + (Math.abs(face) > 90 ? 1 : -1) * t.z / 2;
        return t;
    }
    // Un écran à part : le bouton retour, en plein match, ramène au menu du football
    let entre = false; X.ECRANS.footjeu = () => { if (!entre) setTimeout(() => X.va('football'), 0); };
    const ecranJeu = (titre, plus = '') => { entre = true; X.va('footjeu'); entre = false; X.ecran(titre, `<div class="ft-jeu"><canvas id="ft-toile"></canvas><b id="ft-mot">⚽</b>${plus}</div>`, 'jeu salle foot'); return $('ft-toile'); };
    const mot = (t, ms = 1500) => { const e = $('ft-mot'); if (!e) return; e.innerHTML = t; e.classList.remove('va'); void e.offsetWidth; e.classList.add('va'); clearTimeout(mot.f); mot.f = setTimeout(() => { if (e.isConnected) e.classList.remove('va'); }, ms); };
    const sifflet = n => { for (let i = 0; i < n; i++) { X.son(2100, .18, i * .24); X.son(2230, .18, i * .24 + .02); } };
    const clameur = () => [392, 523, 659, 784, 1047].forEach((f, i) => X.son(f, .3, i * .09));

    // ───────── LE MATCH ─────────
    let occupe = false;
    async function match(type) {
        if (occupe) return;
        if (!Stage3D.canPlay()) return notify('3D ✕');
        const c = coupe(), adv = type === 'coupe' ? pays(c.l[c.tour]) : au(window.PAYS.filter(x => x.id !== ici().id));
        const niv = type === 'coupe' ? Math.min(R.niveauMax, c.niv + c.tour) : Math.min(R.niveauMax, Math.floor((S().foot || {}).v / 4) || 0);
        if (!X.depenser(R.energie)) return;
        occupe = true;
        try {
            const r = await jouer(adv, niv);
            if (!r) return;
            let gagne = r.nous > r.eux, tab = null;
            if (r.nous === r.eux && type === 'coupe') { tab = await serie(adv, niv, true); if (!tab) return; gagne = tab.nous > tab.eux; }
            resultat(type, adv, r, tab, gagne);
        } catch (e) { console.warn('[Foot]', e); X.va('football'); } finally { occupe = false; }
    }

    async function jouer(adv, niv) {
        X.va('football');
        const toile = ecranJeu(`${ici().flag} <b id="ft-score">0 – 0</b> ${adv.flag} <small id="ft-temps">0’</small>`, `<div id="ft-manette"><i></i></div><div class="ft-boutons"><button id="ft-passe" aria-label="${L('Passe', 'Pass', 'Passe', 'Pass')}">👟<small>${L('Passe', 'Pass', 'Passe', 'Pass')}</small></button><button id="ft-tir" aria-label="${L('Tir', 'Shoot', 'Chute', 'Schuss')}">⚽<small>${L('Tir', 'Shoot', 'Chute', 'Schuss')}</small></button></div>`);
        const A = Stage3D.arene(toile); if (!A) return null;
        let finir; const attente = new Promise(ok => { finir = ok; });
        const touches = {}, clavier = e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, bas = e.type === 'keydown'; if (/^Arrow|^[ x]$/.test(k)) { e.preventDefault(); if (bas && !e.repeat) { if (k === 'x') passe(); if (k === ' ') tir(); } touches[k] = bas; } };
        const ranger = () => { A.fin(); document.removeEventListener('keydown', clavier); document.removeEventListener('keyup', clavier); };
        X.enJeu(true, () => { ranger(); finir(null); });
        mot(`${ici().flag} – ${adv.flag}`, 6000);
        const { THREE, cam } = A, W = 8.5, LZ = 13.5;
        pelouse(A, W * 2, LZ * 2, true);
        panneaux(A, [[-W - 1.6, 0, 26, Math.PI / 2], [W + 1.6, 0, 26, -Math.PI / 2], [-6.4, -LZ - 1.9, 7, 0], [6.4, -LZ - 1.9, 7, 0]]);
        const fond = []; [-1, 1].forEach(s => { for (let r = 0; r < 5; r++) { const b = new THREE.Mesh(new THREE.BoxGeometry(19, .6 + r * .6, 1), new THREE.MeshStandardMaterial({ color: r % 2 ? '#C9D6DA' : '#B4C5CB' })); b.position.set(0, (.6 + r * .6) / 2, s * (LZ + 4 + r)); A.mettre(b); for (let x = -9; x < 9.2; x += .74) if (Math.random() < .86) fond.push([x + Math.random() * .2, .6 + r * .6, s * (LZ + 4 + r)]); } });
        const fans = supporters(A, [...fond, ...gradins(A, -W - 2.8, -14, 14, 4), ...gradins(A, W + 2.8, -14, 14, 4)]);
        const noms = amis(3), rivaux = eux(adv);
        const [balle, taille] = await Promise.all([ballon(A), cage(A, -LZ, 0, 4.2), cage(A, LZ, 180, 4.2)]);
        const GW = taille.x / 2 - .12, GH = taille.y - .1;
        // Place de base : [x, z] pour notre camp, en miroir pour l'autre
        const PL = [[0, 3.4], [-4, 6.6], [4, 6.6], [0, LZ - .7]], J = [];
        await Promise.all([[moi(), ...noms], rivaux].flatMap((eq, e) => eq.map(async (q, i) => {
            const a = await A.acteur(q.spec), s = e ? -1 : 1, j = { a, e, i, n: q.n, moi: q.moi, g: i === 3, bx: PL[i][0] * s, bz: PL[i][1] * s, x: 0, z: 0, vx: 0, vz: 0, dx: 0, dz: -s, cool: 0, ruse: Math.random() * 9, geste: '' };
            const rond = new THREE.Mesh(new THREE.RingGeometry(.36, .46, 24), new THREE.MeshBasicMaterial({ color: e ? maillot(adv) : MOI, transparent: true, opacity: .85 })); rond.rotation.x = -Math.PI / 2; rond.position.y = .03; A.mettre(rond); j.rond = rond; J.push(j);
        })));
        if (!A.ouvert()) return attente;
        J.sort((a, b) => a.e - b.e || a.i - b.i);
        const fleche = A.mettre(new THREE.Mesh(new THREE.ConeGeometry(.17, .32, 4), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }))); fleche.rotation.x = Math.PI;

        const B = { x: 0, y: .17, z: 0, vx: 0, vy: 0, vz: 0, o: null, der: null, tir: 0 }, score = [0, 0], stats = { tirs: [0, 0], poss: [0, 0], buteurs: [] };
        const forme = (S().besoins.forme || 50) / 100, VM = 4.5 + .8 * forme, VE = 3.8 + .21 * niv, VG = 1.6 + .27 * niv, VGN = 2.9;
        let temps = 0, etat = 'pause', depuis = 0, ctrl = J[0], jx = 0, jy = 0, camX = 0, camZ = 5, attend = 0, manche = 0;
        const sens = j => j.e ? 1 : -1, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), equipe = e => J.filter(j => j.e === e);
        function engager(e) {
            J.forEach(j => { j.x = j.bx; j.z = j.bz; j.vx = j.vz = 0; j.dx = 0; j.dz = sens(j); j.cool = 0; j.tient = 0; });
            const k = J.find(j => j.e === e && j.i === 0); k.x = 0; k.z = -sens(k) * .5; J.find(j => j.e !== e && j.i === 0).z *= 1.25;
            Object.assign(B, { x: 0, z: 0, y: .17, vx: 0, vy: 0, vz: 0, o: k, der: k, tir: 0 }); ctrl = J[0]; etat = 'pret'; depuis = 0;
        }
        const lacher = (j, cool = .45) => { B.o = null; B.der = j; j.cool = cool; };
        function frapper(j, tx, force = 1) {
            const but = sens(j) * LZ, d = Math.max(2, Math.hypot(tx - j.x, but - j.z)), v = (13.5 + Math.random() * 2) * force, gene = Math.min(1, J.filter(q => q.e !== j.e && dist(q, j) < 1.4).length) * .5, flou = (d * .055 + gene) * (j.e ? 1.25 - niv * .08 : 1);
            const x = tx + (Math.random() - .5) * 2 * flou, k = Math.hypot(x - j.x, but - j.z);
            lacher(j); B.vx = (x - j.x) / k * v; B.vz = (but - j.z) / k * v; B.vy = 1 + Math.random() * 3.2 + d * .12; B.tir = 1; j.elan = .35; stats.tirs[j.e]++; X.son(170, .12);
        }
        function passer(j, dx, dz) {
            const l = equipe(j.e).filter(q => q !== j && !q.g), n = Math.hypot(dx, dz) || 1;
            const q = l.map(q => { const d = dist(q, j) || 1, cos = ((q.x - j.x) * dx + (q.z - j.z) * dz) / d / n, libre = Math.min(...J.filter(r => r.e !== j.e).map(r => dist(r, q))); return [q, cos * 2 + Math.min(2.5, libre) * .5 - d * .05]; }).sort((a, b) => b[1] - a[1])[0][0];
            const d = dist(q, j), v = borne(d * 1.35 + 4.5, 7, 14), t = d / v, x = q.x + q.vx * t * .8 - j.x, z = q.z + q.vz * t * .8 - j.z, k = Math.hypot(x, z) || 1;
            lacher(j); B.vx = x / k * v; B.vz = z / k * v; B.vy = d > 8 ? 2 : .6; B.tir = 0; j.elan = .25; if (!j.e) ctrl = q; X.son(240, .08);
        }
        const passe = () => { if (etat === 'jeu' || etat === 'pret') { if (B.o === ctrl) { etat = 'jeu'; passer(ctrl, jx || jy ? jx : ctrl.dx, jx || jy ? jy : ctrl.dz); } else if (etat === 'jeu') { const l = equipe(0).filter(j => !j.g).sort((a, b) => dist(a, B) - dist(b, B)); ctrl = l[0] === ctrl ? l[1] : l[0]; } } };
        const tir = () => { if (etat !== 'jeu' && etat !== 'pret') return; if (B.o === ctrl) { etat = 'jeu'; frapper(ctrl, Math.abs(jx) > .25 ? Math.sign(jx) * (GW - .35) : au([-1, 1]) * (GW - .5) * Math.random()); } else if (B.o && B.o.e && !B.o.g && dist(B.o, ctrl) < 1.7 && ctrl.cool <= 0) { ctrl.elan = .3; ctrl.cool = .9; if (Math.random() < .62 - niv * .03) voler(ctrl); } };
        function voler(q) { const o = B.o; o.cool = 1; o.elan = 0; B.o = q; B.der = q; q.cool = 0; q.temps = 0; X.son(300, .07); }

        // Où chacun veut aller
        function decider(j, dt) {
            const s = sens(j), aNous = B.o ? B.o.e === j.e : B.der && B.der.e === j.e;
            if (j.g) {
                if (B.o === j) { j.tient += dt; if (j.tient > (j.e ? 1.1 : .9)) { j.tient = 0; passer(j, 0, s); } return [0, 0, 0]; }
                // Le gardien lit la trajectoire quand le ballon arrive
                const ligne = -s * (LZ - .55), vient = B.vz * -s > 3 && !B.o; let tx = B.x * .3;
                if (vient) { const t = (ligne - B.z) / B.vz; if (t > 0 && t < 1.6) tx = B.x + B.vx * t; }
                return [borne(tx, -GW, GW) - j.x, ligne - j.z, (j.e ? VG : VGN) * (vient ? 1 : .8)];
            }
            if (j === ctrl && !j.e) return Math.hypot(jx, jy) > .15 ? [jx, jy, VM * (B.o === j ? .93 : 1)] : j === B.o || B.o || dist(j, B) > 5 || B.der === j ? [0, 0, 0] : [B.x - j.x, B.z - j.z, VM * .8];
            const V = j.e ? VE : 4 + .1 * niv;
            if (B.o === j) {
                j.temps = (j.temps || 0) + dt; const but = s * LZ, d = Math.hypot(j.x, but - j.z), gene = J.filter(q => q.e !== j.e && !q.g).sort((a, b) => dist(a, j) - dist(b, j))[0], pres = dist(gene, j);
                if (d < 10 && j.temps > .4 && Math.random() < dt * (d < 6 ? 3 : 1.1 + niv * .25)) { frapper(j, au([-1, 1]) * (GW - .4) * (.35 + Math.random() * .65)); return [0, 0, 0]; }
                if (pres < 1.7 && j.temps > .5 && Math.random() < dt * (1.7 + niv * .25)) { passer(j, Math.sign(-j.x || 1) * .6, s); return [0, 0, 0]; }
                let x = -j.x * .12 + Math.sin(j.ruse + temps * 1.3) * .5, z = s; if (pres < 2.6 && (gene.z - j.z) * s > -.4) x += Math.sign(j.x - gene.x || 1) * (2.6 - pres) * .9;
                return [x, z, V * .96];
            }
            // Le plus proche va au ballon ; chez nous, c'est toi : le suivant couvre
            const l = equipe(j.e).filter(q => !q.g && (q.e || q !== ctrl)).sort((a, b) => dist(a, B) - dist(b, B));
            if (!aNous && l[0] === j && (j.e || dist(j, B) < 5)) return [B.x + B.vx * .25 - j.x, B.z + B.vz * .25 - j.z, V * (j.e ? 1 : .85)];
            if (!B.o && l[0] === j && dist(j, B) < 7 && (j.e || dist(ctrl, B) > dist(j, B) + 1.5)) return [B.x + B.vx * .2 - j.x, B.z + B.vz * .2 - j.z, V];
            const av = aNous ? s * 4.2 : -s * .8, x = borne(j.bx * 1.15 + B.x * .3 + Math.sin(temps * .7 + j.ruse) * .9, -W + .7, W - .7), z = borne((j.i ? j.bz * .35 : 0) + B.z * .72 + av * (j.i === 0 ? 1.3 : j.i === 1 ? 1 : .35), -LZ + 2, LZ - 2);
            const X_ = x - j.x, Z_ = z - j.z, d = Math.hypot(X_, Z_); return d < .5 ? [0, 0, 0] : [X_, Z_, V * Math.min(1, d / 1.6)];
        }
        function but(e) {
            score[e]++; const q = B.der, csc = q.e !== e; etat = 'but'; depuis = 0; fans.hourra(); $('ft-score').textContent = score.join(' – ');
            if (!e && !csc) stats.buteurs.push(q);
            mot(`${L('BUT !', 'GOAL!', 'GOL!', 'TOR!')}<small>${proteger(q.n)}${csc ? ' 🙈' : ''}</small>`, 2300);
            if (e) X.son(220, .5); else clameur();
            equipe(e).forEach(j => { j.fete = 2.2; }); buteur = csc ? equipe(e)[0] : q;
        }
        let buteur = null;

        function pas(dt, t) {
            fans.pas(dt, t); depuis += dt;
            if (touches.ArrowLeft || touches.ArrowRight || touches.ArrowUp || touches.ArrowDown) { jx = (touches.ArrowRight ? 1 : 0) - (touches.ArrowLeft ? 1 : 0); jy = (touches.ArrowDown ? 1 : 0) - (touches.ArrowUp ? 1 : 0); clavierActif = true; } else if (clavierActif) { jx = jy = 0; clavierActif = false; }
            if (etat === 'pret') { if (B.o.e ? depuis > .9 : Math.hypot(jx, jy) > .15 || depuis > 3) { etat = 'jeu'; if (B.o.e) passer(B.o, au([-1, 1]), -1); } }
            if (etat === 'but' && depuis > 2.5) engager(score.dernier);
            const vif = etat === 'jeu';
            if (vif) {
                temps += dt; const m = Math.min(90, Math.floor(temps / R.duree * 90)); if (m !== manche) { manche = m; $('ft-temps').textContent = m + '’'; if (m === 80) mot(L('Dernières minutes !', 'Last minutes!', 'Últimos minutos!', 'Schlussphase!')); }
                if (B.o) stats.poss[B.o.e] += dt;
                if (temps >= R.duree && !(B.tir && !B.o)) { etat = 'fini'; sifflet(3); mot(L('Terminé !', 'Full time!', 'Fim de jogo!', 'Abpfiff!'), 1800); setTimeout(() => { if (!A.ouvert()) return; X.enJeu(false); ranger(); finir({ nous: score[0], eux: score[1], stats }); }, 1900); }
            }
            // Le joueur dirigé : le porteur, sinon le plus proche du ballon
            if (B.o && !B.o.e && !B.o.g) ctrl = B.o;
            else if (vif && !(B.der && !B.der.e && !B.o && !B.tir)) { attend -= dt; const l = equipe(0).filter(j => !j.g).sort((a, b) => dist(a, B) - dist(b, B))[0]; if (l !== ctrl && attend <= 0 && dist(l, B) + 1.1 < dist(ctrl, B)) { ctrl = l; attend = .7; } }

            J.forEach(j => {
                j.cool -= dt; j.elan = Math.max(0, (j.elan || 0) - dt); j.fete = Math.max(0, (j.fete || 0) - dt); j.saute = Math.max(0, (j.saute || 0) - dt);
                const [x, z, v] = vif ? decider(j, dt) : [0, 0, 0], n = Math.hypot(x, z), k = Math.min(1, dt * 9), va = n > .05 ? Math.min(v, j.g ? n * 6 : 99) : 0, c = j === ctrl ? Math.min(1, n) : 1;
                j.vx += ((n ? x / n * va * c : 0) - j.vx) * k; j.vz += ((n ? z / n * va * c : 0) - j.vz) * k;
                j.x = borne(j.x + j.vx * dt, -W, W); j.z = borne(j.z + j.vz * dt, -LZ, LZ);
                const vit = Math.hypot(j.vx, j.vz); if (vit > .4 && !j.g) { j.dx = j.vx / vit; j.dz = j.vz / vit; }
            });
            for (let i = 0; i < 8; i++) for (let k = i + 1; k < 8; k++) { const a = J[i], b = J[k], d = dist(a, b); if (d < .62 && d > .001) { const f = (.62 - d) / 2 / d; a.x += (a.x - b.x) * f; a.z += (a.z - b.z) * f; b.x -= (b.x - a.x) * f; b.z -= (b.z - a.z) * f; } }

            // Le ballon
            if (B.o) {
                const o = B.o; B.y = o.g ? 1 : .17; const lx = o.x + o.dx * (o.g ? .35 : .55), lz = o.z + o.dz * (o.g ? .35 : .55), k = Math.min(1, dt * 16); B.vx = (lx - B.x) / Math.max(dt, .001) * k; B.vz = (lz - B.z) / Math.max(dt, .001) * k; B.x += (lx - B.x) * k; B.z += (lz - B.z) * k;
                // Contact : le ballon change de pied
                if (vif && !o.g) J.forEach(q => { if (B.o !== o || q.e === o.e || q.g || q.cool > 0) return; const d = Math.min(dist(q, o), dist(q, B)); if (d < .85 && Math.random() < dt * (q.e ? .75 + niv * .2 : q === ctrl ? 1.25 - niv * .07 : .3)) voler(q); });
            } else {
                const f = B.y > .2 ? .25 : 1.1; B.vx -= B.vx * f * dt; B.vz -= B.vz * f * dt; B.vy -= 9.8 * dt; B.x += B.vx * dt; B.z += B.vz * dt; B.y += B.vy * dt;
                if (B.y < .17) { B.y = .17; B.vy = B.vy < -1 ? -B.vy * .5 : 0; }
                if (Math.abs(B.x) > W + .6) { B.x = Math.sign(B.x) * (W + .6); B.vx *= -.6; }
                if (Math.abs(B.z) > LZ && etat === 'jeu') {
                    if (Math.abs(B.x) < GW && B.y < GH) { const e = B.z < 0 ? 0 : 1; score.dernier = e ? 0 : 1; but(e); }
                    else { const pot = Math.abs(Math.abs(B.x) - GW) < .22 || (Math.abs(B.x) < GW && B.y < GH + .3); if (B.tir) mot(pot ? L('Poteau !', 'Off the post!', 'Na trave!', 'Pfosten!') : L('Raté !', 'Missed!', 'Pra fora!', 'Vorbei!'), 900); B.z = Math.sign(B.z) * LZ; B.vz *= -.45; B.tir = 0; }
                }
                if (etat !== 'jeu') { if (Math.abs(B.z) > LZ + .9) { B.z = Math.sign(B.z) * (LZ + .9); B.vz = 0; B.vx *= .5; } }
                else {
                    const vit = Math.hypot(B.vx, B.vz);
                    J.forEach(j => {
                        if (B.o || j.cool > 0 || (j === B.der && j.cool > -.1 && !j.g)) return; const d = dist(j, B);
                        if (j.g) {
                            if (B.tir && vit > 6 && Math.abs(B.z - j.z) < 2.6 && !j.saute && B.der.e !== j.e) { const t = (j.z - B.z) / B.vz, e = B.x + B.vx * t - j.x; if (t > 0 && Math.abs(e) > .45) { j.saute = .7; j.cote = Math.sign(e); } }
                            if (d < (j.saute ? (j.e ? .86 + niv * .04 : 1.1) : .75) && B.y < 2.1) { if (B.tir && B.der.e !== j.e) { mot(j.e ? L('Arrêt !', 'Saved!', 'Defendeu!', 'Gehalten!') : `🧤 ${proteger(j.n)} !`, 1000); fans.hourra(); }
                                if (vit > 10 && Math.random() < .4) { B.vz *= -.35; B.vx += (Math.random() - .5) * 6; B.vy = 2; B.tir = 0; B.der = j; j.cool = .5; } else { B.o = j; B.der = j; B.tir = 0; j.tient = 0; } }
                        } else if (d < .72 && B.y < 1.1) { if (vit > 11.5 && Math.random() > (j.e === B.der.e ? .5 : .16)) { j.cool = .12; return; } B.o = j; B.der = j; B.tir = 0; j.temps = 0; }
                    });
                }
            }
            balle.position.set(B.x, B.y, B.z); const vb = Math.hypot(B.vx, B.vz); if (vb > .1) balle.rotateOnWorldAxis(axe.set(B.vz / vb, 0, -B.vx / vb), vb * dt / .17);
            if (B.o && B.o.g) balle.position.y = 1.05;

            // Les corps suivent
            J.forEach(j => {
                const o = j.a.objet, vit = Math.hypot(j.vx, j.vz); o.position.set(j.x, 0, j.z); j.rond.position.set(j.x, .03, j.z); j.rond.material.opacity = j === ctrl ? 1 : .55;
                const cx = j.g || etat !== 'jeu' ? B.x - j.x : j.dx, cz = j.g || etat !== 'jeu' ? B.z - j.z : j.dz; if (Math.hypot(cx, cz) > .2) j.a.angle = Math.atan2(cx, cz);
                const g = j.fete ? 'fete' : j.elan ? 'tir' : j.saute ? 'plonge' : j.g && B.o !== j ? 'garde' : vit > 1 ? 'sprint' : ''; if (g !== j.geste) { j.geste = g; if (g) A.geste(j.a, g, 1e6); else j.a.finGeste = 0; }
                const penche = j.saute ? Math.sin(Math.min(1, (.7 - j.saute) / .2) * Math.PI / 2) * -1.25 * j.cote * (Math.cos(j.a.angle) > 0 ? 1 : -1) : 0; o.rotation.z += (penche - o.rotation.z) * Math.min(1, dt * 14); o.position.y = j.saute ? .25 : 0;
            });
            fleche.position.set(ctrl.x, 2.25 + Math.sin(t * 6) * .08, ctrl.z); fleche.visible = etat !== 'but';
            const f = etat === 'but' && buteur ? buteur : B, pres = etat === 'but' && buteur ? .62 : 1, k = Math.min(1, dt * 3.4), etroit = cam.aspect < .8 ? 1 : .86; camX += (borne(f.x * .75, -4.2, 4.2) - camX) * k; camZ += (borne(f.z - 1.8, -8.5, 8.5) - camZ) * k; zoom += (pres - zoom) * k;
            cam.fov = 52; cam.position.set(camX, 11.2 * zoom * etroit, camZ + 9 * zoom * etroit); cam.lookAt(camX, 0, camZ - 1);
            A.soleil.position.set(camX + 6, 14, camZ + 5); A.soleil.target.position.set(camX, 0, camZ);
        }
        let clavierActif = false, zoom = 1; const axe = new THREE.Vector3();

        // Les doigts : la manette naît là où on pose le pouce
        const zone = $('ft-manette'), rond = zone.firstChild; let doigt = null, ox, oy;
        zone.onpointerdown = e => { doigt = e.pointerId; try { zone.setPointerCapture(doigt); } catch (x) { /* doigt simulé */ } ox = e.clientX; oy = e.clientY; const b = zone.getBoundingClientRect(); zone.style.setProperty('--x', ox - b.left + 'px'); zone.style.setProperty('--y', oy - b.top + 'px'); zone.classList.add('tenu'); rond.style.transform = ''; };
        zone.onpointermove = e => { if (e.pointerId !== doigt) return; let x = (e.clientX - ox) / 46, y = (e.clientY - oy) / 46; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } jx = x; jy = y; rond.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
        zone.onpointerup = zone.onpointercancel = e => { if (e.pointerId !== doigt) return; doigt = null; jx = jy = 0; zone.classList.remove('tenu'); };
        $('ft-passe').onpointerdown = passe; $('ft-tir').onpointerdown = tir;
        document.addEventListener('keydown', clavier); document.addEventListener('keyup', clavier);
        // Pour les tests
        Foot.vue = () => ({ etat, temps, score: [...score], B: { x: B.x, y: B.y, z: B.z, o: B.o && [B.o.e, B.o.i] }, J: J.map(j => [j.e, j.i, +j.x.toFixed(1), +j.z.toFixed(1)]), GW, GH, stats }); Foot.main = (x, y) => { jx = x; jy = y; }; Foot.avancer = n => { for (let i = 0; i < n * 30; i++) pas(1 / 30, temps); };
        engager(0); A.lancer(pas); sifflet(1); mot(L('C’est parti !', 'Kick-off!', 'Começou!', 'Anstoß!'));
        return attente;
    }

    // ───────── LES TIRS AU BUT ─────────
    async function tirs() {
        if (occupe || !Stage3D.canPlay() || !X.depenser(R.energieTirs)) return;
        occupe = true;
        try { const n = Math.min(R.niveauMax, Math.floor((X.T().records.tirs || 0) / 40)), r = await serie(au(window.PAYS.filter(x => x.id !== ici().id)), n, false); if (r) Jeux.fin('tirs', r.nous * 10 + r.arrets * 15 + (r.nous > r.eux ? 20 : 0)); } catch (e) { console.warn('[Foot]', e); X.va('football'); } finally { occupe = false; }
    }
    async function serie(adv, niv, enCoupe) {
        X.va('football');
        const toile = ecranJeu(`${ici().flag} <b id="ft-score">0 – 0</b> ${adv.flag}`, '<div class="ft-series"><span id="ft-s0"></span><span id="ft-s1"></span></div><p id="ft-conseil"></p><div id="ft-glisse"></div>');
        const A = Stage3D.arene(toile); if (!A) return null;
        let finir; const attente = new Promise(ok => { finir = ok; });
        X.enJeu(true, () => { A.fin(); finir(null); });
        mot('🥅', 5000);
        const { THREE, cam } = A, Z = -9;
        pelouse(A, 17, 27, false);
        panneaux(A, [[-6.4, Z - 2, 8, 0], [6.4, Z - 2, 8, 0], [0, Z - 3.4, 9, 0]]);
        const l = []; for (let r = 0; r < 6; r++) for (let x = -9; x < 9; x += .72) if (Math.random() < .85) l.push([x + Math.random() * .2, .7 + r * .62, Z - 4.4 - r]);
        const G = new THREE.Mesh(new THREE.BoxGeometry(22, 4.6, .4), new THREE.MeshStandardMaterial({ color: '#8FA6AE' })); G.position.set(0, 2.3, Z - 11); A.mettre(G);
        const fans = supporters(A, l), [balle, taille, a, b] = await Promise.all([ballon(A), cage(A, Z, 0, 4.8), A.acteur(moi().spec), A.acteur(eux(adv)[0].spec)]);
        if (!A.ouvert()) return attente;
        const GW = taille.x / 2 - .12, GH = taille.y - .1, cible = A.mettre(new THREE.Mesh(new THREE.TorusGeometry(.26, .05, 8, 24), new THREE.MeshBasicMaterial({ color: '#FFB81C' }))); cible.visible = false;
        cam.fov = 44;
        const cotes = [[], []], score = [0, 0]; let arrets = 0, phase = '', depuis = 0, T_ = { x: 0, y: 1 }, plonge = null, gardien = b, tireur = a, vol = 0, elan = 0, temps = 0, viseX = 0, viseY = 1, tenu = false, course = 1.3, regle, ox, oy;
        const pastilles = () => { [0, 1].forEach(k => { $('ft-s' + k).innerHTML = `${k ? adv.flag : ici().flag} ` + Array.from({ length: Math.max(5, cotes[0].length, cotes[1].length) }, (_, i) => cotes[k][i] === undefined ? '<i></i>' : cotes[k][i] ? '<i class="ok"></i>' : '<i class="non"></i>').join(''); }); $('ft-score').textContent = score.join(' – '); };
        function placer(q) {
            phase = q ? 'garde' : 'vise'; depuis = 0; vol = 0; plonge = null; tenu = false; cible.visible = false; [tireur, gardien] = q ? [b, a] : [a, b]; course = 1.25 + Math.random() * .6; elan = 0;
            tireur.objet.position.set(-.75, 0, q ? 3.4 : 1.1); tireur.angle = tireur.objet.rotation.y = Math.PI; gardien.objet.position.set(0, 0, Z + .25); gardien.angle = gardien.objet.rotation.y = 0; [a, b].forEach(x => { x.objet.rotation.z = 0; x.finGeste = 0; x.geste = null; x.danse = 0; }); A.geste(gardien, 'garde', 1e6);
            balle.position.set(0, .17, 0); if (q) T_ = { x: (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * (GW - .8)), y: .3 + Math.random() * (GH - .7) };
            $('ft-conseil').textContent = q ? L('Touche le côté où plonger !', 'Tap the side to dive to!', 'Toque o lado para pular!', 'Tippe, wohin du springst!') : L('Glisse pour viser, lâche pour tirer', 'Drag to aim, release to shoot', 'Arraste para mirar, solte para chutar', 'Ziehen zum Zielen, loslassen zum Schießen');
        }
        const sauter = (x, y) => { plonge = { x: borne(x, -GW - .1, GW + .1), y, t: 0 }; A.geste(gardien, Math.abs(x) > .5 ? 'plonge' : 'fete', 1e6); };
        function tirer() {
            phase = 'elan'; depuis = 0; cible.visible = false; A.geste(tireur, 'sprint', 1e6);
            const flou = .12 + Math.max(0, viseY - 1.5) * .22 + Math.max(0, Math.abs(viseX) - 1.5) * .22; T_ = { x: viseX + (Math.random() - .5) * 2 * flou, y: Math.max(.17, viseY + (Math.random() - .5) * 2 * flou) };
        }
        function frappe() {
            phase = 'vol'; vol = 0; A.geste(tireur, 'tir', .5); X.son(170, .14); regle = 9 / (tireur === b ? 12 + niv * .8 : 15);
            if (gardien === b) { const bon = Math.random() < .4 + niv * .07; sauter(bon ? T_.x : -Math.sign(T_.x || 1) * (.6 + Math.random() * (GW - .6)) * (Math.random() < .25 ? 0 : 1), bon ? T_.y * .85 : .4 + Math.random()); plonge.lent = bon && Math.abs(T_.x) > GW - .6 && Math.random() < .6 - niv * .06; }
        }
        function juger() {
            const cadre = Math.abs(T_.x) < GW && T_.y < GH, g = gardien.objet.position, d = plonge ? Math.hypot(plonge.x - T_.x, (plonge.y - T_.y) * .7) : Math.hypot(g.x - T_.x, (1 - T_.y) * .7), portee = gardien === a ? .95 - niv * .03 : plonge.lent ? .3 : .72, arrive = !plonge || plonge.t > (Math.abs(plonge.x) > .9 ? .2 : .1);
            const arret = cadre && d < portee && arrive, but = cadre && !arret, k = tireur === a ? 0 : 1; cotes[k].push(but); if (but) score[k]++; if (arret && k) arrets++;
            phase = 'fin'; depuis = 0; pastilles();
            if (but) { mot(L('BUT !', 'GOAL!', 'GOL!', 'TOR!')); if (k) X.son(200, .4); else { clameur(); fans.hourra(); A.geste(a, 'fete', 1.6); } }
            else if (arret) { mot(k ? `🧤 ${L('Quel arrêt !', 'What a save!', 'Que defesa!', 'Was für eine Parade!')}` : L('Arrêté !', 'Saved!', 'Defendeu!', 'Gehalten!')); if (k) { clameur(); fans.hourra(); } else X.son(220, .4); }
            else { mot(L('À côté !', 'Wide!', 'Pra fora!', 'Daneben!')); X.son(160, .3); }
            rebond = arret; $('ft-conseil').textContent = '';
        }
        let rebond = false;
        const decide = () => { const [x, y] = [cotes[0].length, cotes[1].length]; if (x < 5 || y < 5) return score[0] > score[1] + 5 - y || score[1] > score[0] + 5 - x; return x === y && score[0] !== score[1]; };
        function pas(dt, t) {
            temps += dt; depuis += dt; fans.pas(dt, t);
            if (phase === 'vise') { const m = Math.min(1, .35 + niv * .08); cible.position.set(viseX + Math.sin(t * 2.7) * .16 * m, viseY + Math.cos(t * 3.4) * .12 * m, Z + .05); if (tenu) { gardien.objet.position.x = Math.sin(t * 3) * .3; } }
            if (phase === 'garde') { const k = Math.max(0, depuis - 1) / course; tireur.objet.position.z = 3.4 - 2.7 * Math.min(1, k); if (depuis > 1 && !elan) { elan = 1; A.geste(tireur, 'sprint', 1e6); } tireur.angle = Math.PI - (k > .45 ? T_.x * .28 : 0); if (k >= 1) frappe(); }
            if (phase === 'elan') { tireur.objet.position.z = 1.1 - Math.min(.45, depuis * 1.4); if (depuis > .32) frappe(); }
            if (plonge) { plonge.t += dt; const g = gardien.objet, k = Math.min(1, plonge.t / .34), e = Math.sin(k * Math.PI / 2), cote = Math.abs(plonge.x) > .5; g.position.x = plonge.x * (cote ? .52 : 1) * e; g.position.y = Math.max(0, (cote ? plonge.y * .55 : (plonge.y - 1.5) * .7)) * e * (phase === 'fin' ? Math.max(0, 1 - depuis * 3) : 1); g.rotation.z = cote ? -Math.sign(plonge.x) * 1.2 * e : 0; }
            if (phase === 'vol') { vol += dt / regle; const k = Math.min(1, vol); balle.position.set(T_.x * k, .17 + (T_.y - .17) * k + Math.sin(k * Math.PI) * .35, Z * k); balle.rotation.x -= dt * 14; if (k >= 1) juger(); }
            if (phase === 'fin') {
                const b_ = balle.position; if (rebond) { b_.z += dt * 5 * Math.max(0, 1 - depuis); b_.y = Math.max(.17, b_.y - dt * 2.5); } else { b_.z = Math.max(Math.abs(T_.x) < GW && T_.y < GH ? Z - .8 : Z - 3, b_.z - dt * 8); b_.y = Math.max(.17, b_.y - dt * 2.4); }
                if (depuis > 1.9) { if (decide()) { phase = 'stop'; sifflet(2); mot(score[0] > score[1] ? `🏆 ${L('Gagné !', 'You win!', 'Venceu!', 'Gewonnen!')}` : L('Perdu…', 'You lose…', 'Perdeu…', 'Verloren …'), 1800); setTimeout(() => { if (!A.ouvert()) return; X.enJeu(false); A.fin(); finir({ nous: score[0], eux: score[1], arrets }); }, 1900); } else placer(tireur === a); }
            }
            const large = cam.aspect < .8 ? 1 : .8; cam.position.set(0, 2.5, 6.4 * large); cam.lookAt(0, 1.15, Z + 2); A.soleil.target.position.set(0, 0, Z / 2); A.soleil.position.set(5, 12, 3);
        }
        const zone = $('ft-glisse'), rayon = new THREE.Raycaster(), plan = new THREE.Plane(new THREE.Vector3(0, 0, 1), -Z), v = new THREE.Vector3();
        const surBut = e => { const r = zone.getBoundingClientRect(); rayon.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return rayon.ray.intersectPlane(plan, v) || v; };
        zone.onpointerdown = e => { try { zone.setPointerCapture(e.pointerId); } catch (x) { /* doigt simulé */ } if (phase === 'vise') { tenu = true; ox = e.clientX; oy = e.clientY; viseX = 0; viseY = .6; cible.visible = true; } else if ((phase === 'garde' && depuis > 1 || phase === 'vol') && gardien === a && !plonge) { const q = surBut(e); sauter(q.x, borne(q.y, .2, GH)); } };
        // Un petit geste suffit : tout le but tient dans la largeur d'un pouce
        zone.onpointermove = e => { if (phase !== 'vise' || !tenu) return; const k = Math.min(zone.clientWidth, 460); viseX = borne((e.clientX - ox) / k * 9, -GW - .7, GW + .7); viseY = borne(.6 + (oy - e.clientY) / k * 6, .17, GH + .6); };
        zone.onpointerup = () => { if (phase !== 'vise' || !tenu) return; tenu = false; viseX = cible.position.x; viseY = cible.position.y; tirer(); };
        Foot.vue = () => ({ phase, depuis, score: [...score], cotes, T: T_, GW, GH, plonge }); Foot.avancer = n => { for (let i = 0; i < n * 30; i++) pas(1 / 30, temps); };
        pastilles(); placer(false); A.lancer(pas); sifflet(1); mot(enCoupe ? L('Tirs au but !', 'Penalties!', 'Pênaltis!', 'Elfmeterschießen!') : `${ici().flag} – ${adv.flag}`);
        return attente;
    }

    // ───────── APRÈS LE MATCH ─────────
    function resultat(type, adv, r, tab, gagne) {
        const s = S(), f = s.foot = s.foot || { v: 0, b: 0, j: -1, n: 0 }, j = Temps.jour(), c = coupe(), st = r.stats, nul = r.nous === r.eux && !tab;
        if (f.j !== j) { f.j = j; f.n = 0; }
        const paye = f.n++ < R.parJour; f.b += r.nous; if (gagne) f.v++;
        const o = paye ? { forme: 16, social: 8, moral: gagne ? 14 : 6, pieces: gagne ? 2 : 0, buzz: gagne ? 2 : 0, fans: gagne ? 1 : .3 } : { forme: 6, moral: 2 };
        let titre = gagne ? L('Victoire !', 'Victory!', 'Vitória!', 'Sieg!') : nul ? L('Match nul', 'Draw', 'Empate', 'Unentschieden') : L('Défaite…', 'Defeat…', 'Derrota…', 'Niederlage …'), plus = '', ic = gagne ? '🎉' : nul ? '🤝' : '😅';
        if (type === 'coupe') {
            if (gagne) { c.tour++; if (c.tour >= 3) { c.gagnees++; c.niv = Math.min(R.niveauMax, c.niv + 1); c.l = []; c.tour = 0; o.pieces = (o.pieces || 0) + 10; o.buzz = (o.buzz || 0) + 6; o.fans = (o.fans || 0) + 2; ic = '🏆'; titre = L('Champion !', 'Champion!', 'É campeão!', 'Meister!'); addNews(L(`🏆 ${p().name} gagne la Coupe des Stars !`, `🏆 ${p().name} wins the Stars Cup!`, `🏆 ${p().name} ganha a Copa das Estrelas!`, `🏆 ${p().name} gewinnt den Star-Pokal!`), 'success'); } else plus = `➡️ ${TOURS()[c.tour]} : ${pays(c.l[c.tour]).flag} ${pays(c.l[c.tour]).name}`; }
            else { c.l = []; plus = L('La coupe repart du début.', 'The cup starts over.', 'A copa recomeça.', 'Der Pokal beginnt von vorn.'); }
        }
        // Jouer ensemble rapproche : une fois par jour
        if (f.n === 1) { const am = Monde.contacts().slice().sort((a, b) => b.ami - a.ami).slice(0, 3).filter(x => x.ami > 0); am.forEach(x => { x.ami = Math.min(100, x.ami + 3); }); if (am.length) plus += `${plus ? '<br>' : ''}👥 ${am.map(x => proteger(x.n)).join(', ')} +3`; }
        coupe(); const fx = X.gagner(o), tot = st.poss[0] + st.poss[1] || 1, pc = Math.round(st.poss[0] / tot * 100), b = {}; st.buteurs.forEach(q => { b[q.n] = (b[q.n] || 0) + 1; });
        if (gagne) { triggerConfetti(); clameur(); }
        const ligne = `${ici().flag} ${r.nous} – ${r.eux} ${adv.flag}${tab ? ` (${tab.nous} – ${tab.eux})` : ''}`;
        X.va('football');
        X.ecran(`⚽ ${L('Football', 'Football', 'Futebol', 'Fußball')}`, `<div class="t-fin"><i>${ic}</i><h3 class="ft-res">${ligne}</h3><p><b>${titre}</b>${plus ? '<br>' + plus : ''}<br>${fx}</p>
            <div class="ft-stats">${Object.keys(b).length ? `<div><b>⚽</b><span>${Object.entries(b).map(([n, k]) => proteger(n) + (k > 1 ? ` ×${k}` : '')).join(', ')}</span></div>` : ''}<div><b>${st.tirs[0]}</b><span>${L('Tirs', 'Shots', 'Chutes', 'Schüsse')}</span><b>${st.tirs[1]}</b></div><div><b>${pc} %</b><span>${L('Ballon', 'Possession', 'Posse', 'Ballbesitz')}</span><b>${100 - pc} %</b></div></div>
            <div class="t-duo"><button class="btn" onclick="Telephone.va('football')">▶ ${L('Continuer', 'Continue', 'Continuar', 'Weiter')}</button><button class="btn second" id="ft-publier">📸 ${L('Publier', 'Post', 'Postar', 'Posten')}</button></div></div>`);
        $('ft-publier').onclick = () => X.partager(`⚽ ${ligne} ${titre}`);
        sauver();
    }

    const Foot = window.Foot = { match, tirs, aide: () => X.va('footaide') };
})();
