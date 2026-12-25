/**
 * STARLIFE — La couture
 * Boubou, kimono, sari, poncho, kilt… : de vrais vêtements en 3D, taillés sur le corps de chaque personnage.
 * Le patron suit la silhouette du modèle, puis chaque point du tissu est accroché aux os les plus proches : il bouge avec le corps.
 */
(function () {
    'use strict';
    const TAILLE = 1.7, TOURS = 28, corps = new Map(), pieces = new Map();

    // ───────── MESURER UN CORPS (une fois par modèle) ─────────
    // Repère du patron : y vers le haut depuis le sol, z devant, 1,70 m
    function mesurer(a, T) {
        const cle = a.spec.m; if (corps.has(cle)) return corps.get(cle);
        const mailles = []; a.corps.traverse(x => { if (x.isSkinnedMesh) mailles.push(x); });
        const hote = mailles[0], noms = hote.skeleton.bones.map(b => b.name), b = new T.Box3();
        mailles.forEach(x => { x.geometry.computeBoundingBox(); b.union(x.geometry.boundingBox); });
        const t = b.getSize(new T.Vector3()), debout = t.z > t.y ? 1 : 0, k = TAILLE / Math.max(t.y, t.z), bas = debout ? b.min.z : b.min.y;
        const V = []; // x, y, z, sorte (0 buste et jambes, 1 bras gauche, 2 bras droit, 3 tête), os et poids
        const repere = (x, y, z) => debout ? [x * k, (z - bas) * k, -y * k] : [x * k, (y - bas) * k, z * k];
        mailles.forEach(x => {
            const P = x.geometry.attributes.position, I = x.geometry.attributes.skinIndex, W = x.geometry.attributes.skinWeight, table = x.skeleton.bones.map(o => Math.max(0, noms.indexOf(o.name))), pas = P.count > 6000 ? 2 : 1;
            for (let i = 0; i < P.count; i += pas) {
                let q = 0; for (let j = 1; j < 4; j++) if (W.getComponent(i, j) > W.getComponent(i, q)) q = j;
                const n = x.skeleton.bones[I.getComponent(i, q)].name, tete = /head|neck|hair|eye/i.test(n), bras = /arm|hand|wrist|palm|thumb|index|middle|ring|pinky|finger/i.test(n);
                const p = repere(P.getX(i), P.getY(i), P.getZ(i));
                V.push({ p, s: tete ? 3 : bras ? (p[0] > 0 ? 1 : 2) : 0, o: [0, 1, 2, 3].map(j => [table[I.getComponent(i, j)], W.getComponent(i, j)]).filter(e => e[1] > .02) });
            }
        });
        // Place des os au repos
        const m = new T.Matrix4(), os = {}; hote.skeleton.bones.forEach((o, i) => { m.copy(hote.skeleton.boneInverses[i]).invert(); os[o.name] = repere(m.elements[12], m.elements[13], m.elements[14]); });
        const lieu = o => o && os[o.name], tronc = V.filter(v => v.s === 0), pieds = tronc.filter(v => v.p[1] < .08), jambes = tronc.filter(v => v.p[1] > .2 && v.p[1] < .4);
        const moy = (l, i) => l.reduce((s, v) => s + v.p[i], 0) / Math.max(1, l.length), avant = moy(pieds, 2) >= moy(jambes, 2) ? 1 : -1;
        if (avant < 0) { V.forEach(v => { v.p[2] *= -1; }); Object.values(os).forEach(p => { p[2] *= -1; }); }
        const M = { V, tronc, debout, k, bas, avant, G: a.os.brasG.map(lieu), D: a.os.brasD.map(lieu) };
        M.epaule = (M.G[0] && M.D[0] ? (M.G[0][1] + M.D[0][1]) / 2 : 1.4) + .035;
        // Contour du buste et des jambes à chaque hauteur, tous les 2 cm
        const pas = .02, n = Math.ceil(TAILLE / pas), C = M.contour = [];
        for (let i = 0; i <= n; i++) {
            const y = i * pas, l = tronc.filter(v => Math.abs(v.p[1] - y) < .035), r = new Float32Array(TOURS);
            const cz = l.length ? (Math.max(...l.map(v => v.p[2])) + Math.min(...l.map(v => v.p[2]))) / 2 : 0;
            for (let j = 0; j < TOURS; j++) { const c = Math.sin(j / TOURS * 6.2832), s = Math.cos(j / TOURS * 6.2832); for (const v of l) r[j] = Math.max(r[j], v.p[0] * c + (v.p[2] - cz) * s); }
            C.push({ r, cz, vide: !l.length });
        }
        for (let i = 1; i <= n; i++) if (C[i].vide) { C[i].r = C[i - 1].r; C[i].cz = C[i - 1].cz; }
        // Le tissu passe devant les creux : on garde le plus large à 5 cm près, et une jupe ne se resserre jamais sous la taille
        const large = C.map((c, i) => c.r.map((v, j) => { let m = 0; for (let q = -2; q <= 2; q++) m = Math.max(m, (C[Math.max(0, Math.min(n, i + q))]).r[j]); return m; }));
        C.forEach((c, i) => { c.l = large[i]; }); let jupe = null; for (let i = Math.round(.6 * n); i >= 0; i--) C[i].l = jupe = jupe ? C[i].l.map((v, j) => Math.max(v, jupe[j])) : C[i].l;
        M.jupe = jupe;
        corps.set(cle, M); return M;
    }
    const rayon = (M, y, j) => { const i = Math.max(0, Math.min(M.contour.length - 1, y / .02)), a = Math.floor(i), b = Math.min(M.contour.length - 1, a + 1), f = i - a, q = (j % TOURS + TOURS) % TOURS; return M.contour[a].l[q] * (1 - f) + M.contour[b].l[q] * f; };
    const rayonA = (M, y, a) => { const j = (a / 6.2832 + 1) % 1 * TOURS, i = Math.floor(j), f = j - i; return rayon(M, y, i) * (1 - f) + rayon(M, y, i + 1) * f; };
    const milieu = (M, y) => M.contour[Math.max(0, Math.min(M.contour.length - 1, Math.round(y / .02)))].cz;

    // ───────── TAILLER ─────────
    // Chaque pièce est une nappe de points : rangs (haut → bas) × tours
    function nappe(S, rangs, cols, point, o) {
        // Une bordure nette : le rang où la couleur change est doublé
        const d = S.p.length / 3, L = Array.from({ length: rangs + 1 }, (_, i) => [i, 0]); if (o.bord && o.nb) { L.splice(rangs - o.nb + 1, 0, [rangs - o.nb, 1]); L.slice(rangs - o.nb + 2).forEach(x => { x[1] = 1; }); } if (o.bord && o.haut) { L[0][1] = 1; L.splice(1, 0, [1, 1]); }
        const N = L.length - 1;
        for (const [i, b] of L) for (let j = 0; j <= cols; j++) { const p = point(i / rangs, j / cols, i, j); S.p.push(...p); S.c.push(b ? o.bord : o.c); S.m.push(o.m && !b ? 1 : 0); S.s.push(o.s || 0); }
        for (let i = 0; i < N; i++) for (let j = 0; j < cols; j++) { if (o.trou && o.trou((L[i][0] + L[i + 1][0]) / 2 / rangs, (j + .5) / cols)) continue; const a = d + i * (cols + 1) + j, b = a + cols + 1; S.i.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const angle = t => t * 6.2832, dir = (M, y, r, t) => [Math.sin(angle(t)) * r, y, milieu(M, y) + Math.cos(angle(t)) * r];
    const COUPES = {
        // Un tissu qui descend autour du corps. y0, y1 : part de la taille ; ev : évasement ; jeu : aisance
        tissu(M, S, { y0, y1, ev = .1, jeu = .022, c, bord, nb = 1, m, fente, ouvert, plis = 0, volants = 0 }) {
            const H = y0 === 'e' ? M.epaule + .035 : y0 * TAILLE, B = y1 * TAILLE, R = Math.max(5, Math.round((H - B) / .07)), taille = .6 * TAILLE;
            nappe(S, R, TOURS, (u, t, i, j) => {
                const y = H + (B - H) * u, e = y < taille ? (taille - y) * ev : 0; let r = rayon(M, y, j);
                // Les épaules : le tissu part du cou et s'élargit
                if (y0 === 'e' && i < 2) r = rayon(M, H - .14, j) * (i ? .97 : .56);
                const pli = plis && y < taille ? Math.sin(j / TOURS * 6.2832 * plis) * e * .22 : 0, vol = volants && u > .55 ? Math.sin(j * 2.6) * .02 * volants + ((i % 2) ? .03 * volants : 0) : 0;
                return dir(M, y, r + jeu + e + pli + vol, t);
            }, { c, bord, nb: bord ? nb : 0, m, trou: fente || ouvert ? (u, t) => { const y = H + (B - H) * u; return ouvert && (t < ouvert || t > 1 - ouvert) && (y0 !== 'e' || u > .04) || fente && y < .56 * TAILLE && [.25, .75].some(x => Math.abs(t - x) < fente); } : null });
        },
        // Des manches : le long du bras, larges ou droites
        manches(M, S, { ev = .05, lg = 1, c, bord, m, jeu = .014 }) {
            [M.G, M.D].forEach((b, q) => {
                if (!b[0] || !b[1] || !b[2]) return;
                const long = [0, 1].map(i => Math.hypot(...b[i].map((v, k) => b[i + 1][k] - v))), tot = long[0] + long[1], bras = M.V.filter(v => v.s === q + 1), axe = b[2].map((v, k) => v - b[0][k]), n = Math.hypot(...axe).valueOf(), A = axe.map(v => v / n);
                // Deux directions autour du bras
                const h = Math.abs(A[1]) > .8 ? [0, 0, 1] : [0, 1, 0], U = croix(A, h), W = croix(A, U), R = 7;
                const sur = s => { const d = s * tot, i = d > long[0] ? 1 : 0, f = i ? (d - long[0]) / long[1] : d / long[0]; return b[i].map((v, k) => v + (b[i + 1][k] - v) * f); };
                nappe(S, R, 10, (u, t) => {
                    const s = -.13 + u * (lg + .11), o = sur(Math.max(0, s)); if (s < 0) o.forEach((v, k) => { o[k] = v + A[k] * s * tot; });
                    let r = s < 0 ? .05 : .035; for (const v of bras) { const e = v.p.map((x, k) => x - o[k]), l = e[0] * A[0] + e[1] * A[1] + e[2] * A[2]; if (Math.abs(l) < .035) r = Math.max(r, Math.min(.1, Math.hypot(e[0] - l * A[0], e[1] - l * A[1], e[2] - l * A[2]))); }
                    r += jeu + ev * u * u; const a = angle(t), x = Math.cos(a) * r, y = Math.sin(a) * r;
                    return o.map((v, k) => v + U[k] * x + W[k] * y);
                }, { c, bord, nb: bord ? 1 : 0, m, s: q + 1 });
            });
        },
        // Un anneau de tissu : ceinture, obi, corset
        ceinture(M, S, { y, h = .06, c, m, jeu = .03 }) { const Y = y * TAILLE; nappe(S, 2, TOURS, (u, t, i, j) => dir(M, Y + h / 2 - h * u, rayon(M, Y + h / 2 - h * u, j) + jeu + (i === 1 ? .006 : 0), t), { c, m }); },
        // Une étoffe en travers : pallu, plaid, écharpe. cote : épaule qui la porte
        drape(M, S, { cote = 1, h = .11, c, bord, m, bas = .56, jeu = .034 }) {
            const Yh = M.epaule - .01, Yb = bas * TAILLE;
            nappe(S, 3, TOURS, (u, t, i, j) => { const a = angle(t), y = (Yh + Yb) / 2 + cote * Math.sin(a) * (Yh - Yb) / 2 - h * u * (1 - .3 * Math.max(0, cote * Math.sin(a))); return dir(M, y, Math.max(rayon(M, y, j), rayon(M, y - .05, j) * .96) + jeu, t); }, { c, bord, nb: bord ? 1 : 0, m, haut: 1 });
        },
        // Les deux pans croisés d'un kimono, d'un hanbok ou d'un deel
        croise(M, S, { c, h = .045, bas = .62 }) {
            [1, -1].forEach(q => { const Yh = M.epaule + .01, Yb = bas * TAILLE; nappe(S, 8, 1, (u, v) => { const y = Yh + (Yb - Yh) * u, x = q * (.055 * (1 - u) * 1.3 - .06 * u), X = x + (v ? q * h : 0), t = Math.atan2(X, .16) / 6.2832, j = Math.round((t < 0 ? t + 1 : t) * TOURS); return [X, y, milieu(M, y) + Math.sqrt(Math.max(.0004, (rayon(M, y, j) + .034 + (q > 0 ? .004 : 0)) ** 2 - X * X))]; }, { c }); });
        },
        // Un panneau devant : plastron brodé, tablier, boutonnage
        panneau(M, S, { y0 = .8, y1 = .5, l = .06, l1, c, m, jeu = .036, ev = 0 }) {
            const Y0 = y0 * TAILLE, Y1 = y1 * TAILLE; let L0 = .1;
            nappe(S, 10, 6, (u, v) => { const y = Y0 + (Y1 - Y0) * u, w = l + ((l1 || l) - l) * u, x = (v - .5) * 2 * w, e = y < .6 * TAILLE ? (.6 * TAILLE - y) * ev : 0; const b = Math.max(L0, rayon(M, y, 0) + jeu + e), a = Math.asin(Math.max(-.95, Math.min(.95, x / b))), r = rayonA(M, y, a) + jeu + e + .006; return [Math.sin(a) * r, y, milieu(M, y) + Math.cos(a) * r]; }, { c, m });
        },
        // Un poncho : posé sur les épaules, large sur les bras
        poncho(M, S, { y1 = .5, c, bord, m, large = .4 }) {
            const H = M.epaule + .03, B = y1 * TAILLE;
            nappe(S, 7, TOURS, (u, t) => { const a = angle(t), x = Math.sin(a), z = Math.cos(a), f = Math.pow(u, .55), y = H + (B - H) * Math.max(0, u * 1.1 - .1) - (u > .8 ? Math.abs(Math.cos(a)) * .05 * (u - .8) * 5 : 0); return [x * (.075 + large * f * .78), y, milieu(M, Math.min(y, 1.3)) + z * (.075 + (.1 + .1 * u) * f + .04 * u)]; }, { c, bord, nb: bord ? 1 : 0, m, s: 4, haut: 1 });
        }
    };
    const croix = (a, b) => { const v = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], n = Math.hypot(...v) || 1; return v.map(x => x / n); };

    // Accrocher le tissu aux os : chaque point prend le mouvement des points du corps les plus proches
    function accrocher(M, S) {
        const n = S.p.length / 3, I = new Uint16Array(n * 4), W = new Float32Array(n * 4), par = [M.tronc.filter(v => v.p[1] > .12), M.V.filter(v => v.s === 1 || v.s === 0 && v.p[0] > .05 && v.p[1] > 1.2), M.V.filter(v => v.s === 2 || v.s === 0 && v.p[0] < -.05 && v.p[1] > 1.2), null, M.tronc.filter(v => v.p[1] > 1.05)];
        for (let i = 0; i < n; i++) {
            const x = S.p[i * 3], y = S.p[i * 3 + 1], z = S.p[i * 3 + 2], l = par[S.s[i]], pres = [];
            // Les six plus proches ; en bas, on compte moins l'écart pour qu'une jupe suive les deux jambes
            for (const v of l) { const dx = v.p[0] - x, dy = (v.p[1] - y) * 1.5, dz = v.p[2] - z, d = dx * dx + dy * dy + dz * dz; if (pres.length < 6) { pres.push([d, v]); pres.sort((a, b) => a[0] - b[0]); } else if (d < pres[5][0]) { pres[5] = [d, v]; pres.sort((a, b) => a[0] - b[0]); } }
            const som = {}; pres.forEach(([d, v]) => { const f = 1 / (d + .002); v.o.forEach(([o, w]) => { som[o] = (som[o] || 0) + w * f; }); });
            // Près de l'axe, la jupe partage le mouvement entre les deux jambes
            if (!S.s[i] && y < .9 && Math.abs(x) < .12) { let m = null, dm = 9; for (const v of l) { const d = (v.p[0] + x) ** 2 + ((v.p[1] - y) * 1.5) ** 2 + (v.p[2] - z) ** 2; if (d < dm) { dm = d; m = v; } } if (m) { const tot = Object.values(som).reduce((a, b) => a + b, 0), f = tot * (1 - Math.abs(x) / .12); m.o.forEach(([o, w]) => { som[o] = (som[o] || 0) + w * f; }); } }
            const q = Object.entries(som).sort((a, b) => b[1] - a[1]).slice(0, 4), t = q.reduce((s, e) => s + e[1], 0) || 1;
            q.forEach(([o, w], j) => { I[i * 4 + j] = +o; W[i * 4 + j] = w / t; });
        }
        return [I, W];
    }
    function tailler(a, T, id) {
        const cle = a.spec.m + '|' + id; if (pieces.has(cle)) return pieces.get(cle);
        const M = mesurer(a, T), S = { p: [], c: [], m: [], s: [], i: [] };
        PATRONS[id].forEach(([nom, o]) => COUPES[nom](M, S, o));
        const [I, W] = accrocher(M, S), n = S.p.length / 3, P = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { const x = S.p[i * 3] / M.k, y = S.p[i * 3 + 1] / M.k + M.bas, z = S.p[i * 3 + 2] * M.avant / M.k; P[i * 3] = x; P[i * 3 + 1] = M.debout ? -z : y; P[i * 3 + 2] = M.debout ? y : z; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(S.i); g.computeVertexNormals();
        const r = { pos: g.attributes.position, nor: g.attributes.normal, idx: g.index, I: new T.BufferAttribute(I, 4), W: new T.BufferAttribute(W, 4), mot: new T.BufferAttribute(new Float32Array(S.m), 1), c: S.c, M };
        pieces.set(cle, r); return r;
    }
    // c : h haut, b bas, d motif (deuxième couleur), p chaussures, ou une couleur
    function coudre(a, { THREE: T, motiver }) {
        const s = a.spec; if (!s.coupe || !PATRONS[s.coupe] || !a.os || !a.os.brasG) return;
        let hote = null; a.corps.traverse(x => { if (x.isSkinnedMesh && !hote) hote = x; }); if (!hote) return;
        const r = tailler(a, T, s.coupe), n = r.pos.count, col = new Float32Array(n * 3), C = {}, q = { h: s.haut, b: s.bas || '#24355F', d: s.c2 || '#F2F2EA', p: s.pied || '#111418' };
        r.c.forEach((c, i) => { const v = C[c] = C[c] || new T.Color(q[c] || c); col[i * 3] = v.r; col[i * 3 + 1] = v.g; col[i * 3 + 2] = v.b; });
        const g = new T.BufferGeometry(); g.setAttribute('position', r.pos); g.setAttribute('normal', r.nor); g.setAttribute('skinIndex', r.I); g.setAttribute('skinWeight', r.W); g.setAttribute('aMotif', r.mot); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(r.idx);
        const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: T.DoubleSide }); if (s.motif) motiver(mat, s, { axe: r.M.debout, k: r.M.k });
        const m = new T.SkinnedMesh(g, mat); m.castShadow = true; m.frustumCulled = false; m.name = 'tenue'; hote.parent.add(m); m.position.copy(hote.position); m.quaternion.copy(hote.quaternion); m.scale.copy(hote.scale); m.bind(hote.skeleton, hote.bindMatrix);
    }

    // ───────── LES PATRONS ─────────
    const t = o => ['tissu', o], man = o => ['manches', o], cei = o => ['ceinture', o], dra = o => ['drape', o], cro = o => ['croise', o], pan = o => ['panneau', o], pon = o => ['poncho', o];
    const PATRONS = {
        boubou: [t({ y0: 'e', y1: .1, ev: .22, c: 'h', m: 1, jeu: .035 }), man({ ev: .11, lg: .85, c: 'h', m: 1 }), pan({ y0: .82, y1: .58, l: .075, l1: .055, c: 'd', jeu: .045 })],
        agbada: [t({ y0: 'e', y1: .26, ev: .3, c: 'h', m: 1, jeu: .04 }), man({ ev: .14, lg: .8, c: 'h', m: 1 }), pan({ y0: .82, y1: .5, l: .09, l1: .07, c: 'd', jeu: .052 })],
        pagne: [t({ y0: .61, y1: .08, ev: .05, c: 'b', m: 1 }), cei({ y: .61, h: .05, c: 'd' })],
        pagnenoue: [t({ y0: .77, y1: .1, ev: .07, c: 'h', m: 1 }), cei({ y: .765, h: .045, c: 'd' })],
        toge: [t({ y0: .62, y1: .12, ev: .1, c: 'h', m: 1 }), dra({ cote: 1, h: .3, c: 'h', m: 1, bas: .62 })],
        shuka: [t({ y0: .62, y1: .3, ev: .08, c: 'h', m: 1 }), dra({ cote: 1, h: .26, c: 'h', m: 1, bas: .6 }), cei({ y: .6, h: .035, c: 'd' })],
        dashiki: [t({ y0: 'e', y1: .42, ev: .14, c: 'h', m: 1, bord: 'd', nb: 1, jeu: .03 }), man({ ev: .06, lg: .5, c: 'h', m: 1, bord: 'd' }), pan({ y0: .82, y1: .66, l: .06, l1: .02, c: 'd', jeu: .04 })],
        kemis: [t({ y0: 'e', y1: .06, ev: .26, c: 'h', bord: 'd', nb: 2, jeu: .024 }), pan({ y0: .82, y1: .14, l: .035, c: 'd', ev: .26, jeu: .034 }), dra({ cote: 1, h: .13, c: '#FFFFFF', bord: 'd' })],
        thobe: [t({ y0: 'e', y1: .06, ev: .06, c: 'h' }), man({ ev: .025, c: 'h' }), pan({ y0: .82, y1: .62, l: .012, c: 'd', jeu: .03 })],
        abaya: [t({ y0: 'e', y1: .04, ev: .13, c: 'h', bord: 'd', nb: 1, jeu: .032 }), man({ ev: .07, c: 'h', bord: 'd' }), pan({ y0: .82, y1: .05, l: .014, c: 'd', ev: .13, jeu: .038 })],
        caftan: [t({ y0: 'e', y1: .05, ev: .18, c: 'h', m: 1, bord: 'd', jeu: .028 }), man({ ev: .09, c: 'h', m: 1, bord: 'd' }), cei({ y: .615, h: .06, c: 'd', jeu: .045 }), pan({ y0: .82, y1: .06, l: .022, c: 'd', ev: .18, jeu: .036 })],
        djellaba: [t({ y0: 'e', y1: .06, ev: .1, c: 'h', m: 1, jeu: .035 }), man({ ev: .05, c: 'h', m: 1 }), pan({ y0: .82, y1: .5, l: .012, c: 'd', jeu: .044 })],
        thobebrode: [t({ y0: 'e', y1: .06, ev: .14, c: 'h', bord: 'd', nb: 1 }), man({ ev: .06, c: 'h', bord: 'd' }), pan({ y0: .81, y1: .64, l: .09, c: 'd', jeu: .032 }), pan({ y0: .5, y1: .08, l: .06, l1: .1, c: 'd', ev: .14, jeu: .032 })],
        kaftanturc: [t({ y0: 'e', y1: .16, ev: .16, c: 'h', m: 1, ouvert: .05, bord: 'd', jeu: .034 }), man({ ev: .06, c: 'h', m: 1, bord: 'd' }), cei({ y: .61, h: .05, c: 'd', jeu: .046 })],
        chapan: [t({ y0: 'e', y1: .3, ev: .1, c: 'h', m: 1, ouvert: .07, bord: 'd', jeu: .034 }), man({ ev: .03, c: 'h', m: 1, bord: 'd' })],
        robeikat: [t({ y0: 'e', y1: .1, ev: .17, c: 'h', m: 1, jeu: .026 }), man({ ev: .05, c: 'h', m: 1 }), pan({ y0: .82, y1: .7, l: .045, c: 'd', jeu: .036 })],
        deel: [t({ y0: 'e', y1: .22, ev: .1, c: 'h', m: 1, bord: 'd', jeu: .032 }), man({ ev: .03, c: 'h', m: 1, bord: 'd' }), cro({ c: 'd', bas: .66 }), cei({ y: .6, h: .1, c: 'b', jeu: .044 })],
        sari: [t({ y0: .6, y1: .05, ev: .1, c: 'b', m: 1, bord: 'd', plis: 7 }), dra({ cote: 1, h: .2, c: 'b', m: 1, bord: 'd', bas: .56 })],
        lehenga: [t({ y0: .6, y1: .05, ev: .3, c: 'b', m: 1, bord: 'd', nb: 2, plis: 9 }), dra({ cote: -1, h: .1, c: 'd', bas: .58 })],
        salwar: [t({ y0: 'e', y1: .3, ev: .12, c: 'h', m: 1, bord: 'd', fente: .03 }), man({ ev: .03, c: 'h', m: 1, bord: 'd' }), dra({ cote: 1, h: .09, c: 'd', jeu: .045 })],
        sherwani: [t({ y0: 'e', y1: .3, ev: .07, c: 'h', m: 1, bord: 'd', fente: .02, jeu: .024 }), man({ ev: .012, c: 'h', m: 1, bord: 'd' }), pan({ y0: .83, y1: .5, l: .016, c: 'd', jeu: .033 })],
        kurta: [t({ y0: 'e', y1: .34, ev: .07, c: 'h', m: 1, fente: .025, jeu: .026 }), man({ ev: .025, c: 'h', m: 1 }), pan({ y0: .82, y1: .68, l: .018, c: 'd', jeu: .036 })],
        kira: [t({ y0: .8, y1: .06, ev: .04, c: 'b', m: 1 }), cei({ y: .6, h: .07, c: 'd' }), t({ y0: 'e', y1: .62, ev: .05, c: 'h', ouvert: .06, jeu: .03 }), man({ ev: .04, c: 'h', bord: 'd' })],
        gho: [t({ y0: 'e', y1: .29, ev: .08, c: 'h', m: 1, jeu: .034 }), man({ ev: .04, c: 'h', m: 1, bord: '#F7F5EF' }), cro({ c: 'd' }), cei({ y: .59, h: .06, c: 'b', jeu: .046 })],
        kimono: [t({ y0: 'e', y1: .05, ev: .04, c: 'h', m: 1, jeu: .026 }), man({ ev: .13, lg: .9, c: 'h', m: 1 }), cro({ c: '#F7F5EF', bas: .66 }), cei({ y: .63, h: .17, c: 'd', jeu: .04 }), cei({ y: .63, h: .03, c: 'b', jeu: .05 })],
        hakama: [t({ y0: .61, y1: .06, ev: .2, c: 'b', plis: 6 }), man({ ev: .11, lg: .85, c: 'h', m: 1 }), t({ y0: 'e', y1: .58, ev: 0, c: 'h', m: 1 }), cro({ c: '#F7F5EF', bas: .62 }), cei({ y: .6, h: .04, c: 'd', jeu: .034 })],
        hanbok: [t({ y0: .73, y1: .04, ev: .34, c: 'b', plis: 8, m: 1 }), t({ y0: 'e', y1: .69, ev: 0, c: 'h', jeu: .034 }), man({ ev: .06, c: 'h', bord: '#F7F5EF' }), cro({ c: '#F7F5EF', bas: .71 }), pan({ y0: .74, y1: .5, l: .018, l1: .024, c: 'd', jeu: .06, ev: .34 })],
        durumagi: [t({ y0: 'e', y1: .26, ev: .13, c: 'h', m: 1, jeu: .034 }), man({ ev: .05, c: 'h', m: 1 }), cro({ c: '#F7F5EF', bas: .68 }), pan({ y0: .7, y1: .48, l: .018, c: 'd', jeu: .05, ev: .13 })],
        qipao: [t({ y0: 'e', y1: .16, ev: .015, c: 'h', m: 1, bord: 'd', fente: .03, jeu: .015 }), man({ ev: 0, lg: .22, c: 'h', m: 1, bord: 'd' }), cei({ y: .845, h: .035, c: 'd', jeu: .012 })],
        hanfu: [t({ y0: .72, y1: .04, ev: .2, c: 'b', plis: 6 }), t({ y0: 'e', y1: .1, ev: .2, c: 'h', m: 1, ouvert: .08, jeu: .036, bord: 'd' }), man({ ev: .15, c: 'h', m: 1, bord: 'd' }), cei({ y: .69, h: .05, c: 'd', jeu: .044 })],
        tang: [t({ y0: 'e', y1: .47, ev: .05, c: 'h', m: 1, jeu: .026 }), man({ ev: .02, c: 'h', m: 1, bord: '#F7F5EF' }), pan({ y0: .83, y1: .5, l: .008, c: 'd', jeu: .034 }), [.78, .7, .62, .54].map(y => pan({ y0: y, y1: y - .008, l: .04, c: 'd', jeu: .036 }))].flatMap(x => Array.isArray(x[0]) ? x : [x]),
        aodai: [t({ y0: 'e', y1: .12, ev: .06, c: 'h', m: 1, fente: .06, jeu: .018 }), man({ ev: .012, c: 'h', m: 1 }), cei({ y: .845, h: .035, c: 'h', jeu: .012 })],
        kebaya: [t({ y0: .6, y1: .06, ev: .02, c: 'b', m: 1 }), t({ y0: 'e', y1: .5, ev: .06, c: 'h', jeu: .026, bord: 'd' }), man({ ev: .02, c: 'h', bord: 'd' }), pan({ y0: .82, y1: .52, l: .014, c: 'd', jeu: .034 })],
        kampung: [t({ y0: 'e', y1: .42, ev: .06, c: 'h', jeu: .028 }), man({ ev: .03, c: 'h' }), t({ y0: .6, y1: .36, ev: .1, c: 'b', m: 1, jeu: .05 })],
        sabai: [t({ y0: .6, y1: .07, ev: .02, c: 'b', m: 1, bord: 'd' }), dra({ cote: 1, h: .14, c: 'h', bord: 'd' }), cei({ y: .6, h: .035, c: 'd' })],
        terno: [t({ y0: .8, y1: .05, ev: .16, c: 'h', m: 1, bord: 'd' }), man({ ev: .09, lg: .3, c: 'h', jeu: .05 })],
        barong: [t({ y0: 'e', y1: .46, ev: .05, c: 'h', jeu: .024 }), man({ ev: .02, c: 'h' }), pan({ y0: .82, y1: .5, l: .07, c: 'd', jeu: .031, m: 1 })],
        pareo: [t({ y0: .77, y1: .24, ev: .07, c: 'h', m: 1 })],
        pareom: [t({ y0: .59, y1: .26, ev: .08, c: 'b', m: 1 })],
        taovala: [t({ y0: .59, y1: .16, ev: .05, c: 'b' }), t({ y0: .62, y1: .38, ev: .1, c: '#D9B777', bord: '#A97B45', jeu: .05 }), cei({ y: .6, h: .03, c: '#6B4423', jeu: .06 })],
        poncho: [pon({ y1: .5, c: 'h', m: 1, bord: 'd' })],
        ruana: [pon({ y1: .42, c: 'h', m: 1, bord: 'd', large: .44 })],
        pollera: [t({ y0: .6, y1: .24, ev: .5, c: 'b', m: 1, bord: 'd', nb: 2, plis: 9 }), t({ y0: 'e', y1: .56, ev: 0, c: 'h' }), man({ ev: .05, lg: .7, c: 'h', bord: 'd' }), pon({ y1: .66, c: 'd', large: .24 })],
        huipil: [t({ y0: 'e', y1: .44, ev: .12, c: 'h', m: 1, bord: 'd', jeu: .034 }), man({ ev: .1, lg: .35, c: 'h', m: 1 }), t({ y0: .5, y1: .08, ev: .06, c: 'b' }), cei({ y: .82, h: .05, c: 'd', jeu: .05 })],
        folklorico: [t({ y0: .6, y1: .06, ev: .5, c: 'b', bord: 'd', nb: 3, plis: 10 }), man({ ev: .1, lg: .3, c: 'h', bord: 'd' }), t({ y0: 'e', y1: .72, ev: 0, c: 'h', bord: 'd', nb: 1, jeu: .04 }), cei({ y: .6, h: .05, c: 'd' })],
        baiana: [t({ y0: .6, y1: .05, ev: .42, c: 'b', plis: 9, bord: 'd' }), man({ ev: .08, lg: .4, c: 'h' }), dra({ cote: 1, h: .1, c: 'd', m: 1 })],
        quadrille: [t({ y0: .6, y1: .1, ev: .36, c: 'b', m: 1, bord: 'd', nb: 2, plis: 9 }), t({ y0: 'e', y1: .6, ev: 0, c: 'h' }), man({ ev: .06, lg: .45, c: 'h', bord: 'd' }), dra({ cote: 1, h: .1, c: 'd' })],
        veste: [t({ y0: 'e', y1: .56, ev: .02, c: 'd', ouvert: .11, jeu: .032 })],
        kilt: [t({ y0: .61, y1: .29, ev: .16, c: 'b', m: 1, plis: 12 }), cei({ y: .605, h: .035, c: '#111418' }), pan({ y0: .53, y1: .43, l: .045, l1: .05, c: '#D9CDBB', jeu: .06, ev: .1 })],
        irlandaise: [t({ y0: 'e', y1: .3, ev: .34, c: 'h', bord: 'd', nb: 2, plis: 7 }), man({ ev: .07, c: 'h', bord: 'd' }), pan({ y0: .8, y1: .62, l: .05, l1: .03, c: 'd', jeu: .032 })],
        dirndl: [t({ y0: .6, y1: .24, ev: .4, c: 'b', plis: 10, bord: 'd' }), t({ y0: .76, y1: .59, ev: 0, c: 'b', jeu: .026 }), pan({ y0: .6, y1: .27, l: .09, l1: .15, c: 'd', ev: .42, jeu: .035 }), man({ ev: .07, lg: .28, c: '#FFFFFF', jeu: .03 })],
        bretelles: [t({ y0: .61, y1: .3, ev: .05, c: 'b', jeu: .024 }), dra({ cote: 1, h: .035, c: 'b' }), dra({ cote: -1, h: .035, c: 'b', jeu: .036 }), cei({ y: .61, h: .035, c: 'd' })],
        bunad: [t({ y0: .6, y1: .07, ev: .28, c: 'b', bord: 'd', nb: 2, plis: 9 }), t({ y0: .8, y1: .59, ev: 0, c: 'd', jeu: .026 }), man({ ev: .06, c: '#FFFFFF' }), pan({ y0: .58, y1: .12, l: .08, l1: .13, c: '#F7F5EF', ev: .3 })],
        flamenco: [t({ y0: .8, y1: .05, ev: .15, c: 'h', m: 1, volants: 1.5, bord: 'd', nb: 2 }), man({ ev: .1, lg: .4, c: 'h', m: 1 }), dra({ cote: 1, h: .08, c: 'd' })],
        minho: [t({ y0: .6, y1: .16, ev: .32, c: 'b', m: 1, bord: 'd', plis: 9 }), t({ y0: .8, y1: .58, ev: 0, c: 'd', jeu: .028 }), man({ ev: .06, c: '#FFFFFF' }), pan({ y0: .59, y1: .24, l: .09, l1: .14, c: 'h', ev: .34 })],
        tarentelle: [t({ y0: .6, y1: .17, ev: .34, c: 'b', bord: 'd', nb: 2, plis: 8 }), t({ y0: .77, y1: .6, ev: 0, c: 'h', jeu: .028 }), man({ ev: .09, lg: .55, c: '#FFFFFF', jeu: .03 }), pan({ y0: .59, y1: .24, l: .08, l1: .12, c: '#F7F5EF', ev: .36 })],
        fustanelle: [t({ y0: .61, y1: .31, ev: .55, c: '#F7F5EF', plis: 14 }), t({ y0: 'e', y1: .6, ev: 0, c: 'h', ouvert: .1, bord: 'd' }), cei({ y: .61, h: .08, c: 'd' })],
        peplos: [t({ y0: 'e', y1: .05, ev: .1, c: 'h', bord: 'd', plis: 9 }), t({ y0: 'e', y1: .55, ev: .06, c: 'h', bord: 'd', jeu: .036 }), cei({ y: .62, h: .035, c: 'd', jeu: .046 })],
        breton: [t({ y0: 'e', y1: .5, ev: .04, c: 'h', m: 1 }), man({ ev: .015, c: 'h', m: 1 })],
        cancan: [t({ y0: .61, y1: .26, ev: .55, c: 'b', bord: 'd', nb: 2, plis: 12, volants: 1 }), t({ y0: .77, y1: .6, ev: 0, c: 'h', jeu: .024 }), cei({ y: .61, h: .04, c: 'd' })],
        paysanne: [t({ y0: .61, y1: .08, ev: .28, c: 'b', m: 1, bord: 'd', plis: 9 }), man({ ev: .08, c: '#FFFFFF', bord: 'd' }), t({ y0: 'e', y1: .6, ev: 0, c: '#FFFFFF' }), pan({ y0: .59, y1: .12, l: .09, l1: .15, c: '#F7F5EF', ev: .3 }), cei({ y: .61, h: .03, c: 'd' })],
        sarafane: [t({ y0: .79, y1: .05, ev: .24, c: 'h', bord: 'd', nb: 2, jeu: .026 }), pan({ y0: .79, y1: .06, l: .028, c: 'd', ev: .24, jeu: .036 }), man({ ev: .08, c: '#F7F5EF', bord: 'd', jeu: .026 })],
        vychyvanka: [t({ y0: 'e', y1: .46, ev: .06, c: '#F7F5EF', bord: 'd', jeu: .026 }), man({ ev: .06, c: '#F7F5EF', bord: 'd' }), pan({ y0: .82, y1: .62, l: .045, c: 'd', jeu: .036, m: 1 }), cei({ y: .59, h: .045, c: 'b', jeu: .04 })],
        rouchnyk: [t({ y0: .61, y1: .1, ev: .26, c: 'b', m: 1, bord: 'd', nb: 1 }), man({ ev: .08, c: '#F7F5EF', bord: 'd' }), t({ y0: 'e', y1: .59, ev: 0, c: '#F7F5EF' }), pan({ y0: .82, y1: .64, l: .045, c: 'd', jeu: .034 }), cei({ y: .61, h: .05, c: 'd' })],
        ie: [t({ y0: .61, y1: .1, ev: .14, c: 'b', plis: 7 }), man({ ev: .1, c: '#FFFFFF', bord: 'd', m: 1 }), t({ y0: 'e', y1: .59, ev: 0, c: '#FFFFFF' }), pan({ y0: .58, y1: .13, l: .1, l1: .13, c: 'd', m: 1, ev: .15 }), cei({ y: .61, h: .045, c: 'd' })],
        gilet: [t({ y0: 'e', y1: .53, ev: .03, c: 'h', ouvert: .09, bord: 'd', jeu: .036 }), man({ ev: .06, c: '#FFFFFF' }), cei({ y: .59, h: .08, c: 'd' })],
        tchokha: [t({ y0: 'e', y1: .22, ev: .17, c: 'h', ouvert: .04, bord: 'd', jeu: .03 }), man({ ev: .06, c: 'h', bord: 'd' }), cei({ y: .6, h: .035, c: 'd', jeu: .04 }), pan({ y0: .74, y1: .7, l: .1, c: 'd', jeu: .038 })],
        kartuli: [t({ y0: 'e', y1: .04, ev: .24, c: 'h', bord: 'd', jeu: .024 }), man({ ev: .13, c: 'h', bord: 'd' }), pan({ y0: .82, y1: .06, l: .035, c: 'd', ev: .24, jeu: .033 }), cei({ y: .61, h: .045, c: 'd', jeu: .034 })],
        lainage: [t({ y0: .61, y1: .08, ev: .2, c: 'b', m: 1, plis: 8 }), t({ y0: 'e', y1: .58, ev: 0, c: 'h', ouvert: .06, bord: 'd' }), man({ ev: .06, c: '#F7F5EF' }), dra({ cote: 1, h: .13, c: '#F7F5EF', bord: 'd' })],
        gakti: [t({ y0: 'e', y1: .36, ev: .28, c: 'h', bord: 'd', nb: 2, jeu: .03 }), man({ ev: .03, c: 'h', bord: 'd' }), cei({ y: .6, h: .05, c: 'd', jeu: .042 }), cei({ y: .8, h: .05, c: 'd', jeu: .045 })],
        western: [t({ y0: 'e', y1: .56, ev: 0, c: 'd', ouvert: .1, jeu: .03 }), t({ y0: .61, y1: .3, ev: .16, c: 'b', jeu: .024 })],
        gilfrange: [t({ y0: 'e', y1: .55, ev: .03, c: 'd', ouvert: .1, jeu: .032 })],
        carnaval: [t({ y0: .6, y1: .32, ev: .45, c: 'b', bord: 'd', nb: 2, plis: 11, volants: 1 }), man({ ev: .13, lg: .32, c: 'd', jeu: .04 }), cei({ y: .74, h: .1, c: 'd', jeu: .024 }), cei({ y: .61, h: .06, c: 'd' })],
        karabela: [t({ y0: .6, y1: .06, ev: .34, c: 'b', bord: 'd', nb: 2, plis: 9 }), t({ y0: 'e', y1: .6, ev: 0, c: 'h', bord: 'd' }), man({ ev: .1, lg: .5, c: 'h', bord: 'd' }), cei({ y: .61, h: .04, c: 'd' })],
        lamba: [t({ y0: .61, y1: .08, ev: .05, c: 'b', m: 1, bord: 'd' }), dra({ cote: 1, h: .19, c: 'b', m: 1, bord: 'd', bas: .6 })],
        zoulou: [t({ y0: .6, y1: .28, ev: .24, c: 'b', m: 1, bord: 'd', nb: 1 }), cei({ y: .6, h: .06, c: 'd' }), dra({ cote: 1, h: .16, c: 'h', m: 1, bord: 'd' })],
        ndebele: [pon({ y1: .3, c: 'h', m: 1, bord: 'd', large: .42 }), t({ y0: .6, y1: .22, ev: .06, c: 'b' })]
    };
    // Une jupe ou une robe fermée, plus longue que le genou
    const ferme = id => (PATRONS[id] || []).some(([n, o]) => n === 'tissu' && !o.ouvert && !o.fente && (o.y0 === 'e' || o.y0 > .57) && o.y1 < .38);
    window.Couture = { coudre, PATRONS, ferme };
})();
