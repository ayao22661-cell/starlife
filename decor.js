/**
 * STARLIFE — Les lieux de la mise à jour 1.1
 * Le quartier des amis et leurs maisons, ton jardin, les fêtes du centre-ville, les pièces ajoutées à ton logement.
 * stage3d.js demande ici ses décors en plus (decors) et ce qu'il faut ajouter aux siens (ajouter).
 */
(function () {
    'use strict';
    const L = (...a) => window.T(a), S = () => Sim.etat(), jour = () => S().tours || 0, amis = () => Monde.contacts();
    const lune = i => amis()[i], au = l => l[Math.floor(Math.random() * l.length)];

    // ───────── OBJETS FABRIQUÉS ICI (aucun modèle téléchargé) ─────────
    const FAITS = window.MODELES_FAITS = window.MODELES_FAITS || {};
    const mat = (T3, c, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: .8 }, o));
    const pose = (T3, g, geo, c, x = 0, y = 0, z = 0, r = [0, 0, 0], o) => { const m = new T3.Mesh(geo, mat(T3, c, o)); m.position.set(x, y, z); m.rotation.set(...r); g.add(m); return m; };
    Object.assign(FAITS, {
        piscine(T3) { const g = new T3.Group(), B = (l, h, p, c, x, y, z, o) => pose(T3, g, new T3.BoxGeometry(l, h, p), c, x, y, z, undefined, o); B(5, .3, .35, '#F2F2EA', 0, .15, 1.45); B(5, .3, .35, '#F2F2EA', 0, .15, -1.45); B(.35, .3, 3.2, '#F2F2EA', 2.35, .15, 0); B(.35, .3, 3.2, '#F2F2EA', -2.35, .15, 0); B(4.4, .04, 2.6, '#3FC4E8', 0, .2, 0, { roughness: .15 }); [.35, .65].forEach(z => pose(T3, g, new T3.TorusGeometry(.32, .035, 8, 16, Math.PI), '#C9D3D8', 2.35, .3, z, [0, 0, 0], { metalness: .8, roughness: .3 })); pose(T3, g, new T3.TorusGeometry(.34, .13, 10, 20), '#FF7BB0', -1, .28, .4, [Math.PI / 2, 0, 0]); return g; },
        potager(T3) { const g = new T3.Group(); pose(T3, g, new T3.BoxGeometry(2.4, .28, 1.4), '#8B5E3C', 0, .14, 0); pose(T3, g, new T3.BoxGeometry(2.2, .06, 1.2), '#4A2E1C', 0, .29, 0); for (let i = 0; i < 15; i++) { const x = -.9 + i % 5 * .45, z = -.4 + Math.floor(i / 5) * .4; pose(T3, g, new T3.ConeGeometry(.13, .34, 6), '#4C9A3F', x, .48, z); pose(T3, g, new T3.SphereGeometry(.08, 8, 6), ['#E23B2E', '#F77F00', '#FFB81C'][i % 3], x + .08, .42, z + .07); } return g; },
        feucamp(T3) { const g = new T3.Group(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; pose(T3, g, new T3.DodecahedronGeometry(.15), '#8C9399', Math.cos(a) * .55, .08, Math.sin(a) * .55); } [0, 1, 2].forEach(i => pose(T3, g, new T3.CylinderGeometry(.06, .06, .8, 7), '#6B4423', 0, .16, 0, [Math.PI / 2, 0, i * 1.05])); [[.24, .7, '#F77F00'], [.16, .52, '#FFB81C'], [.08, .3, '#FFF3C9']].forEach(([r, h, c]) => pose(T3, g, new T3.ConeGeometry(r, h, 8), c, 0, .2 + h / 2, 0, [0, 0, 0], { emissive: c, emissiveIntensity: .9 })); [-1.2, 1.2].forEach(x => pose(T3, g, new T3.CylinderGeometry(.18, .18, 1.2, 9), '#8B5E3C', x, .18, 0, [Math.PI / 2, 0, 0])); return g; },
        dome(T3) { const g = new T3.Group(); pose(T3, g, new T3.CylinderGeometry(2.6, 2.9, .7, 24), '#DCE3EA', 0, 1, 0); pose(T3, g, new T3.SphereGeometry(2.5, 28, 14, 0, 6.3, 0, 1.6), '#F4F7FB', 0, 1.3, 0, [0, 0, 0], { roughness: .35 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; pose(T3, g, new T3.SphereGeometry(.32, 12, 8), '#4BB4FF', Math.sin(a) * 2.2, 2.3, Math.cos(a) * 2.2, [0, 0, 0], { emissive: '#1767B3', emissiveIntensity: .5 }); } [0, 1, 2, 3].forEach(i => { const a = i * 1.57 + .8; pose(T3, g, new T3.CylinderGeometry(.13, .2, 1, 8), '#8C9399', Math.sin(a) * 2, .4, Math.cos(a) * 2); }); pose(T3, g, new T3.CylinderGeometry(.04, .04, 1.4, 6), '#8C9399', 0, 4.4, 0); pose(T3, g, new T3.SphereGeometry(.16, 10, 8), '#E23B2E', 0, 5.1, 0, [0, 0, 0], { emissive: '#E23B2E', emissiveIntensity: .7 }); pose(T3, g, new T3.BoxGeometry(1.1, 1.7, .3), '#FFB81C', 0, 1.2, 2.65); return g; },
        cabane(T3) { const g = new T3.Group(); pose(T3, g, new T3.CylinderGeometry(.55, .8, 3.2, 10), '#6B4423', 0, 1.6, 0); pose(T3, g, new T3.CylinderGeometry(2.2, 2.2, .18, 16), '#A97B52', 0, 3.1, 0); pose(T3, g, new T3.BoxGeometry(2.4, 1.7, 2.2), '#C98F55', 0, 4.05, 0); pose(T3, g, new T3.ConeGeometry(2.2, 1.3, 4), '#E23B2E', 0, 5.5, 0, [0, .785, 0]); pose(T3, g, new T3.BoxGeometry(.7, 1.2, .1), '#5B3A20', -.5, 3.8, 1.12); pose(T3, g, new T3.BoxGeometry(.6, .6, .1), '#8FD8F2', .55, 4.2, 1.12); [[1.9, 4.3, -1.2], [-2, 4.1, -.9], [0, 6, -1.7], [1.6, 6, -1]].forEach(([x, y, z]) => pose(T3, g, new T3.IcosahedronGeometry(1.25, 1), '#5AA84A', x, y, z)); for (let i = 0; i < 8; i++) pose(T3, g, new T3.BoxGeometry(.6, .06, .08), '#F2D6A2', -.5, .3 + i * .38, 1.9 - i * .06); return g; },
        coussin(T3) { const g = new T3.Group(); pose(T3, g, new T3.SphereGeometry(.45, 16, 10), '#8A5BD6', 0, .26, 0).scale.set(1, .6, 1); return g; }
    });

    // ───────── LE QUARTIER ─────────
    // Chaque ami a une passion : elle décide de sa maison et de ce qu'on y fait
    const PASSIONS = [
        { ic: '🎸', mur: '#5B3A7A', sol: '#8C6A4F', nom: ['Jouer ensemble', 'Jam together', 'Tocar juntos', 'Zusammen spielen'], fx: { e: 8, b: { inspi: 22, moral: 8 }, talent: 'composition' }, geste: 'vague', o: [['batterie', { h: 1.25, x: -2.9, z: -2, ry: 30, act: 'jouer_batterie', ic: '🥁' }], ['piano', { h: 1.25, x: -.6, z: -2.3, act: 'jouer_piano', ic: '🎹' }], ['guitareelec', { h: 1.1, x: 1.2, z: -2.8, ry: -15, act: 'jouer_guitare', ic: '🎸' }], ['enceinte', { h: 1.2, x: -3.9, z: -2.7 }], ['enceinte', { h: .9, x: 2, z: -2.8 }], ['micromain', { h: 1.5, x: .4, z: -1 }]] },
        { ic: '🎮', mur: '#24386E', sol: '#5A4A7A', nom: ['Faire une partie', 'Play a game', 'Jogar uma partida', 'Eine Runde zocken'], fx: { e: 4, b: { moral: 20, social: 10 } }, geste: 'fete', o: [['borne', { h: 1.9, x: -3.6, z: -2.6, act: 'arcade', ic: '🕹️' }], ['borne', { h: 1.9, x: -2.5, z: -2.6 }], ['flechettes', { h: .8, x: -.9, y: 1.4, z: -3.1, ry: 90, haut: 1.9, act: 'flechettes', ic: '🎯' }], ['pingpong', { l: 2.3, x: -2.2, z: .3, ry: -8, act: 'pingpong', ic: '🏓' }], ['ordinateur', { l: .5, x: .9, y: .66, z: -2.7 }], ['meubles/table_medium', { k: .65, x: .9, z: -2.7 }]] },
        { ic: '🍳', mur: '#F6D9A0', sol: '#C79A6B', nom: ['Cuisiner ensemble', 'Cook together', 'Cozinhar juntos', 'Zusammen kochen'], fx: { e: 5, b: { faim: 45, moral: 10, social: 8 } }, geste: 'platines', o: [['cuisiniere', { h: .95, x: -3.4, z: -2.8 }], ['evier', { h: 1, x: -2.5, z: -2.8 }], ['meubles/cabinet_medium', { k: .65, x: -1.4, z: -2.8 }], ['gateau', { h: .4, x: -1.6, y: .66, z: -2.8 }], ['pizza', { l: .42, x: -1.1, y: .66, z: -2.7 }], ['machinecafe', { h: .45, x: -.5, y: .66, z: -2.8, act: 'boisson', ic: '🥤' }], ['meubles/cabinet_medium', { k: .65, x: -.1, z: -2.8 }], ['meubles/table_medium', { k: .65, x: -2.2, z: .2 }], ['ramen', { l: .3, x: -2.4, y: .66, z: .2 }], ['sushi', { l: .3, x: -1.9, y: .66, z: .2 }]] },
        { ic: '🏋️', mur: '#3C6E8F', sol: '#4A4F57', nom: ['S’entraîner ensemble', 'Work out together', 'Treinar juntos', 'Zusammen trainieren'], fx: { e: 14, b: { forme: 38, moral: 6 } }, geste: 'halteres', o: [['tapis', { h: 1.4, x: -3.5, z: -2.2, act: 'courir', ic: '🏃' }], ['velofixe', { h: 1.35, x: -2, z: -2.2 }], ['halteres', { l: .5, x: -.6, z: -1.8, act: 'muscu', ic: '💪' }], ['kettlebell', { h: .3, x: .2, z: -2.6 }], ['tapisgym', { h: .012, x: -2.4, y: .02, z: .5 }], ['panier', { h: 2.9, x: 1.3, z: -2.6, act: 'sport', ic: '🏀' }], ['ballonplage', { h: .6, x: -3.9, z: .4 }]] },
        { ic: '🎨', mur: '#F2E6D8', sol: '#D8B48C', nom: ['Peindre ensemble', 'Paint together', 'Pintar juntos', 'Zusammen malen'], fx: { e: 4, b: { inspi: 34, moral: 8 } }, geste: 'platines', o: [['chevalet', { h: 1.7, x: -3.2, z: -1.8, ry: 25 }], ['chevalet', { h: 1.6, x: -1.7, z: -2.4, ry: 5 }], ['chevalet', { h: 1.5, x: -.3, z: -2.2, ry: -20 }], ['meubles/pictureframe_large_A', { k: .65, x: 1.2, y: 1.7, z: -3.15 }], ['meubles/pictureframe_large_B', { k: .65, x: -2.4, y: 2, z: -3.15 }], ['statue', { h: 1.5, x: -3.9, z: .6, ry: 60 }], ['plante', { h: 1.2, x: 1.6, z: -2.7 }]] },
        { ic: '✈️', mur: '#8FC7D8', sol: '#B98B60', nom: ['Raconter ses voyages', 'Swap travel stories', 'Contar viagens', 'Reisegeschichten'], fx: { e: 2, b: { inspi: 24, social: 16 } }, geste: 'fete', o: [['surf', { h: 2, x: -3.8, z: -2.7, ry: 20 }], ['eiffel', { h: 1.3, x: -2.5, y: .66, z: -2.7 }], ['pagode', { h: 1.1, x: -1.6, y: .66, z: -2.7 }], ['liberte', { h: 1.3, x: -.8, y: .66, z: -2.7 }], ['meubles/cabinet_medium', { k: .65, x: -2.3, z: -2.75 }], ['meubles/cabinet_medium', { k: .65, x: -.95, z: -2.75 }], ['sacados', { h: .55, x: .5, z: -2.6 }], ['avion', { l: 1.6, x: -1.6, y: 2.4, z: -2, ry: 60 }], ['hamac', { h: 1.2, x: -2.6, z: .3, ry: 10, act: 'repos', ic: '💤' }]] },
        { ic: '🐾', mur: '#CFE6C2', sol: '#C79A6B', nom: ['Jouer avec les animaux', 'Play with the pets', 'Brincar com os bichos', 'Mit den Tieren spielen'], fx: { e: 4, b: { moral: 28, social: 6 } }, geste: 'fete', betes: [['husky', .6, -2.2, .4], ['chat', .34, -.8, -1.4], ['lapin2', .3, .4, -1.8]], o: [['aquarium', { l: 1.4, x: -3, y: .65, z: -2.8 }], ['meubles/cabinet_medium', { k: .65, x: -3, z: -2.8 }], ['perroquet', { h: .55, x: -1.2, y: .95, z: -2.8 }], ['meubles/cabinet_small_decorated', { k: .65, x: -1.2, z: -2.8 }], ['canardbain', { h: .25, x: .6, z: -2.4 }], ['coussin', { h: .45, x: -3.6, z: .5 }], ['plante', { h: 1.3, x: 1.4, z: -2.8 }]] },
        { ic: '💃', mur: '#E2457A', sol: '#3A2A55', nom: ['Inventer une chorégraphie', 'Make up a dance', 'Criar uma coreografia', 'Eine Choreo erfinden'], fx: { e: 10, b: { forme: 14, moral: 14 }, talent: 'danse' }, geste: 'afro', o: [['miroir', { h: 2.2, x: -3, z: -3 }], ['miroir', { h: 2.2, x: -1.9, z: -3 }], ['miroir', { h: 2.2, x: -.8, z: -3 }], ['enceinte', { h: 1.4, x: -4, z: -2.6 }], ['dj', { l: 1.3, x: 1, y: .66, z: -2.6, act: 'dj', ic: '🎧' }], ['meubles/table_medium_long', { k: .55, x: 1, z: -2.6 }], ['ballons', { h: 1.5, x: 2.3, z: -2.7 }]] }
    ];
    const passion = i => PASSIONS[(i * 3 + window.PAYS_ACTIF.id.charCodeAt(1)) % 8];
    // Chaque soir (ou presque), un ami fait la fête chez lui
    const soiree = () => { const l = amis().map((c, i) => i).filter(i => lune(i).ami >= 10); return l.length ? l[jour() % l.length] : -1; };
    const ouvert = i => lune(i).ami >= 10 || lune(i).clash;
    const MAISONS = [['maison', { h: 5 }], ['villa', { h: 4.3 }], ['ville/building_B', { k: 2.7 }], ['maison', { h: 5.6 }], ['ville/building_E', { k: 2.7 }], ['cabane', { h: 6 }], ['maison', { h: 4.7 }], ['villa', { h: 4.6 }]];

    const decors = {
        quartier(g, e, O) {
            const l = [], V = O.V, a = O.arbreDe(e.pays), v = (n, o) => l.push(['ville/' + n, Object.assign({ k: V }, o)]), f = soiree();
            O.sol(g, '#A9C79A', 260, -.42);
            for (let x = -40; x <= 40; x += 8) { v('road_straight', { x, y: -.4, z: -12.6, ry: 90 }); [4, -4.6, -20.6].forEach(z => v('base', { x, y: -.4, z })); }
            [...'GHDFBAECGHD'].forEach((c, i) => v('building_' + c, { x: -40 + i * 8, z: -21, loin: true }));
            v('car_taxi', { x: -12, z: -10.8, ry: 90, va: 5 }); l.push(['velo', { h: 1.1, x: 10, z: -10.8, ry: 90, va: 3 }], ['van', { h: 2.1, x: 20, z: -14.4, ry: -90, va: -5 }], ['glaces', { h: 2.3, x: 2, z: -1, ry: -15, act: 'glace', ic: '🍦' }]);
            MAISONS.forEach(([id, o], i) => {
                const x = -24 + i * 8, c = lune(i), P = passion(i), ok = ouvert(i);
                l.push([id, Object.assign({}, o, { x, z: -5, ry: (i % 3 - 1) * 6, act: 'porte', qui: i, ic: i === f ? '🎉' : ok ? P.ic : '🔔', haut: 3.1, vx: x, vz: -1.2 })]);
                O.enseigne(g, c.n, ['#E23B2E', '#1767B3', '#12804F', '#8A5BD6', '#C2185B', '#F77F00', '#17808A', '#7A4A21'][i], x + 1.9, 1.15, -1.75, 1.7);
                const pied = new O.THREE.Mesh(new O.THREE.CylinderGeometry(.05, .05, 1.1, 6), new O.THREE.MeshStandardMaterial({ color: '#6B4423' })); pied.position.set(x + 1.9, .5, -1.8); g.add(pied);
                l.push(['fleur', { h: .6, x: x - 1.8, z: -2.1 }], [i % 2 ? a[0] : 'arbres', { h: 4.4 + i % 3 * .6, x: x + 4, z: -8.4, ry: i * 70 }]);
                if (i === f) l.push(['ballons', { h: 1.7, x: x - 1.3, y: .4, z: -2 }], ['ballons', { h: 1.7, x: x + 1, y: .5, z: -2.2 }]);
            });
            for (let x = -24; x <= 24; x += 16) v('streetlight', { x, z: -7.6 }); [-12.4, 11.6].forEach(x => v('bench', { x, z: .4 })); guirlande(O.THREE, g, -30, 30, 4.4, -1.5);
            return O.dehors([0, 2.2, -1], { objets: l, limites: [-28, 34, -.9, 3.5], vue: { cible: [0, 2.3, -1], dist: 10, haut: 2.2, angle: 4, pan: 33, suit: 1 } });
        },
        chez(g, e, O) {
            const i = S().chez || 0, P = passion(i), M = O.M, f = (id, o) => ['meubles/' + id, Object.assign({ k: M }, o)], fete = i === soiree();
            O.piece(g, 9.4, 6.4, 3.2, P.mur, P.sol); fenetre(O.THREE, g, ['jardin', 'ville', 'mer', 'neige'][i % 4], 3.2, 1.9, -3.17, 1.7, 1.1);
            const l = [...P.o.map(([id, o]) => [id, Object.assign({}, o)]), f('rug_rectangle_stripes_A', { x: .6, z: .5, act: 'passion', ic: P.ic, haut: 1.5, vx: 0, vz: .9 }), ['canape', { l: 1.9, x: 3.6, z: -.6, ry: -75, act: 'repos', ic: '🛋️' }], f('table_low', { x: 2.4, z: -.1 }), ['plante', { h: 1.2, x: 4.3, z: -2.7 }], ['lampe', { h: 1.7, x: 2.6, z: -2.8 }], ['portemanteau', { h: 1.8, x: -4.2, z: 1.9, act: 'quartier', ic: '🚪' }]];
            if (fete) l.push(['ballons', { h: 1.7, x: -4, z: -1 }], ['ballons', { h: 1.7, x: 4.2, z: 1.8 }], ['gateau', { h: .4, x: 2.4, y: .33, z: -.1 }]);
            return O.dedans(9.4, { dist: 7.4, haut: 3.1, angle: 13 }, { objets: l, ciel: P.mur, lumieres: fete ? [['#FF3FA4', 12, -2.6, 2.7, 0], ['#36D6FF', 12, 2.6, 2.7, 0]] : [['#FFE2B0', 7, 0, 2.7, 0]] });
        },
        jardin(g, e, O) {
            const l = [], s = S(), a = O.arbreDe(e.pays), eu = id => (s.jardin || []).includes(id);
            O.sol(g, '#93C572', 260, -.02); const allee = O.sol(g, '#E9D9B4', 2.2, .005, 9); allee.position.z = -1.5;
            const bois = new O.THREE.MeshStandardMaterial({ color: '#F4EFE4', roughness: 1 }), n = 60, piquets = new O.THREE.InstancedMesh(new O.THREE.BoxGeometry(.16, .9, .05), bois, n), m = new O.THREE.Matrix4();
            for (let i = 0; i < n; i++) { m.setPosition(-14 + i * .48, .45, -8); piquets.setMatrixAt(i, m); } g.add(piquets); [.3, .65].forEach(y => { const b = new O.THREE.Mesh(new O.THREE.BoxGeometry(28.6, .07, .04), bois); b.position.set(0, y, -8.05); g.add(b); });
            const [id, o] = window.Style.facade(e.maison); l.push([id, Object.assign({}, o, { x: 0, z: -11.5, ry: 0, act: 'maison', ic: '🏠', haut: 3.2, vx: 0, vz: -3 })]);
            [[-12, -10], [12, -10], [-9.5, -5.5], [9.8, -5.5], [-15, -14], [15, -15], [6, -16], [-6, -16]].forEach(([x, z], i) => l.push([i % 2 ? a[0] : 'arbres', { h: 4.6 + i % 3 * .8, x, z, ry: i * 63 }]));
            [[-2, -2.6], [2, -2.6], [-2.2, -6.8], [2.2, -6.8]].forEach(([x, z]) => l.push(['fleur', { h: .6, x, z }]));
            window.Style.JARDIN.forEach(j => { if (eu(j.id)) l.push([j.m || j.id, Object.assign({}, j.pose)]); });
            if (!(s.jardin || []).length) l.push(['transat', { p: 1.8, x: -3, z: -1.5, ry: 20, act: 'repos', ic: '💤' }]);
            l.push(['boite', { h: 1.1, x: 3.9, z: 1.5, ry: -30, act: 'amenager', ic: '🛒' }]); guirlande(O.THREE, g, -9, 9, 3.4, -7);
            return O.dehors([0, 1.9, -1.4], { objets: l, limites: [-13, 13, -4.4, 3.5], vue: { cible: [0, 1.9, -1.6], dist: 10.4, haut: 3.4, angle: 4, pan: 12, suit: .9 } });
        }
    };

    // ───────── LES FÊTES DU CENTRE-VILLE : une par jour de la semaine ─────────
    const FX = -10.4; // le milieu de la fête, sur le grand trottoir
    const FETES = [
        { ic: '🎸', nom: ['Festival de musique', 'Music festival', 'Festival de música', 'Musikfestival'], fx: { e: 16, b: { moral: 16, inspi: 12 }, talent: 'scene' }, o: [['petitescene', { l: 5.2, x: FX, z: -.9 }], ['batterie', { h: 1.1, x: FX, y: .5, z: -1.2 }], ['enceinte', { h: 1.7, x: FX - 3, z: -.4 }], ['enceinte', { h: 1.7, x: FX + 3, z: -.4 }]], danse: [[FX - 1, .1], [FX + 1.1, .1]] },
        { ic: '🍜', nom: ['Marché du monde', 'World food market', 'Feira do mundo', 'Weltmarkt'], fx: { e: 6, prix: 3000, b: { faim: 45, social: 14, moral: 8 } }, o: [['etal', { l: 3.6, x: FX - 2.6, z: -.3 }], ['stand', { h: 2.4, x: FX + 1, z: -.4 }], ['foodtruck', { h: 2.7, x: FX + 4.2, z: -.3, ry: -15 }], ['chariot', { h: 2, x: FX - 5.4, z: 0, ry: 20 }]] },
        { ic: '👗', nom: ['Défilé de mode', 'Fashion show', 'Desfile de moda', 'Modenschau'], fx: { e: 12, b: { moral: 14, inspi: 14 } }, tapis: '#E2457A', o: [['projecteur', { h: 1.7, x: FX - 3.2, z: -.5, ry: 30 }], ['projecteur', { h: 1.7, x: FX + 3.2, z: -.5, ry: -30 }], ['miroir', { h: 2, x: FX, z: -1 }], ['camera', { h: 1.3, x: FX + 2, z: 1.2, ry: -120 }]], danse: [[FX - .8, -.2], [FX + .8, .2]] },
        { ic: '🎭', nom: ['Carnaval', 'Carnival', 'Carnaval', 'Karneval'], fx: { e: 14, b: { moral: 26, social: 10 }, talent: 'danse' }, o: [['ballons', { h: 2.1, x: FX - 2.8, y: .3, z: -.6 }], ['ballons', { h: 2.1, x: FX + 2.8, y: .3, z: -.6 }], ['ballons', { h: 1.7, x: FX, y: 1.2, z: -1 }], ['enceinte', { h: 1.3, x: FX + 3.8, z: -.5 }]], danse: [[FX - 2, 0], [FX - 1, .5], [FX, 0], [FX + 1, .5], [FX + 2, 0]], vif: 1 },
        { ic: '🎡', nom: ['Fête foraine', 'Funfair', 'Parque de diversões', 'Jahrmarkt'], fx: { e: 8, prix: 2000, b: { moral: 28 } }, o: [['trampoline', { h: .9, x: FX - 2.4, z: 0 }], ['toboggan', { h: 2.4, x: FX + .6, z: -.4, ry: 20 }], ['borne', { h: 1.8, x: FX + 3, z: -.4 }], ['glaces', { h: 2.2, x: FX + 5, z: -.2, ry: -20 }], ['roue', { h: 17, x: FX - 2, z: -21, loin: true }]] },
        { ic: '🏀', nom: ['Tournoi de rue', 'Street tournament', 'Torneio de rua', 'Straßenturnier'], fx: { e: 16, b: { forme: 34, moral: 12 } }, o: [['panier', { h: 3, x: FX, z: -.7 }], ['ballon', { h: .26, x: FX + .8, z: .7 }], ['but', { h: 1.7, x: FX + 3.6, z: -.4, ry: -10 }], ['trophee', { h: .7, x: FX - 2, z: -.3 }]], danse: [[FX - .8, .3], [FX + 1.4, .1]] },
        { ic: '🎬', nom: ['Avant-première', 'Movie premiere', 'Pré-estreia', 'Filmpremiere'], fx: { e: 8, b: { moral: 16, social: 12 } }, tapis: '#C21F2B', o: [['limousine', { h: 1.5, x: FX - 3.4, z: -.4, ry: 90 }], ['projecteur', { h: 1.8, x: FX + 1.4, z: -.8, ry: 10 }], ['projecteur', { h: 1.8, x: FX + 3.6, z: -.6, ry: -20 }], ['camera', { h: 1.4, x: FX + 2.6, z: 1.3, ry: -160 }]] }
    ];
    const fete = () => FETES[jour() % 7];
    function ajouter(m, d, g, e, O) {
        if (m === 'rue') {
            d.objets.push(['maison', { h: 4.4, x: 10.6, z: -6, ry: -14, act: 'quartier', ic: '🏘️', haut: 3, vx: 6, vz: -1 }]); guirlande(O.THREE, g, -12, 14, 4.6, -7);
            window.Style.dansLaRue(d, e); return null;
        }
        if (m === 'maison') return window.Style.dansLaMaison(d, g, e, O), null;
        if (m === 'ville') {
            const F = fete(); d.objets.push(...F.o.map(([id, o]) => [id, Object.assign({}, o)]), ['ville/base', { k: .02, x: FX, y: -.02, z: .6, act: 'fete', ic: F.ic, haut: 2.4, vx: FX, vz: 1.2 }], ['plante', { h: 1.1, x: -6.9, z: -.7 }], ['plante', { h: 1.1, x: 1.4, z: -.8 }], ['plante', { h: 1.1, x: 8, z: -.7 }], ['plante', { h: 1.1, x: 14.4, z: -.7 }], ['fleur', { h: .6, x: 10.9, z: -.7 }], ['fleur', { h: .6, x: 16.6, z: -.7 }], ['montgolfiere', { h: 6, x: 6, y: 17, z: -34, va: .5, bord: 30, loin: true }]);
            guirlande(O.THREE, g, -31, 31, 5.3, -.9); O.enseigne(g, L(...F.nom), '#10242B', FX, 3.75, -1.1, 5);
            if (F.tapis) { const t = O.sol(g, F.tapis, 7, .012, 1.5); t.position.set(FX, .012, .2); }
            return { foule(l, arc) { arc(l, FX, 0, 13, 2.5); (F.danse || []).forEach(([x, z], i) => l.push({ x, z, ry: 0, mode: 'danse', clip: 'applaudit', fixe: 1, haut: F.vif ? ['#FFB81C', '#E2457A', '#36D6FF', '#8A5BD6', '#34C98A'][i % 5] : undefined })); } };
        }
        if (m === 'gala') return { foule: Showbiz.foule };
        if (m === 'chez' && (S().chez || 0) === soiree()) return { foule(l) { [[-2.6, .9], [-1.5, 1.7], [-.4, .5], [.6, 1.8], [1.5, .7], [-3.3, 1.5], [2.3, 1.7], [-1, -1], [1.1, -1.1]].forEach(([x, z]) => l.push({ x, z, ry: Math.random() * 6, mode: 'danse', clip: 'applaudit' })); } };
        if (m === 'jardin' && S().gardenParty === jour()) return { foule(l) { for (let i = 0; i < 16; i++) l.push({ x: -5 + i % 8 * 1.4, z: .6 + Math.floor(i / 8) * 1.3 + Math.random() * .4, ry: Math.random() * 6, mode: 'danse', clip: 'applaudit' }); } };
        return null;
    }
    // Des fanions entre les lampadaires
    function guirlande(T3, g, x0, x1, y, z) {
        const n = Math.round((x1 - x0) / .62), t = new T3.Shape([new T3.Vector2(-.17, 0), new T3.Vector2(.17, 0), new T3.Vector2(0, -.36)]), m = new T3.InstancedMesh(new T3.ShapeGeometry(t), new T3.MeshBasicMaterial({ side: T3.DoubleSide, toneMapped: true }), n), M = new T3.Matrix4(), c = new T3.Color();
        for (let i = 0; i < n; i++) { const x = x0 + i * .62, k = (((x - x0) % 7) / 7) * 2 - 1; M.setPosition(x, y - (1 - k * k) * .55, z); m.setMatrixAt(i, M); m.setColorAt(i, c.set(['#E23B2E', '#FFB81C', '#12804F', '#1767B3', '#E2457A'][i % 5])); }
        g.add(m);
    }
    // Une fenêtre et ce qu'on y voit, peint à la main
    function fenetre(T3, g, vue, x, y, z, l, h, cote) {
        const c = document.createElement('canvas'), W = 256, H = 170, q = c.getContext('2d'); c.width = W; c.height = H;
        const D = (a, b) => { const d = q.createLinearGradient(0, 0, 0, H); d.addColorStop(0, a); d.addColorStop(1, b); q.fillStyle = d; q.fillRect(0, 0, W, H); }, R = (col, ...a) => { q.fillStyle = col; q.fillRect(...a); }, C = (col, cx, cy, r) => { q.fillStyle = col; q.beginPath(); q.arc(cx, cy, r, 0, 7); q.fill(); }, tri = (col, ...p) => { q.fillStyle = col; q.beginPath(); q.moveTo(p[0], p[1]); q.lineTo(p[2], p[3]); q.lineTo(p[4], p[5]); q.fill(); };
        if (vue === 'mer') { D('#8FD8F2', '#DDF3FA'); C('#FFE27A', 200, 38, 18); R('#2F9CC4', 0, 86, W, 50); R('#F2DDA4', 0, 132, W, 40); tri('#fff', 80, 52, 80, 88, 108, 88); R('#7A4A21', 66, 88, 50, 7); }
        else if (vue === 'neige') { D('#A9CBEA', '#EAF3FB'); tri('#6F87A6', -20, 170, 70, 30, 160, 170); tri('#fff', 48, 64, 70, 30, 92, 64); tri('#8CA3BF', 90, 170, 185, 48, 280, 170); tri('#fff', 164, 75, 185, 48, 206, 75); R('#fff', 0, 138, W, 40); for (let i = 0; i < 40; i++) C('#fff', i * 53 % W, i * 37 % H, 2); }
        else if (vue === 'espace') { D('#070B24', '#1B1748'); for (let i = 0; i < 70; i++) C('#fff', i * 61 % W, i * 43 % H, i % 5 ? .9 : 1.8); C('#3F8FD0', 184, 104, 46); C('#58B368', 172, 92, 18); C('#58B368', 200, 120, 14); C('#E9E4D8', 50, 44, 15); }
        else if (vue === 'foret') { D('#BFE3C4', '#F0F7DE'); [0, 1, 2].forEach(k => { for (let i = 0; i < 9; i++) tri(['#7DB08A', '#4F9160', '#2F6E46'][k], i * 34 - 20 + k * 11, 180, i * 34 + k * 11, 60 + k * 28, i * 34 + 20 + k * 11, 180); }); }
        else if (vue === 'ville') { D('#F7B98B', '#FDE6C4'); for (let i = 0; i < 9; i++) { const b = 50 + i * 47 % 70; R(['#5C6E8C', '#44546F', '#7D8CA6'][i % 3], i * 30 - 4, H - b, 28, b); for (let j = 0; j < 6; j++) R('#FFE27A', i * 30 + 2 + j % 2 * 11, H - b + 8 + (j >> 1) * 16, 6, 8); } }
        else { D('#BFE3F2', '#E9F7EC'); R('#8CC56E', 0, 110, W, 60); C('#4F9A46', 50, 86, 34); R('#6B4423', 46, 108, 9, 26); C('#5DAE52', 196, 92, 28); R('#6B4423', 192, 112, 8, 22);[30, 90, 130, 170, 230].forEach((a, i) => C(['#E2457A', '#FFB81C', '#fff'][i % 3], a, 146 + i % 2 * 8, 5)); }
        q.strokeStyle = '#F7F3EA'; q.lineWidth = 12; q.strokeRect(5, 5, W - 10, H - 10); q.lineWidth = 6; q.beginPath(); q.moveTo(W / 2, 0); q.lineTo(W / 2, H); q.moveTo(0, H / 2); q.lineTo(W, H / 2); q.stroke();
        const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; const m = new T3.Mesh(new T3.PlaneGeometry(l, h), new T3.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); if (cote) m.rotation.y = Math.PI / 2; g.add(m);
    }
    const cle = m => { const s = Sim.etat(); return m === 'ville' ? 'v' + jour() % 7 : m === 'quartier' ? 'q' + soiree() + amis().map((c, i) => ouvert(i) ? 1 : 0).join('') : m === 'chez' ? 'c' + s.chez + (s.chez === soiree()) : m === 'jardin' ? (s.jardin || []).join() + (s.gardenParty === jour()) + s.residence : m === 'maison' || m === 'rue' ? window.Style.cle() : ''; };

    // ───────── CE QU'ON FAIT DANS CES LIEUX ─────────
    const visite = i => { S().chez = i; const c = lune(i); if (c.visiteJ !== jour()) { c.visiteJ = jour(); c.semaine = jour(); c.ami = Math.min(100, c.ami + 6); S().visites = (S().visites || 0) + 1; S().visitesJ = jour(); setTimeout(() => Monde.flotte(Stage3D.acteur('g' + i) || Stage3D.moi(), '💛 +6'), 1600); if (i === soiree()) Buzz.presse('soiree', c.n); } sauver(); Monde.aller('chez'); };
    // Aller chez un ami, d'où qu'on soit
    function chez(i) {
        const c = lune(i); if (!c) return;
        if (!ouvert(i)) return notify(`🔔 ${L('Vous ne vous connaissez pas encore assez.', 'You don’t know each other well enough yet.', 'Vocês ainda não se conhecem bem.', 'Ihr kennt euch noch nicht gut genug.')} 💛 ${Math.floor(c.ami)}/10`);
        visite(i);
    }
    Object.assign(Monde.TOUCHE, {
        quartier: () => Monde.aller('quartier'), jardin: () => Monde.aller('jardin'), amenager: () => window.Style.ouvrir('jardin'),
        porte: Monde.seul(async r => { await Stage3D.marcher(r.x, r.z, .2); chez(r.qui); }),
        passion: r => { const i = S().chez, P = passion(i), c = lune(i); Monde.roue(r, [{ ic: P.ic, nom: L(...P.nom), c: c.passionJ === jour() ? '☀️' : `−${P.fx.e}⚡`, off: c.passionJ === jour(), fn: Monde.seul(async () => {
            const a = await Monde.approcher('g' + i); if (!Monde.faire(P.fx)) return Monde.lacher(a);
            c.passionJ = jour(); c.ami = Math.min(100, c.ami + 10); const m = Stage3D.moi(); m.style = a.style = P.geste === 'platines' || P.geste === 'halteres' ? null : P.geste;
            if (m.style) { Stage3D.danser(m, 4); Stage3D.danser(a, 4); } else { Stage3D.geste(m, P.geste, 4); Stage3D.geste(a, P.geste, 4); }
            for (let k = 0; k < 4; k++) { Monde.bulle(k % 2 ? m : a, k === 3 ? '😄' : P.ic, 900); await new Promise(ok => setTimeout(ok, 1000)); }
            m.style = a.style = null; Monde.flotte(a, '💛 +10'); sauver(); Monde.lacher(a);
        }) }]); },
        fete: r => { const F = fete(), s = S(), fait = s.feteJ === jour(); Monde.bulle(Stage3D.moi(), F.ic, 1400); Monde.roue(r, [
            { ic: F.ic, nom: L('Participer', 'Join in', 'Participar', 'Mitmachen'), c: fait ? '☀️' : `−${F.fx.e}⚡`, off: fait, fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .2); const f = Math.round(12 + game.player.fans * .004); if (!Monde.faire(Object.assign({ buzz: 4, fans: f, xp: 20 }, F.fx))) return; s.feteJ = jour(); s.fetes = (s.fetes || 0) + 1; const m = Stage3D.moi(); m.angle = 0; Stage3D.danser(m, 5); Foule.ambiance(5, 7); triggerConfetti(); await new Promise(ok => setTimeout(ok, 4200)); addNews(`${F.ic} ${L(...F.nom)} : ⭐ +${f}`, 'success'); sauver(); }) },
            { ic: '👀', nom: L('Regarder', 'Watch', 'Assistir', 'Ansehen'), c: '−4⚡', fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .2); if (!Monde.faire({ e: 4, h: .5, b: { inspi: 8, moral: 6 } })) return; const m = Stage3D.moi(); m.angle = Math.PI; Foule.ambiance(3, 6); await new Promise(ok => setTimeout(ok, 2600)); }) }]); },
        piscine: Monde.simple([{ ic: '🏊', nom: ['Nager', 'Swim', 'Nadar', 'Baden'], h: 1, e: 8, b: { forme: 22, moral: 14 } }]),
        feu: Monde.simple([{ ic: '🔥', nom: ['Veillée', 'Campfire', 'Fogueira', 'Lagerfeuer'], h: 1, e: 2, b: { moral: 18, inspi: 14, social: 6 } }]),
        potager: r => { const s = S(), pret = s.recolte !== jour(); Monde.roue(r, [{ ic: '🥕', nom: L('Récolter', 'Harvest', 'Colher', 'Ernten'), c: pret ? '🍽️ +25' : '☀️', off: !pret, fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .2); s.recolte = jour(); Monde.faire({ b: { faim: 25, moral: 6 } }); Monde.bulle(Stage3D.moi(), au(['🥕', '🍅', '🌽']), 1400); }) }]); },
        gardenparty: r => { const s = S(), fait = s.gardenParty === jour(); Monde.roue(r, [{ ic: '🎉', nom: L('Fête au jardin', 'Garden party', 'Festa no jardim', 'Gartenparty'), c: fait ? '☀️' : `−12⚡ ${Monde.prix(20000)}`, off: fait, fn: () => { if (!Monde.faire({ e: 12, prix: 20000, buzz: 6, fans: Math.round(10 + game.player.fans * .003), b: { social: 30, moral: 20 } })) return; s.gardenParty = jour(); amis().forEach(c => { if (c.ami >= 20) c.ami = Math.min(100, c.ami + 3); }); triggerConfetti(); sauver(); Monde.aller('jardin'); } }, { ic: '🎤', nom: L('Chanter', 'Sing', 'Cantar', 'Singen'), c: '−6⚡', fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .2); if (!Monde.faire({ e: 6, b: { inspi: 10, moral: 6 } })) return; const m = Stage3D.moi(); m.angle = 0; Stage3D.geste(m, 'micro', 3); Foule.ambiance(3, 9); await new Promise(ok => setTimeout(ok, 2800)); }) }]); }
    });
    // Qui on croise dans ces lieux
    function gens(lieu, l, spec, icone) {
        if (lieu !== 'chez') return;
        const s = S(), i = s.chez, P = passion(i);
        if (!l.some(x => x.id === 'g' + i)) l.push({ id: 'g' + i, spec: spec(i), x: 1, z: .4, ry: -15, act: 'gens', ic: icone(lune(i)) });

        (P.betes || []).forEach(([m, h, x, z], k) => l.push({ id: 'bete' + k, spec: { m, animal: true, h }, x, z, ry: 40 * k, ronde: [x - 1, x + 1.2] }));
    }
    // La fête du jour, annoncée à l'arrivée en ville
    function annoncer(l) { const s = S(); if (l === 'jardin') s.jardinJ = jour(); if (l === 'ville' && s.annonce !== jour() && s.tuto === 'fini') { s.annonce = jour(); const F = fete(); setTimeout(() => notify(`${F.ic} ${L('Aujourd’hui en ville :', 'Today in town:', 'Hoje na cidade:', 'Heute in der Stadt:')} ${L(...F.nom)}`), 900); } }
    async function versFete() { Monde.aller('ville'); await Stage3D.pret(); const r = Stage3D.reperes().find(x => x.act === 'fete'); if (r) await Stage3D.marcher(r.x, r.z, .3); }

    window.Decor = { decors, ajouter, cle, chez, soiree, ouvert, passion, fete, versFete, gens, annoncer, fenetre };
})();
