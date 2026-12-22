/**
 * STARLIFE — Le constructeur de visage
 * Une vraie tête 3D fabriquée à partir de choix simples : teint, forme, yeux, sourcils, nez, bouche, coiffure, barbe.
 * Ou à partir d'une photo : tout se passe sur l'appareil du joueur, rien n'est envoyé.
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const TEINTS = ['#2E1A10', '#3E2415', '#54331E', '#6B4428', '#845734', '#A06B42', '#B98255', '#C9935F', '#D6A273', '#E2B488', '#ECC6A0'];
    const PAR_PAYS = { ci: [2, 1, 3], ng: [1, 2, 3], jp: [9, 8, 10], kr: [9, 10, 8], cn: [9, 8, 7], th: [7, 6, 8], id: [6, 7, 5], in: [5, 6, 4], br: [5, 3, 7], us: [4, 8, 2], uk: [9, 4, 7], fr: [8, 5, 3], de: [9, 8, 5] };
    const CHEVEUX = ['#120C0A', '#2B1A12', '#4A2C1A', '#6B4423', '#8A3B1E', '#B5622B', '#C99A55', '#E8CF95', '#9A9A9F', '#E9E9EC', '#C0263A', '#E86AA6', '#8A5BD6', '#1767B3', '#17A2A2', '#2E9E5B'];
    const IRIS = ['#2A1810', '#4B2C18', '#7A4B22', '#6B7A3A', '#3E8A5A', '#3B78B5', '#7C8FA3'];
    const OPTIONS = {
        forme: ['ovale', 'rond', 'carre', 'fin', 'coeur', 'long'],
        yeux: ['amande', 'ronds', 'grands', 'rieurs', 'doux', 'cils', 'bridés', 'malins'],
        sourcils: ['naturels', 'fins', 'epais', 'arques', 'droits'],
        nez: ['petit', 'rond', 'large', 'long', 'pointu'],
        bouche: ['sourire', 'rire', 'neutre', 'pulpeuse', 'coin', 'petite'],
        cheveux: ['rase', 'court', 'plat', 'afro', 'boucles', 'tresses', 'locks', 'chignon', 'puffs', 'carre', 'long', 'queue', 'meche', 'crete', 'foulard', 'voile', 'chauve'],
        barbe: ['aucune', 'moustache', 'bouc', 'courte', 'pleine'],
        detail: ['aucun', 'rousseur', 'joues', 'grain', 'paillettes']
    };
    const H_F = ['afro', 'boucles', 'tresses', 'chignon', 'puffs', 'carre', 'long', 'queue', 'foulard', 'meche'], H_M = ['rase', 'court', 'plat', 'locks', 'court', 'crete', 'meche', 'boucles', 'afro', 'rase'];
    const LISSES = ['court', 'meche', 'carre', 'long', 'queue', 'chignon'];

    function auHasard(sexe, graine) {
        const pays = window.PAYS_ACTIF ? window.PAYS_ACTIF.id : 'ci', asie = ['jp', 'kr', 'cn', 'th', 'id', 'in'].includes(pays);
        // Même graine, même visage ; deux graines voisines donnent deux visages différents
        let n = graine === undefined ? Math.floor(Math.random() * 1e9) : Math.imul(Math.floor(graine * 4) + 7, 2654435761);
        const r = l => { n = n + 0x6D2B79F5 | 0; let q = Math.imul(n ^ n >>> 15, 1 | n); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return l[((q ^ q >>> 14) >>> 0) % l.length]; };
        let h = r(sexe === 'f' ? H_F : H_M); if (asie && !LISSES.includes(h) && h !== 'rase') h = r(sexe === 'f' ? ['carre', 'long', 'queue', 'chignon', 'meche'] : ['court', 'meche', 'court']);
        if (h === 'foulard' && pays !== 'ci' && pays !== 'ng') h = 'long';
        return {
            peau: TEINTS[r(PAR_PAYS[pays] || [4, 7, 9])], chev: CHEVEUX[r(asie || pays === 'ci' || pays === 'ng' ? [0, 0, 1] : [0, 1, 2, 3, 5, 6])], iris: IRIS[r(asie || pays === 'ci' || pays === 'ng' ? [0, 1] : [0, 1, 2, 3, 5])],
            forme: r(OPTIONS.forme), yeux: r(sexe === 'f' ? ['amande', 'cils', 'grands', 'rieurs', 'doux'] : ['amande', 'ronds', 'malins', 'doux', 'rieurs']), sourcils: r(sexe === 'f' ? ['fins', 'arques', 'naturels'] : ['naturels', 'epais', 'droits']),
            nez: r(OPTIONS.nez), bouche: r(['sourire', 'rire', 'neutre', 'pulpeuse', 'coin', 'sourire']), cheveux: h, barbe: sexe === 'f' ? 'aucune' : r(['aucune', 'aucune', 'moustache', 'bouc', 'courte', 'pleine']), detail: r(['aucun', 'aucun', 'joues', 'grain', 'rousseur'])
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
        if (!['long', 'carre', 'voile'].includes(v.cheveux)) [-1, 1].forEach(s => peau.push(boule(.19, s * (L + .02), -.05, -.02, .5, 1.15, .8)));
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
        if (c.length) { const m = new THREE.Mesh(fusion(c), new THREE.MeshStandardMaterial({ color: ['foulard', 'voile'].includes(v.cheveux) ? v.tissu || '#E86AA6' : v.chev, roughness: .85, flatShading: true })); g.add(m); }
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
        // Yeux
        const E = { amande: [.17, .1], ronds: [.14, .135], grands: [.185, .165], rieurs: [.17, .1], doux: [.165, .1], cils: [.175, .125], 'bridés': [.18, .072], malins: [.17, .088] }[v.yeux] || [.17, .11];
        [-1, 1].forEach(s => {
            x.save(); x.translate(s * .34, .04); x.scale(s, 1);
            if (v.yeux === 'rieurs') { x.beginPath(); x.moveTo(-.16, -.02); x.quadraticCurveTo(0, .17, .16, -.02); x.lineWidth = .055; x.strokeStyle = '#1A0F0B'; x.stroke(); x.restore(); return; }
            const [a, b] = E, inc = { malins: .06, 'bridés': .05, amande: .035, cils: .04 }[v.yeux] || 0;
            const oeil = () => { x.beginPath(); x.moveTo(-a, -inc); x.bezierCurveTo(-a * .5, b * 1.35, a * .55, b * 1.35, a, inc); x.bezierCurveTo(a * .5, -b * 1.25, -a * .5, -b * 1.25, -a, -inc); };
            oeil(); x.fillStyle = '#FCFBF7'; x.fill(); x.save(); oeil(); x.clip();
            const i = Math.min(b * 1.02, .115); ov(0, 0, i, i, v.iris || '#2A1810'); ov(0, 0, i * .55, i * .55, '#0B0605'); ov(i * .35 * s, i * .4, i * .26, i * .26, '#fff');
            if (v.yeux === 'doux') { x.fillStyle = melange(v.peau, '#3A1510', .2); x.fillRect(-a, b * .32, a * 2, b); }
            x.restore();
            x.beginPath(); x.moveTo(-a, -inc); x.bezierCurveTo(-a * .5, b * 1.35, a * .55, b * 1.35, a, inc); x.lineWidth = v.yeux === 'cils' ? .042 : .028; x.strokeStyle = '#1A0F0B'; x.stroke();
            if (v.yeux === 'cils') [[a, inc, .09, .07], [a * .72, b * .72, .07, .09], [a * .38, b * .98, .035, .09]].forEach(([p, q, dx, dy]) => { x.beginPath(); x.moveTo(p, q); x.lineTo(p + dx, q + dy); x.lineWidth = .024; x.stroke(); });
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
        const z = $('c-choix'), couleurs = { peau: TEINTS, chev: CHEVEUX, iris: IRIS }[onglet];
        z.className = couleurs ? 'couleurs' : '';
        if (couleurs) z.innerHTML = couleurs.map(c => `<button data-v="${c}" class="${v[onglet] === c ? 'is-on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('');
        else z.innerHTML = OPTIONS[onglet].map(o => `<button data-v="${o}" class="${v[onglet] === o ? 'is-on' : ''}" aria-label="${o}"><img alt=""></button>`).join('');
        z.scrollTop = 0;
        const k = onglet;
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
        construire, auHasard, ouvrir, hasard, valider, utiliserPhoto, chargerPhoto, TEINTS,
        annulerPhoto: () => { P.img = null; $('c-photo').classList.add('hidden'); },
        teintPays: i => { const l = PAR_PAYS[window.PAYS_ACTIF ? window.PAYS_ACTIF.id : 'ci'] || [4, 7, 9]; return TEINTS[l[i % l.length]]; }
    };
})();
