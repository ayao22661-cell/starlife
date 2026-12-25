/**
 * STARLIFE — Le constructeur de visage
 * Une vraie tête 3D fabriquée à partir de choix simples : teint, forme, yeux, sourcils, nez, bouche, coiffure, barbe.
 * Ou à partir d'une photo : tout se passe sur l'appareil du joueur, rien n'est envoyé.
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const TEINTS = ['#2E1A10', '#3E2415', '#54331E', '#6B4428', '#845734', '#A06B42', '#B98255', '#C9935F', '#D6A273', '#E2B488', '#ECC6A0'];
    const PAR_PAYS = { ci: [2, 1, 3], ng: [1, 2, 3], jp: [9, 8, 10], kr: [9, 10, 8], cn: [9, 8, 7], th: [7, 6, 8], id: [6, 7, 5], in: [5, 6, 4], br: [5, 3, 7], us: [4, 8, 2], uk: [9, 4, 7], fr: [8, 5, 3], de: [9, 8, 5], med: [7, 8, 6], lat: [6, 8, 5], eur: [9, 8, 10] };
    const CHEVEUX = ['#120C0A', '#2B1A12', '#4A2C1A', '#6B4423', '#8A3B1E', '#B5622B', '#C99A55', '#E8CF95', '#9A9A9F', '#E9E9EC', '#C0263A', '#E86AA6', '#8A5BD6', '#1767B3', '#17A2A2', '#2E9E5B'];
    const IRIS = ['#2A1810', '#4B2C18', '#7A4B22', '#6B7A3A', '#3E8A5A', '#3B78B5', '#7C8FA3'];
    const OPTIONS = {
        forme: ['ovale', 'rond', 'carre', 'fin', 'coeur', 'long'],
        yeux: ['amande', 'ronds', 'grands', 'rieurs', 'doux', 'cils', 'bridés', 'malins'],
        sourcils: ['naturels', 'fins', 'epais', 'arques', 'droits'],
        nez: ['petit', 'rond', 'large', 'long', 'pointu'],
        bouche: ['sourire', 'rire', 'neutre', 'pulpeuse', 'coin', 'petite'],
        cheveux: ['rase', 'court', 'plat', 'afro', 'boucles', 'tresses', 'locks', 'chignon', 'puffs', 'carre', 'long', 'queue', 'meche', 'crete', 'foulard', 'voile', 'degrade', 'nattes', 'bantu', 'perles', 'couronnetresse', 'deuxtresses', 'macarons', 'epingle', 'chignonbas', 'frange', 'ondule', 'mulet', 'afropuff', 'queuebasse', 'gele', 'turban', 'cheche', 'keffieh', 'fichu', 'chauve'],
        barbe: ['aucune', 'moustache', 'bouc', 'courte', 'pleine'],
        detail: ['aucun', 'rousseur', 'joues', 'grain', 'paillettes']
    };
    // Les coiffures en tissu : la couleur est celle de l'étoffe
    const ETOFFES = ['foulard', 'voile', 'gele', 'turban', 'cheche', 'keffieh', 'fichu'], TISSUS = ['#F7F5EF', '#E86AA6', '#C9202E', '#F2621D', '#FFB81C', '#2E9E5B', '#17A2A2', '#1767B3', '#24355F', '#8A5BD6', '#8C1F2E', '#C9A27A', '#5B3A20', '#5A6E88', '#111418'];
    const H_F = ['afro', 'boucles', 'tresses', 'chignon', 'puffs', 'carre', 'long', 'queue', 'foulard', 'meche'], H_M = ['rase', 'court', 'plat', 'locks', 'court', 'crete', 'meche', 'boucles', 'afro', 'rase'];
    const LISSES = ['court', 'meche', 'carre', 'long', 'queue', 'chignon'];

    // P : le pays de la personne (le tien par défaut)
    function auHasard(sexe, graine, P = window.PAYS_ACTIF) {
        const pays = P ? P.peau || P.id : 'ci', brun = ['ci', 'ng', 'med', 'lat'].includes(pays), asie = ['jp', 'kr', 'cn', 'th', 'id', 'in'].includes(pays);
        // Même graine, même visage ; deux graines voisines donnent deux visages différents
        let n = graine === undefined ? Math.floor(Math.random() * 1e9) : Math.imul(Math.floor(graine * 4) + 7, 2654435761);
        const r = l => { n = n + 0x6D2B79F5 | 0; let q = Math.imul(n ^ n >>> 15, 1 | n); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return l[((q ^ q >>> 14) >>> 0) % l.length]; };
        let h = r(sexe === 'f' ? H_F : H_M); if (asie && !LISSES.includes(h) && h !== 'rase') h = r(sexe === 'f' ? ['carre', 'long', 'queue', 'chignon', 'meche'] : ['court', 'meche', 'court']);
        if (h === 'foulard' && pays !== 'ci' && pays !== 'ng') h = 'long';
        // Les coiffures de sa région, le plus souvent
        if (P && window.Regions && r([0, 1, 2, 3])) h = r(window.Regions.coiffes(P.id, sexe));
        return {
            peau: TEINTS[r(PAR_PAYS[pays] || [4, 7, 9])], chev: CHEVEUX[r(asie || brun ? [0, 0, 1] : [0, 1, 2, 3, 5, 6])], iris: IRIS[r(asie || brun ? [0, 1] : [0, 1, 2, 3, 5])],
            forme: r(OPTIONS.forme), yeux: r(sexe === 'f' ? ['amande', 'cils', 'grands', 'rieurs', 'doux'] : ['amande', 'ronds', 'malins', 'doux', 'rieurs']), sourcils: r(sexe === 'f' ? ['fins', 'arques', 'naturels'] : ['naturels', 'epais', 'droits']),
            nez: r(OPTIONS.nez), bouche: r(['sourire', 'rire', 'neutre', 'pulpeuse', 'coin', 'sourire']), cheveux: h, tissu: h === 'keffieh' ? TISSUS[r([0, 0, 2])] : TISSUS[r([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])], barbe: sexe === 'f' ? 'aucune' : r(['aucune', 'aucune', 'moustache', 'bouc', 'courte', 'pleine']), detail: r(['aucun', 'aucun', 'joues', 'grain', 'rousseur'])
        };
    }

    // ───────── LA TÊTE EN 3D ─────────
    // Repère : tête de -1 (menton) à 1 (sommet), visage vers z+
    const LARGEUR = {
        ovale: y => y < 0 ? 1 - .24 * y * y : 1, rond: y => 1.08 - .04 * y * y, carre: y => y < 0 ? 1.03 + .3 * -y * (1 + y) : 1.02, fin: y => y < 0 ? .93 - .3 * y * y : .94,
        coeur: y => y < 0 ? 1.03 - .42 * y * y + .1 * y : 1.07, long: y => .92 - (y < 0 ? .14 * y * y : 0)
    };
    function deformer(geo, forme) {
        const p = geo.attributes.position, l = LARGEUR[forme] || LARGEUR.ovale, h = forme === 'long' ? 1.08 : 1;
        for (let i = 0; i < p.count; i++) { const y = p.getY(i), w = l(Math.max(-1, Math.min(1, y))); p.setXYZ(i, p.getX(i) * .82 * w, y * h, p.getZ(i) * .88 * (.55 + .45 * w)); }
        geo.computeVertexNormals();
        return geo;
    }
    function construire(v, O = {}) {
        const { THREE, mergeGeometries } = window.LECTEUR_3D, g = new THREE.Group(), forme = v.forme || 'ovale';
        const nu = x => { const n = x.index ? x.toNonIndexed() : x; Object.keys(n.attributes).forEach(k => { if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); }); return n; };
        const fusion = l => mergeGeometries(l.map(nu));
        const boule = (r, x, y, z, sx = 1, sy = 1, sz = 1, d = 10) => { const b = new THREE.SphereGeometry(r, d, d - 2); b.scale(sx, sy, sz); b.translate(x, y, z); return b; };
        // Peau : crâne, oreilles, nez, cou
        const peau = [deformer(new THREE.SphereGeometry(1, 30, 24), forme)];
        const L = (LARGEUR[forme] || LARGEUR.ovale)(0) * .82;
        // Cheveux longs ou voile : les oreilles restent dessous
        if (!['long', 'carre', 'voile', 'keffieh', 'cheche', 'fichu', 'frange', 'ondule'].includes(v.cheveux)) [-1, 1].forEach(s => peau.push(boule(.19, s * (L + .02), -.05, -.02, .5, 1.15, .8)));
        if (!v.photo) {
            const N = { petit: [.1, .85, .9, 1], rond: [.14, 1, .85, .95], large: [.14, 1.45, .8, .85], long: [.12, .8, 1.7, 1.1], pointu: [.11, .75, 1.15, 1.6] }[v.nez] || [.12, 1, 1, 1];
            peau.push(boule(N[0], 0, -.17, .86, N[1], N[2], N[3]));
        }
        const cou = new THREE.CylinderGeometry(.34, .4, .75, 12); cou.translate(0, -1.05, -.12); peau.push(cou);
        const mPeau = new THREE.MeshStandardMaterial({ color: v.peau, roughness: .75 });
        g.add(new THREE.Mesh(fusion(peau), mPeau));
        // Traits peints sur une fine peau transparente
        const face = new THREE.SphereGeometry(1.008, 30, 30, Math.PI / 2 - 1.25, 2.5, .55, 2.25), fp = face.attributes.position, uv = face.attributes.uv;
        for (let i = 0; i < fp.count; i++) uv.setXY(i, (fp.getX(i) + 1) / 2, (fp.getY(i) + 1) / 2);
        deformer(face, forme);
        const tx = new THREE.CanvasTexture(peindre(v, O.fin ? 512 : 256, O)); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
        const mf = new THREE.Mesh(face, new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
        g.add(mf);
        const c = coiffure(v, forme, { THREE, boule });
        if (c.length) { const m = new THREE.Mesh(fusion(c), new THREE.MeshStandardMaterial({ color: ETOFFES.includes(v.cheveux) ? v.tissu || '#E86AA6' : v.chev, roughness: .85, flatShading: true })); g.add(m); (c.orne || []).forEach(([k, l]) => g.add(new THREE.Mesh(fusion(l), new THREE.MeshStandardMaterial({ color: k, roughness: .45 })))); }
        g.traverse(x => { if (x.isMesh) { x.castShadow = x !== mf; x.userData.tete = true; } });
        return g;
    }
    // Une calotte de cheveux : on garde ce qui est au-dessus de la ligne d'implantation (devant → nuque)
    function calotte(T, r, devant, cotes, nuque, forme, bosse) {
        const s = new T.SphereGeometry(r, 44, 34).toNonIndexed(), p = s.attributes.position, ok = [];
        for (let i = 0; i < p.count; i += 3) {
            
            const seuilA = a => a < .3 ? devant : a < .42 ? devant + (cotes - devant) * (a - .3) / .12 : cotes + (nuque - cotes) * (a - .42) / .58;
            const bord = [0, 1, 2].map(k => seuilA(Math.atan2(Math.abs(p.getX(i + k)), p.getZ(i + k)) / Math.PI) * r);
            // Au bord, les points glissent jusqu'à la ligne d'implantation : elle reste nette
            if ([0, 1, 2].some(k => p.getY(i + k) > bord[k])) for (let k = 0; k < 3; k++) {
                let q = 1; const az = Math.atan2(Math.abs(p.getX(i + k)), p.getZ(i + k)) / Math.PI; if (p.getY(i + k) < bord[k]) { const h = Math.hypot(p.getX(i + k), p.getZ(i + k)) || 1, n = Math.sqrt(Math.max(0, r * r - bord[k] * bord[k])) / h; p.setXYZ(i + k, p.getX(i + k) * n, bord[k], p.getZ(i + k) * n); } if (az < .5) q = 1.02 / r + (1 - 1.02 / r) * Math.max(0, Math.min(1, Math.max((az - .3) / .2, (p.getY(i + k) / r - .5) * 3))); if (bosse) q *= 1 + bosse * Math.sin(p.getX(i + k) * 11) * Math.sin(p.getY(i + k) * 11) * Math.sin(p.getZ(i + k) * 11); ok.push(p.getX(i + k) * q, p.getY(i + k) * q, p.getZ(i + k) * q); }
        }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ok, 3)); g.computeVertexNormals();
        return deformer(g, forme);
    }
    // Les tours d'étoffe d'un turban
    const PI = Math.PI, tours = (T, n) => Array.from({ length: n }, (_, i) => { const c = new T.TorusGeometry(.92 - i * .06, .2 - i * .015, 6, 24); c.scale(.92, 1, 1); c.rotateX(PI / 2 - .1); c.rotateZ((i % 2 ? 1 : -1) * .17); c.translate(0, .5 + i * .16, -.04); return c; });
    function coiffure(v, forme, { THREE: T, boule }) {
        const cap = (r, d, c, n, b) => calotte(T, r, d, c, n, forme, b);
        const tige = (x, y, z, l, r, inc = 0) => { const c = new T.CapsuleGeometry(r, l, 3, 7); c.translate(0, -l / 2, 0); c.rotateZ(inc); c.translate(x, y, z); return c; };
        // Mèches tout autour, sauf devant le visage
        const autour = (n, y, l, r, R = .92) => Array.from({ length: n }, (_, i) => { const a = 1.15 + (i / (n - 1)) * (2 * Math.PI - 2.3); return tige(Math.sin(a) * R * .9, y - (i % 2) * .05, Math.cos(a) * R * .9, l * (.88 + (i * 7 % 5) * .05), r, -Math.sin(a) * -.1); });
        switch (v.cheveux) {
            case 'chauve': return [];
            case 'rase': return [cap(1.018, .5, .02, -.3)];
            case 'court': return [cap(1.09, .5, .05, -.4, .03), boule(.7, 0, .56, .06, 1.02, .72, 1.05, 14)];
            case 'plat': { const c = new T.CylinderGeometry(.8, .74, .55, 14); c.translate(0, .98, -.05); return [cap(1.05, .5, .05, -.35), c]; }
            case 'afro': { const s = new T.IcosahedronGeometry(1.36, 4), p = s.attributes.position, ok = []; for (let i = 0; i < p.count; i += 3) { const y = p.getY(i), z = p.getZ(i); if (z > .5 && y < .62 - Math.abs(p.getX(i)) * .35) continue; if (y < -.72) continue; for (let k = 0; k < 3; k++) { const x = p.getX(i + k), yy = p.getY(i + k), zz = p.getZ(i + k), q = 1 + .05 * Math.sin(x * 9) * Math.sin(yy * 9 + 1) * Math.sin(zz * 9); ok.push(x * q * .98, yy * q + .18, zz * q * .98 - .1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ok, 3)); g.computeVertexNormals(); return [g, cap(1.04, .5, .05, -.4)]; }
            case 'boucles': { const l = [cap(1.05, .5, .05, -.45)]; for (let i = 0; i < 95; i++) { const y = 1 - (i + .5) / 95 * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .3 && y < .52) continue; if (y < -.1 && z > -.1) continue; l.push(boule(.23, x * .92, y * 1.05 + .06, z * .97, 1, 1, 1, 6)); } return l; }
            case 'tresses': return [cap(1.05, .5, .02, -.4), ...autour(17, .1, 1.15, .075)];
            case 'locks': return [cap(1.07, .5, .02, -.4), ...autour(13, .25, .85, .115, .98), ...[-.5, -.2, .15, .45].map((x, i) => tige(x, .8, .62, .2, .1, x * .9))];
            case 'chignon': return [cap(1.06, .48, .02, -.45), boule(.42, 0, 1.12, -.35, 1, .95, 1, 12)];
            case 'puffs': return [cap(1.05, .48, .02, -.45), boule(.5, -.78, .82, -.15, 1, 1, 1, 10), boule(.5, .78, .82, -.15, 1, 1, 1, 10)];
            case 'carre': return [cap(1.12, .5, -.62, -.72), boule(.6, 0, .72, .3, 1.15, .5, 1, 12)];
            case 'long': { const b = new T.CapsuleGeometry(.72, 1.25, 5, 14); b.scale(1.12, 1, .42); b.translate(0, -.75, -.62); return [cap(1.11, .5, -.55, -.75), b, tige(-.78, .1, .1, 1.35, .15, -.06), tige(.78, .1, .1, 1.35, .15, .06)]; }
            case 'queue': return [cap(1.06, .48, .02, -.45), boule(.2, 0, .62, -1, 1, 1, 1, 8), (() => { const c = new T.CapsuleGeometry(.23, 1.25, 4, 9); c.translate(0, -.7, 0); c.rotateX(.28); c.translate(0, .62, -1.12); return c; })()];
            case 'meche': return [cap(1.1, .5, .05, -.4), boule(.62, .22, .72, .42, 1.25, .5, .85, 12), boule(.34, -.42, .62, .62, 1.2, .55, .7, 10)];
            case 'crete': return [cap(1.015, .52, .1, -.25), ...Array.from({ length: 9 }, (_, i) => { const a = -.75 + i * .28; return boule(.24, 0, Math.cos(a) * 1.06, -Math.sin(a) * .95, .7, 1.25, 1, 7); })];
            case 'foulard': return [cap(1.14, .42, -.1, -.4, .02), boule(.3, .3, 1.02, .5, 1.3, .8, .9, 9), boule(.3, -.12, 1.1, .5, 1.1, .9, .9, 9)];
            case 'degrade': return [cap(1.012, .5, .12, -.2), cap(1.1, .5, .52, .42, .02), boule(.7, 0, .62, .06, 1.02, .7, 1.05, 14)];
            case 'nattes': { const l = [cap(1.02, .5, .04, -.42)]; for (let i = 0; i < 9; i++) { const x = -.72 + i * .18, R = Math.sqrt(1.03 - x * x), c = new T.TorusGeometry(R, .062, 5, 18, 2.5); c.rotateY(-PI / 2); c.scale(1, 1, .92); c.rotateX(-.42); c.translate(x * .84, 0, 0); l.push(c, tige(x * .75, -.35, -.86, .5, .06)); } return l; }
            case 'bantu': { const l = [cap(1.025, .5, .04, -.42)]; [[0, .72], [-.5, .62], [.5, .62], [-.25, .1], [.25, .1], [-.72, .12], [.72, .12], [0, -.42], [-.48, -.42], [.48, -.42]].forEach(([x, z]) => { const y = Math.sqrt(Math.max(.05, 1.02 - x * x - z * z)); l.push(boule(.17, x * .88, y * 1.05, z * .92, 1, 1, 1, 8), boule(.1, x * .93, y * 1.05 + .15, z * .95, 1, 1, 1, 7)); }); return l; }
            case 'perles': { const l = [cap(1.05, .5, .02, -.4), ...autour(17, .1, .95, .07)]; l.orne = ['#FFD23F', '#F7F5EF', '#C9202E'].map((c, k) => [c, Array.from({ length: 17 }, (_, i) => { const a = 1.15 + i / 16 * (2 * PI - 2.3), y = -.82 - (i % 2) * .05 - k * .14; return boule(.095, Math.sin(a) * .87, y, Math.cos(a) * .87, 1, .8, 1, 7); })]); return l; }
            case 'couronnetresse': { const l = [cap(1.055, .5, .02, -.45)]; for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2; l.push(boule(.135, Math.sin(a) * .79, .66 + Math.cos(a) * .1, Math.cos(a) * .78 - .04, 1.15, .95, 1.15, 7)); } return l; }
            case 'deuxtresses': { const l = [cap(1.07, .5, -.02, -.5)]; [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) l.push(boule(.17 - i * .009, s * (.86 - (i % 2) * .03), -.18 - i * .19, .1 + Math.min(i, 3) * .05, 1, .85, .9, 7)); }); l.orne = [['#C9202E', [-1, 1].map(s => boule(.12, s * .85, -1.86, .25, 1, .7, 1, 8))]]; return l; }
            case 'macarons': return [cap(1.07, .5, .02, -.45), ...[-1, 1].flatMap(s => [boule(.33, s * .64, .95, -.12, 1, 1, .85, 12), boule(.2, s * .64, 1.12, -.02, 1, .8, .8, 9)]), boule(.5, 0, .7, .52, 1.25, .42, .75, 12)];
            case 'epingle': { const l = [cap(1.07, .5, .02, -.45), boule(.42, 0, 1.02, -.42, 1.15, .85, 1, 12), boule(.28, 0, 1.3, -.42, 1.1, .75, 1, 10)], c = new T.CylinderGeometry(.03, .03, 1.5, 6); c.rotateZ(PI / 2 - .25); c.translate(0, 1.1, -.42); l.orne = [['#C9202E', [c, boule(.1, .73, 1.29, -.42), boule(.07, -.73, .91, -.42)]]]; return l; }
            case 'chignonbas': return [cap(1.07, .5, -.05, -.55), boule(.4, 0, -.28, -.98, 1.15, .95, .9, 12)];
            case 'frange': { const b = new T.CapsuleGeometry(.72, 1.05, 5, 14); b.scale(1.12, 1, .42); b.translate(0, -.65, -.62); return [cap(1.12, .34, -.55, -.75), b, tige(-.8, .1, .12, 1.05, .15, -.04), tige(.8, .1, .12, 1.05, .15, .04)]; }
            case 'ondule': { const l = [cap(1.12, .5, -.3, -.7, .03)]; for (let i = 0; i < 46; i++) { const a = 1.25 + (i % 12) / 11 * (2 * PI - 2.5), k = Math.floor(i / 12), y = -.12 - k * .36 - (i % 2) * .16; l.push(boule(.29 - k * .02, Math.sin(a) * (.86 + k * .06), y, Math.cos(a) * .84 - .04, 1, 1.05, .9, 7)); } return l; }
            case 'mulet': { const b = new T.CapsuleGeometry(.5, .75, 4, 12); b.scale(1.2, 1, .45); b.translate(0, -.6, -.82); return [cap(1.09, .5, .08, -.5, .03), boule(.66, 0, .6, .15, 1.05, .7, 1, 14), b]; }
            case 'afropuff': { const s = new T.IcosahedronGeometry(.78, 3), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + .07 * Math.sin(x * 14) * Math.sin(y * 14 + 1) * Math.sin(z * 14); p.setXYZ(i, x * q, y * q + 1.12, z * q - .4); } s.computeVertexNormals(); return [cap(1.04, .5, .02, -.45), s]; }
            case 'queuebasse': return [cap(1.07, .5, .02, -.55), boule(.19, 0, -.36, -.98, 1, 1, 1, 8), (() => { const c = new T.CapsuleGeometry(.2, 1.15, 4, 9); c.translate(0, -.7, 0); c.rotateX(.1); c.translate(0, -.36, -1.06); return c; })()];
            case 'gele': { const l = [cap(1.12, .46, .1, -.35)]; for (let i = 0; i < 5; i++) { const c = new T.TorusGeometry(.84 + i * .035, .2 - i * .015, 6, 22); c.scale(1, 1, .9); c.rotateX(PI / 2 - .32 + (i % 2) * .16); c.rotateZ((i % 2 ? 1 : -1) * .13); c.translate(0, .54 + i * .14, -.14 - i * .05); l.push(c); } l.push(boule(.88, 0, 1.0, -.34, 1.1, .5, .95, 14), boule(.36, .6, 1.12, .3, 1.2, .75, .5, 9)); return l; }
            case 'turban': return [cap(1.1, .5, .16, -.25), ...tours(T, 4), boule(.8, 0, .92, -.05, 1, .55, 1, 14)];
            case 'cheche': { const c = new T.CylinderGeometry(.66, .98, .62, 16, 1, false); c.translate(0, -1.12, -.08); const t = new T.TorusGeometry(.7, .2, 7, 20); t.rotateX(PI / 2 - .12); t.translate(0, -.98, -.06); return [cap(1.12, .5, -.85, -.95), ...tours(T, 4), boule(.8, 0, .92, -.05, 1, .55, 1, 14), t, c]; }
            case 'keffieh': { const c = new T.CylinderGeometry(.8, 1.28, 1, 18, 1, true, .62, 2 * PI - 1.24); c.translate(0, -1.02, -.1); const l = [cap(1.14, .5, -.92, -1), c]; l.orne = [['#14161C', [.62, .74].map(y => { const t = new T.TorusGeometry(Math.sqrt(1.3 - y * y) * .98, .055, 6, 26); t.scale(.86, .92, 1); t.rotateX(PI / 2 - .08); t.translate(0, y, -.02); return t; })]]; return l; }
            case 'fichu': { const c = new T.ConeGeometry(.95, 1.15, 4); c.scale(1, -1, .35); c.rotateY(PI / 4); c.translate(0, -.72, -.78); return [cap(1.1, .56, -.72, -.85), c, boule(.13, 0, -1.02, .5, 1.2, .9, .9, 8), tige(-.06, -1.06, .52, .28, .06, -.3), tige(.06, -1.06, .52, .28, .06, .3)]; }
            case 'voile': { const c = new T.CylinderGeometry(.62, 1.15, .8, 16, 1, false); c.translate(0, -1.15, -.1); return [cap(1.13, .5, -.98, -1), c]; }
        }
        return [];
    }

    // ───────── LES TRAITS ─────────
    const melange = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((n, i) => Math.round(n + (y[i] - n) * k).toString(16).padStart(2, '0')).join(''); };
    const images = {};
    function peindre(v, T = 256, O = {}) {
        const c = document.createElement('canvas'); c.width = c.height = T;
        const x = c.getContext('2d');
        x.setTransform(T / 2, 0, 0, -T / 2, T / 2, T / 2); // même repère que la tête
        x.lineCap = x.lineJoin = 'round';
        const ov = (a, b, r, s, f, rot = 0) => { x.beginPath(); x.ellipse(a, b, r, s, rot, 0, 7); x.fillStyle = f; x.fill(); };
        if (v.photo && images[v.photo]) {
            // La photo, fondue sur les bords pour rejoindre le teint
            const t = document.createElement('canvas'); t.width = t.height = T; const y = t.getContext('2d');
            y.drawImage(images[v.photo], T * .1, T * .04, T * .8, T * .94);
            y.globalCompositeOperation = 'destination-in';
            y.setTransform(T * .4, 0, 0, T * .47, T / 2, T * .51);
            const d = y.createRadialGradient(0, 0, .62, 0, 0, .98); d.addColorStop(0, '#000'); d.addColorStop(1, 'transparent');
            y.fillStyle = d; y.fillRect(-2, -2, 4, 4);
            x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, 0, 0);
            return c;
        }
        const poil = melange(v.chev, '#120C0A', .35), ombre = melange(v.peau, '#3A1510', .45), levre = melange(v.peau, '#B0303A', .42);
        // Barbe
        if (v.barbe === 'courte' || v.barbe === 'pleine') { x.globalAlpha = v.barbe === 'pleine' ? .95 : .42; x.beginPath(); x.moveTo(-.84, -.12); x.quadraticCurveTo(-.7, -.95, 0, -1); x.quadraticCurveTo(.7, -.95, .84, -.12); x.quadraticCurveTo(.6, -.42, .4, -.36); x.quadraticCurveTo(0, -.24, -.4, -.36); x.quadraticCurveTo(-.6, -.42, -.84, -.12); x.fillStyle = poil; x.fill(); x.globalAlpha = 1; ov(0, -.52, .24, .1, v.peau); }
        if (v.barbe === 'bouc') { ov(0, -.78, .2, .15, poil); }
        if (['moustache', 'bouc'].includes(v.barbe)) { x.beginPath(); x.moveTo(-.27, -.44); x.quadraticCurveTo(0, -.24, .27, -.44); x.quadraticCurveTo(0, -.36, -.27, -.44); x.fillStyle = poil; x.fill(); }
        // Détails
        if (v.detail === 'joues') { x.globalAlpha = .3; ov(-.5, -.28, .17, .12, '#E8506A'); ov(.5, -.28, .17, .12, '#E8506A'); x.globalAlpha = 1; }
        if (v.detail === 'rousseur') for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; ov(s * (.26 + (i * 37 % 30) / 100), -.2 - (i * 53 % 16) / 100, .014, .014, ombre); }
        if (v.detail === 'grain') ov(.36, -.42, .026, .026, '#2A130C');
        if (v.detail === 'paillettes') for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; ov(s * (.42 + (i * 37 % 24) / 100), -.1 - (i * 53 % 14) / 100, .016, .016, ['#FFD86B', '#FFFFFF', '#FF9FD0'][i % 3]); }
        // Maquillage (beaute.js) : le masque, puis les joues et les paupières, sous les yeux
        const F = v.fard || {}, voile = (a, b, r, s, k, o) => { x.save(); x.translate(a, b); x.scale(r, s); const d = x.createRadialGradient(0, 0, .1, 0, 0, 1); d.addColorStop(0, k); d.addColorStop(1, k + '00'); x.globalAlpha = o; x.fillStyle = d; x.fillRect(-1, -1, 2, 2); x.restore(); }, eclat = (a, b, r, k = '#FFFFFF') => { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .32 : r, t = i * Math.PI / 4; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.closePath(); x.fillStyle = k; x.fill(); };
        if (F.m) { ov(0, -.12, .72, .8, '#A9D69A'); ov(0, -.55, .27, .14, v.peau); }
        if (F.b) { [-1, 1].forEach(s => { voile(s * .5, -.24, .27, .2, F.b.k, F.b.s ? .75 : .62); if (F.b.s) eclat(s * .5, -.15, .05); }); }
        // Yeux
        const E = { amande: [.17, .1], ronds: [.14, .135], grands: [.185, .165], rieurs: [.17, .1], doux: [.165, .1], cils: [.175, .125], 'bridés': [.18, .072], malins: [.17, .088] }[v.yeux] || [.17, .11];
        [-1, 1].forEach(s => {
            x.save(); x.translate(s * .34, .04); x.scale(s, 1);
            if (F.m) { ov(0, .02, .19, .17, '#8CCB6E'); ov(0, .02, .15, .13, '#D8F0C0'); [0, 1, 2, 3, 4].forEach(i => ov(Math.cos(i * 1.257) * .07, .02 + Math.sin(i * 1.257) * .06, .014, .02, '#8CCB6E')); x.restore(); return; }
            const A = E[0], B = E[1];
            if (F.p) { const d = x.createLinearGradient(-A, 0, A * 1.3, .1); d.addColorStop(0, F.p.k2 || F.p.k); d.addColorStop(1, F.p.k); x.beginPath(); x.moveTo(-A - .015, -.02); x.bezierCurveTo(-A * .6, B * 1.35 + .1, A * .6, B * 1.35 + .12, A + .07, .07); x.bezierCurveTo(A * .5, B * .6, -A * .5, B * .6, -A - .015, -.02); x.globalAlpha = .82; x.fillStyle = d; x.fill(); x.globalAlpha = 1; if (F.p.s) [[-.05, .14, .022], [.07, .15, .028], [.15, .1, .02]].forEach(([a, b, r]) => eclat(a, b * (B * 4 + .55), r)); }
            const trait = (a, b, inc) => { if (!F.e) return; const h = F.e.a ? .1 : .015; x.beginPath(); x.moveTo(-a, -inc); x.bezierCurveTo(-a * .5, b * 1.35, a * .55, b * 1.35, a, inc); x.lineTo(a + .02 + h, inc + h * .85); x.bezierCurveTo(a * .6, b * 1.35 + .05, -a * .4, b * 1.35 + .035, -a, -inc); x.fillStyle = F.e.k; x.fill(); if (F.e.cils) { x.strokeStyle = '#1A0F0B'; [[a, inc, .1, .06], [a * .78, b * .62, .085, .09], [a * .5, b * .9, .06, .11], [a * .18, b * 1.02, .025, .115], [-a * .15, b * 1.0, -.01, .1]].forEach(([p, q, dx, dy]) => { x.beginPath(); x.moveTo(p, q); x.lineTo(p + dx, q + dy); x.lineWidth = .022; x.stroke(); }); } };
            if (v.yeux === 'rieurs') { x.beginPath(); x.moveTo(-.16, -.02); x.quadraticCurveTo(0, .17, .16, -.02); x.lineWidth = .055; x.strokeStyle = '#1A0F0B'; x.stroke(); trait(.16, .055, -.02); x.restore(); return; }
            const [a, b] = E, inc = { malins: .06, 'bridés': .05, amande: .035, cils: .04 }[v.yeux] || 0;
            const oeil = () => { x.beginPath(); x.moveTo(-a, -inc); x.bezierCurveTo(-a * .5, b * 1.35, a * .55, b * 1.35, a, inc); x.bezierCurveTo(a * .5, -b * 1.25, -a * .5, -b * 1.25, -a, -inc); };
            oeil(); x.fillStyle = '#FCFBF7'; x.fill(); x.save(); oeil(); x.clip();
            const i = Math.min(b * 1.02, .115); ov(0, 0, i, i, v.iris || '#2A1810'); ov(0, 0, i * .55, i * .55, '#0B0605'); ov(i * .35 * s, i * .4, i * .26, i * .26, '#fff');
            if (v.yeux === 'doux') { x.fillStyle = melange(v.peau, '#3A1510', .2); x.fillRect(-a, b * .32, a * 2, b); }
            x.restore();
            x.beginPath(); x.moveTo(-a, -inc); x.bezierCurveTo(-a * .5, b * 1.35, a * .55, b * 1.35, a, inc); x.lineWidth = v.yeux === 'cils' ? .042 : .028; x.strokeStyle = '#1A0F0B'; x.stroke();
            if (v.yeux === 'cils') [[a, inc, .09, .07], [a * .72, b * .72, .07, .09], [a * .38, b * .98, .035, .09]].forEach(([p, q, dx, dy]) => { x.beginPath(); x.moveTo(p, q); x.lineTo(p + dx, q + dy); x.lineWidth = .024; x.stroke(); });
            trait(a, b, inc);
            x.restore();
        });
        // Sourcils
        const S = { naturels: [.05, .06, 0], fins: [.026, .085, 0], epais: [.082, .05, 0], arques: [.036, .13, .01], droits: [.055, .008, -.01] }[v.sourcils] || [.05, .06, 0];
        [-1, 1].forEach(s => { x.beginPath(); x.moveTo(s * .17, .285 + S[2]); x.quadraticCurveTo(s * .37, .285 + S[1] * 2, s * .54, .27); x.lineWidth = S[0]; x.strokeStyle = poil; x.stroke(); });
        // Bouche
        x.strokeStyle = melange(ombre, '#2A0A08', .4); x.lineWidth = .034;
        const arc = (a, y, k) => { x.beginPath(); x.moveTo(-a, y); x.quadraticCurveTo(0, y + k, a, y); };
        switch (v.bouche) {
            case 'rire': x.beginPath(); x.moveTo(-.25, -.47); x.quadraticCurveTo(0, -.52, .25, -.47); x.quadraticCurveTo(.16, -.72, 0, -.72); x.quadraticCurveTo(-.16, -.72, -.25, -.47); x.fillStyle = '#5A1218'; x.fill(); x.save(); x.clip(); x.fillStyle = '#fff'; x.fillRect(-.3, -.555, .6, .1); ov(0, -.72, .12, .07, '#D8566A'); x.restore(); x.strokeStyle = levre; x.lineWidth = .03; x.stroke(); break;
            case 'neutre': arc(.17, -.53, -.012); x.stroke(); arc(.1, -.6, -.03); x.globalAlpha = .35; x.stroke(); x.globalAlpha = 1; break;
            case 'pulpeuse': x.beginPath(); x.moveTo(-.22, -.53); x.quadraticCurveTo(-.09, -.42, 0, -.47); x.quadraticCurveTo(.09, -.42, .22, -.53); x.quadraticCurveTo(0, -.73, -.22, -.53); x.fillStyle = levre; x.fill(); x.lineWidth = .022; arc(.21, -.53, -.04); x.stroke(); break;
            case 'coin': x.beginPath(); x.moveTo(-.17, -.55); x.quadraticCurveTo(.06, -.6, .22, -.46); x.stroke(); break;
            case 'petite': ov(0, -.53, .1, .045, levre); x.lineWidth = .02; arc(.1, -.53, -.02); x.stroke(); break;
            default: arc(.23, -.48, -.2); x.stroke(); arc(.1, -.665, -.03); x.globalAlpha = .35; x.stroke(); x.globalAlpha = 1;
        }
        // Rouge à lèvres et gloss, selon la forme de la bouche
        if (F.l) {
            const k = F.l.k || melange(levre, '#F08A90', .35); let f = k; if (F.l.k2) { f = x.createLinearGradient(-.22, 0, .22, 0); f.addColorStop(0, k); f.addColorStop(.5, F.l.k2); f.addColorStop(1, '#F7A6D0'); }
            const bas = { petite: -.555, neutre: -.575, coin: -.585, pulpeuse: -.6, rire: -.725 }[v.bouche] || -.63, larg = v.bouche === 'petite' ? .05 : .085;
            const L2 = (a, y, haut, creux, y2 = y) => { x.beginPath(); x.moveTo(-a, y); x.quadraticCurveTo(-a * .45, haut + .035, 0, haut); x.quadraticCurveTo(a * .45, haut + .035, a, y2); x.quadraticCurveTo(0, creux, -a, y); x.fillStyle = f; x.fill(); };
            if (v.bouche === 'rire') { x.beginPath(); x.moveTo(-.25, -.47); x.quadraticCurveTo(0, -.52, .25, -.47); x.quadraticCurveTo(.16, -.72, 0, -.72); x.quadraticCurveTo(-.16, -.72, -.25, -.47); x.closePath(); x.lineWidth = .062; x.strokeStyle = f; x.stroke(); }
            else {
                if (v.bouche === 'pulpeuse') L2(.22, -.53, -.47, -.73); else if (v.bouche === 'petite') L2(.12, -.53, -.485, -.62); else if (v.bouche === 'neutre') L2(.19, -.53, -.485, -.66); else if (v.bouche === 'coin') L2(.2, -.55, -.5, -.69, -.47); else L2(.25, -.47, -.525, -.88);
                x.strokeStyle = melange(F.l.k || levre, '#200608', .55); x.lineWidth = .02; if (v.bouche === 'coin') { x.beginPath(); x.moveTo(-.18, -.55); x.quadraticCurveTo(.06, -.6, .19, -.475); } else if (v.bouche === 'petite') arc(.1, -.53, -.03); else if (v.bouche === 'neutre' || v.bouche === 'pulpeuse') arc(.18, -.53, -.03); else arc(.22, -.485, -.2); x.stroke();
            }
            if (F.l.g) { x.globalAlpha = .85; ov(-.03, bas, larg, .013, '#fff'); ov(larg + .03, bas + .012, .018, .011, '#fff'); x.globalAlpha = 1; }
            if (F.l.s) [[-.09, .02, .022], [.03, -.012, .026], [.11, .025, .02]].forEach(([a, b, r]) => eclat(a * (larg / .085), bas + b, r));
        }
        // Bijoux de visage
        if (F.x) [-1, 1].forEach(s => {
            const t = F.x.t, l = t === 'or' ? Array.from({ length: 9 }, (_, i) => [.24 + (i * 37 % 30) / 100, -.16 - (i * 53 % 14) / 100]) : t === 'etoiles' ? [[.6, .02], [.52, -.13], [.63, -.2]] : t === 'coeurs' ? [[.52, -.17], [.63, -.07]] : [[.6, .16], [.64, .05], [.62, -.06], [.55, -.15], [.46, -.2]];
            l.forEach(([a, b], i) => { a *= s; if (t === 'or') ov(a, b, .019, .019, '#F2C94C'); else if (t === 'etoiles') eclat(a, b, .062 - i * .008, ['#FFE27A', '#FFFFFF', '#FFB6DC'][i]); else if (t === 'coeurs') { const r = .034; ov(a - r * .6, b + r * .5, r * .78, r * .78, '#E8306A'); ov(a + r * .6, b + r * .5, r * .78, r * .78, '#E8306A'); x.beginPath(); x.moveTo(a - r * 1.25, b + r * .2); x.lineTo(a + r * 1.25, b + r * .2); x.lineTo(a, b - r * 1.4); x.fill(); } else if (t === 'perles') { ov(a, b, .03, .03, '#F7F0E4'); ov(a - .008, b + .01, .01, .01, '#fff'); } else { const r = .038; x.beginPath(); x.moveTo(a, b + r); x.lineTo(a + r * .75, b); x.lineTo(a, b - r); x.lineTo(a - r * .75, b); x.closePath(); x.fillStyle = ['#7FE3F2', '#F5A6DC', '#FFFFFF', '#B79CF5', '#7FE3F2'][i]; x.fill(); ov(a - .008, b + .012, .009, .009, '#fff'); } });
        });
        return c;
    }
    const chargerPhoto = u => images[u] ? Promise.resolve() : new Promise(ok => { const i = new Image(); i.onload = () => { images[u] = i; ok(); }; i.onerror = () => ok(); i.src = u; });

    // ───────── L'ÉCRAN DE CRÉATION ─────────
    let v = null, fini = null, corps = null, onglet = 'peau';
    const ONGLETS = [['peau', '🖐️'], ['forme', '🙂'], ['cheveux', '💇'], ['chev', '🎨'], ['yeux', '👀'], ['iris', '🔵'], ['sourcils', '🤨'], ['nez', '👃'], ['bouche', '👄'], ['barbe', '🧔'], ['detail', '✨']];
    // seuls : les onglets proposés (au salon : coupe, couleur, barbe)
    let permis = null;
    function ouvrir(depart, corpsBase, suite, seuls) {
        permis = seuls || null; $('createur').classList.toggle('salon', !!permis && permis.includes('cheveux'));
        v = Object.assign(auHasard('f', 5), depart); fini = suite; corps = corpsBase; onglet = permis ? permis[0] : 'peau';
        $('createur').classList.remove('hidden');
        Stage3D.miroir($('c-miroir'));
        montrer(); choix();
    }
    const montrer = () => Stage3D.mirer(Object.assign({}, corps, { peau: v.peau, chev: v.chev, visage: v }));
    function choix() {
        $('c-onglets').innerHTML = ONGLETS.filter(o => !permis || permis.includes(o[0])).map(([k, i]) => `<button class="${k === onglet ? 'is-on' : ''}" data-k="${k}" aria-label="${k}">${i}</button>`).join('');
        $('c-onglets').querySelectorAll('button').forEach(b => b.onclick = () => { onglet = b.dataset.k; choix(); });
        const z = $('c-choix'), k = onglet === 'chev' && ETOFFES.includes(v.cheveux) ? 'tissu' : onglet, couleurs = { peau: TEINTS, chev: CHEVEUX, iris: IRIS, tissu: TISSUS }[k];
        z.className = couleurs ? 'couleurs' : '';
        if (couleurs) z.innerHTML = couleurs.map(c => `<button data-v="${c}" class="${v[k] === c ? 'is-on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('');
        else z.innerHTML = OPTIONS[onglet].map(o => `<button data-v="${o}" class="${v[onglet] === o ? 'is-on' : ''}" aria-label="${o}"><img alt=""></button>`).join('');
        z.scrollTop = 0;
        z.querySelectorAll('button').forEach(b => {
            b.onclick = () => { v[k] = b.dataset.v; if (['yeux', 'nez', 'bouche', 'sourcils', 'iris', 'detail', 'barbe'].includes(k)) v.photo = null; z.querySelectorAll('button').forEach(x => x.classList.toggle('is-on', x === b)); montrer(); };
            if (!couleurs) Stage3D.photoTete(Object.assign({}, v, { [k]: b.dataset.v, photo: ['forme', 'cheveux'].includes(k) ? v.photo : null }), k === 'cheveux').then(u => { const i = b.querySelector('img'); if (u && i) i.src = u; });
        });
        $('c-onglets').querySelector('.is-on').scrollIntoView({ inline: 'center', block: 'nearest' });
    }
    function hasard() { const p = v.peau; v = Object.assign(auHasard(corps.sexe), { peau: p }); montrer(); choix(); }
    function valider() { $('createur').classList.add('hidden'); Stage3D.miroir(null); const r = Object.assign({}, v); fini(r); }

    // ───────── DEPUIS UNE PHOTO ─────────
    const P = { img: null, x: 0, y: 0, z: 1 };
    function choisirPhoto(f) {
        if (!f || !/^image\//.test(f.type)) return;
        const u = URL.createObjectURL(f), i = new Image();
        i.onload = () => { URL.revokeObjectURL(u); Object.assign(P, { img: i, x: 0, y: 0, z: 1 }); $('c-photo').classList.remove('hidden'); $('c-zoom').value = 100; placer(); };
        i.onerror = () => { URL.revokeObjectURL(u); notify('📷 ✕'); };
        i.src = u;
    }
    function placer() {
        const c = $('c-cadre'), T = c.width, x = c.getContext('2d'), k = T / Math.min(P.img.width, P.img.height) * P.z, l = P.img.width * k, h = P.img.height * k;
        P.x = Math.max(-l / 2, Math.min(l / 2, P.x)); P.y = Math.max(-h / 2, Math.min(h / 2, P.y));
        x.fillStyle = '#10242B'; x.fillRect(0, 0, T, T);
        x.drawImage(P.img, T / 2 - l / 2 + P.x, T / 2 - h / 2 + P.y, l, h);
    }
    function utiliserPhoto() {
        const c = $('c-cadre'), T = c.width, x = c.getContext('2d', { willReadFrequently: true });
        // Zone du visage : l'ovale affiché (66 % × 84 % du cadre)
        const zone = (cx, cy, r) => { const d = x.getImageData((cx - r) * T, (cy - r) * T, r * 2 * T, r * 2 * T).data, l = []; for (let i = 0; i < d.length; i += 4) l.push([d[i], d[i + 1], d[i + 2]]); return l; };
        const med = l => { l.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); const m = l.slice(l.length * .35 | 0, l.length * .75 | 0); return '#' + [0, 1, 2].map(i => Math.round(m.reduce((a, p) => a + p[i], 0) / m.length).toString(16).padStart(2, '0')).join(''); };
        v.peau = med([...zone(.36, .57, .05), ...zone(.64, .57, .05), ...zone(.5, .3, .04)]);
        v.chev = med(zone(.5, .075, .06));
        const o = document.createElement('canvas'); o.width = 200; o.height = 236;
        o.getContext('2d').drawImage(c, T * .17, T * .1, T * .66, T * .84, 0, 0, 200, 236);
        v.photo = o.toDataURL('image/jpeg', .82);
        P.img = null; $('c-photo').classList.add('hidden');
        chargerPhoto(v.photo).then(() => { montrer(); onglet = 'cheveux'; choix(); });
    }
    function installerPhoto() {
        const c = $('c-cadre'); let d = null;
        c.onpointerdown = e => { d = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
        c.onpointermove = e => { if (!d) return; const k = c.width / c.clientWidth; P.x += (e.clientX - d[0]) * k; P.y += (e.clientY - d[1]) * k; d = [e.clientX, e.clientY]; placer(); };
        c.onpointerup = c.onpointercancel = () => { d = null; };
        $('c-zoom').oninput = e => { P.z = e.target.value / 100; placer(); };
        $('c-fichier').onchange = e => { choisirPhoto(e.target.files[0]); e.target.value = ''; };
    }
    document.addEventListener('DOMContentLoaded', installerPhoto);

    window.Visage = {
        OPTIONS, construire, auHasard, ouvrir, hasard, valider, utiliserPhoto, chargerPhoto, TEINTS, ETOFFES,
        annulerPhoto: () => { P.img = null; $('c-photo').classList.add('hidden'); },
        teintPays: i => { const l = PAR_PAYS[window.PAYS_ACTIF ? window.PAYS_ACTIF.peau || window.PAYS_ACTIF.id : 'ci'] || [4, 7, 9]; return TEINTS[l[i % l.length]]; }
    };
})();
