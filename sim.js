/**
 * STARLIFE — Couche « vie d'artiste »
 * Besoins, talents, logement, garde-robe et garage, relations, carrière, journal.
 * Chargé après le moteur (index.html). Tout l'état vit dans game.sim, donc dans la sauvegarde.
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const X = n => window.convertPrice(n);
    const argent = n => Math.floor(n).toLocaleString() + ' ' + window.CURRENCY.symbol;
    const borne = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
    const L = (...a) => window.T(a);
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // ───────── DONNÉES ─────────
    const BESOINS = [
        ['forme', '#18A66A', ['Forme', 'Fitness', 'Forma', 'Fitness']],
        ['faim', '#E8890C', ['Repas', 'Food', 'Comida', 'Essen']],
        ['propre', '#17A2A2', ['Hygiène', 'Hygiene', 'Higiene', 'Hygiene']],
        ['moral', '#FF4B3E', ['Moral', 'Mood', 'Humor', 'Laune']],
        ['social', '#1B7FDB', ['Vie sociale', 'Social life', 'Vida social', 'Freunde']],
        ['inspi', '#8A5BD6', ['Inspiration', 'Inspiration', 'Inspiração', 'Inspiration']]
    ];
    const TALENTS = [
        ['chant', ['Chant', 'Singing', 'Canto', 'Gesang']],
        ['danse', ['Danse', 'Dance', 'Dança', 'Tanz']],
        ['ecriture', ['Écriture', 'Writing', 'Escrita', 'Texten']],
        ['composition', ['Composition', 'Composing', 'Composição', 'Komposition']],
        ['scene', ['Scène', 'Stagecraft', 'Palco', 'Bühne']]
    ];
    // Talents utiles à chaque famille musicale
    const TALENTS_FAMILLE = { rap: ['ecriture', 'scene'], pop: ['chant', 'danse'], love: ['chant', 'ecriture'], dance: ['danse', 'composition'], roots: ['chant', 'composition'], rock: ['composition', 'scene'] };
    // Plus le genre est écouté dans le pays, plus il fait de streams
    const POPULARITE = [1.3, 1.18, 1.08, 1, 0.94, 0.88];

    // id, prix, loyer, confort, nom
    const LOGEMENTS = [
        ['parents', 0, 0, 0, ['Chez les parents', "Parents' home", 'Casa dos pais', 'Bei den Eltern']],
        ['studio', 60000, 8000, 3, ['Studio', 'Studio flat', 'Quitinete', 'Einzimmerwohnung']],
        ['appart', 600000, 40000, 6, ['Appartement', 'Apartment', 'Apartamento', 'Wohnung']],
        ['villa', 12000000, 250000, 10, ['Villa', 'Villa', 'Casa grande', 'Villa']],
        ['penthouse', 150000000, 1500000, 14, ['Penthouse', 'Penthouse', 'Cobertura', 'Penthouse']]
    ];

    // id (= fichier assets/3d/<id>.glb), prix, type, nom
    const OBJETS = [
        ['scooter', 90000, 'voiture', ['Scooter', 'Scooter', 'Scooter', 'Roller']],
        ['citadine', 900000, 'voiture', ['Citadine', 'City car', 'Carro compacto', 'Kleinwagen']],
        ['velo', 45000, 'voiture', ['Vélo', 'Bicycle', 'Bicicleta', 'Fahrrad']],
        ['moto', 2200000, 'voiture', ['Moto', 'Motorbike', 'Moto', 'Motorrad']],
        ['pickup', 3500000, 'voiture', ['Pick-up', 'Pickup', 'Picape', 'Pick-up']],
        ['van', 9000000, 'voiture', ['Van', 'Van', 'Van', 'Van']],
        ['course', 250000000, 'voiture', ['Bolide', 'Race car', 'Bólido', 'Rennwagen']],
        ['suv', 5000000, 'voiture', ['SUV familial', 'Family SUV', 'SUV familiar', 'Familien-SUV']],
        ['cabriolet', 18000000, 'voiture', ['Cabriolet', 'Convertible', 'Conversível', 'Cabrio']],
        ['sportive', 70000000, 'voiture', ['Voiture de sport', 'Sports car', 'Carro esportivo', 'Sportwagen']],
        ['taxi2', 1200000, 'voiture', ['Taxi', 'Taxi', 'Táxi', 'Taxi']],
        ['camion', 7000000, 'voiture', ['Camion', 'Truck', 'Caminhão', 'Lkw']],
        ['scolaire', 12000000, 'voiture', ['Bus de tournée', 'Tour bus', 'Ônibus de turnê', 'Tourbus']],
        ['rapide', 45000000, 'voiture', ['Coupé', 'Coupé', 'Cupê', 'Coupé']],
        ['limousine', 120000000, 'voiture', ['Voiture VIP', 'VIP car', 'Carro VIP', 'VIP-Wagen']],
        ['bonnet', 8000, 'look', ['Bonnet', 'Beanie', 'Gorro', 'Mütze']],
        ['chapeau', 25000, 'look', ['Chapeau', 'Hat', 'Chapéu', 'Hut']],
        ['lunettesfete', 9000, 'look', ['Lunettes de fête', 'Party glasses', 'Óculos de festa', 'Partybrille']],
        ['aviateur', 35000, 'look', ['Aviateur', 'Aviators', 'Aviador', 'Pilotenbrille']],
        ['bonnetchat', 18000, 'look', ['Bonnet chat', 'Cat beanie', 'Gorro de gato', 'Katzenmütze']],
        ['grenouille', 18000, 'look', ['Bonnet grenouille', 'Frog hat', 'Gorro de sapo', 'Froschmütze']],
        ['sombrero', 40000, 'look', ['Sombrero', 'Sombrero', 'Sombreiro', 'Sombrero']],
        ['hautdeforme', 150000, 'look', ['Haut-de-forme', 'Top hat', 'Cartola', 'Zylinder']],
        ['sacados', 55000, 'look', ['Sac en cuir', 'Leather pack', 'Mochila de couro', 'Lederrucksack']],
        ['lunettes', 12000, 'look', ['Lunettes de soleil', 'Sunglasses', 'Óculos de sol', 'Sonnenbrille']],
        ['casquette', 15000, 'look', ['Casquette', 'Cap', 'Boné', 'Kappe']],
        ['sac', 30000, 'look', ['Sac à dos', 'Backpack', 'Mochila', 'Rucksack']],
        ['baskets', 45000, 'look', ['Baskets', 'Sneakers', 'Tênis', 'Sneaker']],
        ['casque', 80000, 'look', ['Casque audio', 'Headphones', 'Fones', 'Kopfhörer']],
        ['collier', 400000, 'look', ['Collier', 'Necklace', 'Colar', 'Halskette']],
        ['montre', 1500000, 'look', ['Montre', 'Watch', 'Relógio', 'Armbanduhr']],
        ['couronne', 60000000, 'look', ['Couronne de scène', 'Stage crown', 'Coroa de palco', 'Bühnenkrone']],
        ['guitare', 120000, 'instrument', ['Guitare', 'Guitar', 'Violão', 'Gitarre']],
        ['batterie', 350000, 'instrument', ['Batterie', 'Drum kit', 'Bateria', 'Schlagzeug']],
        ['piano', 2500000, 'instrument', ['Piano', 'Piano', 'Piano', 'Klavier']],
        ['halteres', 25000, 'deco', ['Haltères', 'Dumbbells', 'Halteres', 'Hanteln']],
        ['tele', 180000, 'deco', ['Télé', 'TV', 'TV', 'Fernseher']],
        ['borne', 450000, 'deco', ['Arcade', 'Arcade', 'Fliperama', 'Arcade']],
        ['baignoire', 700000, 'deco', ['Baignoire', 'Bathtub', 'Banheira', 'Badewanne']],
        ['tapis', 900000, 'deco', ['Tapis de course', 'Treadmill', 'Esteira', 'Laufband']],
        // Exclusivités : le cinquième champ est leur prix en pièces
        ['foodtruck', 0, 'voiture', ['Food truck', 'Food truck', 'Food truck', 'Foodtruck'], 120],
        ['helico', 0, 'voiture', ['Hélicoptère', 'Helicopter', 'Helicóptero', 'Hubschrauber'], 250],
        ['montgolfiere', 0, 'voiture', ['Montgolfière', 'Hot-air balloon', 'Balão', 'Heißluftballon'], 200],
        ['skate', 0, 'voiture', ['Skate', 'Skateboard', 'Skate', 'Skateboard'], 60],
        ['chevalblanc', 0, 'voiture', ['Cheval blanc', 'White horse', 'Cavalo branco', 'Weißes Pferd'], 300],
        ['avion', 0, 'voiture', ['Jet privé', 'Private jet', 'Jato particular', 'Privatjet'], 600],
        ['fontaine', 0, 'deco', ['Fontaine', 'Fountain', 'Fonte', 'Brunnen'], 80],
        ['statue', 0, 'deco', ['Statue', 'Statue', 'Estátua', 'Statue'], 100],
        ['flechettes', 0, 'deco', ['Fléchettes', 'Darts', 'Dardos', 'Darts'], 40]
    ];
    const p = () => game.player, inv = () => game.player.inventory;
    const nbSons = () => inv().released.filter(s => !s.isAlbum).length;
    const nbAlbums = () => inv().released.filter(s => s.isAlbum).length;
    const O = {
        sons: n => [L('Sons publiés', 'Songs released', 'Músicas lançadas', 'Songs veröffentlicht'), nbSons, n, 'platine'],
        fans: n => [L('Fans', 'Fans', 'Fãs', 'Fans'), () => p().fans, n, 'telephone'],
        niveau: n => [L('Niveau', 'Level', 'Nível', 'Level'), () => p().level, n, 'trophee'],
        concerts: n => [L('Concerts donnés', 'Concerts played', 'Shows feitos', 'Konzerte gespielt'), () => game.stats.concertsDone, n, 'micro'],
        streams: n => [L('Écoutes', 'Streams', 'Streams', 'Streams'), () => p().streams, n, 'casque'],
        albums: n => [L('Albums', 'Albums', 'Álbuns', 'Alben'), nbAlbums, n, 'enceinte'],
        maison: n => [L('Logement : ', 'Home: ', 'Moradia: ', 'Zuhause: ') + window.T(LOGEMENTS[n][4]), () => game.sim.maison, n, 'maison'],
        talent: n => [L('Un talent à ', 'One talent at ', 'Um talento em ', 'Ein Talent auf ') + n, () => Math.max(...Object.values(game.sim.talents)), n, 'guitare'],
        tournees: n => [L('Tournées finies', 'Tours completed', 'Turnês concluídas', 'Touren geschafft'), () => Carriere.etat().tours, n, 'van'],
        trophees: n => [L('Trophées', 'Trophies', 'Troféus', 'Trophäen'), () => Carriere.etat().tro.length, n, 'trophee'],
        premier: n => [L('Semaines n°1', 'Weeks at number one', 'Semanas em 1º', 'Wochen auf Platz 1'), () => Carriere.etat().n1, n, 'casque'],
        reves: n => [L('Grands rêves', 'Big dreams', 'Grandes sonhos', 'Große Träume'), () => (Carriere.etat().reve || { n: 0 }).n, n, 'scene'],
        couverts: n => [L('Partenaires', 'Sponsors', 'Patrocínios', 'Sponsoren'), () => (p().sponsors || []).length, n, 'montre']
    };
    // nom, objectifs, récompense (F CFA)
    const ETAPES = [
        [['Amateur', 'Amateur', 'Amador', 'Amateur'], () => [O.sons(1), O.fans(150), O.talent(25)], 20000],
        [['Espoir du quartier', 'Local hopeful', 'Promessa do bairro', 'Hoffnung im Viertel'], () => [O.sons(6), O.fans(2500), O.concerts(2), O.maison(1)], 80000],
        [['Artiste de la ville', 'City artist', 'Artista da cidade', 'Künstler der Stadt'], () => [O.niveau(5), O.fans(12000), O.streams(1000000), O.couverts(2)], 400000],
        [['Révélation', 'Breakthrough', 'Revelação', 'Durchbruch'], () => [O.niveau(7), O.fans(60000), O.concerts(20), O.maison(2)], 2000000],
        [['Vedette nationale', 'National star', 'Estrela nacional', 'Nationaler Star'], () => [O.albums(4), O.fans(250000), O.talent(70), O.concerts(35)], 6000000],
        [['Star du continent', 'Continental star', 'Estrela do continente', 'Star des Kontinents'], () => [O.niveau(8), O.fans(1000000), O.maison(3), O.albums(9)], 25000000],
        [['Idole d’une génération', 'Voice of a generation', 'Ídolo de uma geração', 'Idol einer Generation'], () => [O.tournees(10), O.fans(4000000), O.trophees(9)], 80000000],
        [['Phénomène', 'Phenomenon', 'Fenômeno', 'Phänomen'], () => [O.niveau(11), O.fans(12000000), O.premier(2), O.albums(22)], 180000000],
        [['Star mondiale', 'World star', 'Estrela mundial', 'Weltstar'], () => [O.niveau(14), O.fans(30000000), O.concerts(230), O.maison(4)], 400000000],
        [['Icône éternelle', 'Eternal icon', 'Ícone eterno', 'Ewige Ikone'], () => [O.reves(4), O.fans(80000000), O.trophees(32), O.premier(20)], 1000000000],
        [['Légende', 'Legend', 'Lenda', 'Legende'], () => [], 0]
    ];

    // ───────── ÉTAT ─────────
    function sim() {
        if (!game.sim) game.sim = {};
        const s = game.sim, P = window.PAYS_ACTIF;
        // On complète sur place : une copie ferait perdre les gains en cours d'écriture
        const complete = (o, base) => { Object.keys(base).forEach(k => { if (o[k] === undefined) o[k] = base[k]; }); return o; };
        s.besoins = complete(s.besoins || {}, { forme: 80, faim: 75, propre: 70, moral: 70, social: 60, inspi: 65 });
        s.talents = complete(s.talents || {}, { chant: 8, danse: 8, ecriture: 8, composition: 8, scene: 8 });
        s.age = s.age || 18; s.tours = s.tours || 0; s.maison = s.maison || 0; s.etape = s.etape || 0;
        s.objets = s.objets || []; s.pieces = s.pieces ?? 30; s.journal = s.journal || [];
        if (P && !P.genres.some(g => g[0] === s.genre) && !(window.Carriere && Carriere.genre(s.genre))) s.genre = P.genres[0][0];
        return s;
    }
    const famille = genre => { const g = Carriere.genre(genre); return g ? g[2] : 'pop'; };
    const nomGenre = genre => { const g = Carriere.genre(genre); return g ? g[1] : genre; };

    function noter(txt) {
        const s = sim();
        s.journal.unshift({ age: s.age, mois: moisCourt(), txt });
        s.journal.length = Math.min(s.journal.length, 40);
    }
    function moisCourt() {
        return Temps.date(undefined, true);
    }
    // Après la dernière étape, la carrière continue : Légende ★1, ★2, ★3… sans fin.
    // Chaque étoile demande un peu plus que ce qu'on avait en la commençant.
    const DERNIERE = ETAPES.length - 1;
    function etape(i = sim().etape) {
        if (i < DERNIERE) return ETAPES[i];
        const s = sim(), n = i - DERNIERE;
        if (!s.etoile || s.etoile.n !== n) s.etoile = { n, sons: nbSons(), conc: game.stats.concertsDone, niv: p().level, str: p().streams };
        const e = s.etoile, plus = Math.min(10, n);
        return [ETAPES[DERNIERE][0].map(x => n ? `${x} ★${n}` : x), () => [O.sons(e.sons + 8 + plus), O.concerts(e.conc + 6 + plus), O.niveau(e.niv + 1), O.streams(Math.ceil(e.str * 1.15))], 300000000 + n * 50000000];
    }
    const nomEtape = i => window.T(etape(i)[0]);

    // ───────── EFFETS SUR LE JEU (appelés par le moteur) ─────────
    function bonusQualite(theme) {
        const s = sim(), utiles = TALENTS_FAMILLE[famille(theme)];
        const talent = utiles.reduce((a, t) => a + s.talents[t], 0) / utiles.length;
        const humeur = (s.besoins.moral + s.besoins.inspi) / 2;
        const instruments = OBJETS.filter(o => o[2] === 'instrument' && s.objets.includes(o[0])).length * 2;
        return Math.round(talent * 0.2 + (humeur - 50) * 0.16 + (theme === s.genre ? 5 : 0) + instruments + Carriere.bonus(theme));
    }
    function multiStreams(song) {
        const i = window.PAYS_ACTIF.genres.findIndex(g => g[0] === song.theme);
        return (i < 0 ? 1 : POPULARITE[i]) * Carriere.audience(song.theme);
    }
    function multiFans() {
        const s = sim();
        return OBJETS.reduce((m, o) => s.objets.includes(o[0]) ? m + (o[2] === 'voiture' ? .02 : o[2] === 'look' ? .01 : 0) : m, 1 + Carriere.fans());
    }
    function apresSon(theme) {
        const s = sim();
        TALENTS_FAMILLE[famille(theme)].forEach(t => { s.talents[t] = borne(s.talents[t] + 2); });
        Temps.fait('son'); Temps.avancer(90); Carriere.pratiquer(theme);
        s.besoins.inspi = borne(s.besoins.inspi - 12);
    }
    function apresConcert() { const s = sim(); s.talents.scene = borne(s.talents.scene + 2); s.besoins.moral = borne(s.besoins.moral + 10); s.besoins.forme = borne(s.besoins.forme - 12); }
    function apresAction(act) {
        const s = sim();
        if (['n1_rue', 'n1_openmic', 'n2_live', 'n5_tournee', 'n3_tv'].includes(act.id)) s.talents.scene = borne(s.talents.scene + 1);
        if (['n1_tiktok', 'n3_clip'].includes(act.id)) s.talents.danse = borne(s.talents.danse + 1);
        if (act.energy > 0) s.besoins.forme = borne(s.besoins.forme - act.energy * 0.12);
        if (act.id === 'gombo') s.boulot = (s.boulot || 0) + 1, s.besoins.moral = borne(s.besoins.moral - 4);
        if (act.id === 'rest') { s.besoins.forme = borne(s.besoins.forme + 15); s.besoins.moral = borne(s.besoins.moral + 5); }
    }

    // Un nouveau jour. Les besoins, eux, baissent au fil des heures (temps.js) ; un bon logement les remonte la nuit
    function finDeTour(nouveauMois, dormi) {
        const s = sim(), confort = LOGEMENTS[s.maison][3] + OBJETS.filter(o => o[2] === 'deco' && s.objets.includes(o[0])).length;
        s.tours++;
        ['forme', 'moral', 'inspi'].forEach(k => { s.besoins[k] = borne(s.besoins[k] + confort); });

        const loyer = X(LOGEMENTS[s.maison][2]);
        if (loyer > 0 && nouveauMois) {
            if (p().cash >= loyer) {
                p().cash -= loyer;
                addNews(`${L('Loyer payé', 'Rent paid', 'Aluguel pago', 'Miete bezahlt')} : −${argent(loyer)}`, 'info');
            } else {
                s.maison = 0;
                const t = L('Plus de quoi payer le loyer : retour chez les parents, avec ta chambre d\'ado intacte.', 'No money for rent: back to your parents, your old room is waiting.', 'Sem dinheiro para o aluguel: de volta à casa dos pais.', 'Kein Geld für die Miete: zurück ins alte Kinderzimmer.');
                noter(t); addNews(t, 'danger');
            }
        }
        // Après une nuit au lit, on repart en forme ; un besoin trop bas coûte de l'énergie
        const bas = BESOINS.filter(b => s.besoins[b[0]] < 20);
        if (dormi) p().energy = Math.max(40, p().energyMax - bas.length * 12);
        if (bas.length) addNews(`${L('Prends soin de toi', 'Take care of yourself', 'Cuide-se', 'Achte auf dich')} : ${bas.map(b => window.T(b[2]).toLowerCase()).join(', ')}`, 'danger');

        if (s.tours % 365 === 0) { // l'anniversaire, une fois par vraie année
            s.age++;
            s.besoins.moral = borne(s.besoins.moral + 20);
            const t = `${L('Joyeux anniversaire', 'Happy birthday', 'Feliz aniversário', 'Alles Gute zum Geburtstag')} : ${s.age} ${L('ans', 'years old', 'anos', 'Jahre')} !`;
            noter(t); addNews(t, 'success');
        }
        Sante.matin(dormi);
        verifierCarriere();
    }

    function verifierCarriere() {
        const s = sim(), et = etape(), obj = et[1]();
        if (!obj.length || !obj.every(o => o[1]() >= o[2])) return;
        s.etape++;
        const gain = X(et[2]);
        p().cash += gain; p().perkPoints += 1; s.pieces += 20;
        const t = `${L('Nouvelle étape', 'New stage', 'Nova etapa', 'Neue Stufe')} : ${nomEtape()}`;
        noter(t);
        addNews(t, 'success');
        setTimeout(() => {
            showEventModal('🏆 ' + nomEtape(), '',
                [{ val: '💰 +' + argent(gain) }, { val: '✨ +1' }, { val: '🪙 +20' }], 'star');
            triggerConfetti();
        }, 700);
    }

    // ───────── ACTIONS DE VIE ─────────
    function payer(cost) {
        if (p().cash < cost) { notify('💰 ✕'); return false; }
        p().cash -= cost; return true;
    }
    function consommer(action, energie) {
        if (energie > 0 && p().energy < energie) { notify('⚡ ✕'); return false; }
        return true;
    }
    function fini() { updateUI(); saveSilencieux(); return true; }
    function saveSilencieux() { if (window.ACTIVE_SAVE_KEY) localStorage.setItem(window.ACTIVE_SAVE_KEY, JSON.stringify(game)); }

    window.apprendre = function (id) {
        if (Temps.dejaFait('cours')) { Guide.manque('demain'); return false; }
        const s = sim(), cout = X(5000 + Math.round(s.talents[id] * s.talents[id] * 60));
        if (s.talents[id] >= 100) return;
        if (!consommer(1, 20) || !payer(cout)) return;
        Temps.fait('cours'); Temps.avancer(60); p().energy -= 20;
        const gain = s.besoins.moral > 40 ? 3 : 2;
        s.talents[id] = borne(s.talents[id] + gain);
        addXP(12);
        
        verifierCarriere(); return fini();
    };
    window.demenager = function (i) {
        const s = sim(), l = LOGEMENTS[i];
        if (i <= s.maison || !payer(X(l[1]))) return;
        s.maison = i; s.besoins.moral = borne(s.besoins.moral + 25);
        const t = `${L('Emménagement', 'Moved in', 'Mudança', 'Einzug')} : ${window.T(l[4])}`;
        noter(t); addNews(t, 'success'); Buzz.presse('maison', window.T(l[4]));
        verifierCarriere(); return fini();
    };
    window.acheterObjet = function (id) {
        const s = sim(), o = OBJETS.find(x => x[0] === id);
        if (s.objets.includes(id)) return;
        if (o[4]) { if ((s.pieces || 0) < o[4]) return; s.pieces -= o[4]; } else if (!payer(X(o[1]))) return;
        s.objets.push(id);
        if (o[2] === 'voiture') s.voiture = id;
        s.besoins.moral = borne(s.besoins.moral + 10);
        noter(`${L('Nouvel achat', 'New purchase', 'Nova compra', 'Neuer Kauf')} : ${window.T(o[3])}`);
        return fini();
    };
    window.conduire = function (id) { sim().voiture = id; return fini(); };
    window.choisirGenre = function (id) { sim().genre = id; };

    // ───────── ÉCRANS ─────────
    // Choix du genre musical, juste après le profil
    function choisirGenreEcran() {
        const P = window.PAYS_ACTIF, d = $('genre-screen');
        d.innerHTML = `<div class="genre-in"><h2>${L('Quelle est ta musique ?', 'What is your music?', 'Qual é a sua música?', 'Was ist deine Musik?')}</h2>
            <div class="genre-list">${P.genres.map((g, i) => `<button data-g="${g[0]}"><b>${g[1]}</b><span>${i === 0 ? '🥇' : TALENTS_FAMILLE[g[2]].map(t => ({ chant: '🎤', danse: '💃', ecriture: '✍️', composition: '🎹', scene: '🎪' }[t])).join(' ')}</span></button>`).join('')}</div></div>`;
        d.classList.remove('hidden');
        d.querySelectorAll('button').forEach(b => b.onclick = () => {
            window.choisirGenre(b.dataset.g);
            d.classList.add('hidden');
            noter(`${L('Premiers pas en', 'First steps in', 'Primeiros passos em', 'Erste Schritte:')} ${nomGenre(b.dataset.g)}, ${P.city}`);
            saveSilencieux();
        });
    }
    function profilChoisi(avatar) {
        const s = sim();
        s.profil = avatar.id;
        s.talents[avatar.talent] = 25;
        choisirGenreEcran();
    }

    // ───────── ÉVÉNEMENTS DE VIE ─────────
    const R = () => game.player.relations;
    const b = (k, v) => { sim().besoins[k] = borne(sim().besoins[k] + v); };
    const aff = (k, v) => { R()[k].affection = borne((R()[k].affection || 50) + v); };
    const prenom = () => { const l = window.PAYS_ACTIF.prenoms; return l[Math.floor(Math.random() * l.length)]; };
    let rencontre = '';
    function evenementsVie() {
        const E = (id, icon, t, d, cond, choix, extra) => Object.assign({ id, icon, title: L(...t), desc: L(...d), condition: cond, choices: choix.map(c => ({ text: L(...c[0]), action: c[1] })) }, extra);
        return [
            E('rencontre', '💌', ['Une belle rencontre', 'A lovely encounter', 'Um belo encontro', 'Eine schöne Begegnung'],
                ['Tu parles des heures avec quelqu\'un après un concert. Vous échangez vos numéros.', 'You talk for hours with someone after a gig. You swap numbers.', 'Você conversa por horas com alguém depois de um show. Trocam números.', 'Nach einem Konzert redet ihr stundenlang und tauscht Nummern.'],
                () => !R().partner.name && sim().besoins.social > 35,
                [[['Proposer un café', 'Suggest a coffee', 'Convidar para um café', 'Kaffee vorschlagen'], () => { rencontre = prenom(); R().partner.name = rencontre; R().partner.status = 'couple'; R().partner.affection = 45; b('moral', 20); noter(`${L('Rencontre avec', 'Met', 'Conheceu', 'Kennengelernt:')} ${rencontre}`); }],
                 [['Rester concentré sur la musique', 'Focus on music', 'Focar na música', 'Auf die Musik konzentrieren'], () => { b('inspi', 15); }]]),
            E('mariage', '💍', ['Et si on se mariait ?', 'Shall we get married?', 'Vamos nos casar?', 'Wollen wir heiraten?'],
                ['Tout le monde attend votre réponse, surtout vos deux familles.', 'Everyone is waiting for your answer, both families most of all.', 'Todos esperam a resposta, principalmente as famílias.', 'Alle warten auf eure Antwort, vor allem beide Familien.'],
                () => R().partner.name && R().partner.status !== 'marié' && R().partner.affection >= 85 && sim().tours >= 98,
                [[['Organiser la fête', 'Plan the party', 'Organizar a festa', 'Die Feier planen'], () => { R().partner.status = 'marié'; p().cash = Math.max(0, p().cash - X(150000)); b('moral', 40); aff('family', 20); noter(`${L('Mariage avec', 'Married', 'Casamento com', 'Hochzeit mit')} ${R().partner.name}`); }],
                 [['Attendre encore un peu', 'Wait a little longer', 'Esperar mais um pouco', 'Noch etwas warten'], () => { aff('partner', -10); }]]),
            E('famille', '🎂', ['Grande fête de famille', 'Big family party', 'Grande festa de família', 'Großes Familienfest'],
                ['Tes grands-parents fêtent leurs 50 ans de mariage le soir d\'une répétition.', 'Your grandparents celebrate 50 years of marriage on a rehearsal night.', 'Seus avós fazem 50 anos de casados em noite de ensaio.', 'Goldene Hochzeit der Großeltern, genau am Probenabend.'],
                () => true,
                [[['Y aller et chanter pour eux', 'Go and sing for them', 'Ir e cantar para eles', 'Hingehen und singen'], () => { aff('family', 20); b('moral', 15); p().energy = Math.max(0, p().energy - 15); }],
                 [['Répéter quand même', 'Rehearse anyway', 'Ensaiar mesmo assim', 'Trotzdem proben'], () => { aff('family', -12); sim().talents.scene = borne(sim().talents.scene + 4); }]]),
            E('demenagement', '📦', ['Un ami déménage', 'A friend is moving', 'Um amigo vai se mudar', 'Ein Umzug bei Freunden'],
                ['Quatrième étage, sans ascenseur, avec un piano.', 'Fourth floor, no lift, with a piano.', 'Quarto andar, sem elevador, com piano.', 'Vierter Stock, kein Aufzug, mit Klavier.'],
                () => true,
                [[['Donner un coup de main', 'Lend a hand', 'Dar uma mão', 'Mit anpacken'], () => { aff('crew', 20); b('social', 20); b('forme', -15); }],
                 [['Payer des déménageurs', 'Pay for movers', 'Pagar a mudança', 'Umzugsfirma bezahlen'], () => { p().cash = Math.max(0, p().cash - X(20000)); aff('crew', 12); }]]),
            E('animal', '🐈', ['Un chaton devant ta porte', 'A kitten at your door', 'Um gatinho na porta', 'Ein Kätzchen vor der Tür'],
                ['Il miaule en rythme. Presque juste.', 'It meows in rhythm. Almost in tune.', 'Ele mia no ritmo. Quase afinado.', 'Es miaut im Takt. Fast richtig.'],
                () => !sim().chat && sim().maison > 0,
                [[["L'adopter", 'Adopt it', 'Adotar', 'Aufnehmen'], () => { sim().chat = true; b('moral', 30); noter(L('Adoption d\'un chaton', 'Adopted a kitten', 'Adotou um gatinho', 'Ein Kätzchen aufgenommen')); }],
                 [['Lui trouver une famille', 'Find it a home', 'Achar um lar', 'Ein Zuhause suchen'], () => { b('moral', 10); p().buzz += 3; }]]),
            E('lettre', '✉️', ["La lettre d'un enfant", "A child's letter", 'A carta de uma criança', 'Der Brief eines Kindes'],
                ['« Je chante ta chanson quand j\'ai peur du noir. »', '"I sing your song when I am scared of the dark."', '"Canto sua música quando tenho medo do escuro."', '„Ich singe dein Lied, wenn ich Angst im Dunkeln habe."'],
                () => p().fans >= 500,
                [[['Répondre à la main', 'Write back by hand', 'Responder à mão', 'Von Hand antworten'], () => { b('inspi', 30); b('moral', 20); p().fans += 150; }],
                 [['Enregistrer un message vidéo', 'Record a video message', 'Gravar um vídeo', 'Eine Videobotschaft drehen'], () => { p().buzz += 8; p().fans += 300; b('moral', 10); }]]),
            E('manager', '🤝', ['Quelqu\'un croit en toi', 'Someone believes in you', 'Alguém acredita em você', 'Jemand glaubt an dich'],
                ['Une personne du métier propose de gérer ton agenda et tes contrats.', 'A professional offers to run your diary and contracts.', 'Alguém do ramo quer cuidar da sua agenda e contratos.', 'Ein Profi will Termine und Verträge für dich regeln.'],
                () => !R().manager.name && p().fans >= 1000,
                [[['Travailler ensemble', 'Work together', 'Trabalhar juntos', 'Zusammenarbeiten'], () => { R().manager.name = prenom(); R().manager.status = 'actif'; R().manager.affection = 50; p().perkPoints++; noter(`${L('Nouveau manager', 'New manager', 'Novo empresário', 'Neues Management')} : ${R().manager.name}`); }],
                 [['Rester libre', 'Stay independent', 'Continuar independente', 'Unabhängig bleiben'], () => { b('moral', 10); }]]),
            E('fatigue', '🌙', ['Besoin de souffler', 'Time to breathe', 'Hora de respirar', 'Zeit zum Durchatmen'],
                ['Tu t\'es endormi sur ton cahier de chansons. Ta famille s\'inquiète.', 'You fell asleep on your songbook. Your family worries.', 'Você dormiu sobre o caderno de músicas. A família se preocupa.', 'Du bist auf dem Songheft eingeschlafen. Deine Familie sorgt sich.'],
                () => sim().besoins.forme < 35,
                [[['Prendre quelques jours', 'Take a few days off', 'Tirar uns dias', 'Ein paar Tage frei nehmen'], () => { b('forme', 45); b('moral', 15); p().buzz = Math.max(0, p().buzz - 4); }],
                 [['Continuer', 'Keep going', 'Continuar', 'Weitermachen'], () => { b('forme', -10); b('moral', -10); addXP(30); }]])
        ];
    }

    window.Sim = {
        etat: sim, noter, nomEtape, nomGenre, bonusQualite, multiStreams, multiFans, apresSon, apresConcert, apresAction,
        finDeTour, verifierCarriere, profilChoisi, evenementsVie, moisCourt,
        maison: () => LOGEMENTS[sim().maison][0], objets: () => sim().objets, voiture: () => sim().voiture,
        donnees: { OBJETS, LOGEMENTS, TALENTS, TALENTS_FAMILLE, ETAPES, BESOINS, famille }, objectifs: () => etape()[1](), prime: () => etape()[2],
        nomLogement: () => window.T(LOGEMENTS[sim().maison][4])
    };
})();
