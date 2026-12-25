/**
 * STARLIFE — Style : vêtements, accessoires, résidences, décoration, jardin
 * Tout ce qui se collectionne, et les trois façons de le débloquer : argent du jeu, pièces (ou vidéos), packs.
 * Prix « c » : un nombre = argent du jeu ; { p: n } = pièces, ou des vidéos à la place ; { k: 'pack_…' } = pack Google Play.
 */
(function () {
    'use strict';
    const L = (...a) => window.T(a), S = () => Sim.etat(), J = () => game.player, FAITS = window.MODELES_FAITS;

    // ───────── DÉBLOQUER ─────────
    const acquis = () => S().acquis = S().acquis || [];
    const a = x => !x.c || acquis().includes(x.id) || (x.c.k && Monet.possede(x.c.k)) || (x.monde && Monet.possede('pack_monde'));
    const etiquette = x => a(x) ? '' : typeof x.c === 'number' ? Monde.prix(x.c) : x.c.p ? Boutique.tarif(x.id, x.c.p) : '💎 Pack';
    function debloquer(x, suite, retour) {
        if (a(x)) return suite();
        const pris = () => { acquis().push(x.id); S().besoins.moral = Math.min(100, S().besoins.moral + 6); triggerConfetti(); sauver(); updateUI(); suite(); };
        if (x.c.k) return Monet.fiche(x.c.k);
        if (typeof x.c === 'number') { const n = convertPrice(x.c); if (J().cash < n) return Guide.manque('argent', n); J().cash -= n; return pris(); }
        Boutique.payer(x.id, x.c.p, pris, retour);
    }

    // ───────── MOTIFS (dessinés par la carte graphique, voir stage3d.js) ─────────
    const MOTIFS = [{ id: 'uni', n: 0 }, { id: 'm1', n: 1, c: 6000 }, { id: 'm2', n: 2, c: 6000 }, { id: 'm3', n: 3, c: 9000 }, { id: 'm4', n: 4, c: 15000 }, { id: 'm5', n: 5, c: 25000 }, { id: 'm7', n: 7, c: 30000 }, { id: 'm9', n: 9, c: 45000 }, { id: 'm6', n: 6, c: { p: 30 } }, { id: 'm8', n: 8, c: { p: 40 } }, { id: 'm14', n: 14, c: { p: 50 } }, { id: 'm10', n: 10, c: { p: 60 } }, { id: 'm15', n: 15, c: { p: 70 } }, { id: 'm11', n: 11, c: { p: 80 } }, { id: 'm12', n: 12, c: { k: 'pack_mode' } }, { id: 'm13', n: 13, c: { k: 'pack_mode' } }];
    // Pastille d'un motif, pour la garde-robe
    function pastille(n, h, c) {
        const D = { 0: h, 1: `repeating-linear-gradient(0deg,${h} 0 9px,${c} 9px 16px)`, 2: `repeating-linear-gradient(90deg,${h} 0 9px,${c} 9px 16px)`, 3: `radial-gradient(${c} 32%,transparent 34%) 0 0/18px 18px,${h}`, 4: `conic-gradient(${h} 25%,${c} 0 50%,${h} 0 75%,${c} 0) 0 0/24px 24px`, 5: `repeating-linear-gradient(0deg,${c}99 0 5px,transparent 5px 18px),repeating-linear-gradient(90deg,${c}99 0 5px,transparent 5px 18px),${h}`, 6: `radial-gradient(circle at 30% 30%,${c} 18%,transparent 20%) 0 0/26px 22px,radial-gradient(circle at 70% 60%,#0004 22%,transparent 24%) 0 0/30px 28px,${h}`, 7: `linear-gradient(${h},${c})`, 8: `radial-gradient(${c} 18%,transparent 20%) 0 0/22px 22px,radial-gradient(${c} 10%,transparent 12%) 11px 11px/22px 22px,${h}`, 9: `repeating-radial-gradient(circle,${h} 0 6px,${c} 6px 10px,#FFB81C 10px 14px)`, 10: `radial-gradient(#0000 24%,#24140A 26% 44%,#0000 46%) 0 0/20px 18px,${h}`, 11: 'linear-gradient(#E23B2E,#FFB81C,#12804F,#1767B3,#8A5BD6)', 12: `radial-gradient(#fff 12%,transparent 16%) 0 0/9px 9px,${h}`, 13: 'radial-gradient(#fff 6%,transparent 8%) 0 0/17px 15px,linear-gradient(135deg,#1B1748,#8A5BD6,#E2457A)', 14: `repeating-linear-gradient(24deg,#F2F2EA 0 7px,#111418 7px 12px)`, 15: 'linear-gradient(0deg,#FFB81C,#E23B2E 55%,#111418 60%)', 16: `conic-gradient(${c} 25%,#B3202E 0 50%,${h} 0 75%,#111418 0) 0 0/26px 26px`, 17: `linear-gradient(135deg,${c} 25%,transparent 25%) 0 0/16px 16px,linear-gradient(225deg,${c} 25%,transparent 25%) 0 0/16px 16px,${h}`, 18: `repeating-linear-gradient(45deg,${c} 0 2px,transparent 2px 11px),repeating-linear-gradient(-45deg,${c} 0 2px,transparent 2px 11px),${h}`,
            19: `conic-gradient(from 45deg,${c} 25%,${h} 0 50%,#E2457A 0 75%,${h} 0) 0 0/20px 28px`, 20: `radial-gradient(circle at 50% 0,${c} 30%,transparent 32%) 0 0/20px 20px,radial-gradient(circle at 0 50%,${c} 30%,transparent 32%) 0 0/20px 20px,${h}`, 21: `repeating-linear-gradient(0deg,${h} 0 6px,${c} 6px 9px,#17A2A2 9px 13px,#F2F2EA 13px 15px,#F77F00 15px 19px)`, 22: `repeating-radial-gradient(circle at 50% 100%,${h} 0 3px,${c} 3px 5px) 0 0/22px 12px`,
            23: `repeating-linear-gradient(0deg,${h} 0 14px,${c} 14px 16px,${h} 16px 19px,${c} 19px 21px)`, 24: `radial-gradient(ellipse at 50% 60%,#B3202E 12%,${c} 14% 28%,transparent 30%) 0 0/18px 22px,${h}`, 25: `radial-gradient(#FFD23F 14%,${c} 16% 40%,transparent 42%) 0 0/24px 24px,${h}`, 26: `repeating-conic-gradient(from 0deg at 50% 50%,${c} 0 10%,${h} 0 25%) 0 0/20px 20px`, 27: `conic-gradient(from 135deg at 50% 0,${c} 25%,${h} 0) 0 0/18px 16px`, 28: `radial-gradient(#FFB81C 10%,${c} 12% 34%,transparent 36%) 0 0/30px 28px,radial-gradient(#1F8A4F 14%,transparent 16%) 14px 14px/30px 28px,${h}` };
        return `<span class="teinte" style="background:${D[n]}"></span>`;
    }
    // ───────── TENUES COMPLÈTES : corps (femme, homme), haut, bas, chaussures, motif, couleur du motif ─────────
    const E = (id, nom, c, f, m, haut, bas, pied, motif = 0, c2 = '#F2F2EA', porte) => ({ id: 'e_' + id, nom, c, f, m, haut, bas, pied, motif, c2, porte });
    const ENSEMBLES = [
        E('pyjama', ['Pyjama', 'Pyjamas', 'Pijama', 'Schlafanzug'], 9000, 'femme1', 'homme1', '#8FB8E8', '#8FB8E8', '#F6B7C8', 3), E('marin', ['Marin', 'Sailor', 'Marinheiro', 'Matrose'], 18000, 'femme1', 'homme2', '#F2F2EA', '#24355F', '#F2F2EA', 1, '#24355F'),
        E('sport', ['Sportif', 'Athlete', 'Esportista', 'Sportlich'], 28000, 'femme6', 'homme2', '#12804F', '#111418', '#F2F2EA', 2, '#FFB81C'), E('rue', ['Streetwear', 'Streetwear', 'Streetwear', 'Streetwear'], 40000, 'femme5', 'homme6', '#111418', '#4B5B6B', '#E23B2E', 7, '#E23B2E'),
        E('wax', ['Wax', 'Wax print', 'Estampa africana', 'Wax-Print'], 55000, 'femme2', 'homme1', '#1767B3', '#F77F00', '#5B3A20', 9, '#F77F00'), E('aventure', ['Aventure', 'Adventure', 'Aventura', 'Abenteuer'], 65000, 'femme6', 'homme5', '#6B7A3A', '#8B6B45', '#5B3A20', 6, '#3E4A22'),
        E('ska', ['Damier', 'Checkers', 'Xadrez', 'Schachbrett'], 75000, 'femme3', 'homme4', '#F2F2EA', '#111418', '#111418', 4, '#111418'), E('ecosse', ['Écossais', 'Tartan', 'Escocês', 'Karo'], 90000, 'femme4', 'homme3', '#B3202E', '#24355F', '#111418', 5, '#12402A'),
        E('gala', ['Gala', 'Gala', 'Gala', 'Gala'], 220000, 'femme2', 'homme3', '#111418', '#111418', '#111418', 0), E('blanc', ['Tout blanc', 'All white', 'Todo branco', 'Ganz in Weiß'], 160000, 'femme2', 'homme3', '#F7F5EF', '#F7F5EF', '#F7F5EF', 0),
        E('bonbon', ['Bonbon', 'Candy', 'Docinho', 'Bonbon'], { p: 40 }, 'femme4', 'homme2', '#FF9CC2', '#8FD8F2', '#FFE27A', 1, '#FFFFFF'), E('zebre', ['Zèbre', 'Zebra', 'Zebra', 'Zebra'], { p: 60 }, 'femme2', 'homme6', '#F2F2EA', '#111418', '#E23B2E', 14, '#111418'),
        E('felin', ['Félin', 'Wild cat', 'Felino', 'Wildkatze'], { p: 80 }, 'femme5', 'homme6', '#D9A04A', '#111418', '#111418', 10, '#3A200E'), E('flamme', ['Flammes', 'Flames', 'Chamas', 'Flammen'], { p: 90 }, 'femme5', 'homme2', '#111418', '#111418', '#F77F00', 15, '#F77F00'),
        E('arcenciel', ['Arc-en-ciel', 'Rainbow', 'Arco-íris', 'Regenbogen'], { p: 110 }, 'femme2', 'homme1', '#F2F2EA', '#F2F2EA', '#FFB81C', 11), E('constellation', ['Étoilé', 'Starry', 'Estrelado', 'Sternenhimmel'], { p: 120 }, 'femme4', 'homme3', '#1B2A6B', '#111A44', '#FFB81C', 8, '#FFE27A'),
        E('scene', ['Paillettes', 'Sequins', 'Lantejoulas', 'Pailletten'], { k: 'pack_mode' }, 'femme2', 'homme3', '#D6246E', '#7A1140', '#F2C94C', 12, '#FFFFFF', ['etoiles']), E('neon', ['Néon', 'Neon', 'Neon', 'Neon'], { k: 'pack_mode' }, 'femme5', 'homme6', '#111418', '#111418', '#3CFF9E', 2, '#3CFF9E'),
        E('galaxie', ['Galaxie', 'Galaxy', 'Galáxia', 'Galaxie'], { k: 'pack_mode' }, 'femme2', 'homme2', '#3A2A8C', '#1B1748', '#E2457A', 13), E('royal', ['Royal', 'Royal', 'Realeza', 'Königlich'], { k: 'pack_chateau' }, 'femme4', 'homme3', '#8C1F2E', '#F7F5EF', '#C9962B', 5, '#C9962B', ['cape']),
        E('or', ['Tout en or', 'Solid gold', 'Todo de ouro', 'Ganz in Gold'], { k: 'pack_superstar' }, 'femme2', 'homme3', '#E8B530', '#C9962B', '#FFE27A', 12, '#FFF6D0', ['halo'])
    ];
    const BAS = ['#24355F', '#1D1D28', '#4B5B6B', '#6B4B3A', '#C9B48A', '#8C1F2E', '#F2F2EA', '#12804F', '#E23B2E', '#FFB81C', '#8A5BD6', '#F6B7C8'];

    // ───────── ACCESSOIRES FABRIQUÉS ICI ─────────
    const M = (T3, c, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: .7, side: T3.DoubleSide }, o));
    const P = (T3, g, geo, c, x = 0, y = 0, z = 0, r, o) => { const m = new T3.Mesh(geo, M(T3, c, o)); m.position.set(x, y, z); if (r) m.rotation.set(...r); g.add(m); return m; };
    const plat = (T3, pts, ep = .03) => new T3.ExtrudeGeometry(new T3.Shape(pts.map(p => new T3.Vector2(...p))), { depth: ep, bevelEnabled: false });
    const coeur = (T3, k, ep) => { const s = new T3.Shape(); s.moveTo(0, -.9 * k); s.bezierCurveTo(-1.5 * k, .1 * k, -.8 * k, 1.1 * k, 0, .4 * k); s.bezierCurveTo(.8 * k, 1.1 * k, 1.5 * k, .1 * k, 0, -.9 * k); return new T3.ExtrudeGeometry(s, { depth: ep, bevelEnabled: false }); };
    const astre = (T3, r, ep) => plat(T3, Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * .45 : r; return [Math.sin(a) * q, Math.cos(a) * q]; }), ep);
    Object.assign(FAITS, {
        halo(T3) { const g = new T3.Group(); P(T3, g, new T3.TorusGeometry(.5, .06, 10, 32), '#FFD75A', 0, 0, 0, [Math.PI / 2, 0, 0], { emissive: '#FFB81C', emissiveIntensity: .8 }); return g; },
        oreilles(T3) { const g = new T3.Group(); P(T3, g, new T3.TorusGeometry(.5, .04, 8, 24, Math.PI), '#F2F2EA'); [-1, 1].forEach(s => { P(T3, g, new T3.SphereGeometry(.13, 12, 10), '#F7F5EF', s * .22, .85, 0, [0, 0, -s * .15]).scale.set(1, 3.2, .5); P(T3, g, new T3.SphereGeometry(.08, 10, 8), '#F6B7C8', s * .22, .85, .05, [0, 0, -s * .15]).scale.set(1, 3.2, .4); }); return g; },
        fleurs(T3) { const g = new T3.Group(); P(T3, g, new T3.TorusGeometry(.5, .035, 8, 28), '#4C9A3F', 0, 0, 0, [Math.PI / 2, 0, 0]); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, c = ['#E2457A', '#FFB81C', '#F2F2EA', '#8A5BD6'][i % 4]; P(T3, g, new T3.IcosahedronGeometry(.12, 0), c, Math.cos(a) * .5, .03, Math.sin(a) * .5); P(T3, g, new T3.SphereGeometry(.05, 8, 6), '#FFE27A', Math.cos(a) * .6, .06, Math.sin(a) * .6); } return g; },
        bandeau(T3) { const g = new T3.Group(); P(T3, g, new T3.CylinderGeometry(.5, .5, .2, 28, 1, true), '#E23B2E'); P(T3, g, new T3.CylinderGeometry(.505, .505, .06, 28, 1, true), '#F2F2EA'); return g; },
        coeurs(T3) { const g = new T3.Group(); [-.27, .27].forEach(x => { const m = P(T3, g, coeur(T3, .26, .04), '#E2457A', x, 0, 0, undefined, { roughness: .2 }); m.position.y = .24; }); P(T3, g, new T3.BoxGeometry(.12, .04, .04), '#C2185B', 0, .28, .02); return g; },
        etoiles(T3) { const g = new T3.Group(); [-.28, .28].forEach(x => P(T3, g, astre(T3, .28, .04), '#FFD23F', x, .28, 0, undefined, { roughness: .2, metalness: .7 })); P(T3, g, new T3.BoxGeometry(.12, .04, .04), '#C9962B', 0, .3, .02); return g; },
        licorne(T3) { const g = new T3.Group(); P(T3, g, new T3.TorusGeometry(.5, .04, 8, 24, Math.PI), '#F6B7C8'); P(T3, g, new T3.ConeGeometry(.12, .7, 9), '#FFD75A', 0, .8, .06, [.12, 0, 0], { metalness: .6, roughness: .3 }); ['#8FD8F2', '#F6B7C8', '#B9A2F2'].forEach((c, i) => P(T3, g, new T3.SphereGeometry(.12, 10, 8), c, (i - 1) * .22, .48 - Math.abs(i - 1) * .06, .04)); return g; },
        noeudpap(T3) { const g = new T3.Group(); [-1, 1].forEach(s => P(T3, g, plat(T3, [[0, .05], [s * .5, .28], [s * .5, -.28], [0, -.05]], .1), '#C21F2B', 0, .28, 0)); P(T3, g, new T3.BoxGeometry(.18, .2, .16), '#8C1F2E', 0, .28, .05); return g; },
        echarpe(T3) { const g = new T3.Group(); P(T3, g, new T3.TorusGeometry(.42, .15, 10, 24), '#1767B3', 0, .9, 0, [Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) P(T3, g, new T3.BoxGeometry(.24, .17, .1), i % 2 ? '#F2F2EA' : '#1767B3', .2, .72 - i * .17, .5); return g; },
        cape(T3) { const g = new T3.Group(), n = 9, geo = new T3.PlaneGeometry(1, 1.5, n, 5), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = .55 - y * .5; q.setX(i, q.getX(i) * (.6 + k * .75)); q.setZ(i, Math.cos(q.getX(i) * 14) * .05 * k * 2 - k * .3); } geo.computeVertexNormals(); P(T3, g, geo, '#B3122A', 0, .75, 0); P(T3, g, new T3.TorusGeometry(.3, .07, 8, 18), '#F2E3B0', 0, 1.5, .1, [Math.PI / 2.4, 0, 0]); return g; },
        ailes(T3) { const g = new T3.Group(); [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) P(T3, g, plat(T3, [[0, 0], [s * (.75 - i * .06), .5 - i * .17], [s * (.7 - i * .07), .3 - i * .19], [0, -.14]], .02), i % 2 ? '#E9F1FA' : '#FFFFFF', s * .05, .75 - i * .09, -i * .012); }); return g; },
        ailespapillon(T3) { const g = new T3.Group(); [-1, 1].forEach(s => { [[.36, .92, .4, '#F77F00'], [.3, .48, .3, '#E2457A']].forEach(([x, y, r, c]) => { P(T3, g, new T3.CircleGeometry(r, 24), '#1D1D28', s * x, y, -.01); P(T3, g, new T3.CircleGeometry(r * .82, 24), c, s * x, y, .005); P(T3, g, new T3.CircleGeometry(r * .3, 16), '#FFE27A', s * (x + .06), y, .012); }); }); return g; }
    });
    // [id, prix, nom, pièces, pack] et comment ils se portent
    const ACCESSOIRES = [
        ['bandeau', 7000, ['Bandeau', 'Headband', 'Faixa', 'Stirnband']], ['fleurs', 14000, ['Couronne de fleurs', 'Flower crown', 'Coroa de flores', 'Blumenkranz']], ['noeudpap', 16000, ['Nœud papillon', 'Bow tie', 'Gravata-borboleta', 'Fliege']], ['echarpe', 20000, ['Écharpe', 'Scarf', 'Cachecol', 'Schal']],
        ['coeurs', 22000, ['Lunettes cœur', 'Heart glasses', 'Óculos de coração', 'Herzbrille']], ['oreilles', 0, ['Oreilles de lapin', 'Bunny ears', 'Orelhas de coelho', 'Hasenohren'], 30], ['licorne', 0, ['Licorne', 'Unicorn', 'Unicórnio', 'Einhorn'], 50], ['ailespapillon', 0, ['Ailes de papillon', 'Butterfly wings', 'Asas de borboleta', 'Schmetterlingsflügel'], 80], ['cape', 0, ['Cape', 'Cape', 'Capa', 'Umhang'], 90],
        ['etoiles', 0, ['Lunettes étoile', 'Star glasses', 'Óculos de estrela', 'Sternbrille'], 0, 'pack_mode'], ['ailes', 0, ['Ailes d’ange', 'Angel wings', 'Asas de anjo', 'Engelsflügel'], 0, 'pack_mode'], ['halo', 0, ['Auréole', 'Halo', 'Auréola', 'Heiligenschein'], 0, 'pack_superstar']
    ];
    Object.assign(window.PORTES, {
        halo: ['tete', .34, h => h + .04, 0], oreilles: ['tete', .4, h => h - .14, 0], licorne: ['tete', .34, h => h - .13, 0], fleurs: ['tete', .32, h => h - .12, 0], bandeau: ['tete', .29, h => h - .14, 0], coeurs: ['tete', .2, h => h - .185, .1], etoiles: ['tete', .21, h => h - .185, .1],
        noeudpap: ['cou', .15, h => h * .795, .1], echarpe: ['cou', .36, h => h * .7, .03], cape: ['buste', 1.02, h => h * .31, -.13], ailes: ['buste', 1.1, h => h * .56, -.17], ailespapillon: ['buste', .95, h => h * .5, -.17]
    });
    Object.assign(window.SUR_TETE, { halo: [2.3, 1.55, 0], oreilles: [3.6, .12, 0], licorne: [2.7, .2, .05], fleurs: [2.5, .42, 0], bandeau: [2.22, .22, 0], coeurs: [1.95, -.22, .85], etoiles: [2, -.24, .85] });
    ACCESSOIRES.forEach(([id, prix, nom, pieces, pack]) => Sim.donnees.OBJETS.push([id, prix, 'look', nom, pieces || undefined, pack]));

    // ───────── DÉCORATION EN PLUS : la maison s'agrandit pour lui faire de la place ─────────
    // [id, prix, nom, pièces, devant (1) ou contre le mur (0), place]
    const EXTRAS = [
        ['fauteuil', 60000, ['Fauteuil', 'Armchair', 'Poltrona', 'Sessel'], 0, 1, { h: 1.1, ry: -30, act: 'repos', ic: '🛋️' }], ['hamac', 50000, ['Hamac', 'Hammock', 'Rede', 'Hängematte'], 0, 1, { h: 1.2, act: 'repos', ic: '💤' }], ['aquarium', 80000, ['Aquarium', 'Aquarium', 'Aquário', 'Aquarium'], 0, 0, { l: 1.5, y: .65 }],
        ['machinecafe', 70000, ['Coin café', 'Coffee corner', 'Cantinho do café', 'Kaffee-Ecke'], 0, 0, { h: .5, y: .65, act: 'boisson', ic: '☕' }], ['pingpong', 220000, ['Ping-pong', 'Ping-pong', 'Pingue-pongue', 'Tischtennis'], 0, 1, { l: 2.3, act: 'pingpong', ic: '🏓' }], ['billard', 400000, ['Billard', 'Pool table', 'Sinuca', 'Billard'], 0, 1, { l: 2.3, act: 'billard', ic: '🎱' }],
        ['distributeur', 0, ['Distributeur', 'Vending machine', 'Máquina de bebidas', 'Getränkeautomat'], 50, 0, { h: 1.9, act: 'boisson', ic: '🥤' }], ['toboggan', 0, ['Toboggan', 'Slide', 'Escorregador', 'Rutsche'], 70, 1, { h: 1.9 }], ['dj', 0, ['Platines DJ', 'DJ decks', 'Mesa de DJ', 'DJ-Pult'], 110, 0, { l: 1.5, y: .65, act: 'dj', ic: '🎧' }]
    ];
    EXTRAS.forEach(([id, prix, nom, pieces]) => Sim.donnees.OBJETS.push([id, prix, 'deco', nom, pieces || undefined]));

    // ───────── RÉSIDENCES ─────────
    const RESIDENCES = [
        { id: 'r_loft', nom: ['Loft d’artiste', 'Artist loft', 'Loft de artista', 'Künstlerloft'], c: 900000, mur: '#B5563E', sol: '#7A5A44', vue: 'ville', ext: ['ville/building_D', { k: 3 }], img: 'ville/building_D' },
        { id: 'r_peniche', nom: ['Péniche', 'Houseboat', 'Casa-barco', 'Hausboot'], c: 5000000, mur: '#DCE9EE', sol: '#B98B60', vue: 'mer', ext: ['bateau', { l: 7.5 }], img: 'bateau' },
        { id: 'r_cabane', nom: ['Cabane dans l’arbre', 'Treehouse', 'Casa na árvore', 'Baumhaus'], c: { p: 120 }, mur: '#C98F55', sol: '#8B5E3C', vue: 'foret', ext: ['cabane', { h: 6.2 }], img: 'cabane' },
        { id: 'r_plage', nom: ['Maison de plage', 'Beach house', 'Casa de praia', 'Strandhaus'], c: { p: 180 }, mur: '#BFE7EC', sol: '#EAD7B0', vue: 'mer', ext: ['villa', { h: 4.4 }], img: 'villa', pres: ['palmier', { h: 6 }] },
        { id: 'r_chalet', nom: ['Chalet', 'Chalet', 'Chalé', 'Chalet'], c: { p: 220 }, mur: '#9A6B45', sol: '#6B4B3A', vue: 'neige', ext: ['maison', { h: 6 }], img: 'maison' },
        { id: 'r_chateau', nom: ['Château', 'Castle', 'Castelo', 'Schloss'], c: { k: 'pack_chateau' }, mur: '#8C2F45', sol: '#D9CDBB', vue: 'jardin', ext: ['chateau', { h: 9 }], img: 'chateau' },
        { id: 'r_espace', nom: ['Base spatiale', 'Space base', 'Base espacial', 'Raumstation'], c: { k: 'pack_superstar' }, mur: '#E6ECF4', sol: '#A9B6C6', vue: 'espace', ext: ['dome', { h: 5.6 }], img: 'dome' }
    ];
    const STYLES = [{ id: 's1', m: '#CFE3E6', s: '#B98B60' }, { id: 's2', m: '#F2C6B4', s: '#A97B52' }, { id: 's3', m: '#DCE8D2', s: '#D9CDBB' }, { id: 's4', m: '#24386E', s: '#8C6A4F', c: 20000 }, { id: 's5', m: '#12574A', s: '#C79A6B', c: 30000 }, { id: 's6', m: '#E2457A', s: '#F2E6D8', c: 45000 }, { id: 's7', m: '#1D1D28', s: '#5A5A66', c: 80000 }, { id: 's8', m: '#FFB81C', s: '#7A4A21', c: { p: 25 } }, { id: 's9', m: '#8A5BD6', s: '#E9E2F0', c: { p: 35 } }, { id: 's10', m: '#F7F5EF', s: '#C9962B', c: { k: 'pack_chateau' } }];
    const residence = () => RESIDENCES.find(r => r.id === S().residence && a(r));
    const FACADES = { parents: ['maison', { h: 5 }], studio: ['ville/building_B', { k: 3 }], appart: ['ville/building_G', { k: 3.2 }], villa: ['villa', { h: 4.6 }], penthouse: ['tour1', { h: 24 }] };
    const facade = m => { const r = residence(); return r ? r.ext : FACADES[m] || FACADES.parents; };
    function dansLaRue(d) {
        const r = residence(); if (!r) return; const i = d.objets.findIndex(o => o[1].act === 'maison'); if (i < 0) return;
        const o = d.objets[i][1]; d.objets[i] = [r.ext[0], Object.assign({}, r.ext[1], { x: o.x, z: o.z, ry: o.ry, act: 'maison', ic: '🏠', haut: 3.2, vx: o.vx, vz: o.vz })];
        if (r.pres) d.objets.push([r.pres[0], Object.assign({ x: -8.4, z: -2.6 }, r.pres[1])]);
    }
    function dansLaMaison(d, g, e, O) {
        const T3 = O.THREE, r = residence(), st = STYLES.find(x => x.id === S().styleMaison && a(x)), n = ['parents', 'studio', 'appart', 'villa', 'penthouse'].indexOf(e.maison), l = 7.4 + n * .7, [sol, fond, cote] = g.children;
        const mur = st ? st.m : r && r.mur, plancher = st ? st.s : r && r.sol;
        if (mur) { fond.material.color.set(mur); cote.material.color.set(mur); d.ciel = mur; } if (plancher) sol.material.color.set(plancher);
        // Le jardin s'ouvre depuis la plante, à droite
        const pl = d.objets.find(o => o[0] === 'plante'); if (pl) Object.assign(pl[1], { act: 'jardin', ic: '🌳' });
        const eus = EXTRAS.filter(x => e.objets.includes(x[0]) && !(S().ranges || []).includes(x[0])).slice(-10), devant = eus.filter(x => x[4]), derriere = eus.filter(x => !x[4]), W = 2.75, cols = Math.max(devant.length, derriere.length, r ? 1 : 0), w = cols * W;
        if (r) window.Decor.fenetre(T3, g, r.vue, l / 2 + w / 2, 2.15, -2.97, Math.min(2.4, W * .85), 1.35);
        if (!w) return;
        const m1 = fond.material, plus = (geo, m, x, y, z, rx) => { const q = new T3.Mesh(geo, m); q.position.set(x, y, z); q.rotation.x = rx; q.receiveShadow = true; g.add(q); };
        plus(new T3.PlaneGeometry(w, sol.geometry.parameters.height), sol.material, l / 2 + w / 2, -.02, 0, -Math.PI / 2); plus(new T3.PlaneGeometry(w, 3.2), m1, l / 2 + w / 2, 1.6, -3, 0);
        derriere.forEach((x, i) => { const px = l / 2 + W * (i + .5); if (x[5].y) d.objets.push(['meubles/cabinet_medium', { k: O.M, x: px, z: -2.6 }]); d.objets.push([x[0], Object.assign({ x: px, z: -2.6 }, x[5])]); });
        devant.forEach((x, i) => d.objets.push([x[0], Object.assign({ x: l / 2 + W * (i + .5), z: .5 }, x[5])]));
        d.objets.push(['meubles/rug_oval_B', { k: O.M * 1.2, x: l / 2 + w / 2, z: .6 }]);
        d.limites = [d.limites[0], d.limites[1] + w, d.limites[2], d.limites[3]]; d.vue = Object.assign({}, d.vue, { pan: l / 2 + w });
    }

    // ───────── LE JARDIN ─────────
    const JARDIN = [
        { id: 'potager', nom: ['Potager', 'Vegetable patch', 'Horta', 'Gemüsebeet'], c: 12000, pose: { l: 2.2, x: -5.2, z: 1, ry: 12, act: 'potager', ic: '🥕' } }, { id: 'feucamp', nom: ['Feu de camp', 'Campfire', 'Fogueira', 'Lagerfeuer'], c: 20000, pose: { l: 2.4, x: 1.7, z: -.6, act: 'feu', ic: '🔥' } },
        { id: 'grill', nom: ['Barbecue', 'Barbecue', 'Churrasqueira', 'Grill'], c: 45000, pose: { h: 1.1, x: 6, z: 1, ry: -40, act: 'grill', ic: '🍢' } }, { id: 'j_hamac', m: 'hamac', nom: ['Hamac', 'Hammock', 'Rede', 'Hängematte'], c: 40000, pose: { h: 1.3, x: -7.6, z: -1.4, ry: 30, act: 'repos', ic: '💤' } },
        { id: 'balancoire', nom: ['Balançoire', 'Swing', 'Balanço', 'Schaukel'], c: 70000, pose: { h: 2.4, x: 4.8, z: -5.4, ry: -20, act: 'balancoire', ic: '🎠' } }, { id: 'trampoline', nom: ['Trampoline', 'Trampoline', 'Cama elástica', 'Trampolin'], c: 90000, pose: { h: .9, x: 7.4, z: -2.8, act: 'saut', ic: '🤸' } },
        { id: 'panier', nom: ['Panier de basket', 'Basketball hoop', 'Cesta de basquete', 'Basketballkorb'], c: 120000, pose: { h: 3.1, x: -8.6, z: -4, ry: 40, act: 'sport', ic: '🏀' } }, { id: 'piscine', nom: ['Piscine', 'Swimming pool', 'Piscina', 'Pool'], c: 1500000, pose: { l: 4.6, x: -4.3, z: -4.4, act: 'piscine', ic: '🏊' } },
        { id: 'j_scene', m: 'petitescene', nom: ['Scène de jardin', 'Garden stage', 'Palco no jardim', 'Gartenbühne'], c: { p: 130 }, pose: { l: 4.6, x: 0, z: -5.2, act: 'gardenparty', ic: '🎉', haut: 2.8, vz: -2.6 } }, { id: 'j_roue', m: 'roue', nom: ['Grande roue', 'Ferris wheel', 'Roda-gigante', 'Riesenrad'], c: { p: 280 }, pose: { h: 15, x: 11, z: -20, loin: true } },
        { id: 'j_chateau', m: 'toboggan', nom: ['Toboggan', 'Slide', 'Escorregador', 'Rutsche'], c: { p: 45 }, pose: { h: 2.2, x: 7.8, z: -5.8, ry: -30 } }, { id: 'j_fontaine', m: 'fontaine', nom: ['Fontaine royale', 'Royal fountain', 'Fonte real', 'Königlicher Brunnen'], c: { k: 'pack_chateau' }, pose: { h: 2.4, x: 3.4, z: -3.2, act: 'fontaine', ic: '⛲' } }
    ];

    // ───────── LES FEUILLES ─────────
    const ONG = [['logement', '🏡'], ['residence', '🏰'], ['style', '🎨'], ['deco', '🪑'], ['jardin', '🌳']];
    const tete = o => `<div class="puces">${ONG.map(x => `<button class="${x[0] === o ? 'is-on' : ''}" onclick="Style.ouvrir('${x[0]}')">${x[1]}</button>`).join('')}<span>🪙 ${S().pieces}</span></div>`;
    const manque = x => !a(x) && typeof x.c === 'number' && J().cash < convertPrice(x.c);
    const image = (id, x) => /\/|^(cabane|dome|piscine|potager|feucamp|coussin|pagode|palais|temple|torii|cerisier|liberte)$/.test(id) || FAITS[id] ? Monde.VIDE + '#' + id : Monde.ap(id);
    const revenir = ou => { sauver(); if (Stage3D.lieu() === ou) Monde.aller(ou); };
    function ouvrir(o = 'residence') {
        const s = S(), encore = () => ouvrir(o);
        if (o === 'logement') return Monde.logements(tete(o));
        if (o === 'deco') return Monde.objets('deco', tete(o));
        if (o === 'residence') return Monde.feuille('🏰', '', [{ img: Monde.ap(['maison', 'immeuble1', 'immeuble2', 'villa', 'tour1'][s.maison]), nom: L(...Sim.donnees.LOGEMENTS[s.maison][4]), on: !residence(), v: residence() ? '👆' : '✓', fn: () => { s.residence = null; revenir('maison'); encore(); } }, ...RESIDENCES.map(r => { const on = residence() === r; return { img: image(r.img), nom: L(...r.nom), on, v: on ? '✓' : etiquette(r) || '👆', off: manque(r), aide: () => Guide.manque('argent', convertPrice(r.c)), fn: () => debloquer(r, () => { const neuf = s.residence !== r.id; s.residence = r.id; if (neuf && !(s.resVues || []).includes(r.id)) { s.resVues = [...(s.resVues || []), r.id]; Buzz.presse('maison', L(...r.nom)); } sauver(); Monde.fermer(); Monde.aller('maison'); triggerConfetti(); }, encore) }; })], tete(o));
        if (o === 'style') return Monde.feuille('🎨', '', [{ ic: '🏠', nom: L('D’origine', 'Original', 'Original', 'Original'), on: !s.styleMaison, fn: () => { s.styleMaison = null; revenir('maison'); encore(); } }, ...STYLES.map(x => ({ ic: `<span class="teinte" style="background:linear-gradient(${x.m} 62%,${x.s} 62%)"></span>`, on: s.styleMaison === x.id, v: s.styleMaison === x.id ? '✓' : etiquette(x), off: manque(x), aide: () => Guide.manque('argent', convertPrice(x.c)), fn: () => debloquer(x, () => { s.styleMaison = x.id; revenir('maison'); encore(); }, encore) }))], tete(o));
        s.jardin = s.jardin || [];
        Monde.feuille('🌳', '', [{ ic: '🚶', nom: L('Aller au jardin', 'Go to the garden', 'Ir ao jardim', 'In den Garten'), fn: () => Monde.aller('jardin') }, ...JARDIN.map(x => { const pose = s.jardin.includes(x.id); return { img: image(x.m || x.id), nom: L(...x.nom), on: pose, v: pose ? '✓' : etiquette(x) || '👆', off: manque(x), aide: () => Guide.manque('argent', convertPrice(x.c)), fn: () => debloquer(x, () => { s.jardin = pose ? s.jardin.filter(y => y !== x.id) : [...s.jardin, x.id]; revenir('jardin'); encore(); }, encore) }; })], tete(o));
    }
    // Garde-robe : les deux onglets en plus (ensembles, motifs). fini() vient de monde.js
    function ensembles(sexe, base, tete, fini) {
        const s = S(), encore = () => Monde.habits('ensemble'), t = s.tenue || {}, l = ENSEMBLES.map(e => [e, { m: e[sexe], haut: e.haut, bas: e.bas, pied: e.pied, motif: e.motif, c2: e.c2 }]);
        Monde.feuille('✨', '', l.map(([e, q]) => { const on = t.ens === e.id; return { img: Monde.VIDE, nom: L(...e.nom), on, v: on ? '✓' : etiquette(e) || '👕', off: on || manque(e), aide: on ? null : () => Guide.manque('argent', convertPrice(e.c)), fn: () => debloquer(e, () => { s.tenue = Object.assign({ ens: e.id }, q); if (e.porte) { s.porte = [...s.porte.filter(x => !e.porte.includes(x)), ...e.porte]; } if (s.lookJ !== S().tours) { s.lookJ = S().tours; Buzz.presse('look', L(...e.nom)); } fini(); }, encore) }; }), tete);
        Monde.portraits(l.map(([, q], i) => [i, Object.assign({}, base, q, { porte: ENSEMBLES[i].porte, pied3d: 1 })]), true);
    }
    function motifs(tete, fini) {
        const s = S(), t = s.tenue, h = t.haut || '#E23B2E', c = t.c2 || '#F2F2EA', encore = () => Monde.habits('motif');
        Monde.feuille('🦓', '', MOTIFS.map(m => { const on = (t.motif || 0) === m.n; return { ic: pastille(m.n, h, c), on, v: on ? '✓' : etiquette(m), off: manque(m), aide: () => Guide.manque('argent', convertPrice(m.c)), fn: () => debloquer(m, () => { t.motif = m.n; t.ens = null; fini(); }, encore) }; }), tete);
    }
    window.Style = { E, ENSEMBLES, MOTIFS, EXTRAS, RESIDENCES, STYLES, image, manque, a, ouvrir, facade, dansLaRue, dansLaMaison, JARDIN, ensembles, motifs, BAS, debloquer, etiquette, cle: () => { const s = S(); return [s.residence, s.styleMaison, s.ranges || ''].join('/'); } };
})();
