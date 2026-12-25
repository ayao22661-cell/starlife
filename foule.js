/**
 * STARLIFE — La foule
 * Des dizaines de passants pour le prix de trois. Chaque corps (3 modèles) est animé une seule fois, au chargement :
 * ses poses sont rangées dans une texture, et la carte graphique les rejoue pour tout le monde, décalées.
 * Seuls les passants devant la caméra sont dessinés. Peau, cheveux, haut, bas et chaussures changent d'une personne à l'autre.
 */
window.REGLAGES_FOULE = {
    // passants en mouvement autour de toi, sur un téléphone à l'aise ; un appareil lent en montre moins (les groupes arrêtés s'ajoutent)
    nombre: { rue: 12, quartier: 13, ville: 32, parc: 12, plage: 12, marche: 17, disco: 0 }, fenetre: 9.5,
    paliers: [1, .8, .55, .35], nuit: .7, vitesse: 1.15
};

(function () {
    'use strict';
    const R = window.REGLAGES_FOULE, IPS = 12, au = l => l[Math.floor(Math.random() * l.length)], hasard = n => Math.random() < n;
    let T3, corps = null, lots = null, F = null;

    // ───────── CUISSON : les poses de chaque corps dans une texture ─────────
    // Zone de chaque matière : 0 peau, 1 cheveux, 2 haut, 3 bas, 4 chaussures, 5 yeux, 6 dessous clair
    const ZONES = [[/skin/i, 0], [/hair|brow/i, 1], [/jacket|dress/i, 2], [/pants/i, 3], [/shoe|sock/i, 4], [/eye/i, 5], [/shirt/i, 2]];
    async function cuire(m) {
        const gltf = await Stage3D.habitant({ m }), c = window.LECTEUR_3D.cloner(gltf.scene), v = new T3.Vector3();
        c.updateMatrixWorld(true);
        const b = new T3.Box3().setFromObject(c), k = 1.7 / (b.max.y - b.min.y), bas = b.min.y;
        // Sommets confondus réunis : le corps passe de 4 000 à un millier de points
        const sources = [], zones = [], index = [];
        c.traverse(x => {
            if (!x.isSkinnedMesh) return;
            const n = x.material.name, z = m === 'femme3' && n === 'Shirt' ? 6 : (ZONES.find(o => o[0].test(n)) || [0, 2])[1], P = x.geometry.attributes.position, vus = new Map(), t = [];
            for (let i = 0; i < P.count; i++) { const cle = [P.getX(i), P.getY(i), P.getZ(i)].map(a => Math.round(a * 1e4)).join(); if (!vus.has(cle)) { vus.set(cle, sources.length); sources.push([x, i]); zones.push(z); } t.push(vus.get(cle)); }
            const I = x.geometry.index; for (let i = 0; i < (I ? I.count : P.count); i++) index.push(t[I ? I.getX(i) : i]);
        });
        const mix = new T3.AnimationMixer(c), clips = {}, N = sources.length, images = [];
        for (const [nom, re] of [['repos', /idle/i], ['marche', /walk/i], ['applaudit', /clap/i]]) {
            const a = gltf.animations.find(q => re.test(q.name)), n = nom === 'repos' ? 14 : Math.max(8, Math.round(a.duration * IPS));
            mix.stopAllAction(); mix.clipAction(a).reset().play();
            clips[nom] = [images.length, n, a.duration];
            for (let i = 0; i < n; i++) {
                mix.setTime(a.duration * i / n); c.updateMatrixWorld(true);
                const l = new Uint16Array(N * 4);
                sources.forEach(([x, s], j) => { x.getVertexPosition(s, v); v.applyMatrix4(x.matrixWorld); l[j * 4] = T3.DataUtils.toHalfFloat(v.x * k); l[j * 4 + 1] = T3.DataUtils.toHalfFloat((v.y - bas) * k); l[j * 4 + 2] = T3.DataUtils.toHalfFloat(v.z * k); l[j * 4 + 3] = 15360; });
                images.push(l);
                if (i % 5 === 4) await new Promise(ok => setTimeout(ok, 0)); // le jeu reste fluide pendant la cuisson
            }
        }
        mix.stopAllAction();
        const tout = new Uint16Array(N * 4 * images.length); images.forEach((l, i) => tout.set(l, i * N * 4));
        const tx = new T3.DataTexture(tout, N, images.length, T3.RGBAFormat, T3.HalfFloatType); tx.needsUpdate = true;
        return { m, f: m.startsWith('f'), N, clips, tx, zones, index };
    }
    const COULEURS = ['cPeau', 'cChev', 'cHaut', 'cBas', 'cPied'];
    function fabriquer(C, max) {
        const g = new T3.InstancedBufferGeometry(), P = new Float32Array(C.N * 3);
        // Position de repos : elle ne sert qu'à remplir la place, la vraie vient de la texture
        g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('zone', new T3.BufferAttribute(new Float32Array(C.zones), 1)); g.setIndex(C.index);
        const A = { iOu: new T3.InstancedBufferAttribute(new Float32Array(max * 4), 4), iClip: new T3.InstancedBufferAttribute(new Float32Array(max * 4), 4) };
        COULEURS.forEach(n => { A[n] = new T3.InstancedBufferAttribute(new Float32Array(max * 3), 3); });
        Object.entries(A).forEach(([n, a]) => { a.setUsage(T3.DynamicDrawUsage); g.setAttribute(n, a); });
        const mat = new T3.MeshLambertMaterial({ flatShading: true }), temps = { value: 0 };
        mat.onBeforeCompile = s => {
            s.uniforms.uPoses = { value: C.tx }; s.uniforms.uT = temps;
            s.vertexShader = `uniform highp sampler2D uPoses; uniform float uT; attribute float zone; attribute vec4 iOu, iClip; attribute vec3 cPeau, cChev, cHaut, cBas, cPied; varying vec3 vTeinte;\n` + s.vertexShader.replace('#include <begin_vertex>', `
                float im = mod(uT * iClip.w + iClip.z, 1.0) * iClip.y, i0 = floor(im), i1 = mod(i0 + 1.0, iClip.y);
                vec3 transformed = mix(texelFetch(uPoses, ivec2(gl_VertexID, int(iClip.x + i0)), 0).xyz, texelFetch(uPoses, ivec2(gl_VertexID, int(iClip.x + i1)), 0).xyz, im - i0);
                float danse = step(100.0, iOu.w), haut = iOu.w - danse * 100.0;
                transformed.y += danse * abs(sin(uT * 6.5 + iClip.z * 20.0)) * .1; transformed.x += danse * sin(uT * 3.25 + iClip.z * 20.0) * .1 * transformed.y;
                transformed *= haut; float si = sin(iOu.z), co = cos(iOu.z);
                transformed = vec3(transformed.x * co + transformed.z * si + iOu.x, transformed.y, transformed.z * co - transformed.x * si + iOu.y);
                vTeinte = zone < .5 ? cPeau : zone < 1.5 ? cChev : zone < 2.5 ? cHaut : zone < 3.5 ? cBas : zone < 4.5 ? cPied : zone < 5.5 ? vec3(.02) : vec3(.85);`);
            s.fragmentShader = 'varying vec3 vTeinte;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vTeinte;');
        };
        const o = new T3.Mesh(g, mat); o.frustumCulled = false; o.receiveShadow = false;
        return { C, o, A, temps, n: 0 };
    }
    let cuisson = null;
    const preparer = () => cuisson = cuisson || (async () => {
        T3 = window.LECTEUR_3D.THREE; corps = [];
        for (const m of ['femme3', 'homme4', 'femme4']) corps.push(await cuire(m));
        lots = corps.map(c => fabriquer(c, 48));
        const g = new T3.CircleGeometry(.34, 14).rotateX(-Math.PI / 2);
        const ombres = new T3.InstancedMesh(g, new T3.MeshBasicMaterial({ color: '#10242B', transparent: true, opacity: .24, depthWrite: false }), 144); ombres.frustumCulled = false;
        lots.ombres = ombres;
    })();

    // ───────── QUI ILS SONT ─────────
    const FONCE = ['#3E2415', '#54331E', '#6B4428', '#845734'], CLAIR = ['#ECC6A0', '#E2B488', '#D29F73'], MOYEN = ['#C9935F', '#A06B42', '#B98052'];
    const PEAUX = { ci: FONCE, ng: FONCE, jp: CLAIR, kr: CLAIR, cn: CLAIR, th: MOYEN, id: MOYEN, in: MOYEN, med: [...CLAIR, ...MOYEN], lat: [...CLAIR, ...MOYEN], eur: CLAIR };
    const HAUTS = ['#E23B2E', '#FFB81C', '#12804F', '#1767B3', '#8A5BD6', '#E86AA6', '#17A2A2', '#F2F2EA', '#F77F00', '#3A4A8C', '#111418', '#F6B7C8', '#8FD3B6'], BAS = ['#24355F', '#1D1D28', '#4B5B6B', '#6B4B3A', '#C9B48A', '#8C1F2E', '#E8E2D4'], PIEDS = ['#F2F2EA', '#111418', '#E23B2E', '#5B3A20'];
    const lin = c => { const q = new T3.Color(c); return [q.r, q.g, q.b]; };
    function personne(o) {
        const lot = Math.floor(Math.random() * 3), pays = window.PAYS_ACTIF.peau || window.PAYS_ACTIF.id, foncee = PEAUX[pays], peau = lin(au(foncee || [...FONCE, ...CLAIR, ...MOYEN])), enfant = !o.fixe && hasard(.14);
        const P = Object.assign({ lot, ry: 0, clip: 'repos', phase: Math.random(), h: enfant ? .68 + Math.random() * .12 : .95 + Math.random() * .13, couleurs: [peau, lin(au(foncee ? ['#120C0A', '#1C1310', '#241812'] : ['#120C0A', '#3B2416', '#6B4423', '#B98A4A', '#8A3B1E'])), lin(o.haut || au(HAUTS)), lin(au(BAS)), lin(au(PIEDS))], vit: R.vitesse * (enfant ? 1.25 : .8 + Math.random() * .45), attente: Math.random() * 6 }, o);
        P.objet = { position: new T3.Vector3(P.x, 0, P.z) }; P.haut = 1.7 * P.h; P.but = P.ry;
        return P;
    }

    // ───────── OÙ ILS SONT ─────────
    // Couloirs [de, à, z], cercles de discussion [x, z], points d'intérêt où l'on s'arrête
    const LIEUX = {
        rue: { voies: [[-11, 11, -5.8], [-11, 11, -7.5], [-11, 11, 3], [-11, 11, 3.7]], cercles: [[-7.6, -6.4], [9, 1.2]] },
        quartier: { voies: [[-31, 31, .9], [-31, 31, 2.9], [-31, 31, 3.6], [-31, 31, -7.6]], cercles: [[-20, .2], [-9.6, 1.5], [6, .2], [17.5, 1.6]] },
        ville: { voies: [[-31, 31, -7], [-31, 31, -7.5], [-31, 31, -.9], [-31, 31, 2.7], [-31, 31, 3.3], [-31, 31, 4]], cercles: [[-20, .9], [-6.4, -7.1], [7.6, 1.7], [15.6, .7], [22.6, 1.4], [13, -7.2]], files: [[7.5, -6.3, 5], [-20.9, -6.3, 5], [21.7, -6.3, 4]] },
        parc: { voies: [[-9, 9, -.7], [-9, 9, 2.6], [-9, 9, 3.3], [-9, 9, -3.2]], cercles: [[4, .9], [-4.4, 1.1], [-1.9, -6.2], [7, -5]] },
        plage: { voies: [[-10, 10, -5.8], [-10, 10, -6.6], [-10, 10, 2.8]], cercles: [[-4.9, .9], [4.8, -.5], [-7.6, -5.2], [6.2, -5.6]] },
        marche: { voies: [[-10, 10, -6.6], [-10, 10, .3], [-10, 10, 2.7], [-10, 10, 3.5]], cercles: [[-7.6, -.2], [5, .7], [8.2, 1.2]], public: [[.2, -8.6, 10, 2.1]], files: [[-3, -1.9, 4]] },
        disco: { danse: [[-3.6, 2.6], [-2.4, 1.9], [-1.2, 2.7], [1.3, 2.6], [2.6, 1.9], [3.5, 2.8], [-3.2, -1.9], [3, -1.9], [-1.6, .2], [1.4, .1], [.4, -.4], [2.9, .6], [-3, .9], [0, 2.9]] }
    };
    // Autour d'un spectacle (scène, fête du jour) : en arc de cercle, face à lui
    const arc = (l, x, z, n, r, o) => { for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, a = Math.sign(k || 1) * (.62 + Math.abs(k) * .75), q = r + i % 2 * .75, px = x + Math.sin(a) * q * 1.25, pz = z + Math.cos(a) * q; l.push(Object.assign({ x: px, z: pz, ry: Math.atan2(x - px, z - pz), mode: 'public', clip: 'applaudit' }, o)); } };
    function peupler(D, lieu, plus) {
        F = null;
        const L = LIEUX[lieu] || (plus && plus.foule ? {} : null); if (!L || !window.PAYS_ACTIF) return;
        preparer().then(() => {
            if (D.jete) return;
            const l = [], nuit = window.Temps && Temps.nuit(), max = Math.round((R.nombre[lieu] || 14) * R.paliers[Stage3D.palier()] * (nuit && lieu !== 'disco' ? R.nuit : 1));
            if (plus && plus.foule) plus.foule(l, arc);
            (L.public || []).forEach(([x, z, n, r]) => arc(l, x, z, n, r));
            (L.danse || []).forEach(([x, z]) => l.push({ x, z, ry: Math.random() * 6, mode: 'danse', clip: 'applaudit' }));
            (L.files || []).forEach(([x, z, n]) => { for (let i = 0; i < n; i++) l.push({ x: x + i * .72, z: z + Math.sin(i * 2) * .1, ry: -Math.PI / 2, mode: 'file' }); });
            (L.cercles || []).forEach(([x, z], k) => { const n = 2 + (k * 7 + (Sim.etat().tours || 0)) % 3, r = n === 2 ? .48 : .66, d = Math.random() * 6; for (let i = 0; i < n; i++) { const a = d + i / n * Math.PI * 2; l.push({ x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, ry: a + Math.PI, mode: 'cercle', clip: hasard(.25) ? 'applaudit' : 'repos' }); } });
            const v = L.voies || [];
            const fixes = l.length, assez = () => l.length - fixes >= max, q0 = 0;
            for (let i = 0; !assez() && v.length; i++) { const [a, b, z] = v[i % v.length], s = hasard(.5) ? 1 : -1; l.push({ x: b > 12 ? q0 + (Math.random() - .5) * 2 * R.fenetre : a + Math.random() * (b - a), z: z + (Math.random() - .5) * .35, a, b, sens: s, ry: s * Math.PI / 2, mode: 'marche', clip: 'marche' }); if (hasard(.3) && !assez()) l.push(Object.assign({}, l[l.length - 1], { z: l[l.length - 1].z + .55, vit: null, duo: l[l.length - 1] })); }
            const gens = l.slice(0, 140).map(o => { const vit = o.vit === null; if (vit) delete o.vit; return Object.assign(personne(o), { source: o }); });
            gens.forEach(P => { if (P.duo) { P.duo = gens.find(q => q.source === P.duo); if (P.duo) P.vit = P.duo.vit; } });
            lots.forEach(k => D.g.add(k.o)); D.g.add(lots.ombres);
            F = { D, gens, lieu, bulle: 3, fans: window.game ? game.player.fans : 0, M: new T3.Matrix4(), v: new T3.Vector3() };
        }).catch(e => console.warn('[Foule]', e.message));
    }

    // ───────── IMAGE PAR IMAGE ─────────
    const EMOTES = { cercle: ['😂', '🎵', '😮', '👋', '🍕', '⚽', '💬', '😎'], public: ['👏', '🔥', '😍', '🙌'], fan: ['😍', '📸', '🤩', '👋', '❤️'], salut: ['👋', '🙂', '🎵'], file: ['⌛', '🍿', '😋'] };
    function animer(t, dt, D, camera, moi, calme) {
        if (!F || F.D !== D) return;
        const q = moi && moi.objet.position, voit = [], cible = F.v;
        F.bulle -= dt;
        F.gens.forEach(P => {
            const p = P.objet.position;
            if (P.mode === 'marche' && !calme) {
                const d = q ? Math.hypot(p.x - q.x, p.z - q.z) : 99;
                if (P.arret > 0) { P.arret -= dt; if (q && P.fan) P.but = Math.atan2(q.x - p.x, q.z - p.z); if (P.arret <= 0) { P.clip = 'marche'; P.but = P.sens * Math.PI / 2; P.repit = 14; } }
                else {
                    P.repit = (P.repit || 0) - dt;
                    // Plus tu es célèbre, plus on s'arrête sur ton passage
                    if (d < 2.4 && P.repit <= 0) { P.repit = 9; const c = Math.min(.85, .08 + Math.log10(F.fans + 1) * .12); if (hasard(c)) { P.arret = 2.2 + Math.random() * 3; P.fan = 1; P.clip = F.fans > 1500 ? 'applaudit' : 'repos'; if (F.bulle <= 0) { F.bulle = 1.1; Monde.bulle(P, au(EMOTES[F.fans > 1500 ? 'fan' : 'salut']), 1500); } } }
                    else if (hasard(dt * .02) && !P.duo) { P.arret = 1.5 + Math.random() * 3; P.fan = 0; P.clip = 'repos'; P.but = (Math.random() - .5) * 2; }
                    p.x += P.sens * P.vit * dt;
                    // On contourne l'artiste au lieu de lui rentrer dedans
                    if (d < .95 && q) p.z += (p.z >= q.z ? 1 : -1) * dt * .9; else p.z += (P.z - p.z) * dt * .8;
                    // Dans une longue rue, qui sort de la vue revient de l'autre côté : la rue est vivante partout où tu vas
                    if (P.b > 12 && q && Math.abs(p.x - q.x) > R.fenetre + 1) { p.x = q.x - Math.sign(p.x - q.x) * R.fenetre; if (hasard(.5)) P.couleurs[2] = lin(au(HAUTS)); }
                    else if (p.x > P.b || p.x < P.a) { P.sens = p.x > P.b ? -1 : 1; P.but = P.sens * Math.PI / 2; }
                }
            } else if (P.mode === 'cercle' && !calme) { P.attente -= dt; if (P.attente < 0) { P.attente = 3 + Math.random() * 6; P.clip = hasard(.3) ? 'applaudit' : 'repos'; } }
            let e = P.but - P.ry; e = Math.atan2(Math.sin(e), Math.cos(e)); P.ry += e * Math.min(1, dt * 7);
            // Devant la caméra ?
            cible.set(p.x, .9, p.z).project(camera);
            if (cible.z < 1 && Math.abs(cible.x) < 1.25 && Math.abs(cible.y) < 1.4) voit.push(P);
        });
        if (F.bulle <= 0 && voit.length && !document.hidden) { F.bulle = 2.6 + Math.random() * 2; const P = au(voit); if (EMOTES[P.mode] && !document.querySelector('.menu.menu-open, #feuille.show, #roue.show')) Monde.bulle(P, au(EMOTES[P.mode]), 1500); }
        lots.forEach(k => { k.n = 0; k.temps.value = calme ? 0 : t; });
        voit.slice(0, 140).forEach((P, i) => {
            const k = lots[P.lot], j = k.n; if (j >= 48) return; k.n++;
            const p = P.objet.position, [d, n, s] = k.C.clips[P.clip], v = P.clip === 'marche' ? P.vit / 1.15 : 1;
            k.A.iOu.setXYZW(j, p.x, p.z, P.ry, P.h + (P.mode === 'danse' || P.danse ? 100 : 0)); k.A.iClip.setXYZW(j, d, n, P.phase, v / s);
            COULEURS.forEach((c, x) => k.A[c].setXYZ(j, ...P.couleurs[x]));
            F.M.makeScale(P.h, 1, P.h).setPosition(p.x, .025 + i * .0001, p.z); lots.ombres.setMatrixAt(i, F.M);
        });
        lots.ombres.count = Math.min(140, voit.length); lots.ombres.instanceMatrix.needsUpdate = true;
        lots.forEach(k => { k.o.geometry.instanceCount = k.n; k.o.visible = k.n > 0; Object.values(k.A).forEach(a => { a.needsUpdate = true; }); });
        F.vus = voit.length;
    }
    // Tout le monde réagit : une danse, une chanson, une blague réussie
    function ambiance(s = 4, rayon = 5) {
        const m = Stage3D.moi(); if (!F || !m) return 0; const q = m.objet.position;
        const l = F.gens.filter(P => Math.hypot(P.objet.position.x - q.x, P.objet.position.z - q.z) < rayon);
        l.forEach((P, i) => { P.danse = 1; if (P.mode === 'marche') { P.arret = s; P.fan = 1; } P.clip = 'applaudit'; if (i < 4) setTimeout(() => Monde.bulle(P, au(EMOTES.public), 1300), i * 260); });
        setTimeout(() => l.forEach(P => { P.danse = 0; }), s * 1000);
        return l.length;
    }
    window.Foule = { peupler, animer, ambiance, infos: () => F ? { total: F.gens.length, vus: F.vus } : null };
})();
