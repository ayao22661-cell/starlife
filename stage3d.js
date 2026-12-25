/**
 * STARLIFE — Décors 3D
 *
 * Tous les décors, voitures et objets sont de vrais modèles téléchargés (assets/3d, auteurs dans credits.js).
 * three.js sert uniquement à les lire et à les éclairer. Rien d'autre n'est modélisé ici, à part le sol et les murs.
 * Les personnages se branchent dans personnages.js.
 *
 * Unité : 1 = 1 mètre. L'artiste se tient à l'origine et regarde vers +Z.
 */
(function () {
    'use strict';
    let THREE, moteur, scene, camera, toile, charge, secours = false;
    let mode = null, cle = null, decor = null, hote = null, cinema = null;
    let excite = -10, jeu = null, perso = null, persoId = null;
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Panneaux sur le côté : grand écran, ou téléphone couché
    const large = matchMedia('(min-width: 900px), (max-height: 560px) and (min-aspect-ratio: 13/10)'), grand = () => large.matches;

    // ─────────────────────────────────────────────
    // LECTURE DES MODÈLES
    // ─────────────────────────────────────────────
    const attentes = {}, brut = {}, prets = {};
    window.MODELES = {
        recu(id, b64) { brut[id] = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer; },
        pack(nom, png, b64, modeles) { brut['pack-' + nom] = { png: b64 && 'data:image/png;base64,' + b64, modeles }; }
    };
    function script(nom) {
        return attentes[nom] = attentes[nom] || new Promise((ok, non) => {
            const s = document.createElement('script');
            s.src = `assets/3d/${nom}.js`;
            s.onload = () => { s.remove(); ok(brut[nom]); };
            s.onerror = () => non(new Error('Modèle introuvable : ' + nom));
            document.head.appendChild(s);
        });
    }
    const lire = donnees => new Promise((ok, non) => new window.LECTEUR_3D.GLTFLoader().parse(donnees, '', g => ok(g.scene), non));

    // Renvoie { pieces: [[geometrie, matiere]], taille } : base au sol, centré
    function modele(id) {
        return prets[id] = prets[id] || (async () => {
            if (window.MODELES_FAITS && window.MODELES_FAITS[id]) return fusionner(window.MODELES_FAITS[id](THREE));
            const [nom, piece] = id.split('/');
            if (!piece) { const s = await lire(await script(nom)); brut[nom] = null; return fusionner(s); }
            const pack = await script('pack-' + nom);
            if (nom === 'concert') {
                pack.scene = pack.scene || lire(JSON.stringify(Object.values(pack.modeles)[0].asset ? Object.values(pack.modeles)[0] : pack.modeles));
                const n = (await pack.scene).getObjectByName(piece.replace(/ /g, '_').replace(/\./g, ''));
                if (!n) throw new Error('Pièce introuvable : ' + id);
                return fusionner(n);
            }
            if (!pack.matiere) {
                const t = new THREE.TextureLoader().load(pack.png);
                t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
                pack.matiere = new THREE.MeshStandardMaterial({ map: t, roughness: .8 });
            }
            const g = JSON.parse(JSON.stringify(pack.modeles[piece])); // la texture est commune à tout le pack
            delete g.images; delete g.textures; delete g.samplers;
            (g.materials || []).forEach(m => { delete m.pbrMetallicRoughness; });
            return fusionner(await lire(JSON.stringify(g)), pack.matiere);
        })();
    }

    // Un modèle téléchargé a souvent des centaines de morceaux : on les réunit par matière
    function fusionner(racine, commune) {
        racine.updateMatrixWorld(true);
        const lots = new Map(), v = new THREE.Vector3(), boite = new THREE.Box3();
        racine.traverse(o => {
            if (!o.isMesh) return;
            const g = o.geometry, mats = Array.isArray(o.material) ? o.material : [o.material];
            const nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld), retourne = o.matrixWorld.determinant() < 0;
            if (!g.attributes.normal) g.computeVertexNormals();
            const zones = g.groups.length && mats.length > 1 ? g.groups : [{ start: 0, count: Infinity, materialIndex: 0 }];
            const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color;
            zones.forEach(z => {
                const m = commune || mats[z.materialIndex] || mats[0], image = m.map;
                const k = image || commune ? m.uuid : `uni|${m.transparent && m.opacity < .98 ? m.opacity.toFixed(1) : 1}|${m.metalness > .6 ? 1 : 0}|${m.emissive && m.emissive.getHex() && m.emissiveIntensity ? m.emissive.getHex() : 0}`;
                if (!lots.has(k)) lots.set(k, { m, image: !!(image || commune), pos: [], nor: [], uv: [], col: [], idx: [] });
                const L = lots.get(k), base = L.pos.length / 3, c = m.color || new THREE.Color(1, 1, 1);
                for (let i = 0; i < P.count; i++) {
                    v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); L.pos.push(v.x, v.y, v.z); boite.expandByPoint(v);
                    v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); L.nor.push(v.x, v.y, v.z);
                    if (L.image) L.uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
                    else L.col.push(c.r * (C ? C.getX(i) : 1), c.g * (C ? C.getY(i) : 1), c.b * (C ? C.getZ(i) : 1));
                }
                const total = g.index ? g.index.count : P.count, fin = Math.min(total, z.start + z.count);
                for (let i = z.start; i + 2 < fin; i += 3) {
                    const t = [0, 1, 2].map(j => base + (g.index ? g.index.getX(i + j) : i + j));
                    if (retourne) t.reverse();
                    L.idx.push(...t);
                }
            });
        });
        const c = boite.getCenter(new THREE.Vector3()), taille = boite.getSize(new THREE.Vector3());
        const pieces = [...lots.entries()].map(([k, L]) => {
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3));
            g.setAttribute('normal', new THREE.Float32BufferAttribute(L.nor, 3));
            if (L.image) g.setAttribute('uv', new THREE.Float32BufferAttribute(L.uv, 2));
            else g.setAttribute('color', new THREE.Float32BufferAttribute(L.col, 3));
            g.setIndex(L.idx);
            g.translate(-c.x, -boite.min.y, -c.z);
            let m = L.m;
            if (!L.image) {
                const [, op, metal, em] = k.split('|');
                m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: metal === '1' ? .35 : .75, metalness: metal === '1' ? .5 : 0, side: L.m.side, transparent: op !== '1', opacity: +op, depthWrite: op === '1' });
                if (+em) { m.emissive.setHex(+em); m.emissiveIntensity = .6; }
            } else if (!commune) { m.metalness = Math.min(m.metalness, .3); }
            return [g, m];
        });
        return { pieces, taille };
    }

    // Pose un modèle. h, l, p : hauteur, largeur (x) ou profondeur (z) voulue en mètres ; k : échelle directe
    // act + ic : l'objet se touche, ic est l'icône affichée au-dessus
    async function poser(D, id, o = {}) {
        const m = await modele(id), t = m.taille;
        const k = o.k || (o.h ? o.h / t.y : o.l ? o.l / t.x : o.p ? o.p / t.z : 1);
        const g = new THREE.Group();
        m.pieces.forEach(([geo, mat]) => { const x = new THREE.Mesh(geo, mat); x.castShadow = !o.loin; x.receiveShadow = true; g.add(x); });
        g.scale.setScalar(k);
        g.position.set(o.x || 0, o.y || 0, o.z || 0);
        g.rotation.y = (o.ry || 0) * Math.PI / 180;
        D.g.add(g);
        D.solides.push(g);
        if (o.va) D.mobiles.push({ g, v: o.va, l: o.bord || 42 });
        if (o.act && D === decor) {
            g.updateMatrixWorld(true);
            const boite = new THREE.Box3().setFromObject(g);
            const ancre = boite.getCenter(new THREE.Vector3()); ancre.y = Math.min(boite.max.y + .25, o.haut || 3.6);
            ajouterRepere({ act: o.act, ic: o.ic, boite, objet: g, id, qui: o.qui, ry: g.rotation.y, ancre: () => ancre, x: o.vx ?? ancre.x, z: o.vz ?? Math.min(boite.max.z + .55, 4) });
        }
        return g;
    }

    // ─────────────────────────────────────────────
    // PERSONNAGES
    // Les habitants viennent de quelques modèles, reteintés (peau, cheveux, vêtement) pour être tous différents.
    // ─────────────────────────────────────────────
    const gltfs = {};
    const lireTout = d => new Promise((ok, non) => new window.LECTEUR_3D.GLTFLoader().parse(d, '', ok, non));
    function habitant(spec) {
        const id = spec.url || spec.m;
        // Compagnon fabriqué par le jeu : pas de fichier, pas d'animation, il sautille
        if (spec.animal && (window.MODELES_FAITS || {})[id]) return gltfs[id] = gltfs[id] || modele(id).then(({ pieces }) => { const scene = new THREE.Group(); pieces.forEach(([g, m]) => scene.add(new THREE.Mesh(g, m))); return { scene, animations: [] }; });
        return gltfs[id] = gltfs[id] || (spec.url ? new window.LECTEUR_3D.GLTFLoader().loadAsync(spec.url) : script(spec.m).then(lireTout));
    }
    // Les motifs des vêtements, dessinés sur le corps au repos : ils suivent les mouvements
    function motiver(m, spec, T) {
        m.onBeforeCompile = s => {
            Object.assign(s.uniforms, { uMotif: { value: spec.motif }, uC2: { value: new THREE.Color(spec.c2 || '#F2F2EA') }, uAxe: { value: T.axe }, uEch: { value: T.k } });
            s.vertexShader = 'attribute float aMotif; varying float vMotif; varying vec3 vRepos; uniform float uEch; uniform int uAxe;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMotif = aMotif; vRepos = (uAxe == 1 ? vec3(position.x, position.z, position.y) : position) * uEch;');
            s.fragmentShader = `varying float vMotif; varying vec3 vRepos; uniform int uMotif; uniform vec3 uC2;
                float hz(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
                float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hz(i), hz(i + vec2(1, 0)), f.x), mix(hz(i + vec2(0, 1)), hz(i + vec2(1, 1)), f.x), f.y); }
                vec3 arc(float h) { return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
                vec3 motif(vec3 b, out float brille) {
                    vec2 p = vec2(vRepos.x + vRepos.z * .55, vRepos.y); brille = 0.; vec2 q, c; float d;
                    if (uMotif == 1) return mix(b, uC2, step(.5, fract(p.y * 9.)));
                    if (uMotif == 2) return mix(b, uC2, step(.62, fract(p.x * 14.)));
                    if (uMotif == 3) { q = p * 15.; q.x += .5 * mod(floor(q.y), 2.); return mix(b, uC2, step(length(fract(q) - .5), .27)); }
                    if (uMotif == 4) { q = floor(p * 13.); return mix(b, uC2, mod(q.x + q.y, 2.)); }
                    if (uMotif == 5) { q = fract(p * 8.); return mix(mix(b, uC2, .55 * step(.6, q.x)), uC2, .5 * step(.6, q.y)) + .25 * step(.94, max(q.x, q.y)); }
                    if (uMotif == 6) { d = bruit(p * 13.); return d > .62 ? uC2 : d > .4 ? b : b * .55; }
                    if (uMotif == 7) return mix(uC2, b, smoothstep(.85, 1.4, p.y));
                    if (uMotif == 8) { q = p * 11.; c = fract(q) - .5; d = atan(c.x, c.y); return mix(b, uC2, step(length(c), .2 + .1 * cos(d * 5.)) * step(.35, hz(floor(q)))); }
                    if (uMotif == 9) { q = p * 7.; c = fract(q) - .5; d = length(c) * 9.; return d < 1. ? vec3(1., .5, .05) : mod(floor(d), 2.) < 1. ? b : uC2; }
                    if (uMotif == 10) { q = p * 19.; c = fract(q) - .5 + .25 * (vec2(hz(floor(q)), hz(floor(q) + 7.)) - .5); d = length(c); return d < .16 ? b * .72 : d < .34 && hz(floor(q * 3.)) > .22 ? uC2 : b; }
                    if (uMotif == 11) return mix(vec3(.9), arc(floor(fract(p.y * 2.2) * 7.) / 7.), .85);
                    if (uMotif == 12) { q = p * 60.; d = hz(floor(q)); brille = step(.82, fract(d + gl_FragCoord.x * .011 + gl_FragCoord.y * .017)); return mix(b * (.75 + .4 * d), uC2, brille); }
                    if (uMotif == 13) { d = bruit(p * 5.); vec3 g = mix(vec3(.02, .015, .12), vec3(.42, .1, .6), d); g = mix(g, vec3(.9, .15, .45), smoothstep(.6, .95, bruit(p * 7. + 4.))); brille = step(.965, hz(floor(p * 55.))); return mix(g, vec3(1.), brille); }
                    if (uMotif == 14) return mix(b, uC2, step(.56, .5 + .5 * sin(p.y * 62. + bruit(p * 9.) * 7. + p.x * 12.)));
                    if (uMotif == 16) { q = p * 7.; c = floor(q); vec2 r = fract(q); d = mod(c.x + c.y, 2.); vec3 g = d < 1. ? mix(b, uC2, step(.5, fract(r.y * 3.))) : mix(uC2, vec3(.75, .08, .1), step(.5, fract(r.x * 3.))); return max(abs(r.x - .5), abs(r.y - .5)) > .44 ? vec3(.06) : g; }
                    if (uMotif == 17) return mix(b, uC2, step(.6, fract(p.y * 9. + abs(fract(p.x * 7.) - .5) * 1.4)));
                    if (uMotif == 18) { q = p * 8.; c = fract(q) - .5; d = hz(floor(q)); float l = d < .35 ? min(abs(c.x - c.y), abs(c.x + c.y)) : d < .7 ? abs(length(c) - .25) : abs(fract(c.y * 3.) - .5) * .35; return mix(uC2, b, step(.055, l) * step(.05, .5 - max(abs(c.x), abs(c.y)))); }
                    if (uMotif == 19) { q = vec2(p.x * 6., p.y * 4.); c = abs(fract(q) - .5); d = c.x + c.y + (bruit(p * 60.) - .5) * .09; return d < .12 ? vec3(.95, .2, .35) : d < .27 ? uC2 : d < .36 ? vec3(.97) : d < .44 ? vec3(.08, .45, .5) : b; }
                    if (uMotif == 20) { q = p * 9.; c = fract(q) - .5; d = min(min(length(c - vec2(.5, 0.)), length(c + vec2(.5, 0.))), min(length(c - vec2(0., .5)), length(c + vec2(0., .5)))); return mix(b, uC2, step(d, .33) * step(.1, abs(d - .16)) + step(length(c), .07)); }
                    if (uMotif == 21) { d = floor(p.y * 26.); float e = hz(vec2(d, 3.)); vec3 g = e < .2 ? uC2 : e < .36 ? vec3(.1, .55, .5) : e < .5 ? vec3(.95, .45, .1) : e < .62 ? vec3(.95) : b; return mod(d, 7.) < 1. ? mix(vec3(.12), uC2, step(.5, fract(p.x * 16.))) : g; }
                    if (uMotif == 22) { q = p * vec2(8., 14.); q.x += .5 * mod(floor(q.y), 2.); c = vec2(fract(q.x) - .5, fract(q.y)); d = length(vec2(c.x, c.y * .6)); return mix(b, uC2, step(.5, fract(d * 7.))); }
                    if (uMotif == 23) { d = fract(p.y * 3.4); return d > .3 ? b : abs(d - .15) > .11 ? uC2 : mix(b, uC2, step(abs(fract(p.x * 13.) - .5) + abs(d - .15) * 4., .38)); }
                    if (uMotif == 24) { q = p * 8.; q.x += .5 * mod(floor(q.y), 2.); c = fract(q) - .5; c.x += c.y * c.y * 1.2 - .06; d = length(c * vec2(1.5, 1.)) + c.y * .35; return d < .1 ? vec3(.85, .12, .2) : d < .2 ? uC2 : d < .25 ? b * .6 : d < .3 ? uC2 : b; }
                    if (uMotif == 25) { q = p * 6.; q.x += .5 * mod(floor(q.y), 2.); c = fract(q) - .5; float a = atan(c.x, c.y); d = length(c); return d < .07 ? vec3(1., .85, .25) : d < .2 + .07 * cos(a * 8.) ? uC2 : d < .33 && d > .3 ? mix(b, vec3(1.), .75) : abs(c.x) + abs(c.y) > .88 ? vec3(.2, .65, .35) : b; }
                    if (uMotif == 26) { q = p * 9.; c = fract(q); float l = step(.86, c.y) + step(c.x, .14) * step(.2, c.y) + step(c.y, .32) * step(.2, c.y) * step(c.x, .72) + step(.58, c.x) * step(c.x, .72) * step(.2, c.y) * step(c.y, .66) + step(.52, c.y) * step(c.y, .66) * step(.32, c.x) * step(c.x, .72); return mod(floor(q.y), 2.) < 1. ? mix(b, uC2, min(l, 1.)) : b; }
                    if (uMotif == 27) { q = p * 7.; c = fract(q); d = mod(floor(q.y) + floor(q.x), 2.); float l = d < 1. ? step(c.y, 1. - abs(c.x - .5) * 2.) : step(.5, fract((abs(c.x - .5) + abs(c.y - .5)) * 3.)); return max(abs(c.x - .5), abs(c.y - .5)) > .45 ? vec3(.07) : mix(b, uC2, l); }
                    if (uMotif == 28) { q = p * 4.6; q.x += .5 * mod(floor(q.y), 2.); c = fract(q) - .5; float a = atan(c.x, c.y) + hz(floor(q)) * 6.; d = length(c); return d < .05 ? vec3(1., .75, .15) : d < .22 + .11 * cos(a * 5.) ? uC2 : d < .4 && cos(a * 3. + 1.) > .75 ? vec3(.12, .5, .3) : b; }
                    d = p.y - .82 + bruit(vec2(p.x * 15., p.y * 5.)) * -.34; return d < .02 ? vec3(1., .72, .1) : d < .1 ? uC2 : b;
                }\n` + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat brille = 0.; if (vMotif > .5) diffuseColor.rgb = motif(diffuseColor.rgb, brille);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += brille * .45;');
        };
    }
    // La matière du haut, quand elle ne se devine pas
    const HAUT_DE = { homme1: 'LightBrown', femme1: 'White', femme2: 'LimeGreen', femme3: 'Jacket', femme4: 'Dress', femme5: 'Black', femme6: 'Worker_Yellow', homme6: 'Red', homme7: 'Worker_Yellow' };
    function reteinter(racine, spec) {
        // Vêtement principal = la matière la plus étendue qui n'est ni peau, ni cheveux, ni œil
        const lots = new Map(), poids = {};
        racine.traverse(x => {
            if (!x.isSkinnedMesh) return;
            if (!lots.has(x.parent)) lots.set(x.parent, []);
            lots.get(x.parent).push(x);
            const n = x.material.name;
            if (!/skin|hair|eye|brow(?!n)|shoe|sock|black|white|gold|details/i.test(n)) poids[n] = (poids[n] || 0) + x.geometry.attributes.position.count;
        });
        const principal = HAUT_DE[spec.m] || Object.keys(poids).sort((a, b) => poids[b] - poids[a])[0];
        // Zone d'une matière : haut, bas ou chaussures (les modèles viennent de plusieurs auteurs)
        const zone = x => { const n = x.material.name, q = x.parent.name; if (/skin|hair|eye|brow(?!n)/i.test(n) || /head/i.test(q)) return ''; if (/shoe|sock/i.test(n) || /feet/i.test(q) || (spec.m === 'homme3' && n === 'Black' && !/body/i.test(q))) return 'pied'; if (/pants/i.test(n) || /_legs/i.test(q) || (/rootnode/i.test(q) && n !== principal) || (spec.m === 'homme3' && !/body/i.test(q))) return 'bas'; if (/^(femme6|homme7)$/.test(spec.m) && (spec.bas || spec.motif) && /body/i.test(q)) return 'haut'; return n === principal ? 'haut' : ''; };
        const teinte = (m, x) => {
            const n = m.name, z = x && zone(x), c = z === 'pied' && spec.pied ? spec.pied : z === 'bas' && spec.bas ? spec.bas : /skin/i.test(n) ? spec.peau : /hair|brow(?!n)/i.test(n) ? spec.chev : n === principal || z === 'haut' ? spec.haut : null;
            if (!c) return m.color;
            const r = new THREE.Color(c);
            return /dark/i.test(n) ? r.multiplyScalar(.75) : r;
        };
        // Taille et axe du corps au repos : le motif garde la même échelle sur tous les modèles
        let mesure = null;
        if (spec.motif) { const b = new THREE.Box3(); lots.forEach(l => l.forEach(x => { x.geometry.computeBoundingBox(); b.union(x.geometry.boundingBox); })); const t = b.getSize(new THREE.Vector3()); mesure = { axe: t.z > t.y ? 1 : 0, k: 1.7 / Math.max(t.y, t.z) }; }
        lots.forEach(liste => {
            if (liste.some(x => x.material.map)) return;
            const os = spec.visage ? new Set(liste[0].skeleton.bones.map((b, i) => /^(Head|Hair)/i.test(b.name) ? i : -1)) : null;
            // Sous une jupe fermée, celle du modèle disparaît : elle dépasserait
            const cachee = spec.coupe && /^femme[24]$/.test(spec.m) && window.Couture.ferme(spec.coupe);
            const geos = liste.filter((x, i) => !cachee || i === 0 || zone(x) !== 'bas' || /skin/i.test(x.material.name)).map(x => {
                const s = x.geometry, g = new THREE.BufferGeometry(), c = teinte(x.material, x), n = s.attributes.position.count, col = new Float32Array(n * 3);
                if (spec.motif) g.setAttribute('aMotif', new THREE.BufferAttribute(new Float32Array(n).fill(zone(x) === 'haut' ? 1 : 0), 1));
                ['position', 'normal', 'skinIndex', 'skinWeight'].forEach(a => g.setAttribute(a, s.attributes[a]));
                for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
                g.setAttribute('color', new THREE.BufferAttribute(col, 3));
                g.setIndex(s.index);
                if (os) couperTete(g, os, /skin/i.test(x.material.name) ? racine : null);
                return g;
            });
            const uni = window.LECTEUR_3D.mergeGeometries(geos);
            if (!uni) return;
            liste[0].geometry = uni;
            liste[0].material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
            if (spec.motif) motiver(liste[0].material, spec, mesure);
            liste.slice(1).forEach(x => x.removeFromParent());
        });
    }
    function couperTete(g, os, racine) {
        const I = g.attributes.skinIndex, W = g.attributes.skinWeight, n = I.count, tete = new Uint8Array(n);
        for (let i = 0; i < n; i++) { let q = 0; for (let k = 0; k < 4; k++) if (os.has(I.getComponent(i, k))) q += W.getComponent(i, k); tete[i] = q > .5 ? 1 : 0; }
        const ix = g.index ? g.index.array : Uint32Array.from({ length: n }, (_, i) => i), garde = [], P = g.attributes.position;
        for (let i = 0; i < ix.length; i += 3) { if (tete[ix[i]] && tete[ix[i + 1]] && tete[ix[i + 2]]) continue; garde.push(ix[i], ix[i + 1], ix[i + 2]); }
        // On retient l'emplacement de l'ancien visage
        if (racine) for (let i = 0; i < n; i++) if (tete[i]) (racine.userData.visage = racine.userData.visage || []).push(P.getX(i), P.getY(i), P.getZ(i));
        g.setIndex(garde);
    }
    // Pose la tête du constructeur sur le corps
    async function poserTete(a, v) {
        if (v.photo) await window.Visage.chargerPhoto(v.photo);
        if (a.tete) { a.tete.traverse(jeterTete); a.tete.removeFromParent(); }
        const t = window.Visage.construire(v, { fin: a.spec.fin }), c = a.crane;
        t.scale.setScalar(c.r); t.position.set(0, c.y, c.z);
        const r = a.objet.rotation.y, p = a.objet.position.clone();
        t.applyMatrix4(c.repos);
        a.os.tete.add(t);
        a.tete = t;
    }
    function jeterTete(x) { if (x.isMesh && x.userData.tete) { x.geometry.dispose(); if (x.material.map) x.material.map.dispose(); x.material.dispose(); } }
    async function creerActeur(spec) {
        const gltf = await habitant(spec), corps = window.LECTEUR_3D.cloner(gltf.scene);
        if (!spec.url && !spec.animal) reteinter(corps, spec);
        corps.traverse(x => { if (x.isMesh) { x.castShadow = true; x.frustumCulled = false; } });
        corps.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(corps), haut = spec.h || 1.72, k = haut / (b.max.y - b.min.y);
        corps.scale.multiplyScalar(k);
        corps.position.y -= b.min.y * k;
        const objet = new THREE.Group(); objet.add(corps);
        const mixeur = new THREE.AnimationMixer(corps), clip = (...res) => { for (const re of res) { const c = gltf.animations.find(a => re.test(a.name)); if (c) return mixeur.clipAction(c); } return null; };
        const a = {
            spec, objet, corps, mixeur, haut, base: corps.position.y, but: null, angle: 0, danse: 0, attente: 0,
            clips: {
                repos: clip(/idle_neutral$/i, /(^|\|)(\w+_)?idle$/i, /idle|repos|stand/i) || (gltf.animations[0] && mixeur.clipAction(gltf.animations[0])),
                marche: clip(/(^|\|)(\w+_)?walk$/i, /walk|marche/i), salut: clip(/wave|salut/i, /clapping/i), parle: clip(/interact|talk|parle/i, /clapping/i, /eating/i), fete: clip(/dance|danse|sing|chant|cheer/i)
            }
        };
        if (!spec.animal) {
            squelette(a);
            if (spec.coupe) try { window.Couture.coudre(a, { THREE, motiver }); } catch (e) { console.warn('[3D] couture', spec.coupe, e.message); }
            if (spec.visage && a.os.tete && corps.userData.visage) {
                // Au repos : bas du menton et milieu de l'ancienne tête
                const l = corps.userData.visage, m = new THREE.Vector3(), bt = new THREE.Box3(); let maille; corps.traverse(x => { if (x.isSkinnedMesh) maille = maille || x; });
                for (let i = 0; i < l.length; i += 3) bt.expandByPoint(m.set(l[i], l[i + 1], l[i + 2]).applyMatrix4(maille.bindMatrix));
                const e = (() => { let q; corps.traverse(x => { if (x.isSkinnedMesh && !q) q = x; }); return q; })();
                a.brute = bt; a.mailleTete = e;
                const os = a.os.tete, i = e.skeleton.bones.indexOf(os), inv = e.skeleton.boneInverses[i], r = haut * .083;
                // Passe du repère du maillage à celui de l'os, à l'échelle du monde
                const monde = os.matrixWorld.clone().multiply(inv);
                bt.applyMatrix4(monde);
                a.crane = { r, y: bt.min.y + r * .95, z: (bt.min.z + bt.max.z) / 2, repos: os.matrixWorld.clone().invert() };
                await poserTete(a, spec.visage);
            }
        }
        jouer(a, 'repos');
        mixeur.update(0);
        if (!spec.animal) { for (const id of spec.porte || []) await porter(a, id).catch(e => console.warn('[3D] tenue', id, e.message)); }
        mixeur.update(Math.random() * 2);
        return a;
    }
    function jouer(a, nom, duree) {
        const c = a.clips[nom] || a.clips.repos;
        if (duree) a.jusqua = horloge.elapsedTime + duree;
        if (!c || a.courant === c) return;
        c.reset().setEffectiveWeight(1).fadeIn(.22).play();
        if (a.courant) a.courant.fadeOut(.22);
        a.courant = c;
    }
    function animer(a, t, dt) {
        // Un pied déplacé par un geste revient à sa place avant l'image suivante
        if (a.os) [a.os.piedG, a.os.piedD].forEach(p => { if (p && p.userData.repos) { p.position.copy(p.userData.repos); p.userData.repos = null; } });
        a.mixeur.update(dt);
        const p = a.objet.position;
        if (a.but) {
            const dx = a.but.x - p.x, dz = a.but.z - p.z, d = Math.hypot(dx, dz), arret = a.but.dist || .05;
            if (d <= arret) { const fin = a.but.fin; a.but = null; jouer(a, 'repos'); a.attente = t + (a.presse ? .1 : 2 + Math.random() * 4); if (fin) fin(); }
            else {
                const pas = Math.min(d - arret + .001, dt * (a.vitesse || 2.4));
                p.x += dx / d * pas; p.z += dz / d * pas;
                a.angle = Math.atan2(dx, dz);
                jouer(a, 'marche');
            }
        } else if (a.jusqua && t > a.jusqua) { a.jusqua = 0; jouer(a, 'repos'); }
        else if (a.ronde && !a.occupe && t > a.attente && !calme) { a.sens = !a.sens; a.but = { x: a.ronde[a.sens ? 1 : 0], z: a.zRonde }; }
        let e = a.angle - a.objet.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e));
        a.objet.rotation.y += e * Math.min(1, dt * 9);
        // Danse : rebond et balancement en rythme
        const danse = a.danse > t && !calme;
        a.corps.position.y = a.base + (a.spec.animal && !a.courant ? Math.abs(Math.sin(t * (a.but ? 9 : 2.2))) * a.haut * (a.but ? .16 : .03) : 0) + (danse ? Math.abs(Math.sin(t * 7 + a.haut * 40)) * .13 : 0);
        a.corps.rotation.y = danse ? Math.sin(t * 3.5 + a.haut * 40) * .35 : 0;
        a.corps.rotation.z = danse ? Math.sin(t * 7 + a.haut * 40) * .06 : 0;
        if (danse && a.os && !a.geste) { a.geste = a.style || ['afro', 'vague', 'tube', 'fete'][Math.round(a.haut * 1000) % 4]; a.finGeste = Math.min(a.danse, t + 6); }
        gesticuler(a, t, dt);
    }
    // ─────────────────────────────────────────────
    // LE CORPS : objets portés, objets en main, gestes
    // Les gestes orientent les vrais os (bras, jambes) : ils marchent avec tout personnage qui a un squelette.
    // ─────────────────────────────────────────────
    function squelette(a) {
        const os = {}, tous = [];
        a.corps.traverse(x => { if (!x.isMesh && x.name) tous.push(x); });
        const o = (...res) => { for (const r of res) { const x = tous.find(b => r.test(b.name)); if (x) return x; } return null; };
        const cote = (c, m) => ({
            bras: [o(new RegExp(`^UpperArm\\.?${c}$`, 'i'), new RegExp(`${m}Arm$`)), o(new RegExp(`^LowerArm\\.?${c}$`, 'i'), new RegExp(`${m}ForeArm$`)), o(new RegExp(`^(Wrist|Palm)\\.?${c}$`, 'i'), new RegExp(`${m}Hand$`))],
            jambe: [o(new RegExp(`^UpperLeg\\.?${c}$`, 'i'), new RegExp(`${m}UpLeg$`)), o(new RegExp(`^LowerLeg\\.?${c}$`, 'i'), new RegExp(`${m}Leg$`)), o(new RegExp(`^LowerLeg\\.?${c}_end$`, 'i'), new RegExp(`${m}Foot$`))],
            pied: o(new RegExp(`^Foot\\.?${c}$`, 'i'))
        });
        const G = cote('L', 'Left'), D = cote('R', 'Right');
        Object.assign(os, { tete: o(/^Head$/i, /Head$/), cou: o(/^Neck$/i, /Neck$/), buste: o(/^Chest$/i, /^Torso$/i, /Spine2$/, /Spine/), brasG: G.bras, brasD: D.bras, jambeG: G.jambe, jambeD: D.jambe, piedG: G.pied, piedD: D.pied });
        a.os = os; a.poids = 0;
        a.objet.updateMatrixWorld(true);
        const h = os.jambeG[0] && os.jambeG[0].getWorldPosition(new THREE.Vector3());
        a.hanche = h ? h.y : a.haut * .5;
    }
    async function objetSeul(id, taille) {
        const m = await modele(id), t = m.taille, g = new THREE.Group();
        m.pieces.forEach(([geo, mat]) => { const x = new THREE.Mesh(geo, mat); x.castShadow = true; g.add(x); });
        g.scale.setScalar(taille / Math.max(t.x, t.y, t.z));
        return g;
    }
    // Où se porte chaque objet : os, taille, hauteur (part de la taille du corps), avant/arrière, rotation
    const TENUES = window.PORTES = {
        casquette: ['tete', .3, h => h - .13, .035], chapeau: ['tete', .4, h => h - .12, 0], bonnet: ['tete', .27, h => h - .16, 0], couronne: ['tete', .24, h => h - .05, 0],
        lunettes: ['tete', .19, h => h - .175, .1], lunettesfete: ['tete', .19, h => h - .175, .1], aviateur: ['tete', .19, h => h - .175, .1], hautdeforme: ['tete', .3, h => h - .04, 0], sombrero: ['tete', .6, h => h - .1, 0], bonnetchat: ['tete', .3, h => h - .16, 0], grenouille: ['tete', .3, h => h - .16, 0], casque: ['tete', .29, h => h - .3, 0], collier: ['cou', .2, h => h * .79, .08], sac: ['buste', .36, h => h * .6, -.24, 180], sacados: ['buste', .42, h => h * .56, -.22, 180]
    };
    // Sur une tête du constructeur : taille, hauteur et avancée, en rayons de tête
    const SUR_TETE = window.SUR_TETE = { casquette: [2.35, .35, .2], chapeau: [3, .4, 0], bonnet: [2.1, .15, 0], couronne: [1.8, .75, 0], lunettes: [1.75, -.18, .78], lunettesfete: [1.8, -.18, .8], aviateur: [1.75, -.2, .62], hautdeforme: [2.5, .55, 0], sombrero: [4.6, .35, 0], bonnetchat: [2.35, .1, 0], grenouille: [2.35, .1, 0], casque: [2.35, -.75, 0] };
    async function porter(a, id) {
        const d = TENUES[id], os = d && a.os && a.os[d[0]];
        if (!os) return;
        const g = await objetSeul(id, d[1]); let c = os.getWorldPosition(new THREE.Vector3());
        a.objet.updateMatrixWorld(true);
        const n = a.crane && SUR_TETE[id];
        if (n) { g.scale.multiplyScalar(n[0] * a.crane.r / d[1]); g.position.set((n[3] || 0) * a.crane.r, a.crane.y + n[1] * a.crane.r, a.crane.z + n[2] * a.crane.r); g.applyMatrix4(a.crane.repos); a.os.tete.add(g); return; }
        else g.position.set(c.x, d[2](a.haut), c.z + d[3]); g.rotation.y = (d[4] || 0) * Math.PI / 180;
        g.updateMatrixWorld(true);
        os.attach(g);
    }
    // En main : l'objet suit la main et reste droit
    async function tenir(a, id, taille = .26, o = {}) {
        lacherObjet(a);
        const g = await objetSeul(id, taille);
        lacherObjet(a);
        a.tenu = Object.assign({ g, k: g.scale.x }, o);
        a.objet.add(g);
        return a.tenu;
    }
    function lacherObjet(a) { if (a.tenu) { a.tenu.g.removeFromParent(); a.tenu = null; } }
    // Chaque geste rend les directions [bras, avant-bras] et [cuisse, mollet] : x vers sa gauche, y vers le haut, z devant
    const bas = [[.16, -1, .02], [.08, -1, .12]], S = Math.sin, C = Math.cos;
    const mir = l => l.map(([x, y, z]) => [-x, y, z]);
    const GESTES = {
        manger: t => { const k = (S(t * 3.2) + 1) / 2; return { D: [[-.35, -.8, .35 + k * .35], [.38, .25 + k * .75, .75 - k * .3]] }; },
        boire: t => { const k = (S(t * 2) + 1) / 2; return { D: [[-.4, -.7 + k * .4, .6], [.35, .7, .55]] }; },
        micro: t => ({ D: [[-.42, -.85, .3], [.5, .82, .42]], G: [[.5, -.45 + S(t * 2.4) * .35, .5], [.35, .35 + S(t * 2.4) * .5, .7]] }),
        guitare: t => ({ G: [[.5, -.75, .35], [.35, .3, .8]], D: [[-.6, -.8, 0], [.72, -.3 + S(t * 11) * .22, .55]] }),
        selfie: () => ({ D: [[-.3, .2, 1], [.05, .45, 1]], G: [[.5, -.5, .4], [-.1, 1, .3]] }),
        telephone: () => ({ D: [[-.3, -.85, .35], [.3, .5, .8]] }),
        halteres: t => { const k = (S(t * 4) + 1) / 2, j = 1 - k; return { D: [[-.2, -1, .1], [-.05, -1 + k * 1.9, .7]], G: [[.2, -1, .1], [.05, -1 + j * 1.9, .7]] }; },
        manger_assis: t => Object.assign(GESTES.assis(), GESTES.manger(t)), boire_assis: t => Object.assign(GESTES.assis(), GESTES.boire(t)),
        clavier: t => ({ D: [[-.25, -.8, .5], [.12, .05 + S(t * 9) * .1, 1]], G: [[.25, -.8, .5], [-.12, .05 + C(t * 8) * .1, 1]] }),
        baguettes: t => ({ D: [[-.4, -.5, .6], [.1, S(t * 12) * .6, .9]], G: [[.4, -.5, .6], [-.1, C(t * 12) * .6, .9]] }),
        fete: t => { const l = [[.35, .9, .15], [.15 + S(t * 8) * .3, 1, .1]]; return { G: l, D: mir(l) }; },
        assis: () => ({ y: a => .46 - a.hanche, jG: [[.12, .02, 1], [.02, -1, .12]], jD: [[-.12, .02, 1], [-.02, -1, .12]], G: [[.2, -.85, .45], [-.1, -.35, .9]], D: [[-.2, -.85, .45], [.1, -.35, .9]] }),
        couche: () => ({ G: bas, D: mir(bas) }),
        batteur: t => Object.assign(GESTES.assis(), GESTES.baguettes(t)),
        pianiste: t => Object.assign(GESTES.assis(), GESTES.clavier(t)),
        course: t => { const b = t * 9, k = S(b), j = x => [[0, -1, x * .75], [0, -1, -.25 - Math.max(0, -x) * .9]]; return { y: () => .2 + Math.abs(C(b)) * .04, jG: j(k), jD: j(-k), G: [[.25, -.9, -k * .6], [.1, .1 - k * .2, 1]], D: [[-.25, -.9, k * .6], [-.1, .1 + k * .2, 1]] }; },
        // Football
        sprint: t => { const p = GESTES.course(t); p.y = () => Math.abs(C(t * 9)) * .05; return p; },
        tir: t => ({ jD: [[-.05, -.55, 1], [-.02, -.35, 1]], jG: [[.05, -1, -.1], [.02, -1, -.15]], G: [[.8, -.4, .6], [.3, .1, .8]], D: [[-.8, -.5, -.6], [-.4, -.5, -.3]] }),
        garde: t => ({ G: [[.7, -.45, .5], [.35, .5, .6]], D: [[-.7, -.45, .5], [-.35, .5, .6]], jG: [[.3, -1, .35], [.1, -1, -.3]], jD: [[-.3, -1, .35], [-.1, -1, -.3]], y: () => -.08 + Math.abs(S(t * 6)) * .05 }),
        plonge: () => ({ G: [[.25, 1, .15], [.05, 1, .1]], D: [[-.25, 1, .15], [-.05, 1, .1]], jG: [[.2, -1, .1], [.1, -1, -.2]], jD: [[-.2, -1, .3], [-.1, -1, -.5]] }),
        lancer: t => { const k = Math.max(0, S(t * 3)); return { D: [[-.25, -.6 + k * 1.5, .7], [.1, .4 + k * .6, .7 - k * .3]], G: [[.25, -.6 + k * 1.4, .7], [-.1, .4 + k * .6, .7 - k * .3]], y: () => k * .12 }; },
        conduire: () => ({ G: [[.2, -.4, .9], [-.05, .15, 1]], D: [[-.2, -.4, .9], [.05, .15, 1]] }),
        pedaler: t => { const b = t * 7, j = d => [[0, -.35 + S(b + d) * .35, 1], [0, -1, -.1 + C(b + d) * .5]]; return { y: a => .92 - a.hanche, jG: j(0), jD: j(Math.PI), G: [[.12, -.6, .8], [-.02, -.15, 1]], D: [[-.12, -.6, .8], [.02, -.15, 1]] }; },
        barre: t => { const k = Math.max(0, S(t * 2.2)); return { D: [[-.45, -.75 + k * 1.6, .4], [.05, .35 + k * .65, .5 - k * .4]], G: [[.45, -.75 + k * 1.6, .4], [-.05, .35 + k * .65, .5 - k * .4]] }; },
        yoga: t => { const k = (S(t * 1.1) + 1) / 2; return { D: [[-1 + k * .8, k * 1.1 - .1, .05], [-1 + k * 1.1, k * 1.2, .05]], G: [[1 - k * .8, k * 1.1 - .1, .05], [1 - k * 1.1, k * 1.2, .05]], jG: [[.5, -1, .25], [.1, -1, -.1]], jD: [[-.5, -1, .25], [-.1, -1, -.1]], y: () => -.09 }; },
        cavalier: t => ({ jG: [[.75, -.5, .45], [.05, -1, -.15]], jD: [[-.75, -.5, .45], [-.05, -1, -.15]], G: [[.15, -.7, .6], [-.1, -.1, 1]], D: [[-.15, -.7, .6], [.1, -.1, 1]], y: () => Math.abs(S(t * 5)) * .03 }),
        // À deux : main dans la main, câlin, genou à terre
        mains: t => { const k = S(t * 2) * .05; return { D: [[-.12, -.55, .7], [.05, .05 + k, 1]], G: [[.12, -.55, .7], [-.05, .05 + k, 1]] }; },
        calin: t => ({ D: [[-.45, -.2, .85], [.75, .05, .65]], G: [[.45, -.05, .85], [-.75, .15, .65]], tour: S(t * 1.6) * .06 }),
        genou: () => ({ y: () => -.4, jG: [[.12, -.05, 1], [0, -1, 0]], jD: [[-.1, -1, -.05], [0, -.12, -1]], D: [[-.15, -.3, .9], [.12, .3, 1]], G: [[.2, -.9, .3], [-.1, -.5, .8]] }),
        coiffer: t => ({ D: [[-.25, .05, .9], [.12, .35 + S(t * 9) * .12, .9]], G: [[.25, -.05, .9], [-.12, .3 + C(t * 6) * .15, .9]] }),
        platines: t => ({ D: [[-.25, -.7, .55], [.1 + S(t * 6) * .2, .05, 1]], G: [[.3, -.7 + Math.max(0, S(t * 1.5)) * 1.5, .5], [0, .1 + Math.max(0, S(t * 1.5)), .8]] }),
        // Danses
        afro: t => { const b = t * 6.4, g = [[.75, -.35 + S(b) * .3, .5], [-.2, .35 + S(b + 1) * .8, .8]], d = [[-.75, -.35 - S(b) * .3, .5], [.2, .35 - S(b + 1) * .8, .8]], u = Math.max(0, S(b)), v = Math.max(0, -S(b)); return { G: g, D: d, jG: [[.22, -1 + u * .5, u * .9 + .22], [.05, -1, -.3 - u * .3]], jD: [[-.22, -1 + v * .5, v * .9 + .22], [-.05, -1, -.3 - v * .3]], y: () => -.05, tour: S(b / 2) * .4 }; },
        vague: t => { const b = t * 4, on = d => S(b + d); return { G: [[1, on(0) * .55, .1], [1, on(-.9) * .8, .1]], D: [[-1, on(1.6) * .55, .1], [-1, on(2.5) * .8, .1]], y: () => -.02 - Math.abs(S(b)) * .03, tour: S(b / 2) * .25 }; },
        tube: t => { const b = t * 7, c = Math.floor(b / Math.PI) % 4, haut = [[-.35, .95, .25], [-.25, 1, .1]], hanche = [[.75, -.7, -.1], [-.75, -.35, .4]]; const x = c % 2; return { D: x ? haut : mir(hanche), G: x ? hanche : mir(haut), jG: [[.25, -1, .12 + Math.abs(S(b)) * .2], [.05, -1, -.15]], jD: [[-.25, -1, .12 + Math.abs(S(b)) * .2], [-.05, -1, -.15]], y: () => -Math.abs(S(b)) * .06, tour: c < 2 ? .3 : -.3 }; }
    };
    let v1, v2, q1, q2, q3;
    function orienter(os, bout, dir, w, qCorps) {
        if (!os || !bout) return;
        os.getWorldPosition(v1); bout.getWorldPosition(v2); v2.sub(v1).normalize();
        v1.set(dir[0], dir[1], dir[2]).normalize().applyQuaternion(qCorps);
        q1.setFromUnitVectors(v2, v1);
        if (w < 1) q1.slerp(q3.identity(), 1 - w);
        os.getWorldQuaternion(q2); q2.premultiply(q1);
        os.parent.getWorldQuaternion(q1); os.quaternion.copy(q1.invert().multiply(q2));
        os.updateMatrixWorld(true);
    }
    function gesticuler(a, t, dt) {
        if (!a.os) return;
        v1 = v1 || new THREE.Vector3(); v2 = v2 || new THREE.Vector3(); q1 = q1 || new THREE.Quaternion(); q2 = q2 || new THREE.Quaternion(); q3 = q3 || new THREE.Quaternion();
        const actif = a.geste && t < a.finGeste && !(a.but && a.geste !== 'telephone');
        if (a.geste && !actif && a.poids < .03) { a.geste = null; if (a.apres) { const f = a.apres; a.apres = null; f(); } }
        a.poids += ((actif ? 1 : 0) - a.poids) * Math.min(1, dt * 9);
        if (a.geste) {
            const p = GESTES[a.geste](calme ? 0 : t), w = a.poids;
            if (p.y) a.corps.position.y += p.y(a) * w;
            if (p.tour) a.corps.rotation.y += p.tour * w;
            if (a.geste === 'couche') { a.corps.rotation.x = -Math.PI / 2 * w; } else a.corps.rotation.x = 0;
            a.objet.updateMatrixWorld(true);
            const qc = a.corps.getWorldQuaternion(new THREE.Quaternion());
            [['G', 'brasG'], ['D', 'brasD'], ['jG', 'jambeG'], ['jD', 'jambeD']].forEach(([k, n]) => {
                if (!p[k]) return;
                const o = a.os[n], pied = k === 'jG' ? a.os.piedG : k === 'jD' ? a.os.piedD : null;
                // Le pied de certains squelettes n'est pas relié à la jambe : on l'emmène avec elle
                let ecart; if (pied && o[2]) ecart = pied.getWorldPosition(new THREE.Vector3()).sub(o[2].getWorldPosition(v2));
                orienter(o[0], o[1], p[k][0], w, qc); orienter(o[1], o[2], p[k][1], w, qc);
                if (ecart) { const c = o[2].getWorldPosition(v2).add(ecart); pied.parent.worldToLocal(c); pied.userData.repos = pied.position.clone(); pied.position.copy(c); pied.updateMatrixWorld(true); }
            });
        } else a.corps.rotation.x = 0;
        if (a.tenu) {
            const T = a.tenu, os = T.buste ? a.os.buste : a.os[T.gauche ? 'brasG' : 'brasD'][2];
            if (!os) return;
            a.objet.updateMatrixWorld(true);
            const p = a.objet.worldToLocal(os.getWorldPosition(v1));
            T.g.position.set(p.x + (T.x || 0), p.y + (T.y || 0), p.z + (T.z ?? .04));
            T.g.rotation.set(T.rx || 0, T.ry || 0, T.rz || 0);
        }
    }
    function geste(a, nom, duree = 3, apres) { if (!a || !a.os || !GESTES[nom]) return; a.geste = nom; a.finGeste = horloge.elapsedTime + duree; a.apres = apres || null; }

    const regarder = (a, x, z) => { a.angle = Math.atan2(x - a.objet.position.x, z - a.objet.position.z); };

    // ─────────────────────────────────────────────
    // DÉCORS
    // ─────────────────────────────────────────────
    const V = 4, M = .65; // échelles des packs ville et meubles
    // Monuments de chaque pays : [modèle, hauteur, x, z, rotation]
    const MONUMENTS = {
        ci: [['tour1', 31, -8, -70], ['tour3', 27, 8, -64], ['roue', 23, 24, -56]],
        fr: [['eiffel', 32, -6, -76]],
        us: [['empire', 31, -9, -76], ['liberte', 26, 7, -62]],
        uk: [['bigben', 30, -6, -70]],
        br: [['rio', 21, -4, -72]],
        ng: [['tour3', 31, -9, -70], ['tour2', 27, 7, -64]],
        de: [['tourtele', 32, -6, -74]],
        jp: [['tokyo', 30, -6, -76], ['torii', 5.4, 9.5, -5, -12]],
        kr: [['temple', 24, -5, -60]],
        cn: [['pagode', 28, -5, -66]],
        in: [['palais', 22, -5, -64]],
        th: [['thai', 22, -4, -62]],
        id: [['temple', 22, -5, -60], ['roue', 23, 25, -58]]
    };
    const TROPICAL = ['ci', 'br', 'ng', 'in', 'th', 'id'], CERISIERS = ['jp', 'kr', 'cn'];
    const VOITURES = window.VOITURES_3D = { velo: 1.1, scooter: 1.25, moto: 1.2, citadine: 1.6, pickup: 1.8, suv: 1.85, van: 2.1, cabriolet: 1.4, sportive: 1.3, course: 1.15, rapide: 1.3, taxi2: 1.55, limousine: 1.6, camion: 2.7, scolaire: 2.9, foodtruck: 2.8, helico: 2.7, montgolfiere: 5.5, skate: .35, chevalblanc: 2.1, avion: 2.6 };
    const arbreDe = p => TROPICAL.includes(p) ? ['palmier', 7] : CERISIERS.includes(p) ? ['cerisier', 6] : ['arbres', 6];

    function sol(g, couleur, taille, y = -.02, prof) {
        const s = new THREE.Mesh(new THREE.PlaneGeometry(taille, prof || taille), new THREE.MeshStandardMaterial({ color: couleur, roughness: 1 }));
        s.rotation.x = -Math.PI / 2; s.position.y = y; s.receiveShadow = true;
        g.add(s);
        return s;
    }
    function piece(g, l, p, h, mur, plancher) {
        sol(g, plancher, Math.max(l, p) * 1.0);
        const mat = new THREE.MeshStandardMaterial({ color: mur, roughness: 1 });
        const fond = new THREE.Mesh(new THREE.PlaneGeometry(l, h), mat); fond.position.set(0, h / 2, -p / 2);
        const cote = new THREE.Mesh(new THREE.PlaneGeometry(p, h), mat); cote.position.set(-l / 2, h / 2, 0); cote.rotation.y = Math.PI / 2;
        [fond, cote].forEach(m => { m.receiveShadow = true; g.add(m); });
    }
    function monuments(L, pays, dz = 0) { ((window.PAYS_ACTIF && window.PAYS_ACTIF.mon) || MONUMENTS[pays] || []).forEach(([id, h, x, z, ry]) => id !== 'torii' && L.push([id, { h, x, z: z + dz, ry, loin: true }])); }
    const dehors = (cible, plus) => Object.assign({ ciel: '#BFE3F2', brume: [70, 230], soleil: 3, limites: [-6, 6, -4.5, 3.5], vue: { cible, dist: 9.6, haut: 2.6, angle: 4, pan: 6 } }, plus);
    const dedans = (l, vue, plus) => Object.assign({ soleil: 2.4, limites: [-l / 2 + .6, l / 2 - .4, -1.6, 2.4], vue: Object.assign({ cible: [0, 1.2, -.4], dist: 6.7, haut: 2.9, angle: 20, pan: l / 2 }, vue) }, plus);

    const DECORS = {
        // Ta rue : ta maison, ta voiture, tes voisins
        rue(g, e) {
            const L = [], v = (n, o) => L.push(['ville/' + n, Object.assign({ k: V }, o)]);
            sol(g, TROPICAL.includes(e.pays) ? '#B7C98A' : '#A9C79A', 260, -.42);
            for (let x = -40; x <= 40; x += 8) {
                v(x === 8 ? 'road_straight_crossing' : 'road_straight', { x, y: -.4, z: -12, ry: 90 });
                [4, -4, -20].forEach(z => v('base', { x, y: -.4, z }));
            }
            [...'GHDFBAECGH'].forEach((l, i) => v('building_' + l, { x: -40 + i * 8 + (i > 4 ? 6 : 0), z: -20.5, loin: true }));
            v('car_taxi', { x: -12, z: -10.2, ry: 90, va: 5 }); L.push(['police', { h: 1.7, x: 13, z: -13.8, ry: -90, va: -6 }], ['ambulance', { h: 2.6, x: 30, z: -10.2, ry: 90, va: 5 }], ['pickup', { h: 1.8, x: -30, z: -13.8, ry: -90, va: -6 }]);
            L.push(['bus', { h: 3, x: 22, z: -10.2, ry: 90, va: 5 }], ['suv', { h: 1.8, x: -8, z: -13.8, ry: -90, va: -6 }], ['scooter', { h: 1.3, x: 36, z: -13.8, ry: -90, va: -6 }]);
            v('streetlight', { x: 1.6, z: -7.4 }); v('streetlight', { x: 14, z: -7.4 }); v('streetlight', { x: -14, z: -7.4 });
            v('bench', { x: 5.6, z: -6.6 }); v('bush', { x: 7.6, z: -6.6 }); v('firehydrant', { x: 3, z: -7.2 });
            L.push(['boite', { h: 1.2, x: -1.5, z: -3.2, ry: 10, act: 'courrier', ic: '📬' }], ['fleur', { h: .7, x: -2.2, z: -2.6 }]);
            monuments(L, e.pays);
            if (e.pays === 'jp') L.push(['torii', { h: 5.4, x: 9.5, z: -5, ry: -12 }]);
            const a = arbreDe(e.pays);
            [[7.4, -5.2], [-12, -1], [13, -4]].forEach(([x, z]) => L.push([a[0], { h: a[1], x, z, ry: x * 40 }]));
            const porte = { act: 'maison', ic: '🏠', haut: 3.2, vx: -3.2, vz: -1.4 };
            L.push(...{
                parents: [['maison', { h: 5, x: -4.8, z: -4.6, ry: 20 }]], studio: [['ville/building_B', { k: 3, x: -5, z: -4.6, ry: 12 }]],
                appart: [['ville/building_G', { k: 3.2, x: -5.2, z: -4.6, ry: 12 }]], villa: [['villa', { h: 4.6, x: -6.4, z: -4.4, ry: 15 }]], penthouse: [['tour1', { h: 24, x: -6, z: -4.4, ry: 12 }]]
            }[e.maison].map(([i, o]) => [i, Object.assign(o, porte)]));
            if (e.voiture) L.push([e.voiture, { h: VOITURES[e.voiture] || 1.5, x: 2.9, z: -2, ry: -35, act: 'garage', ic: '🚗' }]);
            else L.push(['ville/base', { k: .5, x: 2.9, y: -.05, z: -2 }], ['velo', { h: 1.1, x: 2.9, z: -2, ry: -35, act: 'garage', ic: '🚗' }]);
            if (e.objets.includes('fontaine')) L.push(['fontaine', { h: 1.7, x: -5.6, z: .4 }]);
            if (e.objets.includes('statue')) L.push(['statue', { h: 2.6, x: 5.4, z: -3.8, ry: -15 }]);
            return dehors([-.2, 2.7, -.6], { objets: L, vue: { cible: [-.2, 2.2, -.6], dist: 10, haut: 2, angle: 6, pan: 6 } });
        },
        // Le parc : sport, chien, musique de rue
        parc(g, e) {
            const L = [], a = arbreDe(e.pays);
            sol(g, '#9CC77F', 260, -.02);
            const allee = sol(g, '#E9D9B4', 60, 0, 2.6); allee.position.z = .4;
            [[-8, -9], [-5, -12], [6.5, -9], [10, -7], [0, -14], [-11, -5], [12, -13]].forEach(([x, z], i) => L.push([i % 3 ? 'arbres' : a[0], { h: 5 + i % 3, x, z, ry: i * 57 }]));
            [...'BDHAFC'].forEach((l, i) => L.push(['ville/building_' + l, { k: V, x: -30 + i * 12, z: -34, loin: true }]));
            monuments(L, e.pays, -10);
            L.push(['fontaine', { h: 2.6, x: -.2, z: -4.6, act: 'fontaine', ic: '⛲' }], ['toboggan', { h: 2.2, x: -4.6, z: -4.6, ry: 30 }], ['balancoire', { h: 2.4, x: 4.6, z: -5, ry: -15, act: 'balancoire', ic: '🎠' }],
                ['panier', { h: 3.2, x: -3.4, z: -1.9, ry: 40, act: 'sport', ic: '🏀' }], ['ballon', { h: .26, x: -2.4, z: -.8 }],
                ['piquenique', { h: .85, x: 3.1, z: -1.8, ry: 20, act: 'piquenique', ic: '🧺' }], ['guitare', { h: 1.05, x: 1.5, z: -.9, ry: -20, act: 'rue', ic: '🎸' }],
                ['fleur', { h: .6, x: -1.8, z: -3.6 }], ['fleur', { h: .6, x: 1.6, z: -3.7 }], ['bascule', { l: 2.6, x: 7, z: -3, ry: 30 }], ['trampoline', { h: .9, x: -7.4, z: -4.2, act: 'saut', ic: '🤸' }], ['but', { h: 2, x: -6.6, z: -1.2, ry: 55, act: 'foot', ic: '⚽', vx: -5.2, vz: -.2 }], ['grill', { h: 1.1, x: 4.7, z: -.6, ry: -40, act: 'grill', ic: '🍢' }], ['chateau', { h: 3.6, x: 9, z: -7, ry: -30 }], ['montgolfiere', { h: 7, x: -7, y: 10, z: -26, va: .35, bord: 22, loin: true }], ['statue', { h: 3, x: 2.6, z: -9 }], ['ville/bench', { k: V, x: 7.4, z: -.4, ry: -40 }], ['ville/streetlight', { k: V, x: 6, z: -2.4 }]);
            return dehors([0, 1.9, -1.2], { objets: L });
        },
        // La plage : baignade, surf, vidéos
        plage(g) {
            const L = [];
            sol(g, '#EFD9A7', 260, -.02);
            const mer = sol(g, '#3FA9C9', 260, .03, 120); mer.position.z = -68;
            const bord = sol(g, '#BFE7EC', 260, .02, 1.4); bord.position.z = -7.6;
            [[-6.5, -3.5], [7, -4], [-10, 1], [10.5, -1]].forEach(([x, z], i) => L.push(['palmier', { h: 6.5 + i % 2, x, z, ry: i * 80 }]));
            L.push(['parasol', { h: 2.5, x: -3.1, z: -2.4 }], ['transat', { p: 1.8, x: -2.3, z: -1.7, ry: 10, act: 'bronzer', ic: '😎' }], ['surf', { h: 2.1, x: 1.1, z: -4, act: 'surf', ic: '🏄' }],
                ['glaces', { h: 2.3, x: 3.7, z: -2.6, ry: -25, act: 'glace', ic: '🍦' }], ['bateau', { l: 9, x: -9, z: -26, va: .5, bord: 20, loin: true }], ['bateau', { l: 7, x: 12, z: -40, ry: 160, va: -.4, bord: 24, loin: true }],
                ['camera', { h: .5, y: 0, x: -.9, z: -3.1, act: 'video', ic: '📹' }], ['ballonplage', { h: .4, x: 2.2, z: .3, act: 'volley', ic: '🏐' }], ['hamac', { h: 1.3, x: -6, z: -1.2, ry: 30, act: 'repos', ic: '💤' }], ['chariot', { h: 2.2, x: 6.4, z: -1.6, ry: -40 }], ['helico', { l: 4, x: -7, y: 9, z: -30, ry: 90, va: 2.5, bord: 26, loin: true }], ['avion', { l: 9, x: 9, y: 15, z: -50, ry: 60, loin: true }]);
            return dehors([0, 1.9, -1.2], { objets: L, brume: [90, 260] });
        },
        // Le marché : manger, s'habiller, travailler, scène ouverte
        marche(g, e) {
            const L = [], v = (n, o) => L.push(['ville/' + n, Object.assign({ k: V }, o)]);
            sol(g, '#A9C79A', 260, -.42);
            for (let x = -24; x <= 24; x += 8) [4, -4, -12, -20].forEach(z => v('base', { x, y: -.4, z }));
            [...'CAEDBGF'].forEach((l, i) => v('building_' + l, { x: -24 + i * 8, z: -17.5, loin: true }));
            monuments(L, e.pays);
            L.push(['petitescene', { l: 6.4, x: .2, z: -9, act: 'openmic', ic: '🎤', haut: 3.2, vz: -5 }], ['foodtruck', { h: 3, x: -3.9, z: -3.4, ry: 35, act: 'manger2', ic: '🍔', haut: 3.3 }],
                ['stand', { h: 2.5, x: 3.8, z: -3.4, ry: -25, act: 'look', ic: '👕' }], ['cafe', { l: 3.4, x: 7.6, z: -5, ry: -40, act: 'boulot', ic: '💼', vx: 5.6, vz: -2.6 }], ['etal', { l: 5, x: -8.4, z: -6.4 }], ['distributeur', { h: 1.9, x: -6.4, z: -1, ry: 60, act: 'boisson', ic: '🥤' }], ['borne', { h: 1.8, x: 6.3, z: -1.2, ry: -55, act: 'arcade', ic: '🕹️' }],
                ['ballons', { h: 1.6, x: 2.1, y: 1, z: -4.6 }], ['boite', { h: 1.2, x: -6.2, z: 1.2, ry: 60, act: 'animalerie', ic: '🐾' }], ['ville/streetlight', { k: V, x: -2, z: -6 }], ['velo', { h: 1.05, x: -1.6, z: -5.6, ry: 80 }]);
            return dehors([0, 2, -1.4], { objets: L });
        },
        // Le centre-ville : cinéma, restaurant, salle de jeux, et du monde
        ville(g, e) {
            const L = [], k = 2.7, T = 5.4, v = (n, o) => L.push(['ville/' + n, Object.assign({ k }, o)]);
            sol(g, '#A9C79A', 260, -.3);
            for (let i = -8; i <= 8; i++) { const x = i * T; v(i % 4 === 1 ? 'road_straight_crossing' : 'road_straight', { x, y: -.27, z: -3.9, ry: 90 }); [1.5, 6.9, -9.3, -14.7].forEach(z => v('base', { x, y: -.27, z })); }
            // Chaque façade a sa porte et son enseigne
            [['H', 'disco', '🪩', '#7A3BC8', ['DISCO', 'DISCO', 'DISCO', 'DISCO']], ['C', 'sport', '🏋️', '#F77F00', ['SALLE DE SPORT', 'GYM', 'ACADEMIA', 'FITNESS']], ['E', 'salon', '💇', '#D6246E', ['COIFFURE', 'HAIR SALON', 'CABELEIREIRO', 'FRISEUR']], ['B', 'resto', '🍽️', '#12804F', ['RESTAURANT', 'RESTAURANT', 'RESTAURANTE', 'RESTAURANT']],
                ['D', 'cinema', '🎬', '#E23B2E', ['CINÉMA', 'CINEMA', 'CINEMA', 'KINO']], ['F', 'jeux', '🎱', '#1767B3', ['JEUX', 'GAMES', 'JOGOS', 'SPIELE']], ['A', 'cafe', '☕', '#7A4A21', ['CAFÉ', 'CAFÉ', 'CAFÉ', 'CAFÉ']], ['G', 'boutique', '👗', '#C2185B', ['MODE', 'FASHION', 'MODA', 'MODE']], ['H', 'ferme', '🐴', '#4C8C2B', ['FERME', 'FARM', 'FAZENDA', 'FARM']]].forEach(([l, act, ic, c, n], i) => {
                const x = (i - 4) * 7.1 + .4;
                L.push(['ville/building_' + l, { k: 3.25, x, z: -9.6, act, ic, haut: 2.3, vx: x, vz: -6.9 }]);
                enseigne(g, L4(...n), c, x, 3.2, -6.25, 4.6);
            });
            [...'BD'].forEach((l, i) => v('building_' + l, { k: 3.3, x: i ? 36.5 : -35.5, z: -9.8, loin: true }));            [...'GHDCEHFG'].forEach((l, i) => v('building_' + l, { k: 5.4, x: -34 + i * 10, z: -24, loin: true }));
            monuments(L, e.pays, 0);
            L.push(['bus', { h: 2.9, x: -18, z: -5.1, ry: 90, va: 4.2, bord: 34, long: 1 }], ['citadine', { h: 1.55, x: 4, z: -2.7, ry: -90, va: -5.5, bord: 34 }], ['suv', { h: 1.8, x: 20, z: -2.7, ry: -90, va: -5.5, bord: 34 }], ['taxi2', { h: 1.55, x: 9, z: -5.1, ry: 90, va: 4.2, bord: 34 }], ['camion', { h: 2.7, x: -30, z: -5.1, ry: 90, va: 4.2, bord: 34 }], ['scolaire', { h: 2.8, x: -22, z: -2.7, ry: -90, va: -5.5, bord: 34, long: 1 }], ['limousine', { h: 1.5, x: 24, z: -5.1, ry: 90, va: 4.2, bord: 34 }], ['scooter', { h: 1.3, x: -8, z: -2.7, ry: -90, va: -5.5, bord: 34 }]);
            [-24.3, -17.3, -10.3, -3.3, 5, 12, 19, 26].forEach(x => v('streetlight', { k: 3.4, x, z: -.6 })); L.push(['ville/watertower', { k: 1.1, x: -5, z: .1, act: 'plan', ic: '🗺️' }], ['charrette', { h: 2.3, x: 9.6, z: .6, ry: -20, act: 'boisson', ic: '🌭' }], ['charrette', { h: 2.3, x: -13.5, z: .6, ry: 15 }], ['parapluie', { h: .9, x: -8.4, y: .2, z: .9 }]); v('trafficlight_A', { k: 3.4, x: 3.7, z: -6.7 }); v('bench', { k: 3.6, x: -2.6, z: -6.5 }); v('firehydrant', { k: 3.4, x: 3.2, z: -.6 });
            L.push(['distributeur', { h: 1.9, x: 3.9, z: .2, ry: -40, act: 'boisson', ic: '🥤' }], ['fleur', { h: .6, x: -4.4, z: -.5 }], ['skate', { l: .8, x: -3.6, z: 1.2, ry: 30, act: 'skate', ic: '🛹' }], ['velo', { h: 1.05, x: 6.3, z: -.4, ry: 20 }]);
            return dehors([0, 2, -1.4], { objets: L, limites: [-29, 29, -.4, 3.5], vue: { cible: [0, 2.3, -1.6], dist: 10, haut: 2.4, angle: 2, pan: 30, suit: 1 } });
        },
        // Au restaurant : on choisit sa table
        resto(g) {
            piece(g, 9.5, 7, 3.4, '#C9543F', '#9A6B45');
            const L = [], f = (id, o) => L.push(['meubles/' + id, Object.assign({ k: M }, o)]), T = [[-2.9, -1.2, 'pizza'], [.2, -1.5, 'ramen'], [3.2, -1.2, 'salade'], [-1.7, 1.1, ''], [2, 1.1, '']];
            T.forEach(([x, z, plat], i) => {
                f('table_medium', { x, z }); f('chair_A', { x: x - .85, z, ry: 90, act: i > 2 ? 'table' : undefined, ic: '🍽️' }); f('chair_A', { x: x + .85, z, ry: -90 });
                if (plat) L.push([plat, { l: .4, x, y: .66, z }], ['soda', { h: .2, x: x + .3, y: .66, z: z + .2 }]);
            });
            for (let i = 0; i < 3; i++) f('cabinet_medium', { x: -3.4 + i * 1.35, z: -2.9 }); L.push(['pizza', { l: .45, x: -3.3, y: .66, z: -2.9 }], ['sushi', { l: .35, x: -2, y: .66, z: -2.9 }], ['burger', { l: .3, x: -.7, y: .66, z: -2.9 }], ['cuisiniere', { h: .95, x: 1.3, z: -3.1 }], ['frigo', { h: 1.8, x: 2.2, z: -3.1 }], ['gateau', { h: .4, x: 1.3, y: .95, z: -3.1 }], ['plante', { h: 1.2, x: 4.2, z: -3 }], ['plante', { h: 1.2, x: -4.2, z: 2 }], ['lampe', { h: 1.7, x: -4.3, z: -2.6 }], ['piano', { h: 1.25, x: 4, z: 2.4, ry: 215, act: 'jouer_piano', ic: '🎹' }]);
            f('pictureframe_large_A', { x: 3.4, y: 1.8, z: -3.45 }); f('pictureframe_large_B', { x: .6, y: 1.9, z: -3.45 });
            return dedans(9.5, { dist: 7.6, haut: 3.4, angle: 12 }, { objets: L, ciel: '#4A2018', lumieres: [['#FFC777', 9, -2.4, 2.6, 0], ['#FFC777', 9, 2.6, 2.6, .4]] });
        },
        // Au cinéma : un vrai écran, des fauteuils, une séance
        cinema(g) {
            piece(g, 11, 8.5, 4.4, '#5B1F33', '#3B1A26');
            ecran = nouvelEcran(); const E = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.1), ecran.mat); E.position.set(0, 2.35, -4.2); g.add(E);
            const L = [];
            for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) L.push(['meubles/armchair', { k: M * .92, x: -2.4 + i * 1.6, z: -1.5 + r * 1.55, ry: 180, act: r === 1 && i === 1 ? 'seance' : undefined, ic: '🎬' }]);
            L.push(['distributeur', { h: 1.9, x: -4.9, z: -.6, ry: 90, act: 'boisson', ic: '🥤' }], ['projecteur', { h: 1.4, x: 4.7, z: 1.6, ry: 200 }], ['plante', { h: 1.2, x: -4.8, z: -3.6 }], ['plante', { h: 1.2, x: 4.8, z: -3.6 }]);
            return dedans(11, { cible: [0, 1.7, -1.6], dist: 8.6, haut: 3.4, angle: 4 }, { objets: L, ciel: '#1E0D16', soleil: 1.7, lumieres: [['#FF8A6A', 8, -4.4, 2.8, 0], ['#FF8A6A', 8, 4.4, 2.8, 0]] });
        },
        // La salle de jeux
        jeux(g) {
            piece(g, 10, 7.5, 3.4, '#2B3F86', '#5A4A7A');
            enseigne(g, 'GAME ZONE', '#FFB81C', 0, 2.65, -3.7, 3.8, '#10242B');
            return dedans(10, { dist: 7.6, haut: 3.3, angle: 10 }, { objets: [['borne', { h: 1.9, x: -3.6, z: -3.1, act: 'arcade', ic: '🕹️' }], ['borne', { h: 1.9, x: -2.5, z: -3.1 }], ['borne', { h: 1.9, x: 2.8, z: -3.1 }], ['billard', { l: 2.5, x: 2.4, z: -.4, ry: 8, act: 'billard', ic: '🎱' }], ['pingpong', { l: 2.6, x: -2.4, z: -.3, ry: -6, act: 'pingpong', ic: '🏓' }],
                ['flechettes', { h: .8, x: .2, y: 1.2, z: -3.7, ry: 90, haut: 1.7, act: 'flechettes', ic: '🎯' }], ['panier', { h: 3, x: 4.2, z: -2.8, ry: -30, act: 'sport', ic: '🏀' }], ['distributeur', { h: 1.9, x: -4.4, z: 1.8, ry: 90, act: 'boisson', ic: '🥤' }], ['enceinte', { h: 1.1, x: 1.6, z: -3.2 }], ['meubles/couch', { k: M, x: 4, z: 2, ry: -90 }]],
                ciel: '#1A2450', soleil: 1.9, lumieres: [['#FF5FA2', 12, -3, 2.7, -1], ['#4BE0FF', 12, 3, 2.7, -1]] });
        },
        // Le salon de coiffure : on s'assoit face au miroir
        salon(g) {
            piece(g, 9, 7, 3.4, '#F7C6D5', '#E9DDD0');
            const L = [], f = (id, o) => L.push(['meubles/' + id, Object.assign({ k: M }, o)]);
            [-2.6, -.2, 2.2].forEach((x, i) => {
                f('cabinet_medium', { x, z: -3.05 }); L.push(['miroir', { h: 1.35, x, y: .78, z: -3.35 }], ['fauteuil', { h: 1.15, x, z: -1.75, ry: 180, act: i === 1 ? 'coiffeur' : undefined, ic: '💇' }], [i % 2 ? 'peigne' : 'seche', { l: .3, x: x + .42, y: .68, z: -2.9 }]);
            });
            L.push(['meubles/couch_pillows', { k: M, x: 3.5, z: .9, ry: -90, act: 'repos', ic: '🛋️' }], ['meubles/table_low', { k: M, x: 2.2, z: .9 }], ['tasse', { h: .12, x: 2.2, y: .36, z: .9 }], ['plante', { h: 1.2, x: 4, z: -2.9 }], ['plante', { h: 1.1, x: -4, z: -2.9 }], ['tshirts', { l: .5, x: -2.9, y: .68, z: -3 }], ['aquarium', { l: 1.1, x: -4, y: .65, z: .4, ry: 90 }], ['meubles/cabinet_medium', { k: M, x: -4, z: .4, ry: 90 }], ['meubles/rug_oval_A', { k: M, x: 0, z: .8 }]);
            enseigne(g, '✂  STAR HAIR  ✂', '#D6246E', -.2, 3.05, -3.4, 3.2);
            return dedans(9, { dist: 7.2, haut: 3, angle: 12 }, { objets: L, ciel: '#F0B3C6', lumieres: [['#FFF1D6', 8, -1.4, 2.7, -1.4], ['#FFF1D6', 8, 1.6, 2.7, -1.4]] });
        },
        // Le café : on discute, on boit, on travaille
        cafe(g) {
            piece(g, 9, 7, 3.3, '#E7C79B', '#8B5E3C');
            const L = [], f = (id, o) => L.push(['meubles/' + id, Object.assign({ k: M }, o)]);
            for (let i = 0; i < 3; i++) f('cabinet_medium', { x: -2.9 + i * 1.35, z: -2.2 });
            L.push(['machinecafe', { h: .5, x: -3, y: .66, z: -2.2 }], ['donut', { l: .3, x: -1.9, y: .66, z: -2.1 }], ['gateau', { h: .32, x: -1.3, y: .66, z: -2.2 }], ['tasse', { h: .13, x: -.5, y: .66, z: -2 }], ['tasse', { h: .13, x: -.2, y: .66, z: -2.2 }]);
            [[2.6, -1.6], [-1.9, .9], [1.7, 1]].forEach(([x, z], i) => { f('table_small', { x, z }); f('chair_B', { x: x - .75, z, ry: 90, act: i === 1 ? 'tablecafe' : undefined, ic: '☕' }); f('chair_B', { x: x + .75, z, ry: -90 }); L.push(['tasse', { h: .12, x: x + .12, y: .66, z }]); });
            L.push(['ordinateur', { l: .4, x: 1.65, y: .66, z: .95, ry: 90 }], ['guitareelec', { h: 1.1, x: 4, z: -2.9, ry: -20, act: 'jouer_guitare', ic: '🎸' }], ['micromain', { h: 1.5, x: 3.3, z: -2.7 }], ['plante', { h: 1.3, x: -4, z: 1.9 }], ['meubles/shelf_B_large_decorated', { k: M, x: -1.6, y: 1.5, z: -3.3 }]);
            f('pictureframe_medium', { x: 2, y: 1.8, z: -3.42 });
            enseigne(g, '☕ CAFÉ STAR', '#7A4A21', 2.6, 2.75, -3.4, 2.6);
            return dedans(9, { dist: 7.2, haut: 3.1, angle: 14 }, { objets: L, ciel: '#6B4426', lumieres: [['#FFD28A', 9, -2.2, 2.5, -.8], ['#FFD28A', 8, 2.2, 2.5, .2]] });
        },
        // La salle de sport
        sport(g) {
            piece(g, 10, 7.5, 3.5, '#3C6E8F', '#4A4F57');
            enseigne(g, 'STAR GYM', '#F77F00', 0, 2.85, -3.65, 3);
            const L = [['tapis', { h: 1.4, x: -3.6, z: -2.4, act: 'courir', ic: '🏃' }], ['tapis', { h: 1.4, x: -2.2, z: -2.4 }], ['velofixe', { h: 1.35, x: -.5, z: -2.2, ry: 0, act: 'velo', ic: '🚴' }], ['velofixe', { h: 1.35, x: .9, z: -2.2 }], ['barre', { l: 1.5, x: 3, y: .02, z: -1.4, ry: 8, act: 'barre', ic: '🏋️' }], ['kettlebell', { h: .32, x: 4.2, z: -2.6 }], ['kettlebell', { h: .26, x: 3.8, z: -2.9 }], ['halteres', { l: .6, x: 4.1, z: .1, act: 'muscu', ic: '💪' }],
                ['tapisgym', { h: .012, x: -2.5, y: .02, z: .9, ry: 0, act: 'yoga', ic: '🧘' }], ['tapisgym', { h: .012, x: 1.6, y: .02, z: 1.4, ry: 0 }], ['ballonplage', { h: .7, x: -4.2, z: 1.8 }], ['distributeur', { h: 1.9, x: -4.4, z: -.2, ry: 90, act: 'boisson', ic: '🥤' }], ['plante', { h: 1.2, x: 4.4, z: 2 }]];
            return dedans(10, { dist: 7.6, haut: 3.2, angle: 10 }, { objets: L, ciel: '#254A63', soleil: 2.2 });
        },
        // La piste de danse : le sol s'allume en rythme. On y boit des jus et des sodas.
        disco(g) {
            piece(g, 10, 8, 3.8, '#2A1550', '#170C2E');
            piste = [];
            for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.96, .05, .96), new THREE.MeshBasicMaterial({ color: '#7A3BC8' })); c.position.set(-2.5 + i, .02, -1.5 + j); g.add(c); piste.push(c); }
            const boule = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 3), new THREE.MeshStandardMaterial({ color: '#E8ECF5', metalness: 1, roughness: .18, flatShading: true })); boule.position.set(0, 3, -.6); g.add(boule); piste.boule = boule;
            enseigne(g, 'STARLIFE DISCO', '#E2457A', 0, 3.1, -3.9, 4);
            return dedans(10, { dist: 8.2, haut: 3.2, angle: 6 }, { objets: [['meubles/table_medium_long', { k: M, x: 0, z: -3 }], ['dj', { l: 1.5, x: 0, y: .66, z: -3, act: 'dj', ic: '🎧' }], ['enceinte', { h: 1.7, x: -2.4, z: -3.3 }], ['enceinte', { h: 1.7, x: 2.4, z: -3.3 }], ['platine', { l: .5, x: 1.6, y: 0, z: -3.4 }],
                ['meubles/cabinet_medium', { k: M, x: 4.3, z: -.6, ry: -90, act: 'jus', ic: '🧃' }], ['meubles/cabinet_medium', { k: M, x: 4.3, z: .75, ry: -90 }], ['soda', { h: .22, x: 4.2, y: .66, z: -.4 }], ['soda', { h: .22, x: 4.2, y: .66, z: .5 }], ['ballons', { h: 1.7, x: -4.2, z: -3.2 }], ['meubles/couch', { k: M, x: -4.3, z: .4, ry: 90, act: 'repos', ic: '🛋️' }],
                ['ville/base', { k: .02, x: 0, y: -.02, z: .3, act: 'piste', ic: '💃', haut: 1.2, vx: 0, vz: .4 }]], ciel: '#12082A', soleil: 1.1, lumieres: [['#FF3FA4', 16, -3, 2.8, 0], ['#36D6FF', 16, 3, 2.8, 0], ['#FFC93C', 10, 0, 2.8, -2.6]] });
        },
        // La boutique de mode
        boutique(g) {
            piece(g, 9, 7, 3.4, '#F2E6D8', '#D8B48C');
            const L = [['vestiaire', { l: 4.2, x: -1.6, z: -3, act: 'look', ic: '👗' }], ['miroir', { h: 2, x: 2.1, z: -3.2, act: 'couleurs', ic: '🎨' }], ['armoire', { h: 2.1, x: 3.6, z: -3 }], ['portemanteau', { h: 1.8, x: -3.9, z: -1.4 }], ['meubles/table_medium', { k: M, x: 2.6, z: .1, act: 'accessoires', ic: '🧢' }], ['chapeau', { l: .4, x: 2.35, y: .66, z: .1 }], ['hautdeforme', { l: .32, x: 2.85, y: .66, z: .25 }], ['lunettes', { l: .22, x: 2.7, y: .67, z: -.2 }],
                ['meubles/table_medium', { k: M, x: -2.6, z: .7 }], ['tshirts', { l: .55, x: -2.8, y: .66, z: .6 }], ['tshirts', { l: .55, x: -2.3, y: .66, z: .85, ry: 40 }], ['baskets', { l: .4, x: -3.4, z: 1.6, ry: 30 }], ['meubles/rug_oval_B', { k: M * 1.2, x: 0, z: .4 }], ['meubles/chair_stool', { k: M, x: .9, z: -2.3 }], ['plante', { h: 1.3, x: 4, z: 1.6 }], ['sacados', { h: .5, x: 3.9, z: -.6 }]];
            enseigne(g, 'STAR MODE', '#C2185B', .4, 2.95, -3.4, 2.8);
            return dedans(9, { dist: 7.2, haut: 3, angle: 12 }, { objets: L, ciel: '#E9CDB0', lumieres: [['#FFF1D6', 8, -1.5, 2.8, -1], ['#FFF1D6', 8, 2.4, 2.8, -.6]] });
        },
        // La ferme : on monte à cheval, on nourrit les animaux
        ferme(g, e) {
            sol(g, '#8FC46B', 260, -.02); const eau = new THREE.Mesh(new THREE.CircleGeometry(2.3, 32), new THREE.MeshStandardMaterial({ color: '#4FB6D8', roughness: .25 })); eau.rotation.x = -Math.PI / 2; eau.position.set(6, .01, -4.4); g.add(eau);
            const [ar, h] = arbreDe(e.pays), L = [['maison', { h: 5.5, x: -8.5, z: -12, ry: 25, loin: true }], ['canard', { h: .55, x: 5.4, z: -4.3, ry: -60 }], ['canard', { h: .5, x: 6.6, z: -5, ry: 40 }], ['canard', { h: .36, x: 4.4, z: -2.9, ry: 120 }], ['canardbain', { h: .3, x: 6.4, z: -3.6 }], ['perroquet', { h: .6, x: -4.4, y: 1.05, z: -2.4, ry: 30, act: 'perroquet', ic: '🦜' }], ['etal', { l: 3, x: -5.2, z: -3.2, ry: 20 }], ['singe', { h: .9, x: 8.6, z: -7, ry: -40 }], ['elephant', { h: 3.2, x: 11.5, z: -14, ry: -35, loin: true }], ['linge', { l: 3, x: -9, z: -6.4 }], ['velo', { h: 1.05, x: -6.6, z: .2, ry: 60 }], ['piquenique', { h: .85, x: 4.9, z: -.6, ry: -20, act: 'piquenique', ic: '🧺' }]];
            [[-13, -9], [-4, -13], [2, -16], [8, -12], [15, -10], [-18, -15], [20, -18]].forEach(([x, z], i) => L.push([ar, { h: h * (.8 + i % 3 * .12), x, z, ry: i * 70, loin: i > 3 }]));
            // Clôture du pré
            const bois = new THREE.MeshStandardMaterial({ color: '#B98A5A', roughness: 1 }), p = (l, H, P, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, H, P), bois); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
            for (let x = -12; x <= 12; x += 2) p(.12, 1.1, .12, x, .55, -8); p(24, .09, .06, 0, .9, -8); p(24, .09, .06, 0, .5, -8);
            return dehors([0, 1.9, -1.4], { objets: L, limites: [-6, 6, -3, 3.4], vue: { cible: [0, 1.9, -1.6], dist: 10, haut: 3, angle: 4, pan: 6 } });
        },
        // Chez toi, qui grandit avec le logement
        maison(g, e) {
            const n = ['parents', 'studio', 'appart', 'villa', 'penthouse'].indexOf(e.maison), l = 7.4 + n * .7, p = 6, L = [];
            const f = (id, o) => L.push(['meubles/' + id, Object.assign({ k: M }, o)]);
            piece(g, l, p, 3.2, ['#F4D9A8', '#CFE3E6', '#F2C6B4', '#DCE8D2', '#E9E2F0'][n], ['#C79A6B', '#B98B60', '#A97B52', '#D9CDBB', '#8C6A4F'][n]);
            const x0 = -l / 2, z0 = -p / 2, a = i => e.objets.includes(i);
            f(n > 1 ? 'rug_rectangle_stripes_A' : 'rug_oval_A', { x: .3, z: .4 });
            L.push([n < 2 ? 'litsimple' : 'lit', { p: 2.1, x: x0 + (n < 2 ? .8 : 1.2), z: z0 + 1.25, act: 'dormir', ic: '😴' }]);
            f('cabinet_small_decorated', { x: x0 + (n < 2 ? 2 : 2.8), z: z0 + .35, act: 'look', ic: '👕' });
            L.push(['frigo', { h: 1.8, x: .1, z: z0 + .4, act: 'manger', ic: '🍽️' }], ['cuisiniere', { h: .95, x: 1, z: z0 + .4 }], ['evier', { h: 1, x: 1.8, z: z0 + .4 }]);
            f('pictureframe_large_A', { x: -.9, y: 1.7, z: z0 + .05 });
            L.push([n > 2 ? 'canapeangle' : 'canape', { l: n > 2 ? 2.6 : 1.9, x: l / 2 - 1.1, z: -.7, ry: -70, act: 'repos', ic: '🛋️' }]);
            f('table_low', { x: l / 2 - 2.3, z: -.2 });
            L.push(['telephone', { h: .2, x: l / 2 - 2.3, y: .33, z: -.2, act: 'amis', ic: '📱' }], ['plante', { h: 1.1, x: l / 2 - .4, z: z0 + .5 }], ['lampe', { h: 1.7, x: x0 + .4, z: .4 }]);
            f('shelf_A_big', { x: -1, y: 1.1, z: z0 + .2 });
            L.push(['chevalet', { h: 1.5, x: x0 + .7, z: 2.25, ry: 80, act: 'cours', ic: '🎓' }]);
            const inst = [['guitare', 1.05], ['piano', 1.25], ['batterie', 1.2]].filter(i => a(i[0]));
            inst.forEach(([id, h], i) => L.push([id, { h, x: [-1.5, 2.8, -2.2][i], z: [1.7, 1.5, .3][i], ry: [20, 215, 30][i], act: 'jouer_' + id, ic: { guitare: '🎸', piano: '🎹', batterie: '🥁' }[id] }]));
            if (!inst.length) L.push(['enceinte', { h: .8, x: 2.4, z: .9, ry: -35, act: 'instrument', ic: '🎵' }]);
            ['lunettes', 'montre', 'collier', 'casque'].filter(a).forEach((id, i) => L.push([id, { l: .22, x: -1.35 + i * .28, y: 1.16, z: z0 + .2 }]));
            if (a('casquette')) L.push(['casquette', { l: .22, x: -1.2, y: 1.36, z: z0 + .2 }]);
            if (a('couronne')) L.push(['couronne', { l: .24, x: -.7, y: 1.36, z: z0 + .2 }]);
            if (a('sac')) L.push(['sac', { h: .5, x: x0 + 1.9, z: .1, ry: 30 }]);
            if (a('baskets')) L.push(['baskets', { l: .34, x: x0 + 2.3, z: -1.4, ry: 20 }]);
            if (a('tapis')) L.push(['tapis', { h: 1.4, x: l / 2 - .7, z: 2.2, ry: -90, act: 'courir', ic: '🏃' }]);
            if (a('halteres')) L.push(['halteres', { l: .4, x: l / 2 - 1.9, z: 1.9, act: 'muscu', ic: '🏋️' }]);
            if (a('borne')) L.push(['borne', { h: 1.8, x: x0 + .5, z: .1, ry: 90, act: 'arcade', ic: '🕹️' }]);
            if (a('baignoire')) L.push(['baignoire', { l: 1.7, x: 2.9, z: z0 + .6, act: 'bain', ic: '🛁' }]);
            if (a('flechettes')) L.push(['flechettes', { h: .7, x: x0 + .08, y: 1.5, z: 1.1, ry: 90, act: 'flechettes', ic: '🎯' }]);
            if (a('tele')) L.push(['tele', { p: 1.3, x: l / 2 - 1, z: 2.3, ry: -80, act: 'tele', ic: '📺' }]);
            return dedans(l, {}, { objets: L, ciel: '#F3E7D3' });
        },
        // Le studio : tout se fait en touchant le matériel
        studio(g, e) {
            piece(g, 7.5, 6, 3.2, '#2F5563', '#8C6A4F');
            const L = [['meubles/rug_rectangle_A', { k: M * 1.2, x: 0, z: .2 }], ['micro', { h: 1.6, x: .2, z: -.5, act: 'enregistrer', ic: '🎙️' }],
                ['bureau', { h: .78, x: 2, z: -2.2 }], ['ordinateur', { h: .55, x: 2, y: .78, z: -2.25, act: 'materiel', ic: '🎛️' }], ['enceinte', { h: 1.2, x: .7, z: -2.5 }], ['enceinte', { h: 1.2, x: 3.3, z: -2.5 }],
                ['meubles/cabinet_medium', { k: M, x: -1.2, z: -2.6 }], ['platine', { l: .7, x: -1.2, y: .65, z: -2.6, act: 'publier', ic: '💿' }],
                ['guitare', { h: 1.1, x: -3.3, z: -.6, ry: 90, act: 'jouer_guitare', ic: '🎸' }], ['batterie', { h: 1.25, x: -2.8, z: -2, ry: 30, act: 'jouer_batterie', ic: '🥁' }], ['plante', { h: 1, x: 3.3, z: -.8 }],
                ['meubles/shelf_A_big', { k: M, x: -1.2, y: 1.7, z: -2.8 }], ['meubles/couch', { k: M, x: 3, z: 1, ry: -90 }]];
            for (let i = 0; i < Math.min(5, e.disques); i++) L.push(['trophee', { h: .36, x: -1.7 + i * .25, y: 1.96, z: -2.8 }]);
            L.push(['trophee', { h: .6, x: -2.6, y: 0, z: .5, act: 'album', ic: '💽' }]);
            if (e.objets.includes('piano')) L.push(['piano', { h: 1.25, x: -2.3, z: 2.2, ry: 140 }]);
            return dedans(7.5, { dist: 5.8, haut: 2.4, angle: 14 }, { objets: L, ciel: '#23424D', soleil: 1.7, lumieres: [['#FFB81C', 14, 2, 2.6, -1.4], ['#FF6A5A', 12, -2.4, 2.6, .4]] });
        },
        // La salle : concerts, partenaires, chiffres
        salle() {
            const D = scenique('scene', true);
            D.objets[0][1].act = 'concert'; D.objets[0][1].ic = '🎤'; Object.assign(D.objets[0][1], { haut: 3.4, vz: 1.6, vx: 0 });
            D.objets.push(['camera', { h: 1.5, x: -1.75, z: 5, ry: 160, act: 'equipe', ic: '📣' }], ['tele', { h: .9, x: 1.8, z: 5, ry: -75, act: 'chiffres', ic: '📊' }],
                ['batterie', { h: 1.4, x: 0, y: .9, z: -3.6 }], ['guitare', { h: 1.2, x: -1.8, y: .9, z: -2.4, ry: 15 }], ['piano', { h: 1.3, x: 2.4, y: .9, z: -3, ry: 160 }], ['micro', { h: 1.5, x: .55, y: .9, z: 1.5 }], ['ballons', { h: 1.8, x: -4.4, y: 1.4, z: -3.6 }], ['ballons', { h: 1.8, x: 4.4, y: 1.4, z: -3.6 }]);
            D.vue = { cible: [0, 2.1, .2], dist: 11.2, haut: 3, angle: 0, pan: 4 };
            D.limites = [-1.5, 1.5, -1, 2.2]; D.soleil = 2.4;
            return D;
        },
        concert: (g, e) => {
            const n = remplir(g, e.public, e.gens);
            return Object.assign(scenique('scene', n > 0), { vue: n > 0 ? { cible: [0, 1.8, .4], dist: 13, haut: 8.6, angle: 0, pan: 4 } : { cible: [0, 1.7, 0], dist: 9.8, haut: 5, angle: 0, pan: 4 } });
        },
        battle: () => Object.assign(scenique('petitescene'), { vue: { cible: [0, 1.7, -1.6], dist: 9, haut: 3, angle: 0, pan: 3 } })
    };
    const L4 = (...a) => window.T(a);
    function enseigne(g, texte, fond, x, y, z, l, encre = '#fff') {
        const c = document.createElement('canvas'); c.width = 512; c.height = 112; const q = c.getContext('2d');
        q.fillStyle = fond; q.fillRect(0, 0, 512, 112); q.strokeStyle = encre; q.lineWidth = 8; q.strokeRect(8, 8, 496, 96);
        q.fillStyle = encre; q.font = '600 66px Fredoka, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(texte, 256, 60, 460);
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.Mesh(new THREE.BoxGeometry(l, l * .22, .16), [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshBasicMaterial(i === 4 ? { map: tx } : { color: fond })));
        m.position.set(x, y, z); g.add(m);
    }
    // ─────────────────────────────────────────────
    // LE PROJECTEUR : les films de films.js, joués en direct par les personnages du jeu
    // Un film est une suite de plans : décor, acteurs, caméra. Le plan suivant se prépare pendant le plan en cours.
    // ─────────────────────────────────────────────
    let ecran = null, piste = [], monture = null, bobine = null;
    // Au repos, l'écran de la salle montre le nom du jeu
    function nouvelEcran() {
        const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 768; c.height = 360;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#10242B'; x.fillRect(0, 0, 768, 360); x.fillStyle = '#FFB81C'; x.font = '600 92px Fredoka, sans-serif'; x.fillText('STARLIFE', 384, 150); x.font = '80px sans-serif'; x.fillText('🎬', 384, 262);
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return { tx, mat: new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }) };
    }
    async function monterPlan(P, roles) {
        const S = new THREE.Scene(), D = { g: S, solides: [], mobiles: [] }, M = { P, S, cam: new THREE.PerspectiveCamera(34, 1, .1, 400), acteurs: [], choses: [], propres: [] }, e = P.p, fond = e.ciel || e.mur;
        S.background = new THREE.Color(fond); S.environment = scene.environment; S.environmentIntensity = e.nuit ? .16 : .4;
        if (!e.mur) S.fog = new THREE.Fog(fond, 40, 130);
        const l = new THREE.DirectionalLight(e.nuit ? '#9DB4FF' : '#FFF1DA', e.soleil ?? (e.nuit ? 1.1 : 2.8)); l.position.set(5, 9, 7); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.normalBias = .04; Object.assign(l.shadow.camera, { left: -9, right: 9, top: 9, bottom: -6, far: 40 });
        S.add(l, new THREE.HemisphereLight('#DFF1FA', '#B79F80', e.nuit ? .5 : 1.3)); M.lampe = l;
        [0, 1].forEach(i => { const [c, f, x, y, z] = (e.lum || [])[i] || ['#fff', 0, 0, 3, 0], p = new THREE.PointLight(c, f, 11); p.position.set(x, y, z); S.add(p); });
        const garder = m => { S.add(m); M.propres.push(m); return m; };
        if (e.mur) piece(S, 7, 5, 3.6, e.mur, e.plancher); else if (e.sol) sol(S, e.sol, 300, -.02);
        if (e.mer) { const m = sol(S, '#3FA9C9', 260, .03, 120); m.position.z = -66; }
        S.children.forEach(x => { if (x.isMesh) M.propres.push(x); });
        // Le ciel : étoiles, lune ou planète
        const points = (n, c, t, place) => { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(place(i), i * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const o = garder(new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: t, sizeAttenuation: true, fog: false }))); o.frustumCulled = false; return o; };
        if (e.etoiles) points(420, '#FFFFFF', .55, () => { const a = Math.random() * Math.PI, h = Math.random(); return [Math.cos(a) * 110, h * 90 - 8, -Math.sin(a) * 110 - 10]; });
        (e.astres || []).forEach(([c, x, y, z, r]) => { const m = garder(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .55, roughness: 1, fog: false }))); m.position.set(x, y, z); });
        if (e.chute) { const [c, n, v, t] = e.chute; M.chute = points(n, c, t || .07, () => [(Math.random() - .5) * 14, Math.random() * 8, 2 - Math.random() * 8]); M.chute.v = v; }
        await Promise.all([
            ...(e.o || []).map(([id, o]) => poser(D, id, o)).concat((P.o || []).map(async ([id, o]) => { const g = await poser(D, id, o); M.choses.push({ g, o, x: g.position.x, y: g.position.y, z: g.position.z, r: g.rotation.y }); })).map(q => q.catch(x => console.warn('[Film]', x.message))),
            ...(P.q || []).map(async ([qui, x, z, ry = 0, pose, o = {}]) => {
                const bete = qui[0] === '@', a = await creerActeur(bete ? { m: qui.slice(1), animal: true, h: (window.ANIMAUX[qui.slice(1)] || [0, 1])[1] } : Object.assign({}, roles[qui], o.look));
                a.objet.position.set(x, 0, z); a.angle = a.objet.rotation.y = ry * Math.PI / 180;
                if (o.tient) await (o.tient[1] ? tenir(a, o.tient[0], o.tient[1], o.tient[2]) : porter(a, o.tient[0])).catch(() => {});
                S.add(a.objet); M.acteurs.push({ a, x, z, ry: a.angle, pose, o });
            })
        ]);
        return M;
    }
    function jeterPlan(M) {
        if (!M) return;
        M.propres.forEach(x => { x.geometry.dispose(); x.material.dispose(); });
        M.acteurs.forEach(({ a }) => { a.mixeur.stopAllAction(); a.corps.traverse(x => { jeterTete(x); if (x.isSkinnedMesh && x.geometry.attributes.color && !a.spec.url && !a.spec.animal) { x.geometry.dispose(); x.material.dispose(); } }); });
        M.lampe.dispose(); M.S.clear();
    }
    // Place tout le monde à l'instant t (en secondes) du plan
    function jouerPlan(M, t, dt, h) {
        const P = M.P, k = Math.min(1, t / P.d), part = o => { const a = (o.de || 0) * P.d, b = (o.a || 1) * P.d; return Math.max(0, Math.min(1, (t - a) / (b - a))); };
        M.acteurs.forEach(q => {
            const { a, o } = q, p = o.va ? part(o) : 1, court = o.va && p > 0 && p < 1; let g = q.pose;
            if (o.va) { const dx = o.va[0] - q.x, dz = o.va[1] - q.z, v = Math.hypot(dx, dz) / (((o.a || 1) - (o.de || 0)) * P.d); a.objet.position.x = q.x + dx * p; a.objet.position.z = q.z + dz * p; if (court) a.angle = Math.atan2(dx, dz); else if (p >= 1) a.angle = (o.ry ?? 0) * Math.PI / 180;
                a.mixeur.timeScale = court ? Math.max(.7, v / 1.3) : 1; if (court) g = !a.spec.animal && v > 2 ? 'sprint' : 'marche'; else if (p >= 1 && o.puis) g = o.puis; else if (p <= 0) g = o.avant || ''; }
            else if (o.puis && t > (o.de || .5) * P.d) g = o.puis;
            if (g !== q.g) { q.g = g; if (GESTES[g]) { a.geste = g; a.finGeste = 1e12; jouer(a, 'repos'); } else { a.finGeste = 0; jouer(a, g || 'repos'); } }
            animer(a, h, dt);
            a.objet.position.y = (o.y || 0) + (o.saute ? Math.abs(Math.sin(h * o.saute)) * (o.haut || .35) : 0);
        });
        M.choses.forEach(({ g, o, x, y, z, r }) => {
            const p = o.vers ? part(o) : 0, v = o.vers || [x, y, z], e = o.doux ? p * p * (3 - 2 * p) : p;
            g.position.set(x + (v[0] - x) * e, y + (v[1] - y) * e + (o.arc ? Math.sin(p * Math.PI) * o.arc : 0) + (o.saute ? Math.abs(Math.sin(h * o.saute)) * .3 : 0) + (o.flotte ? Math.sin(h * 1.3) * o.flotte : 0), z + (v[2] - z) * e);
            g.rotation.y = r + (o.tourne || 0) * h; g.rotation.z = o.tremble ? Math.sin(h * 9) * o.tremble : 0; if (o.roule) g.rotation.x = h * o.roule;
        });
        if (M.chute) { const q = M.chute.geometry.attributes.position; for (let i = 0; i < q.count; i++) { let y = q.getY(i) - M.chute.v * dt; if (y < 0) y += 8; q.setY(i, y); } q.needsUpdate = true; }
        const c = P.c, e = k * k * (3 - 2 * k), n = i => c.length > 6 ? c[i] + (c[i + 6] - c[i]) * e : c[i];
        M.cam.position.set(n(0), n(1), n(2)); M.cam.lookAt(n(3), n(4), n(5));
    }
    function cadrerPlan(M, aspect) { const c = M.cam; c.aspect = aspect; c.fov = Math.min(58, 2 * Math.atan(Math.tan(17 * Math.PI / 180) * Math.max(1, 1.62 / aspect)) * 180 / Math.PI); c.updateProjectionMatrix(); }
    function chargerPlan(B, i) { if (i < B.film.plans.length && !B.plans[i]) { B.plans[i] = 1; monterPlan(B.film.plans[i], B.film.roles).then(M => { if (B !== bobine) return jeterPlan(M); B.plans[i] = M; }).catch(e => { console.warn('[Film]', e.message); B.plans[i] = 0; B.rate = 1; }); } }
    // Fait avancer le film. Renvoie le plan à montrer, ou rien s'il se prépare encore
    function defiler(dt) {
        const B = bobine; let M = B.plans[B.i];
        if (!M || !M.S) { if (!M && !B.rate) chargerPlan(B, B.i); if (B.rate) { bobine = null; B.fin(false); } return B.vieux || null; }
        if (B.pause) dt = 0; B.h += dt; B.t += dt;
        if (B.vieux) { jeterPlan(B.vieux); B.vieux = null; }
        if (B.vu !== B.i) { B.vu = B.i; B.surPlan(M.P, B.i); chargerPlan(B, B.i + 1); }
        jouerPlan(M, B.t, dt, B.h);
        if (B.t >= M.P.d) { B.passe += M.P.d; B.t = 0; B.i++; if (B.i >= B.film.plans.length) { B.i--; B.t = M.P.d - .001; if (!B.fini) { B.fini = 1; B.fin(true); } } else { B.vieux = M; B.plans[B.i - 1] = 0; } }
        return M;
    }
    function projeter(dt) {
        const M = defiler(dt), l = hote.clientWidth, h = hote.clientHeight;
        if (toile.width !== Math.floor(l * moteur.getPixelRatio())) cadrer();
        const a = Math.max(1.1, Math.min(2.1, l / h)), W = Math.min(l, h * a), H = W / a;
        moteur.setScissorTest(false); moteur.setClearColor('#000000', 1); moteur.clear();
        if (!M) return;
        cadrerPlan(M, a); moteur.setViewport((l - W) / 2, (h - H) / 2, W, H); moteur.setScissor((l - W) / 2, (h - H) / 2, W, H); moteur.setScissorTest(true);
        moteur.render(M.S, M.cam); moteur.setScissorTest(false); moteur.setViewport(0, 0, l, h);
    }
    function projeterEnSalle(dt) {
        const M = defiler(dt); if (!M || !ecran) return;
        ecran.rt = ecran.rt || new THREE.WebGLRenderTarget(1152, 540, { type: THREE.HalfFloatType, samples: 4 });
        cadrerPlan(M, 6.6 / 3.1); moteur.setRenderTarget(ecran.rt); moteur.render(M.S, M.cam); moteur.setRenderTarget(null);
        if (ecran.mat.map !== ecran.rt.texture) { ecran.mat.map = ecran.rt.texture; ecran.mat.toneMapped = true; ecran.mat.needsUpdate = true; }
    }    // Le public : des centaines de spectateurs dessinés en cinq passes seulement, animés par la carte graphique
    let salleComble = null;
    function remplir(g, pub, gens = []) {
        salleComble = null;
        if (!pub) return 0;
        const etroit = camera.aspect < 1, max = etroit ? 460 : 1000, n = Math.floor(pub.places <= max ? pub.pris : max * pub.pris / pub.places);
        if (n < 1) return 0;
        const large = pub.places <= 150 ? 7 : etroit ? 14 : 36, cols = Math.round(large / .66), temps = { value: 0 }, joie = { value: 0 };
        const saut = (m, bras) => { m.onBeforeCompile = s => {
            s.uniforms.uT = temps; s.uniforms.uJ = joie;
            s.vertexShader = 'uniform float uT; uniform float uJ;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
                float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;
                transformed.y += abs(sin(uT * 3.6 + ph * .35)) * (.05 + .16 * uJ + .06 * fract(ph));
                transformed.x += sin(uT * 1.8 + ph * .2) * ${bras ? '.14 * max(0., position.y - 1.2)' : '.03 * position.y'};`);
        }; return m; };
        const mat = () => new THREE.MeshLambertMaterial(), T = (geo, x, y, z) => geo.translate(x, y, z);
        const corps = new THREE.InstancedMesh(T(new THREE.CylinderGeometry(.2, .15, .62, 7), 0, 1.08, 0), saut(mat()), n);
        const jambes = new THREE.InstancedMesh(T(new THREE.BoxGeometry(.26, .8, .18), 0, .4, 0), saut(mat()), n);
        const tetes = new THREE.InstancedMesh(T(new THREE.IcosahedronGeometry(.155, 1), 0, 1.55, 0), saut(mat()), n);
        const cheveux = new THREE.InstancedMesh(T(new THREE.SphereGeometry(.18, 8, 5), 0, 1.6, .035), saut(mat()), n);
        const leves = Math.floor(n * .6), bras = new THREE.InstancedMesh(T(new THREE.BoxGeometry(.075, .62, .075), .2, 1.62, 0), saut(mat(), true), Math.max(1, leves));
        const lueurs = new THREE.InstancedMesh(T(new THREE.BoxGeometry(.06, .2, .06), .2, 2, 0), saut(new THREE.MeshBasicMaterial(), true), Math.max(1, leves));
        const o = new THREE.Object3D(), c = new THREE.Color(), pic = l => c.set(l[Math.floor(Math.random() * l.length)]);
        const PEAU = { ci: 0, ng: 0, fr: 1, us: 1, gb: 1, uk: 1, br: 1, de: 1 }[window.PAYS_ACTIF.peau || window.PAYS_ACTIF.id], P = PEAU === 0 ? ['#5B3A29', '#74492F', '#4A2E20', '#8A5A3B'] : PEAU === 1 ? ['#F1C7A5', '#C98F66', '#74492F', '#E3AE86'] : ['#F0CBA6', '#E2B48A', '#D29F73'];
        const VET = ['#FF4B3E', '#FFB81C', '#1B7FDB', '#18A66A', '#8A5BD6', '#FFFFFF', '#E2457A', '#2D5564', '#36D6FF'], BAS = ['#24355F', '#1D1D28', '#4B5B6B', '#6B4B3A'], LUM = ['#FF7BD0', '#7BE8FF', '#FFE27A', '#9CFFB0'];
        // De chaque côté du podium, puis tout le fond de la fosse
        const libres = []; for (let r = 0; libres.length < n; r++) for (let k = 0; k < cols && libres.length < n; k++) {
            const x = ((k % 2 ? 1 : -1) * Math.ceil(k / 2)) * .66 + (r % 2) * .33 + (Math.random() - .5) * .22, z = (pub.places <= 150 ? 6.9 : 1.9) + r * .8 + (Math.random() - .5) * .25;
            if ((Math.abs(x) < 2.3 && z < 6.8) || gens.some(p => Math.hypot(p.x - x, p.z - z) < .62)) continue;
            libres.push([x, z]);
        }
        for (let i = 0; i < n; i++) {
            const [x, z] = libres[i];
            o.position.set(x, 0, z); o.rotation.y = Math.PI + (Math.random() - .5) * .5 - x * .015; o.scale.setScalar(.92 + Math.random() * .2); o.updateMatrix();
            [corps, jambes, tetes, cheveux].forEach(m => m.setMatrixAt(i, o.matrix));
            corps.setColorAt(i, pic(VET)); jambes.setColorAt(i, pic(BAS)); tetes.setColorAt(i, pic(P)); const peau = c.clone(); cheveux.setColorAt(i, pic(['#17110D', '#2A1B12', '#17110D', '#4A2E1C']));
            if (i % 5 < 3 && Math.floor(i / 5) * 3 + i % 5 < leves) { const j = Math.floor(i / 5) * 3 + i % 5; bras.setMatrixAt(j, o.matrix); bras.setColorAt(j, peau); lueurs.setMatrixAt(j, o.matrix); lueurs.setColorAt(j, pic(LUM)); }
        }
        const passes = [corps, jambes, tetes, cheveux, ...(leves ? [bras, lueurs] : [])];
        passes.forEach(m => { m.frustumCulled = false; g.add(m); });
        salleComble = { n, temps, joie, passes };
        return n;
    }
    function scenique(podium, vide) {
        const grande = podium === 'scene', L = [[podium, { l: grande ? 15 : 9, x: 0, z: -3 }]];
        [[-1, 'speaker.001'], [1, 'speaker.001']].forEach(([s, n]) => L.push(['concert/' + n, { h: grande ? 3 : 2, x: s * (grande ? 9 : 5.6), z: -2 }]));
        if (!vide) for (let i = -2; i <= 2; i++) L.push(['concert/barricade', { h: 1.1, x: i * 2.6, z: grande ? 5 : 2.4 }]);
        L.push(['projecteur', { h: 1.6, x: -7.6, z: 2.4, ry: 30 }], ['projecteur', { h: 1.6, x: 7.6, z: 2.4, ry: -30 }]);
        return { objets: L, ciel: '#1B3440', solNu: '#2D5564', soleil: 2.1, faisceaux: true, limites: [-5, 5, -2, 4] };
    }

    // ─────────────────────────────────────────────
    // CHANGEMENT DE DÉCOR
    // ─────────────────────────────────────────────
    let lieu = 'rue', spectacle = null, decorLumiere, horloge, gros = null;
    const centre = { x: 0, y: 1, z: 0, d: 1 };
    function etat() {
        return { pays: window.PAYS_ACTIF ? window.PAYS_ACTIF.ref || window.PAYS_ACTIF.id : 'ci', maison: jeu ? window.Sim.maison() : 'parents', voiture: jeu && window.Sim.voiture(), objets: jeu ? window.Sim.objets() : [], public: spectacle && spectacle.public, gens: spectacle && spectacle.gens, disques: jeu ? jeu.player.inventory.released.reduce((n, s) => n + (s.certifications || []).length, 0) : 0 };
    }
    function jeter(D) {
        D.g.removeFromParent(); D.jete = true;
        D.acteurs.forEach(a => { a.mixeur.stopAllAction(); if (a !== perso) a.corps.traverse(x => { jeterTete(x); if (x.isSkinnedMesh && x.geometry.attributes.color && !a.spec.url) { x.geometry.dispose(); x.material.dispose(); } }); });
        D.reperes.forEach(r => r.el.remove());
        document.querySelectorAll('#reperes .bulle').forEach(b => b.remove());
    }
    function installer() {
        const m = spectacle ? spectacle.m : lieu, e = etat(), gens = spectacle ? spectacle.gens : jeu && window.Monde ? window.Monde.gens(m) : [];
        const profil = jeu ? window.Sim.etat().profil : '';
        const k = [m, e.pays, e.maison, e.voiture, e.objets.join(), m === 'studio' ? e.disques : '', gens.map(x => x.id + x.x).join(), e.public ? e.public.places + '/' + e.public.pris : '', window.Decor ? window.Decor.cle(m) : ''].join('|');
        if (k === cle && profil === persoId) return;
        cle = k; mode = m; persoId = profil;
        const passes = salleComble ? salleComble.passes : []; salleComble = null;
        passes.forEach(x => { x.geometry.dispose(); x.material.dispose(); x.dispose(); });
        const g = new THREE.Group(), O = { THREE, sol, piece, enseigne, dehors, dedans, monuments, arbreDe, V, M, VOITURES, scenique }, P = window.Decor, d = (DECORS[m] || P.decors[m])(g, e, O), plus = P ? P.ajouter(m, d, g, e, O) : null;
        if (d.solNu) sol(g, d.solNu, 120);
        const ancien = decor;
        decor = { g, d, faisceaux: [], reperes: [], acteurs: [], solides: [], mobiles: [] };
        if (ancien) jeter(ancien);
        perso = null; gros = null; pan = 0; monture = null;
        const D = decor;
        scene.add(g);
        scene.background = new THREE.Color(d.ciel);
        scene.fog = d.brume ? new THREE.Fog(d.ciel, d.brume[0], d.brume[1]) : null;
        const large = !!d.brume, s = decorLumiere, r = large ? 24 : 12;
        s.soleil.intensity = d.soleil; s.soleil.color.set('#FFF1DA'); s.lampe.intensity = 0; scene.environmentIntensity = .35;
        Object.assign(s.soleil.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); s.soleil.shadow.camera.updateProjectionMatrix();
        s.soleil.position.set(8, 16, 12).multiplyScalar(large ? 1.5 : .7);
        s.ciel.intensity = d.faisceaux ? .8 : 1.5;
        (d.lumieres || []).forEach(([c, i, x, y, z]) => { const l = new THREE.PointLight(c, i, 9); l.position.set(x, y, z); g.add(l); });
        if (d.faisceaux) D.faisceaux = ['#FF4B3E', '#FFB81C', '#4BB4FF', '#34C98A'].map((c, i) => {
            const l = new THREE.SpotLight(c, 420, 40, .38, .6, 1.6); l.position.set(-6 + i * 4, 11, 3); g.add(l, l.target); return l;
        });
        Object.assign(centre, { x: 0, z: 0, d: 1 });
        const place = a => { if (D !== decor) return; g.add(a.objet); D.acteurs.push(a); };
        const debut = (spectacle && spectacle.joueur) || [0, large ? .9 : 1.2, 0];
        d.pret = Promise.all([
            ...d.objets.map(([id, o]) => poser(D, id, o).catch(err => console.warn('[3D]', id, err.message))),
            ...(profil ? [window.specJoueur(profil)] : []).map(async sp => {
                const a = await creerActeur(sp).catch(err => { console.warn('[3D] Personnage illisible :', err.message); return creerActeur(window.specJoueur(profil, true)); });
                a.id = 'moi'; a.objet.position.set(debut[0], 0, debut[1]); a.angle = a.objet.rotation.y = debut[2] * Math.PI / 180;
                if (D !== decor) return;
                place(a); perso = a;
                if (!spectacle) ajouterRepere({ act: 'moi', ic: '⭐', acteur: a });
            }),
            ...gens.map(async p => {
                const a = await creerActeur(p.spec);
                a.id = p.id; a.objet.position.set(p.x, 0, p.z); a.angle = a.objet.rotation.y = (p.ry || 0) * Math.PI / 180;
                if (p.ronde) { a.ronde = p.ronde; a.zRonde = p.z; a.vitesse = 1.1; a.presse = p.sansPause; a.attente = horloge.elapsedTime + Math.random() * 4; }
                if (p.danse) a.danse = 1e9; a.suiveur = p.suiveur; if (p.pose) { a.geste = p.pose; a.finGeste = 1e9; a.poids = 1; }
                if (D !== decor) return;
                place(a);
                if (p.act) ajouterRepere({ act: p.act, ic: p.ic, acteur: a, qui: p.id });
            })
        ].map(p => Promise.resolve(p).catch(err => console.warn('[3D]', err.message)))).then(() => {
            if (D !== decor || !d.faisceaux) return;
            // Sur scène : poser les pieds sur le plancher
            D.g.updateMatrixWorld(true);
            const ray = new THREE.Raycaster();
            D.acteurs.forEach(a => {
                ray.set(new THREE.Vector3(a.objet.position.x, 8, a.objet.position.z), new THREE.Vector3(0, -1, 0));
                const t = ray.intersectObjects(D.solides, true).map(h => h.point.y).filter(y => y < 2);
                a.objet.position.y = t.length ? Math.max(0, t[0]) : 0;
            });
        });
        if (window.Foule && !spectacle && jeu) window.Foule.peupler(D, m, plus);
        cadrer();
    }

    // ─────────────────────────────────────────────
    // REPÈRES ET BULLES (icônes posées au-dessus de la 3D)
    // ─────────────────────────────────────────────
    const couche = () => document.getElementById('reperes');
    const tete = a => new THREE.Vector3(a.objet.position.x, a.objet.position.y + a.haut + .3, a.objet.position.z);
    function ajouterRepere(r) {
        r.el = document.createElement('button');
        r.el.className = 'repere' + (r.acteur ? ' gens' : '');
        r.el.dataset.act = r.act;
        r.el.innerHTML = `<i>${r.ic}</i>`;
        r.el.setAttribute('aria-label', r.act);
        r.el.onclick = () => window.Monde.toucher(r);
        if (r.acteur) r.ancre = () => tete(r.acteur);
        couche().appendChild(r.el);
        decor.reperes.push(r);
        if (window.Monde && window.Monde.habiller) window.Monde.habiller(r);
    }
    function suivre(el, a) { el.suit = a; couche().appendChild(el); }
    let vTemp;
    function placerRepere(el, p, pris) {
        vTemp.copy(p).project(camera);
        const l = hote.clientWidth, h = hote.clientHeight, x = (vTemp.x + 1) / 2 * l; let y = (1 - vTemp.y) / 2 * h;
        const dehors = vTemp.z > 1 || x < 4 || x > l - 4 || y < 0 || y > h;
        el.style.visibility = dehors ? 'hidden' : '';
        if (pris && !dehors) { for (let n = 0; n < 6; n++) { const q = pris.find(q => Math.abs(q[0] - x) < 42 && Math.abs(q[1] - y) < 42); if (!q) break; y = q[1] - 43; } pris.push([x, y]); }
        if (!dehors) el.style.transform = `translate(${(el.large ? Math.max(30, Math.min(x, l - 172)) : x).toFixed(1)}px,${y.toFixed(1)}px)`;
    }

    // ─────────────────────────────────────────────
    // IMAGE PAR IMAGE
    // ─────────────────────────────────────────────
    let pan = 0, route = null;
    // À bord : [pose, hauteur du siège, décalage, hauteur de vol]. Les voitures fermées ont un toit ouvrant.
    const A_BORD = { velo: ['cavalier', .82, -.1, 0], scooter: ['cavalier', .78, -.2, 0], moto: ['cavalier', .8, -.15, 0], cabriolet: ['assis', .95, -.2, 0], course: ['assis', .5, -.15, 0], skate: ['', .16, 0, 0], chevalblanc: ['cavalier', 1.35, -.1, 0], montgolfiere: ['fete', .25, 0, 1.6], helico: ['', .3, .1, 2, .62], avion: ['cavalier', 1.75, .2, 2.4] };
    const feuille = () => document.querySelector('.menu.menu-open, #feuille.show');
    function cadrer() {
        if (!moteur) return;
        const l = hote.clientWidth, h = hote.clientHeight;
        if (!l || !h) return;
        moteur.setSize(l, h, false);
        camera.aspect = l / h;
        // Un panneau ouvert couvre une partie de l'écran : la vue se recentre sur la partie libre
        const f = feuille(), dx = f && grand() ? (f.getBoundingClientRect().width || 440) / 2 + 6 : 0, dy = f && !grand() ? h * .24 : 0;
        if (dx || dy) camera.setViewOffset(l, h, dx, dy, l, h); else camera.clearViewOffset();
        camera.updateProjectionMatrix();
    }
    // La journée avance avec l'horloge (temps.js) : matin, midi, fin d'après-midi, coucher de soleil, nuit
    const HEURES = [['#BFE3F2', 3, '#FFF1DA', 1.5, 0], ['#BFE3F2', 3.1, '#FFF6E8', 1.5, 0], ['#CBE0E6', 2.8, '#FFE3B8', 1.35, 0], ['#F2B48C', 2, '#FF8A4A', .85, 8], ['#16234A', .55, '#7F9BFF', .5, 11]];
    let ciel = null;
    function eclairer(dt) {
        if (!decor.d.brume || !jeu) return;
        const h = window.Temps ? Temps.ciel() : 1, [c, i, cs, hemi, lampe] = HEURES[h], v = decor.jour ? Math.min(1, dt * 1.6) : 1, s = decorLumiere;
        decor.jour = true;
        ciel = ciel || new THREE.Color(c); ciel.lerp(new THREE.Color(c), v);
        scene.background.copy(ciel); if (scene.fog) scene.fog.color.copy(ciel);
        s.soleil.intensity += (i - s.soleil.intensity) * v; s.soleil.color.lerp(new THREE.Color(cs), v);
        s.ciel.intensity += (hemi - s.ciel.intensity) * v; scene.environmentIntensity += ([.35, .35, .33, .24, .09][h] - scene.environmentIntensity) * v; s.lampe.intensity += (lampe - s.lampe.intensity) * v;
    }
    function dessiner(t, dt) {
        if (!decor) return;
        const { vue } = decor.d, vite = Math.min(1, dt * 4);
        decor.acteurs.forEach(a => animer(a, t, dt));
        if (bobine) projeterEnSalle(dt);
        if (mode === 'disco' && !calme) { const n = Math.floor(t * 2.1); if (piste.n !== n) { piste.n = n; piste.forEach((c, i) => c.material.color.set(['#FF3FA4', '#36D6FF', '#FFC93C', '#7A3BC8', '#34C98A'][(i * 7 + n * 3 + (i % 6) * n) % 5])); } piste.boule.rotation.y = t; }
        // À cheval : la cavalière ou le cavalier suit sa monture
        if (monture && perso) { const q = monture.a.objet; perso.objet.position.set(q.position.x, monture.y, q.position.z); perso.angle = perso.objet.rotation.y = q.rotation.y; }
        decor.mobiles.forEach(m => { if (calme) return; const p = m.g.position; p.x += m.v * dt; if (Math.abs(p.x) > m.l) p.x = -Math.sign(m.v) * m.l; });
        // L'ami qui t'accompagne marche derrière toi
        if (perso) decor.acteurs.forEach(a => { if (a.suiveur && !a.occupe && !a.but && a.objet.position.distanceTo(perso.objet.position) > 1.9) a.but = { x: perso.objet.position.x, z: perso.objet.position.z, dist: 1.15 }; });
        eclairer(dt);
        const suivi = perso && !spectacle ? perso.objet.position : { x: 0, z: 0 };
        const g = gros && gros.a ? gros.a.objet.position : null;
        const cx = g ? (g.x + suivi.x) / 2 : Math.max(-vue.pan, Math.min(vue.pan, suivi.x * (vue.suit || .7) + pan)), cz = g ? (g.z + suivi.z) / 2 : 0;
        centre.x += (cx - centre.x) * vite; centre.z += (cz - centre.z) * vite; centre.d += ((g ? .62 : 1) - centre.d) * vite;
        const joie = Math.max(0, 1 - (t - excite) / 2.5);
        if (salleComble && !calme) { salleComble.temps.value = t; salleComble.joie.value += (.25 + joie * .75 - salleComble.joie.value) * vite; }
        const a = vue.angle * Math.PI / 180 - pan * .035 + (calme ? 0 : Math.sin(t * .16) * .03);
        const recul = Math.min(1.6, Math.max(1, 1.05 / camera.aspect)), dist = vue.dist * recul * (1 - joie * .06) * centre.d;
        const x = vue.cible[0] + centre.x, y = vue.cible[1] * (.55 + .45 * centre.d), z = vue.cible[2] + centre.z;
        camera.position.set(x + Math.sin(a) * dist, y + vue.haut * .5 * recul, z + Math.cos(a) * dist);
        camera.lookAt(x, y, z);
        // En balade : la caméra roule devant, puis derrière
        if (route) { route.pas(); if (route) { const q = route.v.position, g = route.vol ? 1.25 : Math.max(1, route.H / 1.7), av = route.k < .55 ? 1 : -1, d = ((route.H > 1.27 ? 5.6 : 4.4) + Math.sin(t * .5) * .3) * Math.min(1.5, recul) * g; camera.position.set(q.x + av * d, q.y + 1.5 * g + .3, q.z + 1.5 * g); camera.lookAt(q.x, q.y + (route.vol ? 1.4 : Math.max(1.2, route.H * .5 + .25)), q.z); } }
        // Selfie et direct : la caméra se place à bout de bras, devant le visage
        if (g && gros.pres) { const h = gros.a.haut || 1.6; camera.position.set(g.x + .25, g.y + h * .98, g.z + gros.pres); camera.lookAt(g.x, g.y + h * .74, g.z); }
        decor.faisceaux.forEach((f, i) => { const v = calme ? 0 : t * (.6 + joie); f.target.position.set(-6 + i * 4 + Math.sin(v + i * 1.7) * 4, 0, -3 + Math.cos(v * .8 + i) * 2); });
        if (window.Foule) { camera.updateMatrixWorld(); window.Foule.animer(t, dt, decor, camera, perso, calme); }
        moteur.render(scene, camera);
        // Deux icônes ne se recouvrent jamais : la seconde monte au-dessus de la première
        const pris = [];
        decor.reperes.forEach(r => placerRepere(r.el, r.ancre(), pris));
        [...couche().children].forEach(e => e.suit && placerRepere(e, tete(e.suit)));
    }
    // Le miroir : l'écran de création montre ton personnage en grand, fait tourner la tête du doigt
    let glace = null;
    function refleter(t, dt) {
        const { toile: c, a, S, cam } = glace;
        if (!a) return;
        const l = c.clientWidth, h = c.clientHeight, k = Math.min(devicePixelRatio, 2);
        if (!l) return;
        if (c.width !== Math.round(l * k)) { c.width = Math.round(l * k); c.height = Math.round(h * k); }
        a.angle = glace.tour + (calme ? 0 : Math.sin(t * .7) * .28);
        animer(a, t, dt);
        const y = a.crane ? a.crane.y : a.haut * .9, r = a.haut * .083;
        cam.aspect = l / h; cam.position.set(0, y + r * .1, r * 7.6); cam.lookAt(0, y - r * .25, 0); cam.updateProjectionMatrix();
        camera.clearViewOffset();
        moteur.setSize(l, h, false);
        moteur.render(S, cam);
        if (!c.width || !c.height || !toile.width || !toile.height) return; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(toile, 0, 0, c.width, c.height);
    }
    // Le terrain de sport : une scène à part, dessinée dans la toile d'un mini-jeu (football.js)
    function arbitrer(t, dt) {
        const G = glace, { toile: c, S, cam } = G, l = c.clientWidth, h = c.clientHeight, k = moteur.getPixelRatio();
        if (!G.pas || !l) return;
        G.pas(dt, t);
        G.acteurs.forEach(a => animer(a, t, dt));
        if (G.apres) G.apres(dt, t);
        cam.aspect = l / h; cam.updateProjectionMatrix(); camera.clearViewOffset();
        if (toile.width !== Math.floor(l * k) || toile.height !== Math.floor(h * k)) moteur.setSize(l, h, false);
        if (c.width !== toile.width || c.height !== toile.height) { c.width = toile.width; c.height = toile.height; }
        moteur.render(S, cam);
        c.getContext('2d').drawImage(toile, 0, 0);
    }
    // Appareil modeste : si l'image traîne vraiment, on allège les ombres, puis la finesse, jamais sous la taille réelle de l'écran
    let images = 0, duree = 0, lents = 0, palier = 0;
    function surveiller(brut) {
        if (document.hidden || brut > .4) return;
        images++; duree += brut; if (images < 60) return;
        const moyenne = duree / images; images = duree = 0; lents = moyenne > 1 / 27 ? lents + 1 : 0;
        if (lents < 3 || palier > 2) return;
        lents = 0; palier++; const s = decorLumiere.soleil, r = Math.min(devicePixelRatio, 2);
        if (palier === 1) { s.shadow.mapSize.set(1024, 1024); if (s.shadow.map) { s.shadow.map.dispose(); s.shadow.map = null; } moteur.setPixelRatio(Math.min(r, 1.5)); }
        else if (palier === 2) moteur.setPixelRatio(1); else s.castShadow = false;
        if (!glace) cadrer();
    }
    function boucle() { const brut = horloge.getDelta(), dt = Math.min(.05, brut); surveiller(brut); if (document.hidden) return; if (bobine && !(bobine.salle && mode === 'cinema')) projeter(dt); else if (glace && glace.arene) arbitrer(horloge.elapsedTime, dt); else if (glace) refleter(horloge.elapsedTime, dt); else dessiner(horloge.elapsedTime, dt); }

    // ─────────────────────────────────────────────
    // TOUCHER
    // ─────────────────────────────────────────────
    function viser(ev) {
        const b = toile.getBoundingClientRect(), ray = new THREE.Raycaster();
        // setFromCamera utilise la matrice de projection, donc le recentrage est déjà compté
        ray.setFromCamera(new THREE.Vector2((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2), camera);
        const v = new THREE.Vector3(), cam = camera.position;
        const touche = decor.reperes.map(r => {
            const bt = r.boite || new THREE.Box3().setFromCenterAndSize(tete(r.acteur).add(new THREE.Vector3(0, -r.acteur.haut / 2 - .3, 0)), new THREE.Vector3(.8, r.acteur.haut, .8));
            return ray.ray.intersectBox(bt, v) ? [v.distanceTo(cam), r] : null;
        }).filter(Boolean).sort((a, b) => a[0] - b[0])[0];
        if (touche) return window.Monde.toucher(touche[1]);
        window.Monde.fermer();
        const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v), lim = decor.d.limites;
        if (p && perso && !spectacle && p.z > lim[2] - 3) perso.but = { x: Math.max(lim[0], Math.min(lim[1], p.x)), z: Math.max(lim[2], Math.min(lim[3], p.z)) };
    }

    function construire() {
        THREE = window.LECTEUR_3D.THREE;
        vTemp = new THREE.Vector3();
        toile = document.getElementById('home-scene-canvas');
        hote = document.getElementById('main-dashboard');
        moteur = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' });
        // Le lancement précédent s'est arrêté net (ou l'appli le demande) : la 3D repart allégée, les détails restent
        const leger = /leger=1/.test(location.search) || localStorage.getItem('starlife_3d') === 'demarre';
        try { localStorage.setItem('starlife_3d', 'demarre'); const bon = () => localStorage.setItem('starlife_3d', 'ok'); setTimeout(bon, 12000); document.addEventListener('visibilitychange', bon); } catch (e) { /* mémoire pleine */ }
        if (leger) palier = 2;
        moteur.setPixelRatio(leger ? 1 : Math.min(devicePixelRatio, 2));
        moteur.toneMapping = THREE.ACESFilmicToneMapping;
        moteur.shadowMap.enabled = true; moteur.shadowMap.type = THREE.PCFSoftShadowMap;
        scene = new THREE.Scene();
        const pm = new THREE.PMREMGenerator(moteur);
        scene.environment = pm.fromScene(new window.LECTEUR_3D.RoomEnvironment(), .04).texture; scene.environmentIntensity = .35;
        camera = new THREE.PerspectiveCamera(40, 1, .1, 400);
        const soleil = new THREE.DirectionalLight('#FFF1DA', 3), ciel = new THREE.HemisphereLight('#DFF1FA', '#B79F80', 1.5);
        soleil.castShadow = true; const om = leger ? 1024 : 2048; soleil.shadow.mapSize.set(om, om); soleil.shadow.normalBias = .04; soleil.shadow.camera.far = 80;
        scene.add(soleil, ciel);
        const lampe = new THREE.PointLight('#FFC777', 0, 16, 1.4); lampe.position.set(.5, 4, 2.5); scene.add(lampe);
        decorLumiere = { soleil, ciel, lampe };
        horloge = new THREE.Clock();
        new ResizeObserver(cadrer).observe(hote);

        let x0 = null, y0, p0, bouge;
        toile.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; p0 = pan; bouge = false; toile.setPointerCapture(e.pointerId); });
        toile.addEventListener('pointermove', e => {
            if (x0 === null) return;
            if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) bouge = true;
            if (bouge) { const m = decor.d.vue.pan; pan = Math.max(-m, Math.min(m, p0 - (e.clientX - x0) * .014)); }
        });
        toile.addEventListener('pointerup', e => { if (x0 !== null && !bouge && decor && !spectacle) viser(e); x0 = null; });
        toile.addEventListener('pointercancel', () => { x0 = null; });

        const mo = new MutationObserver(cadrer);
        document.querySelectorAll('.menu, #feuille').forEach(e => mo.observe(e, { attributes: true, attributeFilter: ['class'] }));
        installer();
        // Une image ratée ne doit jamais arrêter la 3D
        let dite = ''; moteur.setAnimationLoop(() => { try { boucle(); } catch (e) { if (dite !== e.message) { dite = e.message; console.error('[3D]', e); } } });
        toile.classList.add('is-ready');
    }
    function sansTroisD() {
        secours = true;
        const p = document.getElementById('scene-secours');
        p.textContent = window.T(['Pas de 3D ici : mets ton navigateur à jour.', 'No 3D here: please update your browser.', 'Sem 3D aqui: atualize seu navegador.', 'Kein 3D: bitte aktualisiere deinen Browser.']);
        p.classList.remove('hidden');
    }

    function compter(el, but, avant, apres) {
        const t0 = performance.now(), pas = t => { const k = Math.min(1, (t - t0) / 1500); el.textContent = avant + Math.round(but * (1 - Math.pow(1 - k, 3))).toLocaleString() + apres; if (k < 1 && cinema) requestAnimationFrame(pas); };
        requestAnimationFrame(pas);
    }

    const photos = {};
    function photo(k, faire, cote = 150) {
        return photos[k] = photos[k] || (async () => {
            while (!moteur) { if (secours) return null; await new Promise(ok => setTimeout(ok, 300)); }
            const [objet, c, taille] = await faire(), S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .01, 1000), l = new THREE.DirectionalLight('#fff', 3);
            S.background = new THREE.Color('#CFE3E8'); S.environment = scene.environment; S.environmentIntensity = .6;
            l.position.set(2, 3, 4); S.add(objet, l, new THREE.HemisphereLight('#fff', '#B79F80', 1.6));
            const d = taille * 1.87; cam.position.set(c[0], c[1] + d * .16, c[2] + d); cam.lookAt(...c);
            objet.updateMatrixWorld(true);
            moteur.setSize(cote, cote, false); moteur.render(S, cam);
            const u = toile.toDataURL('image/jpeg', .85);
            if (!glace) { cadrer(); if (decor) moteur.render(scene, camera); }
            return u;
        })().catch(e => { console.warn('[3D] photo', k, e.message); return null; });
    }

    // Le téléphone photographie la scène : zone de l'écran -> image 4:5
    function capturer(z) {
        if (!moteur || !scene || !camera) return null;
        const t = toile.getBoundingClientRect(), k = toile.width / t.width, c = document.createElement('canvas');
        c.width = 300; c.height = 375; moteur.render(scene, camera);
        c.getContext('2d').drawImage(toile, (z.left - t.left) * k, (z.top - t.top) * k, z.width * k, z.height * k, 0, 0, 300, 375);
        return c.toDataURL('image/jpeg', .8);
    }

    // ─────────────────────────────────────────────
    // LES PHOTOS DU RÉSEAU : de vrais personnages dans un plateau de photos.js
    // Une seule image, ou n images côte à côte pour une vidéo. Une prise de vue à la fois.
    // ─────────────────────────────────────────────
    const album = new Map(); let studio = Promise.resolve();
    function cliche(nom, specs, n = 1, utile = () => true) {
        const k = nom + n + JSON.stringify(specs, (q, v) => q === 'photo' && v ? v.length + v.slice(-40) : v);
        if (album.has(k)) { const u = album.get(k); album.delete(k); album.set(k, u); return u; }
        const u = studio = studio.then(() => { if (utile()) return tirer(nom, specs, n); album.delete(k); return null; }).catch(e => { console.warn('[3D] cliché', nom, e.message); album.delete(k); return null; });
        album.set(k, u); if (album.size > 70) album.delete(album.keys().next().value);
        return u;
    }
    async function tirer(nom, specs, n) {
        while (!moteur) { if (secours) return null; await new Promise(ok => setTimeout(ok, 300)); }
        const P = window.PLATEAUX[nom], S = new THREE.Scene(), D = { g: S, solides: [], mobiles: [] }, acteurs = [], fond = P.ciel || P.mur;
        S.background = new THREE.Color(fond); S.environment = scene.environment; S.environmentIntensity = .4;
        if (!P.mur) S.fog = new THREE.Fog(fond, 40, 110);
        const soleil = new THREE.DirectionalLight('#FFF1DA', P.soleil || 2.8); soleil.position.set(4, 8, 7); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.normalBias = .04; Object.assign(soleil.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 30 });
        S.add(soleil, new THREE.HemisphereLight('#DFF1FA', '#B79F80', 1.3));
        [0, 1].forEach(i => { const [c, f, x, y, z] = (P.lum || [])[i] || ['#fff', 0, 0, 3, 0], l = new THREE.PointLight(c, f, 9); l.position.set(x, y, z); S.add(l); });
        if (P.mur) piece(S, 6, 4.4, 3.4, P.mur, P.plancher); else sol(S, P.sol, 260, -.02);
        if (P.mer) { const m = sol(S, '#3FA9C9', 260, .03, 120); m.position.z = -66; const e = sol(S, '#E4F5F6', 260, .02, .8); e.position.z = -5.7; }
        await Promise.all([
            ...P.o.map(([id, o]) => poser(D, id, o).catch(e => console.warn('[3D]', id, e.message))),
            ...P.a.map(async ([x, z, ry, pose, main, taille], i) => {
                if (!specs[i]) return;
                const a = await creerActeur(specs[i]);
                a.objet.position.set(x, 0, z); a.angle = a.objet.rotation.y = ry * Math.PI / 180;
                a.geste = GESTES[pose] ? pose : null; a.finGeste = 1e9; a.poids = 1; if (!a.geste) jouer(a, pose);
                if (main) await (taille ? tenir(a, main, taille) : porter(a, main)).catch(() => {});
                S.add(a.objet); acteurs.push(a);
            }),
            ...(P.b || []).map(async ([m, h, x, z, ry]) => { const a = await creerActeur({ m, animal: true, h }); a.objet.position.set(x, 0, z); a.angle = a.objet.rotation.y = ry * Math.PI / 180; S.add(a.objet); acteurs.push(a); })
        ]);
        const cam = new THREE.PerspectiveCamera(32, 1, .1, 300), [x, y, z, a, b, c] = P.cam || [0, 1.35, 4.3, 0, 1.08, 0], cote = n === 8 ? 400 : n > 1 ? 256 : 420;
        cam.position.set(x, y, z); cam.lookAt(a, b, c);
        const t = document.createElement('canvas'); t.width = cote * n; t.height = cote; const q = t.getContext('2d');
        moteur.setSize(cote, cote, false);
        for (let i = 0; i < n; i++) {
            acteurs.forEach(e => { for (let j = 0; j < (i ? 1 : 3); j++) animer(e, .4 + i * .085, .085); });
            moteur.render(S, cam); q.drawImage(toile, 0, 0, toile.width, toile.height, i * cote, 0, cote, cote);
        }
        if (!glace) { cadrer(); if (decor) moteur.render(scene, camera); }
        soleil.dispose();
        acteurs.forEach(e => { e.mixeur.stopAllAction(); e.corps.traverse(o => { jeterTete(o); if (o.isSkinnedMesh && o.geometry.attributes.color && !e.spec.url && !e.spec.animal) { o.geometry.dispose(); o.material.dispose(); } }); });
        return t.toDataURL('image/jpeg', .8);
    }

    window.Stage3D = {
        capturer, cliche, habitant, palier: () => palier,
        init() {
            if (charge) return;
            charge = true;
            const partir = () => { try { construire(); } catch (e) { console.warn('[3D]', e); moteur = null; sansTroisD(); } };
            if (window.LECTEUR_3D) return partir();
            const limite = setTimeout(sansTroisD, 12000);
            window.addEventListener('lecteur-3d', () => { clearTimeout(limite); document.getElementById('scene-secours').classList.add('hidden'); secours = false; partir(); }, { once: true });
        },
        update(g) { jeu = g; if (moteur) installer(); },
        aller(l) { lieu = l; if (moteur) installer(); },
        lieu: () => lieu,
        pret: () => decor ? decor.d.pret : Promise.resolve(),
        // Scène plein écran sans interface : concert ou battle
        // public : { places, pris }, pour remplir la salle
        spectacle(m, gens, joueur, public_) {
            // Au concert, tes premiers fans sont dans la fosse, de part et d'autre du podium
            if (m === 'concert') gens = gens.map((p, i) => p.fixe ? p : Object.assign({}, p, { x: (i % 2 ? 1 : -1) * (3.4 + (i >> 2) * 1.1), z: 2.2 + (i >> 1) % 2 * 1.5 }));
            spectacle = m ? { m, gens, joueur, public: public_ } : null;
            document.querySelector('.app-container').classList.toggle('en-spectacle', !!m);
            if (moteur) installer();
        },
        hype() { if (!horloge) return; excite = horloge.elapsedTime; if (perso) { perso.danse = excite + 2.4; jouer(perso, perso.clips.fete ? 'fete' : 'salut', 2.4); } },
        canPlay: () => !!moteur && !secours && !document.hidden,
        moi: () => perso,
        acteur: id => decor && decor.acteurs.find(a => a.id === id),
        acteurs: () => decor ? decor.acteurs : [],
        reperes: () => decor ? decor.reperes : [],
        jouer(a, n, s) { if (a) jouer(a, n, s); },
        danser(a, s) { if (a && horloge) { a.danse = horloge.elapsedTime + s; jouer(a, a.clips.fete ? 'fete' : 'salut', s); } },
        regarder(a, b) { regarder(a, b.objet.position.x, b.objet.position.z); },
        gros(a, pres) { gros = a ? { a, pres } : null; },
        // Marche jusqu'au point, puis résout. Ne bloque jamais plus de 6 s (onglet caché).
        marcher(x, z, dist = 0) {
            return new Promise(ok => {
                if (!perso || document.hidden) return ok();
                const D = decor, t = setTimeout(ok, 6000), fin = () => { clearTimeout(t); if (D === decor) ok(); };
                perso.but = { x, z, dist, fin };
            });
        },
        suivre,
        // Petite photo d'un personnage ou d'un objet, prise avec le même moteur
        portrait: (spec, cote) => photo('p' + (cote || '') + JSON.stringify(spec, (k, v) => k === 'photo' && v ? v.length + v.slice(-40) : v), async () => { const a = await creerActeur(spec); a.objet.rotation.y = .25; return a.crane ? [a.objet, [0, a.crane.y - a.haut * .03, 0], a.haut * .36] : [a.objet, [0, a.haut * .86, 0], a.haut * .62]; }, cote),
        silhouette: spec => photo('s' + JSON.stringify(spec, (k, v) => k === 'photo' && v ? v.length + v.slice(-40) : v), async () => { const a = await creerActeur(spec); a.objet.rotation.y = .25; return [a.objet, [0, a.haut * .5, 0], a.haut * 1.24]; }),
        photoTete: (v, large) => photo('t' + JSON.stringify(v, (k, x) => k === 'photo' && x ? x.length + x.slice(-40) : x), async () => { if (v.photo) await window.Visage.chargerPhoto(v.photo); const g = window.Visage.construire(v); g.rotation.y = large ? .55 : .12; return [g, [0, large ? .1 : -.12, 0], large ? 3.4 : 2.35]; }),
        miroir(c) {
            if (glace && glace.S) glace.S.clear();
            glace = null;
            if (!c) return cadrer();
            const attendre = () => {
                if (!moteur) return setTimeout(attendre, 200);
                const S = new THREE.Scene(), l = new THREE.DirectionalLight('#FFF3E0', 2);
                S.background = new THREE.Color('#CFE3E8'); S.environment = scene.environment; S.environmentIntensity = .4;
                l.position.set(1.5, 3, 4); S.add(l, new THREE.HemisphereLight('#fff', '#B79F80', 1.5));
                glace = { toile: c, S, cam: new THREE.PerspectiveCamera(28, 1, .01, 50), a: null, tour: 0, no: 0 };
                if (this.enAttente) this.mirer(this.enAttente);
            };
            let x0 = null;
            c.onpointerdown = e => { x0 = e.clientX; c.setPointerCapture(e.pointerId); };
            c.onpointermove = e => { if (x0 !== null && glace) { glace.tour += (e.clientX - x0) * .012; x0 = e.clientX; } };
            c.onpointerup = c.onpointercancel = () => { x0 = null; };
            attendre();
        },
        async mirer(spec) {
            this.enAttente = spec;
            const G = glace; if (!G) return;
            const no = ++G.no;
            // Seule la tête change : le corps reste
            if (G.a && G.a.spec.m === spec.m && G.a.spec.peau === spec.peau && G.a.spec.haut === spec.haut) return poserTete(G.a, spec.visage);
            const a = await creerActeur(Object.assign({ fin: true }, spec)).catch(() => null);
            if (!a || G !== glace || no !== G.no) return;
            if (G.a) G.a.objet.removeFromParent();
            G.a = a; G.S.add(a.objet);
        },
        vignette: id => photo('v' + id, async () => { const D = { g: new THREE.Group(), solides: [], mobiles: [] }; await poser(D, id, { ry: -30 }); const b = new THREE.Box3().setFromObject(D.g), c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3()).length(); return [D.g, [c.x, c.y, c.z], t * .92]; }),
        playWeek({ label, title, fans, cash, currency, gens, ic = '⭐', public: public_ }) {
            return new Promise(ok => {
                const o = document.getElementById('week-cinematic'), $ = i => document.getElementById(i);
                $('wc-week').textContent = label; $('wc-title').textContent = title;
                $('wc-ic').textContent = ic; $('wc-fans').textContent = ''; $('wc-cash').textContent = '';
                const fin = () => { if (!cinema) return; clearTimeout(cinema); cinema = null; o.classList.remove('show'); this.spectacle(null); ok(); };
                cinema = setTimeout(fin, calme ? 2200 : 4600);
                o.onclick = fin;
                o.classList.add('show');
                this.spectacle('concert', gens || [], [0, -1.2, 0], public_);
                decor.d.pret.then(() => { if (perso && spectacle) { this.hype(); perso.danse = horloge.elapsedTime + 5; } });
                compter($('wc-fans'), Math.abs(fans), fans < 0 ? '−' : '+', '');
                compter($('wc-cash'), Math.abs(cash), cash < 0 ? '−' : '+', ' ' + currency);
            });
        },
        mesurer: async id => { const t = (await modele(id)).taille; return id + ' ' + [t.x, t.y, t.z].map(n => +n.toFixed(2)).join(' × '); },
        // Ouvre un terrain sur une toile. Renvoie de quoi le meubler ; fin() le range et rend la main à la ville.
        arene(c, ciel = '#BFE3F2') {
            if (!moteur) return null;
            const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 300), l = new THREE.DirectionalLight('#FFF1DA', 2.8), propres = [];
            S.background = new THREE.Color(ciel); S.environment = scene.environment; S.environmentIntensity = .4;
            l.position.set(6, 14, 6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.normalBias = .04; Object.assign(l.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 45 });
            S.add(l, l.target, new THREE.HemisphereLight('#DFF1FA', '#8FB07A', 1.5));
            const G = glace = { arene: 1, toile: c, S, cam, acteurs: [], pas: null };
            return {
                THREE, S, cam, soleil: l, jouer, geste,
                poser: (id, o) => poser({ g: S, solides: [], mobiles: [] }, id, o),
                mettre: m => { S.add(m); propres.push(m); return m; },
                acteur: async spec => { const a = await creerActeur(spec); a.objet.rotation.order = 'YXZ'; if (glace === G) { S.add(a.objet); G.acteurs.push(a); } return a; },
                ouvert: () => glace === G,
                lancer: (pas, apres) => { G.pas = pas; G.apres = apres; },
                fin() {
                    if (G.fini) return; G.fini = 1; G.pas = null;
                    if (glace === G) { glace = null; cadrer(); }
                    propres.forEach(m => m.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } if (x.dispose) x.dispose(); }));
                    G.acteurs.forEach(a => { a.mixeur.stopAllAction(); a.corps.traverse(x => { jeterTete(x); if (x.isSkinnedMesh && x.geometry.attributes.color && !a.spec.url) { x.geometry.dispose(); x.material.dispose(); } }); });
                    l.dispose(); S.clear();
                }
            };
        },
        geste, tenir, lacherObjet, mobile: m => { if (decor) decor.mobiles.push(m); },
        // Amène un repère au centre de l'écran (tutoriel)
        montrer(r) { const p = r.ancre(), s = perso ? perso.objet.position.x * .7 : 0, m = decor.d.vue.pan; pan = Math.max(-m - s, Math.min(m - s, p.x - s)); },
        // Balade : on roule sur la route, le personnage bien visible à bord, et la caméra suit
        async rouler(r) {
            const a = perso, v = r.objet, D = decor, id = window.Sim.voiture() || 'velo'; if (!a || !v || monture) return;
            await this.marcher(r.x, r.z, .1);
            if (a !== perso || D !== decor || document.hidden) return;
            const p0 = v.position.clone(), r0 = v.rotation.y, q0 = a.objet.position.clone(), H = VOITURES[id] || 1.5, T = 9000, [pose, y, dx, vol, dz = 0] = A_BORD[id] || ['fete', H - 1, -.15, 0];
            const voie = D.mobiles.filter(m => m.g !== v && m.v > 0 && Math.abs(m.g.position.z + 10.2) < 1.5); voie.forEach(m => { m.g.visible = false; });
            a.but = null; a.occupe = true; if (pose) { geste(a, pose, T / 1000 + 1); a.poids = 1; } couche().style.visibility = 'hidden';
            const t0 = performance.now();
            await new Promise(ok => { route = { k: 0, H, v, vol, pas: () => {
                const k = route.k = Math.min(1, (performance.now() - t0) / T);
                v.position.set(-25 + 50 * k, p0.y + vol * Math.sin(Math.min(1, k * 5, (1 - k) * 5) * Math.PI / 2) + (vol ? Math.sin(k * 30) * .1 : Math.abs(Math.sin(k * 90)) * .015), -10.2); v.rotation.y = Math.PI / 2;
                a.objet.position.set(v.position.x + dx, v.position.y - p0.y + (pose === 'assis' ? y - .46 : pose === 'cavalier' ? y - a.hanche : y), -10.2 + dz); a.angle = a.objet.rotation.y = Math.PI / 2;
                if (k === 1 || D !== decor || !v.parent) ok();
            } }; setTimeout(ok, T + 1500); });
            route = null; couche().style.visibility = ''; voie.forEach(m => { m.g.visible = true; });
            v.position.copy(p0); v.rotation.y = r0; a.objet.position.copy(q0); a.geste = null; a.poids = 0; a.occupe = false;
        },
        // Balade à pied : un vrai tour, pas à pas
        async flaner() {
            const a = perso, D = decor; if (!a) return; const [x0, x1, z0, z1] = D.d.limites, l = (u, v) => [x0 + (x1 - x0) * u, z0 + (z1 - z0) * v], p = a.objet.position.clone();
            for (const q of [l(.75, .8), l(.3, .9), [p.x, p.z]]) { if (D !== decor || a !== perso) return; await this.marcher(q[0], q[1], .15); }
        },
        // Lumière de nuit dans une pièce : 0 = jour, 1 = nuit noire
        nuit(k) {
            if (!decor || decor.d.brume) return;
            const s = decorLumiere, d = decor.d;
            s.soleil.intensity = d.soleil * (1 - k * .88); s.soleil.color.set('#FFF1DA').lerp(new THREE.Color('#6F8CFF'), k);
            s.ciel.intensity = 1.5 * (1 - k * .72); scene.environmentIntensity = .35 * (1 - k * .7);
            scene.background.set(d.ciel).lerp(new THREE.Color('#0E1838'), k);
        },
        // Lance un film ; null rallume la salle
        // film : { plans, roles }. salle : sur l'écran du cinéma ; sinon en grand. surPlan est appelé à chaque plan, fin(vrai) au bout.
        projeter(film, { salle, depuis = 0, surPlan, fin }) {
            if (!moteur) return null;
            let i = 0, s = depuis; while (i < film.plans.length - 1 && s >= film.plans[i].d) s -= film.plans[i++].d;
            const B = bobine = { film, salle, plans: [], i, t: 0, h: 0, passe: depuis - s, vu: -1, pause: false, surPlan, fin }; chargerPlan(B, i);
            return { pause: v => { B.pause = v; }, salle: v => { B.salle = v; }, temps: () => Math.min(B.passe + (B.fini ? 0 : B.t), film.plans.reduce((n, p) => n + p.d, 0)), pret: () => B.vu >= 0,
                fin() { if (bobine === B) bobine = null; B.plans.forEach(M => M && M.S && jeterPlan(M)); jeterPlan(B.vieux); if (ecran) { ecran.mat.map = ecran.tx; ecran.mat.toneMapped = false; ecran.mat.needsUpdate = true; if (ecran.rt) { ecran.rt.dispose(); ecran.rt = null; } } moteur.setScissorTest(false); cadrer(); } };
        },
        // L'affiche d'un film : une image prise dans l'un de ses plans
        affiche: (film, n) => photos['f' + film.id] = photos['f' + film.id] || (studio = studio.then(async () => {
            while (!moteur) { if (secours) return null; await new Promise(ok => setTimeout(ok, 300)); }
            const M = await monterPlan(film.plans[n], film.roles); for (let k = 0; k < 5; k++) jouerPlan(M, M.P.d * .55 + k * .05, .05, 4 + k * .05);
            cadrerPlan(M, 1.6); const c = document.createElement('canvas'); c.width = 400; c.height = 250; moteur.setSize(400, 250, false); moteur.render(M.S, M.cam); c.getContext('2d').drawImage(toile, 0, 0, 400, 250);
            if (!glace) { cadrer(); if (decor && !bobine) moteur.render(scene, camera); } jeterPlan(M); return c.toDataURL('image/jpeg', .8);
        }).catch(e => { console.warn('[Film]', e.message); return null; })),
        lever() { if (this.reveil) this.reveil(); },
        // Un tour à cheval
        async monter(id, tours) {
            const a = perso, c = decor.acteurs.find(x => x.id === id); if (!a || !c || document.hidden) return;
            const d = [c.objet.position.x, c.objet.position.z]; c.occupe = true; c.but = null;
            await this.marcher(d[0], d[1], 1.1);
            const retour = a.objet.position.clone(), D = decor;
            a.but = null; a.occupe = true; monture = { a: c, y: c.haut * .72 - a.hanche + .08 }; geste(a, 'cavalier', 90); a.poids = 1; c.vitesse = 2.2;
            for (const [x, z] of [[2.8, -2.4], [2.4, .9], [0, 2.4], [-3.6, 1.6], [-3.8, -1.2], d].slice(0, tours || 6)) { if (D !== decor) break; await new Promise(ok => { const s = setTimeout(ok, 5000); c.but = { x, z, fin: () => { clearTimeout(s); ok(); } }; }); }
            monture = null; a.geste = null; a.poids = 0; a.occupe = false; a.objet.position.copy(retour); c.occupe = false;
        },
        // Se tient tout près de quelqu'un, face à face
        async rapprocher(a, d) {
            const m = perso; if (!m || !a) return; const p = m.objet.position, q = a.objet.position, x0 = p.x, z0 = p.z, l = Math.hypot(x0 - q.x, z0 - q.z) || 1, k = d / l, x1 = q.x + (x0 - q.x) * k, z1 = q.z + (z0 - q.z) * k;
            m.but = null; for (let i = 1; i <= 14; i++) { p.x = x0 + (x1 - x0) * i / 14; p.z = z0 + (z1 - z0) * i / 14; await new Promise(ok => setTimeout(ok, document.hidden ? 0 : 22)); }
        },
        // S'installer : assis sur un siège, couché dans un lit
        async installer(r, nom, duree, o = {}) {
            const a = perso; if (!a || !r.boite) return;
            await this.marcher(r.x, r.z, .1);
            if (a !== perso) return;
            const c = r.boite.getCenter(new THREE.Vector3()), depart = a.objet.position.clone(), dos = r.ry || 0, ang = dos + (o.tourne || 0) * Math.PI / 180, long = o.long ?? (nom === 'couche' ? a.haut * .5 : -.02);
            a.but = null; a.occupe = true;
            a.objet.position.set(c.x + Math.sin(dos) * long, o.y ?? (nom === 'couche' ? .52 : 0), c.z + Math.cos(dos) * long);
            a.angle = a.objet.rotation.y = ang;
            geste(a, nom, duree); a.poids = 1;
            await new Promise(ok => { this.reveil = ok; setTimeout(ok, document.hidden ? 0 : duree * 1000); }); this.reveil = null;
            a.objet.position.copy(depart); a.poids = 0; a.geste = null; a.occupe = false; a.corps.rotation.x = 0;
        },
        // Quelqu'un nous rejoint : déjà là, on le déplace ; sinon il arrive
        async inviter(id, spec, { x, z, ry = 0, pose }) {
            const D = decor; let a = D.acteurs.find(q => q.id === id);
            if (a) a.avant = { x: a.objet.position.x, z: a.objet.position.z, angle: a.angle }; else { a = await creerActeur(spec); if (D !== decor) return null; a.id = id; a.passager = true; D.g.add(a.objet); D.acteurs.push(a); }
            a.but = null; a.occupe = true; a.objet.position.set(x, 0, z); a.angle = a.objet.rotation.y = ry * Math.PI / 180; if (pose) { geste(a, pose, 1e9); a.poids = 1; } return a;
        },
        liberer(a) {
            if (!decor || !a) return; a.geste = null; a.poids = 0; a.occupe = false; a.corps.rotation.x = 0;
            if (a.passager) { a.objet.removeFromParent(); const i = decor.acteurs.indexOf(a); if (i >= 0) decor.acteurs.splice(i, 1); } else if (a.avant) { a.objet.position.set(a.avant.x, 0, a.avant.z); a.angle = a.objet.rotation.y = a.avant.angle; a.avant = null; }
        },
        objet: (id, o) => poser(decor, id, Object.assign({ k: M }, o)).catch(() => null),
        oter(g) { if (!g) return; g.removeFromParent(); const i = decor ? decor.solides.indexOf(g) : -1; if (i >= 0) decor.solides.splice(i, 1); },
        // Change la tenue sans recharger le décor
        async rhabiller() {
            if (!perso || !jeu) return;
            const v = perso, D = decor, n = await creerActeur(window.specJoueur(window.Sim.etat().profil)).catch(() => null);
            if (!n || v !== perso || D !== decor) return;
            n.id = 'moi'; n.objet.position.copy(v.objet.position); n.angle = n.objet.rotation.y = v.objet.rotation.y;
            v.objet.removeFromParent(); D.acteurs.splice(D.acteurs.indexOf(v), 1, n); D.g.add(n.objet); perso = n;
            D.reperes.forEach(r => { if (r.acteur === v) { r.acteur = n; r.ancre = () => tete(n); } });
        },
        infos: () => ({ appels: moteur.info.render.calls, triangles: moteur.info.render.triangles, mode, acteurs: decor.acteurs.length, reperes: decor.reperes.length })
    };
})();
