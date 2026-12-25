/**
 * STARLIFE — La carrière en grand
 * Styles à apprendre et à mélanger, vrais projets d'album, contrats de label, ton propre label,
 * tournées ville par ville, Top 10 de la semaine, cérémonie de fin d'année et palmarès.
 * Tout vit dans game.sim.car. Tous les prix sont en F CFA. Noms de labels, de magazines et d'artistes : fictifs.
 */
window.REGLAGES_CARRIERE = {
    apprendre: 4, bonusStyle: 8,          // maîtrise gagnée par enregistrement ; qualité en plus au maximum
    tendance: 1.3, demode: .88, jours: 14, // un genre à la mode pendant deux semaines
    fusion: 600000, fusions: 3, seuilFusion: 40,
    promoParJour: 2, vente: 900,           // F par album vendu la première semaine
    label: { niveau: 7, fans: 200000, prix: 30000000 },
    datesAvantFin: 3                       // jours laissés pour jouer chaque date de tournée
};
// Styles du monde entier : [id, nom, famille, prix, pièces]. Les six styles de ton pays sont déjà à toi.
window.GENRES_MONDE = [
    ['m_reggae', 'Reggae', 'roots', 60000, 15], ['m_soul', 'Soul', 'love', 80000, 15], ['m_trap', 'Trap', 'rap', 120000, 15], ['m_disco', 'Disco', 'dance', 160000, 15],
    ['m_lofi', 'Lo-fi', 'pop', 200000, 20], ['m_blues', 'Blues', 'roots', 300000, 20], ['m_salsa', 'Salsa', 'dance', 450000, 20], ['m_punk', 'Punk', 'rock', 600000, 20],
    ['m_gospel', 'Gospel', 'love', 900000, 25], ['m_reggaeton', 'Reggaeton', 'dance', 1500000, 25], ['m_jazz', 'Jazz', 'love', 2500000, 25], ['m_synth', 'Synthwave', 'pop', 4000000, 30],
    ['m_metal', 'Metal', 'rock', 7000000, 30], ['m_rumba', 'Rumba', 'roots', 12000000, 30], ['m_hyper', 'Hyperpop', 'pop', 25000000, 35], ['m_slam', 'Slam', 'rap', 40000000, 35],
    ['m_comedie', ['Comédie musicale', 'Musical', 'Musical', 'Musical'], 'pop', 80000000, 40], ['m_symph', ['Symphonique', 'Symphonic', 'Sinfônico', 'Sinfonisch'], 'roots', 150000000, 40]
];
(function () {
    'use strict';
    const R = window.REGLAGES_CARRIERE, X = window.Telephone, F = window.Buzz.F;
    const L = (...a) => window.T(a), S = () => Sim.etat(), p = () => game.player, jour = () => S().tours || 0, au = l => l[Math.floor(Math.random() * l.length)];
    const borne = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), attendre = ms => new Promise(ok => setTimeout(ok, ms)), val = n => `${nbCourt(convertPrice(n))} ${symbole()}`, arg = n => `${nbCourt(n)} ${symbole()}`;
    const h = (q, k = 0) => { let n = 7 + k * 131; for (const c of String(q)) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n >>> 3; };
    const vaut = n => n * 3e6 / (3e6 + p().fans); // plus on est connu, plus chaque nouveau fan se mérite
    // L'état : styles, projet d'album, contrat, label à toi, tournée, Top 10, trophées
    const E = () => { const s = S(), c = s.car = s.car || {}; if (!c.v) Object.assign(c, { v: 1, sty: {}, acquis: [], fus: [], proj: null, der: {}, ct: null, rep: 0, honore: 0, offres: {}, mon: null, tour: null, tours: 0, top: null, n1: 0, tro: [], an: null, soir: null, pal: {}, sing: 0 }); return c; };
    const dehors = () => p().inventory.released, sons = () => dehors().filter(s => !s.isAlbum), albums = () => dehors().filter(s => s.isAlbum);
    const payer = n => { if (p().cash < n) { Guide.manque('argent', n); return false; } p().cash -= n; return true; };
    const effort = e => { if (p().energy < e) { Guide.manque('energie', e); return false; } p().energy -= e; return true; };
    let doute = ''; // un geste qu'on ne peut pas reprendre se touche deux fois
    const sur = k => { if (doute === k) { doute = ''; return true; } doute = k; setTimeout(() => { if (doute === k) doute = ''; }, 4000); notify(L('👆 Touche encore pour confirmer', '👆 Tap again to confirm', '👆 Toque de novo para confirmar', '👆 Zum Bestätigen nochmal tippen')); return false; };
    const fini = t => { if (t) va(t); updateUI(); sauver(); };
    const va = (t, x) => X.va('carriere', t, x);

    // ═════════ 1. LES STYLES ═════════
    const FAM = { rap: ['🎤', ['Rap', 'Rap', 'Rap', 'Rap']], pop: ['🌟', ['Pop', 'Pop', 'Pop', 'Pop']], dance: ['🪩', ['Danse', 'Dance', 'Dança', 'Tanz']], roots: ['🪘', ['Racines', 'Roots', 'Raízes', 'Wurzeln']], love: ['❤️', ['Chansons douces', 'Love songs', 'Românticas', 'Balladen']], rock: ['🎸', ['Rock', 'Rock', 'Rock', 'Rock']] };
    const fusions = () => ((game.sim || {}).car || {}).fus || [];
    // [id, nom, famille] pour un style d'ici, du monde, ou inventé par le joueur
    function genre(id) {
        const g = window.PAYS_ACTIF.genres.find(x => x[0] === id); if (g) return g;
        const m = window.GENRES_MONDE.find(x => x[0] === id); if (m) return [m[0], window.T(m[1]), m[2]];
        const f = fusions().find(x => x.id === id); return f ? [f.id, proteger(f.n), f.fam] : null;
    }
    const miens = () => [...window.PAYS_ACTIF.genres.map(g => g[0]), ...E().acquis, ...E().fus.map(f => f.id)];
    const maitrise = id => Math.floor((((game.sim || {}).car || {}).sty || {})[id] || 0);
    const etoiles = v => '★'.repeat(v >= 100 ? 5 : v >= 75 ? 4 : v >= 50 ? 3 : v >= 25 ? 2 : 1);
    const mode = (j = jour()) => { const l = Object.keys(FAM), n = Math.floor(j / R.jours), a = l[(n * 5 + h('mode' + n) % 3) % 6]; return { oui: a, non: l[(l.indexOf(a) + 3) % 6], reste: R.jours - j % R.jours }; };
    function audience(id) { // ce que le style fait gagner ou perdre en écoutes
        const f = fusions().find(x => x.id === id), g = genre(id), m = mode();
        return (f ? 1.12 + maitrise(id) * .002 : 1) * (g && g[2] === m.oui ? R.tendance : g && g[2] === m.non ? R.demode : 1);
    }
    function pratiquer(id, n = R.apprendre) {
        const c = E(), a = maitrise(id), b = c.sty[id] = borne((c.sty[id] || 0) + n + (id === S().genre ? 1 : 0));
        [25, 50, 75, 100].forEach(v => { if (a < v && b >= v) { const t = `🎼 ${genre(id)[1]} ${etoiles(v)}`; addNews(t, 'success'); notify(t, 'success'); if (v === 100) { S().pieces += 10; Sim.noter(`${L('Style maîtrisé', 'Style mastered', 'Estilo dominado', 'Stil gemeistert')} : ${genre(id)[1]}`); } } });
    }
    function apprendreStyle(id) {
        const m = window.GENRES_MONDE.find(x => x[0] === id), c = E(); if (!m || c.acquis.includes(id)) return;
        const pris = () => { c.acquis.push(id); c.sty[id] = c.sty[id] || 5; triggerConfetti(); notify(`🎼 ${window.T(m[1])} ✓`, 'success'); X.ouvrir('carriere', 'styles'); fini(); };
        X.fermer();
        Monde.roue(null, [
            { ic: '💰', nom: L('Payer un professeur', 'Pay a teacher', 'Pagar um professor', 'Lehrer bezahlen'), c: val(m[3]), off: p().cash < convertPrice(m[3]), fn: () => { if (payer(convertPrice(m[3]))) pris(); } },
            { ic: '🪙', nom: L('Pièces ou vidéos', 'Coins or videos', 'Moedas ou vídeos', 'Münzen oder Videos'), c: Boutique.tarif(id, m[4]), fn: () => Boutique.payer(id, m[4], pris, () => X.ouvrir('carriere', 'styles')) },
            { ic: '↩️', nom: L('Retour', 'Back', 'Voltar', 'Zurück'), fn: () => X.ouvrir('carriere', 'styles') }]);
    }
    let melA = '', melB = '';
    const pretFusion = () => miens().filter(id => maitrise(id) >= R.seuilFusion && !fusions().some(f => f.id === id));
    const motFusion = (a, b) => { const x = String(genre(a)[1]).split(/[\s/&-]/)[0], y = String(genre(b)[1]).split(/[\s/&-]/)[0]; return x.length > 3 && y.length > 3 ? x.slice(0, Math.ceil(x.length / 2)) + y.slice(Math.floor(y.length / 2)).toLowerCase() : `${x} ${y}`; };
    function fusionner(nom) {
        const c = E(), n = nettoyer(nom || '').slice(0, 18) || (melA && melB ? motFusion(melA, melB) : '');
        if (!melA || !melB || melA === melB || c.fus.length >= R.fusions) return;
        if (p().energy < 40) return Guide.manque('energie', 40);
        if (!payer(convertPrice(R.fusion * Math.pow(6, c.fus.length)))) return; p().energy -= 40;
        c.fus.push({ id: 'fx' + (c.fus.length + 1), n, a: melA, b: melB, fam: genre(melA)[2], j: jour() }); c.sty['fx' + c.fus.length] = 20; melA = melB = '';
        p().buzz += 25; triggerConfetti(); const t = `${L('Style inventé', 'New style invented', 'Estilo inventado', 'Neuer Stil erfunden')} : ${n}`; Sim.noter(t); addNews('🧪 ' + t, 'success'); notify('🧪 ' + t, 'success'); fini('styles');
    }
    function vStyles() {
        const m = mode(), c = E(), ligne = id => { const g = genre(id), v = maitrise(id), fam = g[2] === m.oui ? ' 🔥' : g[2] === m.non ? ' 🧊' : ''; return `<button class="${id === S().genre ? 'is-on' : ''}" onclick="Carriere.preferer('${id}')"><i class="k-ic">${FAM[g[2]][0]}</i><span><b>${g[1]}${fam}</b><div class="t-but"><div><i style="width:${v}%"></i></div></div></span><small>${etoiles(v)}</small></button>`; };
        const pris = pretFusion(), prix = convertPrice(R.fusion * Math.pow(6, c.fus.length)), choix = (qui, autre) => `<div class="v-choix">${pris.filter(id => id !== autre).map(id => `<button class="${id === qui.v ? 'is-on' : ''}" onclick="Carriere.melange('${qui.k}','${id}')">${genre(id)[1]}</button>`).join('')}</div>`;
        return `<p class="t-tend">${F(['🔥 À la mode encore {n} jours : {a}. 🧊 Moins écouté : {b}.', '🔥 In fashion for {n} more days: {a}. 🧊 Less played: {b}.', '🔥 Na moda por mais {n} dias: {a}. 🧊 Menos ouvido: {b}.', '🔥 Noch {n} Tage angesagt: {a}. 🧊 Weniger gehört: {b}.'], { n: m.reste, a: `${FAM[m.oui][0]} ${L(...FAM[m.oui][1])}`, b: `${FAM[m.non][0]} ${L(...FAM[m.non][1])}` })}</p>
            <h3>${L('Tes styles', 'Your styles', 'Seus estilos', 'Deine Stile')}</h3><p class="k-aide">${L('Chaque son enregistré te fait progresser. Touche un style pour en faire ton style principal.', 'Every song you record makes you better. Tap a style to make it your main one.', 'Cada música gravada te faz melhorar. Toque num estilo para torná-lo o principal.', 'Jeder Song macht dich besser. Tippe auf einen Stil, um ihn zum Hauptstil zu machen.')}</p><div class="t-liste">${miens().map(ligne).join('')}</div>
            <h3>🧪 ${L('Inventer un style', 'Invent a style', 'Inventar um estilo', 'Einen Stil erfinden')} ${c.fus.length}/${R.fusions}</h3>${c.fus.length >= R.fusions ? '' : pris.length < 2 ? `<p class="k-aide">${F(['Il te faut deux styles à {n} % de maîtrise.', 'You need two styles at {n}% mastery.', 'Você precisa de dois estilos com {n}% de domínio.', 'Du brauchst zwei Stile mit {n} % Können.'], { n: R.seuilFusion })}</p>`
                : `${choix({ k: 'a', v: melA }, melB)}<p class="k-plus">+</p>${choix({ k: 'b', v: melB }, melA)}${melA && melB ? `<form class="t-ecrire" onsubmit="event.preventDefault();Carriere.fusionner(document.getElementById('k-nom').value)"><input id="k-nom" maxlength="18" autocomplete="off" value="${proteger(motFusion(melA, melB))}"></form><button class="btn large" onclick="Carriere.fusionner(document.getElementById('k-nom').value)">🧪 ${L('Inventer', 'Invent', 'Inventar', 'Erfinden')} <small>${arg(prix)} · −40⚡</small></button>` : ''}`}
            <h3>${L('Styles du monde', 'World styles', 'Estilos do mundo', 'Stile der Welt')} ${c.acquis.length}/${window.GENRES_MONDE.length}</h3><div class="t-liste">${window.GENRES_MONDE.filter(x => !c.acquis.includes(x[0]) && !window.PAYS_ACTIF.genres.some(g => g[0] === x[0])).map(x => `<button onclick="Carriere.apprendre('${x[0]}')"><i class="k-ic">${FAM[x[2]][0]}</i><span><b>${window.T(x[1])}</b><small>${L(...FAM[x[2]][1])}</small></span><small>${val(x[3])}</small></button>`).join('')}</div>`;
    }
    const preferer = id => { S().genre = id; notify(`🎼 ${genre(id)[1]}`, 'success'); fini('styles'); };

    // ═════════ 2. LES ALBUMS ═════════
    // id, icône, nom, pistes min, pistes max, prix, énergie, force, pause en jours, niveau
    const TYPES = [
        ['ep', '📀', ['EP', 'EP', 'EP', 'EP'], 3, 5, 100000, 40, 3, 10, 1],
        ['album', '💽', ['Album', 'Album', 'Álbum', 'Album'], 6, 10, 1200000, 70, 7, 21, 3],
        ['live', '🎙️', ['Album en public', 'Live album', 'Álbum ao vivo', 'Live-Album'], 0, 0, 2000000, 50, 4, 42, 4],
        ['double', '💿', ['Double album', 'Double album', 'Álbum duplo', 'Doppelalbum'], 12, 18, 20000000, 90, 11, 49, 7],
        ['best', '👑', ['Le meilleur de moi', 'Greatest hits', 'Grandes sucessos', 'Das Beste von mir'], 10, 10, 5000000, 40, 5, 98, 6]
    ];
    const THEMES = [['amour', '❤️', 'love', ['Amour', 'Love', 'Amor', 'Liebe']], ['fete', '🎉', 'dance', ['Fête', 'Party', 'Festa', 'Party']], ['quartier', '🏙️', 'rap', ['Mon quartier', 'My street', 'Meu bairro', 'Mein Viertel']], ['voyage', '🌍', 'roots', ['Voyage', 'Journey', 'Viagem', 'Reise']], ['liberte', '⚡', 'rock', ['Liberté', 'Freedom', 'Liberdade', 'Freiheit']], ['reve', '🌟', 'pop', ['Rêves', 'Dreams', 'Sonhos', 'Träume']]];
    const FONDS = ['linear-gradient(140deg,#FF6A3D,#D7263D)', 'linear-gradient(140deg,#FFC93C,#F08A24)', 'linear-gradient(140deg,#1B7FDB,#122B6B)', 'linear-gradient(140deg,#18A66A,#0B4A3E)', 'linear-gradient(140deg,#8A5BD6,#34206B)', 'linear-gradient(140deg,#FF8FB8,#C22F73)', 'linear-gradient(140deg,#20262B,#5C6B75)', 'linear-gradient(140deg,#F7E9D2,#D8B98A)', 'linear-gradient(140deg,#5AD1D8,#156F86)', 'conic-gradient(from 45deg,#FF4B3E,#FFC93C,#18A66A,#1B7FDB,#8A5BD6,#FF4B3E)'];
    const MOTIFS = ['moi', '🌙', '🔥', '💎', '🦋', '🌊', '🎧', '🚀', '🌹', '⚡', '🦁', '🐘', '🎭', '👑', '🪐', '🐉'], MOTIF_LUXE = { '👑': 15, '🪐': 15, '🐉': 20 };
    const type = id => TYPES.find(t => t[0] === id), couverture = (c, classe = '') => `<i class="k-couv ${classe}" style="background:${FONDS[c[0]]}">${c[1] === 'moi' ? X.tete('moi') : c[1]}</i>`;
    const piste = id => p().inventory.songs.find(s => s.id === id) || dehors().find(s => s.id === id);
    const libres = () => [...p().inventory.songs, ...sons().filter(s => !s.al && (s.weeksOld || 0) < 21)].sort((a, b) => b.quality - a.quality);
    const attente = t => { const d = E().der, a = d[t[0]] === undefined ? 0 : d[t[0]] + t[8] - jour(), b = d.tout === undefined ? 0 : d.tout + 7 - jour(); return Math.max(0, a, b); };
    // Ce qui manque pour lancer ce projet, ou rien
    function blocage(t) {
        const a = attente(t); if (a) return `⏳ ${a} ${L('j', 'd', 'd', 'T.')}`;
        if (p().level < t[9]) return `📈 ${t[9]}`;
        if (t[0] === 'live') { const n = game.stats.concertsDone - (E().der.liveC || 0); return n < 6 ? `🎤 ${n}/6` : ''; }
        if (t[0] === 'best') return sons().length < 20 ? `🎵 ${sons().length}/20` : '';
        return libres().length < t[3] ? `🎵 ${libres().length}/${t[3]}` : '';
    }
    function commencer(id) {
        const t = type(id), c = E(); if (c.proj || blocage(t) || !payer(convertPrice(t[5]))) return;
        const pi = id === 'live' ? [] : id === 'best' ? sons().sort((a, b) => b.streams - a.streams).slice(0, 10).map(s => s.id) : libres().slice(0, t[3]).map(s => s.id);
        c.proj = { t: id, n: Monde.titreAuto(), th: (THEMES.find(x => x[2] === Sim.donnees.famille(S().genre)) || THEMES[0])[0], c: [h(p().name + jour()) % 9, 'moi'], pi, hy: 0, faits: {}, j: jour() };
        fini('albums');
    }
    // La note du disque : les chansons d'abord, puis l'unité, la variété et le thème
    function apercu(P) {
        const l = P.pi.map(piste).filter(Boolean), n = l.length, t = type(P.t), k = [];
        if (P.t === 'live') return { q: Math.round(borne(35 + S().talents.scene * .5 + Math.min(12, game.stats.concertsDone * .2))), k: [['🎪', L('Ta présence sur scène fait tout', 'Your stage presence does it all', 'Sua presença de palco faz tudo', 'Deine Bühnenpräsenz macht alles')]] };
        if (!n) return { q: 0, k };
        let q = l.reduce((a, s) => a + s.quality, 0) / n;
        const fam = {}; l.forEach(s => { const f = Sim.donnees.famille(s.theme); fam[f] = (fam[f] || 0) + 1; });
        const fort = Math.max(...Object.values(fam)) / n, styles = new Set(l.map(s => s.theme)).size, th = THEMES.find(x => x[0] === P.th);
        if (fort >= .7) { q += 4; k.push(['🧩', L('Un son bien à toi', 'A sound of your own', 'Um som só seu', 'Ein ganz eigener Klang'), 4]); }
        else if (styles >= 4) { q += 5; k.push(['🌈', L('Plein de styles différents', 'Lots of different styles', 'Muitos estilos diferentes', 'Viele verschiedene Stile'), 5]); }
        if ((fam[th[2]] || 0) / n >= .4) { q += 4; k.push([th[1], L('Le thème colle aux chansons', 'The theme fits the songs', 'O tema combina com as músicas', 'Das Thema passt zu den Songs'), 4]); }
        if (n >= t[4] && n > 5) { q += 3; k.push(['📏', L('Disque bien rempli', 'A packed record', 'Disco bem recheado', 'Volle Platte'), 3]); }
        const s = l.reduce((a, x) => a + x.quality, 0) / n; return { q: Math.round(borne(s + (q - s) * Math.min(1, (112 - s) / 30), 5)), k }; // tout près de 100, les bonus comptent moins
    }
    const PROMOS = [ // id, icône, nom, prix, énergie, attente
        ['single', '🎵', ['Sortir un single', 'Release a single', 'Lançar um single', 'Single veröffentlichen'], 0, 15, 18],
        ['radio', '📻', ['Tour des radios', 'Radio tour', 'Rodada de rádios', 'Radio-Runde'], 0, 25, 14],
        ['ecoute', '🎧', ['Écoute avec les fans', 'Listening party', 'Audição com os fãs', 'Hörparty mit Fans'], 40000, 20, 16],
        ['clip', '🎬', ['Tourner un clip', 'Shoot a video', 'Gravar um clipe', 'Musikvideo drehen'], 300000, 30, 22],
        ['affiches', '🏙️', ['Affiches en ville', 'City posters', 'Cartazes na cidade', 'Plakate in der Stadt'], 1200000, 5, 18],
        ['pub', '📺', ['Pub offerte', 'Free ad spot', 'Anúncio grátis', 'Gratis-Werbespot'], 0, 0, 14]
    ];
    function promo(id) {
        const P = E().proj, o = PROMOS.find(x => x[0] === id); if (!P || P.faits[id]) return;
        const fait = () => { P.faits[id] = 1; P.hy = borne(P.hy + o[5]); p().buzz += Math.round(o[5] / 3); notify(`${o[1]} 📣 +${o[5]}`, 'success'); fini('albums'); };
        if (id === 'pub') { X.fermer(); return Boutique.video(() => { fait(); X.ouvrir('carriere', 'albums'); }); }
        if (Temps.dejaFait('promoalbum', R.promoParJour)) return Guide.manque('demain');
        let single = null;
        if (id === 'single') { single = P.pi.map(i => p().inventory.songs.find(s => s.id === i)).filter(Boolean).sort((a, b) => b.quality - a.quality)[0]; if (!single && P.t !== 'live' && P.t !== 'best') return notify(L('🎵 Toutes ces chansons sont déjà sorties', '🎵 All these songs are already out', '🎵 Todas essas músicas já saíram', '🎵 Alle Songs sind schon draußen')); }
        if (p().energy < o[4]) return Guide.manque('energie', o[4]);
        if (!payer(convertPrice(o[3]))) return; p().energy -= o[4];
        Temps.fait('promoalbum'); Temps.avancer(40);
        if (single) { p().inventory.songs = p().inventory.songs.filter(s => s !== single); dehors().unshift(single); sonSorti(single); E().sing++; }
        fait();
    }
    const JOURNAUX = [['🎩', ['L’Oreille Pointue', 'The Pointy Ear', 'O Ouvido Afiado', 'Das Spitze Ohr'], -9], ['🛋️', ['Radio Canapé', 'Sofa Radio', 'Rádio Sofá', 'Radio Sofa'], 7], ['🐓', ['Le Coq Matinal', 'The Morning Rooster', 'O Galo da Manhã', 'Der Morgenhahn'], 0]];
    const AVIS = [
        [['Mon chat a quitté la pièce. Il a bien fait.', 'My cat left the room. Wise cat.', 'Meu gato saiu da sala. Fez bem.', 'Meine Katze ist gegangen. Kluge Katze.'], ['La pochette est jolie.', 'The cover is pretty.', 'A capa é bonita.', 'Das Cover ist hübsch.'], ['Le silence entre les pistes est réussi.', 'The silence between tracks is great.', 'O silêncio entre as faixas é ótimo.', 'Die Stille zwischen den Songs ist gelungen.']],
        [['On tape du pied. Un seul, mais quand même.', 'My foot is tapping. Just one, but still.', 'Bati o pé. Um só, mas bati.', 'Der Fuß wippt. Nur einer, aber immerhin.'], ['Trois bonnes chansons et un joli chapeau.', 'Three good songs and a nice hat.', 'Três boas músicas e um belo chapéu.', 'Drei gute Songs und ein schöner Hut.'], ['Parfait pour faire la vaisselle avec le sourire.', 'Perfect for doing dishes with a smile.', 'Perfeito para lavar louça sorrindo.', 'Perfekt, um lächelnd abzuspülen.']],
        [['J’ai raté mon arrêt de bus. Deux fois.', 'I missed my bus stop. Twice.', 'Perdi meu ponto de ônibus. Duas vezes.', 'Ich habe meine Haltestelle verpasst. Zweimal.'], ['Même mon plombier fredonne la piste 4.', 'Even my plumber hums track 4.', 'Até meu encanador canta a faixa 4.', 'Sogar mein Klempner summt Song 4.'], ['On l’a passé à la rédaction jusqu’à minuit.', 'We played it at the office until midnight.', 'Tocamos na redação até meia-noite.', 'Lief bei uns in der Redaktion bis Mitternacht.']],
        [['Un disque que nos enfants nous voleront.', 'A record our kids will steal from us.', 'Um disco que nossos filhos vão roubar da gente.', 'Eine Platte, die uns unsere Kinder klauen werden.'], ['J’ai pleuré, dansé, puis racheté un tourne-disque.', 'I cried, danced, then bought a turntable.', 'Chorei, dancei e comprei uma vitrola.', 'Geweint, getanzt, dann einen Plattenspieler gekauft.'], ['Dix sur dix. J’aurais mis onze, mais on m’a dit non.', 'Ten out of ten. I wanted eleven, they said no.', 'Nota dez. Eu queria dar onze, não deixaram.', 'Zehn von zehn. Elf durfte ich nicht geben.']]
    ];
    function sortir() {
        const c = E(), P = c.proj; if (!P) return; const t = type(P.t), A = apercu(P), l = P.pi.map(piste).filter(Boolean);
        if (t[3] && l.length < t[3]) return notify(`🎵 ${l.length}/${t[3]}`);
        if (p().energy < t[6]) return Guide.manque('energie', t[6]);
        p().energy -= t[6]; Temps.avancer(90);
        const id = 'album_' + Date.now(), k = t[7] / 7, elan = .6 + P.hy / 100, avant = p().fans;
        // Les inédits du disque sortent avec lui, sans passer par le distributeur
        l.forEach(s => { if (P.t !== 'best') s.al = id; if (p().inventory.songs.includes(s)) { p().inventory.songs = p().inventory.songs.filter(x => x !== s); dehors().unshift(s); sonSorti(s); } });
        const ventes = Math.round((60 + p().fans * .045) * A.q / 100 * k * elan * (.9 + Math.random() * .2)), brut = Math.floor(convertPrice(ventes * R.vente) * (1 - (p().label ? p().label.cut : 0)));
        // Au-delà d'un certain succès, chaque disque de plus rapporte un peu moins
        const plaf = convertPrice(4e6), recette = brut > plaf ? Math.floor(plaf * Math.pow(brut / plaf, .64)) : brut;
        const fans = Math.floor(vaut((1200 * p().level + avant * .035) * A.q / 100 * k * elan) * getMultiplier('fans_multiplier'));
        const notes = JOURNAUX.map((x, i) => Math.round(borne(A.q + x[2] + Math.random() * 12 - 6, 5) / 10 * 2) / 2), rivaux = Artistes.chezToi().map(a => Artistes.fans(a.q) * (.012 + h(a.n, jour()) % 20 / 1000));
        const rang = 1 + rivaux.filter(v => v > ventes).length, a = { id, name: P.n, theme: (l[0] || {}).theme || S().genre, quality: A.q, weeksOld: 0, isAlbum: true, streams: 0, co: t[7], ty: P.t, cv: P.c, np: l.length, cr: notes, av: notes.map((n, i) => h(id, i) % 3), vt: ventes, rg: rang, j: jour() };
        dehors().unshift(a); p().cash += recette; game.stats.totalEarnings += recette; p().fans += fans; p().buzz += Math.round(10 + P.hy * .35 * Math.min(1.4, k));
        c.der[P.t] = c.der.tout = jour(); if (P.t === 'live') c.der.liveC = game.stats.concertsDone; c.proj = null;
        compter('alb', 1); if (rang === 1) { S().pieces += 5; }
        addXP(Math.round(120 * k * A.q / 50)); Sim.noter(`${L(...t[2])} : ${a.name}`); Buzz.presse('son', a.name); addNews(`💽 « ${a.name} » : ${nbCourt(ventes)} ${L('ventes', 'sales', 'vendas', 'Verkäufe')}`, 'success');
        a.gain = [recette, fans]; triggerConfetti(); Sim.verifierCarriere(); updateUI(); sauver(); va('disque', id);
    }
    function vDisque(id) {
        const a = dehors().find(x => x.id === id); if (!a) return vAlbums();
        const notes = a.cr || [], ligne = (n, i) => `<div><i class="k-ic">${JOURNAUX[i][0]}</i><span><b>${L(...JOURNAUX[i][1])}</b><small>${L(...AVIS[n < 4 ? 0 : n < 6.5 ? 1 : n < 8.5 ? 2 : 3][a.av[i]])}</small></span><b class="k-note">${n}</b></div>`;
        return `<div class="k-disque">${couverture(a.cv || [0, '💽'], 'grande')}<h3>${proteger(a.name)}</h3><p>${L(...type(a.ty || 'album')[2])} · ${'★'.repeat(Math.max(1, Math.round(a.quality / 20)))}</p></div>
            <div class="v-chiffres"><div><i>💿</i><b>${nbCourt(a.vt || 0)}</b><small>${L('ventes au départ', 'first sales', 'vendas iniciais', 'erste Verkäufe')}</small></div><div><i>🏆</i><b>#${a.rg || '–'}</b><small>${L('chez toi', 'at home', 'no seu país', 'bei dir')}</small></div><div><i>▶️</i><b>${nbCourt(a.streams)}</b><small>${L('écoutes', 'streams', 'streams', 'Streams')}</small></div>${a.gain && a.j === jour() ? `<div><i>⭐</i><b>+${nbCourt(a.gain[1])}</b><small>💰 +${arg(a.gain[0])}</small></div>` : `<div><i>📅</i><b>${Temps.date((a.j || 0) + 1, true)}</b><small>${L('sortie', 'released', 'lançamento', 'erschienen')}</small></div>`}</div>
            ${notes.length ? `<h3>${L('La presse', 'The press', 'A imprensa', 'Die Presse')}</h3><div class="t-liste">${notes.map(ligne).join('')}</div>` : ''}
            <button class="btn large" onclick="Carriere.va('albums')">${L('Mes disques', 'My records', 'Meus discos', 'Meine Platten')}</button>`;
    }
    function reglerProj(k, v) {
        const P = E().proj; if (!P) return; const t = type(P.t);
        if (k === 'nom') { P.n = nettoyer(v).slice(0, 28) || P.n; return sauver(); }
        if (k === 'th') P.th = v; else if (k === 'fond') P.c[0] = +v;
        else if (k === 'motif') {
            const n = MOTIF_LUXE[v], c = E(); c.motifs = c.motifs || [];
            if (n && !c.motifs.includes(v)) { X.fermer(); return Boutique.payer('motif' + v, n, () => { c.motifs.push(v); P.c[1] = v; sauver(); X.ouvrir('carriere', 'albums'); }, () => X.ouvrir('carriere', 'albums')); }
            P.c[1] = v;
        } else if (k === 'piste') { if (P.pi.includes(v)) P.pi = P.pi.filter(x => x !== v); else if (P.pi.length < t[4]) P.pi.push(v); else return notify(`🎵 ${t[4]} max`); }
        else if (k === 'jeter') { if (!sur('jeter')) return; E().proj = null; p().cash += convertPrice(t[5] / 2); }
        const y = document.getElementById('tel-corps').scrollTop; fini('albums'); document.getElementById('tel-corps').scrollTop = y;
    }
    function vAlbums() {
        const c = E(), P = c.proj; if (P) P.pi = P.pi.filter(piste);
        if (!P) return `<h3>${L('Nouveau projet', 'New project', 'Novo projeto', 'Neues Projekt')}</h3><div class="t-liste">${TYPES.map(t => { const b = blocage(t); return `<button ${b ? 'class="k-non"' : ''} onclick="Carriere.commencer('${t[0]}')"><i class="k-ic">${t[1]}</i><span><b>${L(...t[2])}</b><small>${t[3] ? `🎵 ${t[3] === t[4] ? t[3] : `${t[3]}–${t[4]}`} · ` : ''}${val(t[5])}</small></span><small>${b ? `🔒 ${b}` : '👉'}</small></button>`; }).join('')}</div>
            <p class="k-aide">${L('Garde quelques sons sans les publier : un album les sort tous d’un coup.', 'Keep a few songs unreleased: an album puts them all out at once.', 'Guarde algumas músicas sem lançar: um álbum lança todas de uma vez.', 'Heb dir ein paar Songs auf: Ein Album bringt sie alle auf einmal raus.')}</p>
            ${albums().length ? `<h3>${L('Mes disques', 'My records', 'Meus discos', 'Meine Platten')} · ${albums().length}</h3><div class="k-etagere">${albums().slice(0, 40).map(a => `<button onclick="Carriere.va('disque','${a.id}')">${couverture(a.cv || [h(a.name) % 9, '💽'])}<b>${proteger(a.name)}</b><small>${a.quality} · ▶ ${nbCourt(a.streams)}</small></button>`).join('')}</div>` : ''}`;
        const t = type(P.t), A = apercu(P), l = libres().concat(P.pi.map(piste).filter(s => s && s.al)), fixe = P.t === 'best' || P.t === 'live', auj = Temps.dejaFait('promoalbum', R.promoParJour), assez = !t[3] || P.pi.filter(piste).length >= t[3];
        return `<div class="k-disque">${couverture(P.c, 'grande')}</div><form class="t-ecrire" onsubmit="event.preventDefault();document.activeElement.blur()"><input maxlength="28" autocomplete="off" value="${proteger(P.n)}" onchange="Carriere.regler('nom',this.value)" aria-label="${L('Titre', 'Title', 'Título', 'Titel')}"></form>
            <div class="k-fonds">${FONDS.map((f, i) => `<button class="${P.c[0] === i ? 'is-on' : ''}" style="background:${f}" onclick="Carriere.regler('fond',${i})" aria-label="${i + 1}"></button>`).join('')}</div>
            <div class="k-motifs">${MOTIFS.map(m => `<button class="${P.c[1] === m ? 'is-on' : ''}" onclick="Carriere.regler('motif','${m}')">${m === 'moi' ? '🙂' : m}${MOTIF_LUXE[m] && !(c.motifs || []).includes(m) ? '<u>🪙</u>' : ''}</button>`).join('')}</div>
            <h3>${L('Le thème', 'The theme', 'O tema', 'Das Thema')}</h3><div class="v-choix">${THEMES.map(x => `<button class="${P.th === x[0] ? 'is-on' : ''}" onclick="Carriere.regler('th','${x[0]}')">${x[1]} ${L(...x[3])}</button>`).join('')}</div>
            ${fixe ? '' : `<h3>${L('Les chansons', 'The songs', 'As músicas', 'Die Songs')} ${P.pi.length}/${t[4]}</h3><div class="t-liste k-pistes">${l.slice(0, 40).map(s => `<button class="${P.pi.includes(s.id) ? 'is-on' : ''}" onclick="Carriere.regler('piste','${s.id}')"><i class="k-ic">${P.pi.includes(s.id) ? P.pi.indexOf(s.id) + 1 : '＋'}</i><span><b>${proteger(s.name)}</b><small>${Sim.nomGenre(s.theme)}${p().inventory.songs.includes(s) ? ` · ✨ ${L('inédit', 'unreleased', 'inédita', 'neu')}` : ''}</small></span><small>${s.quality}</small></button>`).join('')}</div>`}
            <div class="v-club"><b class="k-gros">${A.q}</b><small>${L('Qualité prévue', 'Expected quality', 'Qualidade prevista', 'Erwartete Qualität')}</small>${A.k.map(x => `<p>${x[0]} ${x[1]}${x[2] ? ` <b>+${x[2]}</b>` : ''}</p>`).join('')}</div>
            <h3>📣 ${L('La promotion', 'Promotion', 'A divulgação', 'Die Werbung')}</h3><div class="t-but k-attente"><div><i style="width:${P.hy}%"></i></div><b>${P.hy} %</b></div><p class="k-aide">${L('Plus on l’attend, plus il se vend. Deux actions par jour.', 'The more people wait for it, the better it sells. Two actions a day.', 'Quanto mais esperado, mais vende. Duas ações por dia.', 'Je mehr man darauf wartet, desto besser verkauft es sich. Zwei Aktionen pro Tag.')}</p>
            <div class="t-liste">${PROMOS.filter(o => o[0] !== 'single' || !fixe).map(o => `<button class="${P.faits[o[0]] ? 'is-on' : auj && o[0] !== 'pub' ? 'k-non' : ''}" onclick="Carriere.promo('${o[0]}')"><i class="k-ic">${o[1]}</i><span><b>${L(...o[2])}</b><small>📣 +${o[5]}</small></span><small>${P.faits[o[0]] ? '✓' : o[0] === 'pub' ? '🎬' : `${o[3] ? val(o[3]) + ' ' : ''}−${o[4]}⚡`}</small></button>`).join('')}</div>
            <button class="btn large" onclick="Carriere.sortir()" ${assez ? '' : 'disabled'}>🚀 ${L('Sortir le disque', 'Release it', 'Lançar o disco', 'Platte veröffentlichen')} <small>−${t[6]}⚡</small></button>
            <button class="btn large second" onclick="Carriere.regler('jeter')">${L('Abandonner le projet', 'Drop the project', 'Abandonar o projeto', 'Projekt aufgeben')} <small>💰 +${val(t[5] / 2)}</small></button>`;
    }

    // ═════════ 3. LES LABELS ═════════
    // Ce que chaque maison apporte en plus de l'avance
    const SERVICES = { libre: ['🕊️', ['Te laisse faire', 'Leaves you free', 'Te deixa livre', 'Lässt dir Freiheit']], promo: ['📣', ['+3 🔥 chaque matin', '+3 🔥 every morning', '+3 🔥 toda manhã', '+3 🔥 jeden Morgen']], scene: ['🎤', ['Salles −25 %', 'Venues −25%', 'Casas −25%', 'Hallen −25 %']], studio: ['🎙️', ['Studio −40 %', 'Studio −40%', 'Estúdio −40%', 'Studio −40 %']], monde: ['🌍', ['Écoutes +20 %', 'Streams +20%', 'Streams +20%', 'Streams +20 %']], star: ['👑', ['Écoutes +35 %', 'Streams +35%', 'Streams +35%', 'Streams +35 %']] };
    // Trois façons de signer : [icône, nom, avance ×, part +, jours, exigence ×]
    const FORMULES = [['💰', ['Grosse avance', 'Big advance', 'Adiantamento alto', 'Großer Vorschuss'], 1.7, .07, 42, 1.25], ['⚖️', ['Équilibré', 'Balanced', 'Equilibrado', 'Ausgewogen'], 1, 0, 28, 1], ['🕊️', ['Liberté', 'Freedom', 'Liberdade', 'Freiheit'], .4, -.06, 21, .7]];
    const maison = id => window.LABELS.find(l => l.id === id), service = () => { const c = ((game.sim || {}).car || {}).ct; return c && p().label ? c.sv : ''; };
    function offre(l, k) {
        const f = FORMULES[k], e = E(), o = e.offres[l.id] || {}, forme = 1 + Math.log10(Math.max(1, p().streams / l.reqStreams)) * .8 + e.rep * .12, jours = f[4];
        const parJour = Math.max(20000, ((p().ecoutesJour || 0)) * .85);
        return { av: Math.floor(l.bonusCash * f[2] * Math.max(.6, forme) * (1 + (o.neg || 0) * .2)), cut: Math.max(.03, Math.round((l.cut + f[3] - (o.neg || 0) * .03) * 100) / 100), jours, buts: { son: Math.max(2, Math.round(jours / 7 * 1.2 * f[5])), alb: Math.max(1, Math.round(jours / 30 * f[5])), str: Math.ceil(parJour * jours * f[5]) } };
    }
    const ouverts = () => window.LABELS.filter(l => p().streams >= l.reqStreams && p().level >= l.reqLevel);
    function negocier(id, k) {
        const e = E(), o = e.offres[id] = e.offres[id] || {}; if (o.ferme > jour() || (o.neg || 0) >= 3 || Temps.dejaFait('nego' + id)) return Guide.manque('demain');
        Temps.fait('nego' + id); const c = Math.min(.9, .4 + p().skills.charisme * .07 + (p().relations.manager.name ? .15 : 0) + e.rep * .04);
        if (Math.random() < c) { o.neg = (o.neg || 0) + 1; notify(L('🤝 Bien joué : meilleure offre !', '🤝 Well played: better offer!', '🤝 Mandou bem: oferta melhor!', '🤝 Gut gespielt: besseres Angebot!'), 'success'); }
        else { o.ferme = jour() + 3; notify(L('😤 Ils boudent trois jours.', '😤 They will sulk for three days.', '😤 Vão ficar de mal por três dias.', '😤 Sie schmollen drei Tage.')); }
        fini('label');
    }
    function signer(id, k) {
        const e = E(), l = maison(id); if (!l || e.ct || e.mon || (e.offres[id] || {}).ferme > jour()) return; const o = offre(l, k);
        p().label = { id, name: l.name, cut: o.cut }; p().cash += convertPrice(o.av);
        e.ct = { id, k, av: o.av, sv: l.service, deb: jour(), fin: jour() + o.jours, buts: o.buts, fait: { son: 0, alb: 0 }, s0: p().streams }; e.offres[id] = {};
        triggerConfetti(); const t = `${L('Contrat signé', 'Contract signed', 'Contrato assinado', 'Vertrag unterschrieben')} : ${l.name}`; addNews(t, 'success'); Sim.noter(t); notify(`✍️ +${val(o.av)}`, 'success'); fini('label');
    }
    const avancee = c => [['🎵', L('Sons sortis', 'Songs released', 'Músicas lançadas', 'Songs raus'), c.fait.son, c.buts.son], ['💽', L('Disques sortis', 'Records released', 'Discos lançados', 'Platten raus'), c.fait.alb, c.buts.alb], ['▶️', L('Écoutes', 'Streams', 'Streams', 'Streams'), p().streams - c.s0, c.buts.str]];
    const compter = (k, n) => { const e = E(); if (e.ct) e.ct.fait[k] += n; if (e.an) e.an[k] = (e.an[k] || 0) + n; bilanLabel(); };
    function bilanLabel() {
        const e = E(), c = e.ct; if (!c) return; const l = maison(c.id) || { name: '' }, ok = avancee(c).every(x => x[2] >= x[3]);
        if (ok) {
            const prime = Math.floor(convertPrice(c.av * .6)); p().cash += prime; e.rep++; e.honore++; e.ct = null; p().label = null; S().pieces += 10; p().perkPoints++;
            const t = F(['Contrat rempli chez {l} !', 'Contract fulfilled with {l}!', 'Contrato cumprido com {l}!', 'Vertrag mit {l} erfüllt!'], { l: l.name }); Sim.noter(t); addNews('🤝 ' + t, 'success');
            showEventModal('🤝 ' + l.name, t, [{ val: '💰 +' + enMonnaie(prime) }, { val: '🪙 +10' }, { val: '✨ +1' }], 'star');
        } else if (jour() >= c.fin) {
            e.rep = Math.max(-3, e.rep - 1); e.ct = null; p().label = null; p().buzz = Math.max(0, p().buzz - 10);
            const t = F(['{l} ne prolonge pas : objectifs manqués.', '{l} will not renew: goals missed.', '{l} não renova: metas não cumpridas.', '{l} verlängert nicht: Ziele verfehlt.'], { l: l.name }); Sim.noter(t); addNews('📄 ' + t, 'danger');
        }
    }
    function rompre() {
        const e = E(), c = e.ct; if (!c || !sur('rompre') || !payer(Math.floor(convertPrice(c.av * .6)))) return;
        e.ct = null; p().label = null; e.rep = Math.max(-3, e.rep - 1); notify(L('🕊️ Te voilà libre.', '🕊️ You are free.', '🕊️ Você está livre.', '🕊️ Du bist frei.'), 'success'); fini('label');
    }

    // ═════════ 4. TON PROPRE LABEL ═════════
    const NOMS = ['Lila Tonnerre', 'Kiko Sept', 'Nina Voltige', 'Jo Marimba', 'Petit Écho', 'Zoé Cascade', 'Malik Néon', 'Ada Velours', 'Tom Tempête', 'Rosa Mambo', 'Sami Cobalt', 'Iris Pixel', 'Noé Falaise', 'Yuna Comète', 'Bilal Jazzy', 'Mia Sirocco', 'Léo Tambour', 'Awa Lumière', 'Paco Vinyle', 'Suki Orage', 'Dina Boréal', 'Ravi Écho', 'Luz Papaye', 'Otis Caramel'];
    const candidats = () => { const s = Math.floor(jour() / 7), l = NOMS.filter(n => !(E().mon.art || []).some(a => a.n === n)), g = [...window.PAYS_ACTIF.genres.map(x => x[0]), ...window.GENRES_MONDE.map(x => x[0])]; return [0, 1, 2].map(i => { const n = l[h('cand' + s, i) % l.length], t = 25 + h(n, s) % 40; return { n, g: g[h(n, 3) % g.length], tal: t, prix: Math.round(800000 * Math.pow(1.06, t)) }; }).filter((x, i, a) => a.findIndex(y => y.n === x.n) === i); };
    const rapport = a => Math.round(2500 * Math.pow(1.082, a.no) * (.6 + a.hu / 250)); // F par jour
    const placesArt = m => 2 + m.etage;
    function fonder(nom) {
        const e = E(), r = R.label; if (e.mon || e.ct || p().level < r.niveau || p().fans < r.fans || !payer(convertPrice(r.prix))) return;
        e.mon = { n: nettoyer(nom || '').slice(0, 22) || `${p().name} Records`, j: jour(), art: [], etage: 0, tot: 0 };
        triggerConfetti(); p().buzz += 30; const t = `${L('Label créé', 'Label founded', 'Selo criado', 'Label gegründet')} : ${e.mon.n}`; Sim.noter(t); addNews('🏢 ' + t, 'success'); fini('label');
    }
    function engager(n) {
        const m = E().mon, c = m && candidats().find(x => x.n === n); if (!c || m.art.length >= placesArt(m) || !payer(convertPrice(c.prix))) return;
        m.art.push({ n: c.n, g: c.g, tal: c.tal, no: 8, hu: 80, j: jour(), der: -9, tit: 0 }); E().signes = (E().signes || 0) + 1; notify(`✍️ ${c.n}`, 'success'); fini('label');
    }
    function artiste(i, quoi) {
        const m = E().mon, a = m && m.art[i]; if (!a) return;
        if (quoi === 'coach') { if (Temps.dejaFait('coach' + a.n)) return Guide.manque('demain'); if (!effort(15)) return; Temps.fait('coach' + a.n); a.tal = borne(a.tal + 3); a.hu = borne(a.hu + 12); notify(`🎓 ${a.n} +3`, 'success'); }
        else if (quoi === 'titre') {
            if (jour() - a.der < 5) return notify(`⏳ ${5 - jour() + a.der} ${L('j', 'd', 'd', 'T.')}`); if (!payer(convertPrice(coutTitre(a)))) return;
            a.der = jour(); a.tit++; const q = borne(a.tal * .8 + Math.random() * 40 - 5 + (Sim.donnees.famille(a.g) === mode().oui ? 8 : 0)), tube = q >= 78, avant = a.no;
            a.no = borne(a.no + (tube ? 8 : q > 45 ? 4 : 1) * (1 - a.no / 112)); a.hu = borne(a.hu + (tube ? 20 : 6)); if (tube) p().buzz += 8;
            const s = Math.floor(a.no); notify(tube ? F(['🔥 {a} fait un tube !', '🔥 {a} has a hit!', '🔥 {a} emplacou um hit!', '🔥 {a} landet einen Hit!'], { a: a.n }) : `🎵 ${a.n} · ${Math.round(q)}`, tube ? 'success' : '');
            if (avant < 60 && s >= 60) { S().pieces += 10; E().stars = (E().stars || 0) + 1; Sim.noter(F(['{a}, star de ton label', '{a}, a star on your label', '{a}, estrela do seu selo', '{a}, Star deines Labels'], { a: a.n })); triggerConfetti(); }
        } else if (quoi === 'partir') { // une star rachetée par un grand label : tu récupères une belle somme et une place
            if (!sur('partir' + i)) return; const g = rachat(a); m.art.splice(i, 1); p().cash += convertPrice(g); notify(`🕊️ ${a.n}${g ? ` · 💰 +${val(g)}` : ''}`, 'success');
        }
        fini('label');
    }
    const rachat = a => a.no >= 40 ? rapport(a) * 25 : 0;
    const coutTitre = a => Math.round(120000 * Math.pow(1.055, a.no)), coutEtage = m => Math.round(60e6 * Math.pow(4, m.etage));
    const agrandir = () => { const m = E().mon; if (m && m.etage < 4 && payer(convertPrice(coutEtage(m)))) { m.etage++; triggerConfetti(); fini('label'); } };
    function vLabel() {
        const e = E(), c = e.ct, m = e.mon, r = R.label;
        if (m) return `<div class="v-club"><i>🏢</i><h3>${proteger(m.n)}</h3><p>💰 +${val(m.art.reduce((a, x) => a + rapport(x), 0))} / ${L('jour', 'day', 'dia', 'Tag')}</p><small>👥 ${m.art.length}/${placesArt(m)}</small></div>
            ${m.art.map((a, i) => `<div class="k-artiste"><header>${X.tete('f:' + a.n)}<span><b>${proteger(a.n)}</b><small>${genre(a.g) ? genre(a.g)[1] : ''} · 💰 ${val(rapport(a))}</small></span><button onclick="Carriere.artiste(${i},'partir')" aria-label="${L('Rendre sa liberté', 'Let go', 'Liberar', 'Gehen lassen')}">🕊️${rachat(a) ? `<small>+${val(rachat(a))}</small>` : ''}</button></header>
                ${[['⭐', L('Notoriété', 'Fame', 'Fama', 'Bekanntheit'), a.no], ['🎓', L('Talent', 'Talent', 'Talento', 'Talent'), a.tal], ['😊', L('Humeur', 'Mood', 'Humor', 'Laune'), a.hu]].map(x => `<div class="t-but"><small>${x[0]} ${x[1]}</small><div><i style="width:${x[2]}%"></i></div><b>${Math.round(x[2])}</b></div>`).join('')}
                <div class="t-duo"><button class="t-suivre oui" onclick="Carriere.artiste(${i},'coach')">🎓 ${L('Coacher', 'Coach', 'Treinar', 'Coachen')} −15⚡</button><button class="t-suivre" onclick="Carriere.artiste(${i},'titre')">🎙️ ${jour() - a.der < 5 ? `⏳ ${5 - jour() + a.der} ${L('j', 'd', 'd', 'T.')}` : val(coutTitre(a))}</button></div></div>`).join('')}
            ${m.art.length < placesArt(m) ? `<h3>🔎 ${L('Jeunes talents de la semaine', 'New talent this week', 'Novos talentos da semana', 'Junge Talente der Woche')}</h3><div class="t-liste">${candidats().map(x => `<button onclick="Carriere.engager('${proteger(x.n)}')">${X.tete('f:' + x.n)}<span><b>${proteger(x.n)}</b><small>${genre(x.g)[1]} · 🎓 ${x.tal}</small></span><small>${val(x.prix)}</small></button>`).join('')}</div>` : ''}
            ${m.etage < 4 ? `<button class="btn large second" onclick="Carriere.agrandir()">🏗️ ${L('Agrandir le label', 'Expand the label', 'Ampliar o selo', 'Label ausbauen')} · 👥 +1 <small>${val(coutEtage(m))}</small></button>` : ''}`;
        const fonde = `<h3>🏢 ${L('Ton propre label', 'Your own label', 'Seu próprio selo', 'Dein eigenes Label')}</h3><p class="k-aide">${L('Plus de part à donner, et de jeunes artistes à lancer.', 'No share to give away, and young artists to launch.', 'Sem dividir a receita, e com novos artistas para lançar.', 'Nichts mehr abgeben und junge Talente groß machen.')}</p>${p().level >= r.niveau && p().fans >= r.fans && !c ? `<form class="t-ecrire" onsubmit="event.preventDefault()"><input id="k-label" maxlength="22" autocomplete="off" value="${proteger(p().name)} Records"></form><button class="btn large" onclick="Carriere.fonder(document.getElementById('k-label').value)">🏢 ${L('Créer mon label', 'Found my label', 'Criar meu selo', 'Label gründen')} <small>${val(r.prix)}</small></button>` : `<p class="t-rien">🔒 📈 ${p().level}/${r.niveau} · ⭐ ${nbCourt(p().fans)}/${nbCourt(r.fans)}${c ? ' · 📄' : ''}</p>`}`;
        if (c) { const l = maison(c.id) || { name: '' }; return `<div class="v-club"><i>📄</i><h3>${l.name}</h3><p>${FORMULES[c.k][0]} ${L(...FORMULES[c.k][1])} · ${L('part', 'share', 'parte', 'Anteil')} ${Math.round(p().label.cut * 100)} %</p><small>${SERVICES[c.sv][0]} ${L(...SERVICES[c.sv][1])}</small></div>
            <div class="t-objectif"><b>${F(['Objectifs · encore {n} jours', 'Goals · {n} days left', 'Metas · faltam {n} dias', 'Ziele · noch {n} Tage'], { n: Math.max(0, c.fin - jour()) })}</b>${avancee(c).map(x => `<div class="t-but"><small>${x[0]} ${x[1]}</small><div><i style="width:${borne(x[2] / x[3] * 100)}%"></i></div><b>${nbCourt(x[2])}/${nbCourt(x[3])}</b></div>`).join('')}</div>
            <p class="k-aide">${F(['Tout réussir rapporte {p} et une meilleure réputation.', 'Reaching every goal pays {p} and a better reputation.', 'Cumprir tudo rende {p} e uma reputação melhor.', 'Alles geschafft bringt {p} und einen besseren Ruf.'], { p: val(c.av * .6) })}</p>
            <button class="btn large second" onclick="Carriere.rompre()">🕊️ ${L('Racheter ma liberté', 'Buy my freedom', 'Comprar minha liberdade', 'Mich freikaufen')} <small>${val(c.av * .6)}</small></button>${fonde}`; }
        const l = window.LABELS.slice().sort((a, b) => a.reqStreams - b.reqStreams);
        return `<p class="t-tend">${e.rep > 0 ? `🤝 ${L('Réputation', 'Reputation', 'Reputação', 'Ruf')} ${'★'.repeat(Math.min(5, e.rep))}` : L('Une avance tout de suite, contre une part de tes revenus et des objectifs à tenir.', 'Money up front, in return for a share of your income and goals to reach.', 'Dinheiro na hora, em troca de uma parte da renda e metas a cumprir.', 'Geld sofort, dafür ein Anteil an deinen Einnahmen und Ziele.')}</p>
            ${l.map(x => { const ok = p().streams >= x.reqStreams && p().level >= x.reqLevel, o = e.offres[x.id] || {}, f = o.ferme > jour(); return `<div class="k-artiste ${ok ? '' : 'k-non'}"><header><i class="k-ic">${SERVICES[x.service][0]}</i><span><b>${x.name}</b><small>${L(...SERVICES[x.service][1])}</small></span>${ok && !f && (o.neg || 0) < 3 ? `<button class="t-suivre oui" onclick="Carriere.negocier('${x.id}')">💬 ${L('Négocier', 'Negotiate', 'Negociar', 'Verhandeln')}</button>` : ''}</header>
                ${!ok ? `<p class="t-rien">🔒 📈 ${p().level}/${x.reqLevel} · ▶ ${nbCourt(p().streams)}/${nbCourt(x.reqStreams)}</p>` : f ? `<p class="t-rien">😤 ${o.ferme - jour()} ${L('j', 'd', 'd', 'T.')}</p>` : `<div class="k-offres">${FORMULES.map((q, k) => { const v = offre(x, k); return `<button onclick="Carriere.signer('${x.id}',${k})"><i>${q[0]}</i><b>${L(...q[1])}</b><em>+${val(v.av)}</em><small>${L('part', 'share', 'parte', 'Anteil')} ${Math.round(v.cut * 100)} % · ${v.jours} ${L('j', 'd', 'd', 'T.')}</small><small>🎵 ${v.buts.son} · 💽 ${v.buts.alb} · ▶ ${nbCourt(v.buts.str)}</small></button>`; }).join('')}</div>`}</div>`; }).join('')}${fonde}`;
    }

    // ═════════ 5. LES TOURNÉES ═════════
    const VILLES = { ci: ['Abidjan', 'Bouaké', 'Yamoussoukro', 'San-Pédro', 'Korhogo'], fr: ['Lille', 'Lyon', 'Marseille', 'Bordeaux', 'Paris'], us: ['Chicago', 'Miami', 'Houston', 'Los Angeles', 'New York'], uk: ['Bristol', 'Leeds', 'Glasgow', 'Manchester', 'London'], br: ['Salvador', 'Recife', 'Curitiba', 'São Paulo', 'Rio de Janeiro'], ng: ['Ibadan', 'Enugu', 'Port Harcourt', 'Abuja', 'Lagos'], de: ['Köln', 'Leipzig', 'Hamburg', 'München', 'Berlin'], jp: ['Sapporo', 'Fukuoka', 'Nagoya', 'Osaka', 'Tokyo'], kr: ['Daegu', 'Gwangju', 'Incheon', 'Busan', 'Seoul'], cn: ['Chengdu', 'Xi’an', 'Guangzhou', 'Beijing', 'Shanghai'], in: ['Jaipur', 'Chennai', 'Kolkata', 'Delhi', 'Mumbai'], th: ['Chiang Mai', 'Khon Kaen', 'Hat Yai', 'Phuket', 'Bangkok'], id: ['Medan', 'Yogyakarta', 'Surabaya', 'Bandung', 'Jakarta'] };
    const CONTINENTS = { af: [['ci', 'ng'], ['Abidjan', 'Accra', 'Dakar', 'Lagos', 'Nairobi', 'Kinshasa', 'Johannesburg']], eu: [['fr', 'uk', 'de'], ['Lisboa', 'Madrid', 'Roma', 'Bruxelles', 'Berlin', 'London', 'Paris']], am: [['us', 'br'], ['Toronto', 'Chicago', 'México', 'Bogotá', 'Lima', 'São Paulo', 'New York']], as: [['jp', 'kr', 'cn', 'in', 'th', 'id'], ['Mumbai', 'Bangkok', 'Jakarta', 'Manila', 'Shanghai', 'Seoul', 'Tokyo']] };
    const MONDE = ['Dakar', 'London', 'Berlin', 'Lagos', 'Mumbai', 'Bangkok', 'Seoul', 'Tokyo', 'São Paulo', 'New York'];
    // id, icône, nom, fans, niveau, prix, places max, billet, énergie
    const TOURNEES = [
        ['pays', '🚐', ['Tournée des villes', 'National tour', 'Turnê nacional', 'Städtetour'], 3000, 3, 250000, 1500, 2000, 45],
        ['continent', '🚌', ['Tournée du continent', 'Continental tour', 'Turnê do continente', 'Kontinent-Tour'], 80000, 5, 9000000, 12000, 5000, 50],
        ['monde', '✈️', ['Tour du monde', 'World tour', 'Volta ao mundo', 'Welttournee'], 1000000, 8, 150000000, 45000, 9000, 55],
        ['stades', '🏟️', ['Les plus grands stades', 'The biggest stadiums', 'Os maiores estádios', 'Die größten Stadien'], 10000000, 11, 900000000, 90000, 14000, 60]
    ];
    const PRIX = [['🎈', ['Petits prix', 'Cheap', 'Barato', 'Günstig'], .65, .16], ['🎫', ['Normal', 'Normal', 'Normal', 'Normal'], 1, 0], ['💎', ['Chers', 'Pricey', 'Caro', 'Teuer'], 1.5, -.2]];
    const SCENES = [['🎙️', ['Un micro, une chaise', 'One mic, one chair', 'Um microfone, uma cadeira', 'Ein Mikro, ein Stuhl'], 0, 0], ['💡', ['Lumières et danseurs', 'Lights and dancers', 'Luzes e dançarinos', 'Lichter und Tänzer'], .5, .1], ['🎆', ['Feux d’artifice', 'Fireworks', 'Fogos de artifício', 'Feuerwerk'], 1.2, .2]];
    let choixT = { p: 1, s: 1 };
    const tournee = id => TOURNEES.find(t => t[0] === id), etapes = id => id === 'pays' ? window.PAYS_ACTIF.villes || VILLES[window.PAYS_ACTIF.id] || VILLES.fr : id === 'continent' ? (CONTINENTS[window.PAYS_ACTIF.cont] || Object.values(CONTINENTS).find(c => c[0].includes(window.PAYS_ACTIF.id)))[1] : MONDE;
    const coutT = t => Math.floor(convertPrice(t[5] * (1 + SCENES[choixT.s][2])) * (service() === 'scene' ? .75 : 1));
    function partir(id) {
        const t = tournee(id), e = E(); if (e.tour || p().level < t[4] || p().fans < t[3] || sons().length < 4 || (e.finT !== undefined && jour() - e.finT < 5)) return;
        if (!payer(coutT(t))) return;
        e.tour = { id, i: 0, p: choixT.p, s: choixT.s, tot: 0, pub: 0, no: 0, j: jour(), fin: jour() + etapes(id).length * R.datesAvantFin };
        p().buzz += 12; const x = `${t[1]} ${L(...t[2])}`; Sim.noter(L(...t[2])); addNews(x, 'success'); triggerConfetti(); fini('tournee');
    }
    const ANECDOTES = [['Le bus est parti sans toi. Il est revenu pour le batteur.', 'The bus left without you. It came back for the drummer.', 'O ônibus foi sem você. Voltou por causa do baterista.', 'Der Bus fuhr ohne dich los. Für den Schlagzeuger kam er zurück.'], ['Tu as salué la mauvaise ville. Ils ont adoré quand même.', 'You greeted the wrong city. They loved it anyway.', 'Você saudou a cidade errada. Adoraram mesmo assim.', 'Du hast die falsche Stadt begrüßt. Sie fanden es super.'], ['Une mamie au premier rang connaît tout par cœur.', 'A grandma in the front row knows every word.', 'Uma vovó na primeira fila sabe tudo de cor.', 'Eine Oma in der ersten Reihe kann alles auswendig.'], ['Ta valise dort dans une autre ville. Tu joues en pyjama.', 'Your suitcase is in another city. You play in pyjamas.', 'Sua mala dorme em outra cidade. Você toca de pijama.', 'Dein Koffer schläft woanders. Du spielst im Pyjama.'], ['Un perroquet a chanté le refrain avant toi.', 'A parrot sang the chorus before you did.', 'Um papagaio cantou o refrão antes de você.', 'Ein Papagei sang den Refrain vor dir.'], ['Trois rappels. Le gardien a fini par danser.', 'Three encores. Even the guard danced.', 'Três bis. Até o segurança dançou.', 'Drei Zugaben. Am Ende tanzte sogar der Wachmann.'], ['Le maire t’a offert un fromage. Il voyage avec vous.', 'The mayor gave you a cheese. It now travels with you.', 'O prefeito te deu um queijo. Ele viaja com vocês.', 'Der Bürgermeister schenkte dir einen Käse. Er reist jetzt mit.'], ['Panne de son : tout le public a chanté à ta place.', 'The sound died: the crowd sang for you.', 'O som caiu: o público cantou por você.', 'Tonausfall: Das Publikum sang für dich.']];
    // Une date : le même jeu de rythme que les concerts, dans une ville à chaque fois différente
    async function jouerDate(joue) {
        const e = E(), T = e.tour; if (!T || cinema) return; const t = tournee(T.id), v = etapes(T.id), ville = v[T.i];
        if (Temps.dejaFait('tournee')) return Guide.manque('demain'); if (p().energy < t[8]) return Guide.manque('energie', t[8]);
        const places = Math.round(Math.max(150, Math.min(t[6], p().fans * (T.id === 'pays' ? .22 : T.id === 'continent' ? .1 : .035)))), rempli = joue ? joue.rempli : borne(.5 + Math.min(.25, p().buzz / 300) + S().talents.scene / 450 + SCENES[T.s][3] + PRIX[T.p][3] + Math.random() * .12, .15, 1);
        let note = joue ? joue.note : .5;
        if (!joue && Stage3D.canPlay()) {
            X.fermer(); cinema = true; const foule = Monde.foule(Math.max(3, Math.round(rempli * 8)));
            try { Stage3D.spectacle('concert', foule, [0, -1.2, 0], { places, pris: Math.floor(places * rempli) }); await Promise.race([Stage3D.pret(), attendre(9000)]); Monde.bulle(Stage3D.moi(), `<span class="dit">${F(['Bonsoir {v} !', 'Hello {v}!', 'Boa noite, {v}!', 'Guten Abend, {v}!'], { v: ville })}</span>`, 1800); await attendre(1700); note = await Monde.rythme(7, n => foule.forEach((f, i) => { if (i % 2 === 0) Monde.bulle(Stage3D.acteur(f.id), n === 1 ? '🙌' : n ? '👏' : '😐', 600); })); }
            finally { cinema = false; Stage3D.spectacle(null); }
        }
        const pris = Math.floor(places * rempli), rec = Math.floor(pris * convertPrice(t[7] * PRIX[T.p][2]) * .36), fans = Math.floor(vaut(pris * .06 * (.6 + note)));
        p().energy = Math.max(0, p().energy - t[8]); Temps.fait('tournee'); Temps.avancer(120);
        p().cash += rec; game.stats.totalEarnings += rec; game.stats.concertsDone++; p().fans += fans; p().buzz += 5 + Math.round(note * 6); Sim.apresConcert(); addXP(Math.round(30 + 25 * t[4] * (.5 + note)));
        if (e.an) e.an.conc = (e.an.conc || 0) + 1; if (e.mon) e.mon.art.forEach(a => { a.no = borne(a.no + 1.5); a.hu = borne(a.hu + 5); });
        T.tot += rec; T.pub += pris; T.no += note; T.i++; T.der = { ville, pris, pc: Math.round(rempli * 100), rec, fans, k: h(ville, jour()) % ANECDOTES.length }; Buzz.presse('concert', pris.toLocaleString());
        if (T.i >= v.length) finTournee(true); else Sim.verifierCarriere();
        updateUI(); sauver(); X.ouvrir('carriere', 'tournee');
    }
    function finTournee(complet) {
        const e = E(), T = e.tour; if (!T) return; const t = tournee(T.id), n = etapes(T.id).length; e.tour = null; e.finT = jour();
        if (!complet) { addNews(`${t[1]} ${L('Tournée arrêtée avant la fin.', 'Tour stopped early.', 'Turnê encerrada antes do fim.', 'Tour vorzeitig beendet.')}`, 'danger'); return; }
        e.tours++; const plus = Math.floor(vaut(p().fans * .03 + 300)); p().fans += plus; p().buzz += 20; S().pieces += 10; e.derT = { id: T.id, tot: T.tot, pub: T.pub, no: T.no / n, d: T.der }; if (e.an) e.an.tour = Math.max(e.an.tour || 0, T.no / n * 40 + TOURNEES.indexOf(t) * 18 + 20);
        addXP(120 * t[4]); Sim.noter(`${L(...t[2])} : ${nbCourt(T.pub)} 👥`); triggerConfetti(); showEventModal(`${t[1]} ${L('Tournée terminée !', 'Tour complete!', 'Turnê concluída!', 'Tour geschafft!')}`, `${nbCourt(T.pub)} ${L('spectateurs', 'spectators', 'espectadores', 'Zuschauer')}`, [{ val: '💰 ' + enMonnaie(T.tot) }, { val: `⭐ +${nbCourt(plus)}` }, { val: '🪙 +10' }], 'fire'); Sim.verifierCarriere();
    }
    function vTournee() {
        const e = E(), T = e.tour, dern = d => d ? `<div class="v-club"><h3>${d.ville}</h3><p>👥 ${nbCourt(d.pris)} · ${d.pc} %</p><p>💰 +${arg(d.rec)} · ⭐ +${nbCourt(d.fans)}</p><small>${L(...ANECDOTES[d.k])}</small></div>` : '';
        if (T) { const t = tournee(T.id), v = etapes(T.id), fait = Temps.dejaFait('tournee'); return `${dern(T.der)}<div class="k-route">${v.map((x, i) => `<div class="${i < T.i ? 'ok' : i === T.i ? 'ici' : ''}"><i>${i < T.i ? '✓' : i === T.i ? t[1] : i + 1}</i><b>${x}</b></div>`).join('')}</div>
            <button class="btn large" onclick="Carriere.jouerDate()" ${fait ? 'disabled' : ''}>🎤 ${fait ? L('Prochaine date demain', 'Next show tomorrow', 'Próximo show amanhã', 'Nächster Auftritt morgen') : `${L('Jouer à', 'Play in', 'Tocar em', 'Spielen in')} ${v[T.i]} <small>−${t[8]}⚡</small>`}</button>
            <p class="k-aide">💰 ${arg(T.tot)} · 👥 ${nbCourt(T.pub)} · ${F(['à finir dans {n} jours', '{n} days to finish', 'faltam {n} dias para acabar', 'noch {n} Tage Zeit'], { n: Math.max(0, T.fin - jour()) })}</p>`; }
        const repos = e.finT === undefined ? 0 : Math.max(0, 5 - (jour() - e.finT)), rang = (l, k) => `<div class="v-choix">${l.map((x, i) => `<button class="${choixT[k] === i ? 'is-on' : ''}" onclick="Carriere.choixT('${k}',${i})">${x[0]} ${L(...x[1])}</button>`).join('')}</div>`;
        return `${e.derT && e.finT === jour() ? dern(e.derT.d) : ''}<p class="k-aide">${L('Une ville par jour. Les tournées ne comptent pas dans tes deux concerts de la semaine.', 'One city a day. Tours do not count towards your two weekly concerts.', 'Uma cidade por dia. As turnês não contam nos dois shows da semana.', 'Eine Stadt pro Tag. Touren zählen nicht zu deinen zwei Konzerten pro Woche.')}</p>
            <h3>${L('Prix des places', 'Ticket price', 'Preço do ingresso', 'Ticketpreis')}</h3>${rang(PRIX, 'p')}<h3>${L('Le spectacle', 'The show', 'O espetáculo', 'Die Show')}</h3>${rang(SCENES, 's')}
            <h3>${L('Où partir ?', 'Where to?', 'Para onde ir?', 'Wohin?')}</h3>${repos ? `<p class="t-rien">😴 ${F(['Repos de l’équipe : {n} j', 'Crew resting: {n} d', 'Descanso da equipe: {n} d', 'Team ruht: {n} T.'], { n: repos })}</p>` : ''}
            <div class="t-liste">${TOURNEES.map(t => { const m = [p().level < t[4] ? `📈 ${t[4]}` : '', p().fans < t[3] ? `⭐ ${nbCourt(t[3])}` : '', sons().length < 4 ? '🎵 4' : ''].filter(Boolean).join(' '), non = m || repos; return `<button class="${non ? 'k-non' : ''}" onclick="Carriere.partir('${t[0]}')"><i class="k-ic">${t[1]}</i><span><b>${L(...t[2])}</b><small>🏙️ ${etapes(t[0]).length} · 👥 ${nbCourt(t[6])} max</small></span><small>${m ? `🔒 ${m}` : arg(coutT(t))}</small></button>`; }).join('')}</div>`;
    }

    // ═════════ 6. LE TOP 10 DE LA SEMAINE ═════════
    function classer() {
        const e = E(), s = Math.floor(jour() / 7), l = [], avant = (e.top || {}).l || [];
        Artistes.chezToi().forEach(a => Artistes.titres(a.q).slice(0, 2).forEach((t, i) => l.push({ q: a.q, n: t.n, s: Math.round(t.s * (.05 + h(a.n + s, i) % 70 / 1000)) })));
        sons().slice(0, 60).forEach(x => { const d = x.streams - (x.s0 || 0); x.s0 = x.streams; if (d > 0) l.push({ q: 'moi', id: x.id, n: x.name, s: d }); });
        l.sort((a, b) => b.s - a.s); const top = l.slice(0, 10), mien = top.findIndex(x => x.q === 'moi');
        e.top = { j: jour(), l: top.map(x => Object.assign(x, { av: avant.findIndex(y => y.q === x.q && y.n === x.n) + 1 })) };
        if (mien >= 0) { if (!e.topUn) { e.topUn = 1; S().pieces += 5; Sim.noter(L('Première chanson dans le Top 10', 'First song in the Top 10', 'Primeira música no Top 10', 'Erster Song in den Top 10')); } if (!e.meilleur || mien + 1 < e.meilleur) e.meilleur = mien + 1; addNews(`📊 « ${top[mien].n} » : n°${mien + 1}`, 'success'); }
        if (mien === 0) { e.n1++; if (e.an) e.an.n1 = (e.an.n1 || 0) + 1; p().buzz += 8; if (e.n1 === 1) { S().pieces += 15; triggerConfetti(); Sim.noter(L('Première place du Top 10 !', 'Number one in the Top 10!', 'Primeiro lugar no Top 10!', 'Platz 1 in den Top 10!')); } }
    }
    function vTop() {
        const t = E().top; if (!t) return `<p class="t-rien">📊 ${L('Premier classement au début de la semaine prochaine.', 'First chart at the start of next week.', 'Primeira parada no começo da próxima semana.', 'Die ersten Charts kommen nächste Woche.')}</p>`;
        return `<p class="t-tend">${L('Les chansons les plus écoutées chez toi, chaque semaine.', 'The most played songs at home, every week.', 'As músicas mais ouvidas no seu país, toda semana.', 'Die meistgehörten Songs bei dir, jede Woche.')}</p><div class="t-liste">${t.l.map((x, i) => { const d = x.av ? x.av - i - 1 : 0; return `<button class="${x.q === 'moi' ? 'is-on' : ''}" ${x.q === 'moi' ? '' : `onclick="Telephone.va('profil','${proteger(x.q)}')"`}><b class="t-rang">${['🥇', '🥈', '🥉'][i] || i + 1}</b>${X.tete(x.q)}<span><b>${proteger(x.n)}</b><small>${proteger(X.nom(x.q))} · ▶ ${nbCourt(x.s)}</small></span><small class="${d > 0 ? 'haut' : d < 0 ? 'bas' : ''}">${!x.av ? '✨' : d > 0 ? `▲${d}` : d < 0 ? `▼${-d}` : '='}</small></button>`; }).join('')}</div>
            <p class="t-tend">🏆 ${L('Semaines n°1', 'Weeks at number one', 'Semanas em 1º', 'Wochen auf Platz 1')} : <b>${E().n1}</b></p>`;
    }

    // ═════════ 7. LA CÉRÉMONIE, UNE FOIS PAR AN ═════════
    const AN = 49, PRIX_AN = [['son', '🎵', ['Chanson de l’année', 'Song of the year', 'Música do ano', 'Song des Jahres']], ['album', '💽', ['Disque de l’année', 'Record of the year', 'Disco do ano', 'Platte des Jahres']], ['scene', '🎤', ['Meilleure scène', 'Best live act', 'Melhor show', 'Beste Live-Show']], ['style', '🎼', ['Son le plus original', 'Most original sound', 'Som mais original', 'Originellster Sound']], ['public', '❤️', ['Coup de cœur du public', 'Fans’ favourite', 'Queridinho do público', 'Publikumsliebling']], ['artiste', '👑', ['Artiste de l’année', 'Artist of the year', 'Artista do ano', 'Künstler des Jahres']]];
    const nouvelAn = () => ({ fans: p().fans, j: jour(), alb: 0, son: 0, conc: 0, n1: 0, tour: 0 });
    // Ta force dans chaque catégorie, de 0 à 100
    function forces() {
        const a = E().an || nouvelAn(), l = sons().filter(s => (s.j || 0) >= a.j), al = albums().filter(s => (s.j || 0) >= a.j), max = (t, f) => t.length ? Math.max(...t.map(f)) : 0, lg = n => Math.log10(Math.max(1, n));
        return { son: max(l, s => s.quality * .55 + Math.min(45, lg(s.streams) * 5.2)), album: max(al, s => s.quality * .6 + Math.min(40, lg(s.streams + 1) * 4.2)), scene: Math.min(100, S().talents.scene * .25 + Math.min(40, a.conc * 1.1) + (a.tour || 0) * .35), style: Math.min(100, maitrise(S().genre) * .35 + E().fus.length * 9 + E().acquis.length * 1.2 + new Set(l.map(s => s.theme)).size * 3), public: Math.min(100, lg(p().fans - a.fans) * 11.5 + a.n1 * 3), artiste: Math.min(100, lg(p().fans) * 10 + a.n1 * 3 + E().tro.length * .8 + a.alb * 3) };
    }
    function preparer() { // les nommés sont annoncés une semaine avant
        const e = E(), f = forces(), an = Math.floor(jour() / AN) + 1, riv = Artistes.chezToi().map(a => a.q);
        e.soir = { an, l: PRIX_AN.map(([k], i) => ({ k, moi: Math.round(f[k]), r: [0, 1, 2].map(n => ({ q: riv[(i * 2 + n + an) % riv.length], v: Math.round(42 + Math.min(40, p().level * 2.6 + an) + h(k + an, n) % 22) })) })).map(x => Object.assign(x, { nom: x.moi >= 35 })), i: 0, etat: 0, dis: 0 };
        const n = e.soir.l.filter(x => x.nom).length; addNews(n ? F(['🏆 Tu es dans {n} catégories aux Étoiles Starlife !', '🏆 You are up for {n} Starlife Star awards!', '🏆 Você concorre em {n} categorias nas Estrelas Starlife!', '🏆 Du bist {n}-mal bei den Starlife-Sternen nominiert!'], { n }) : L('🏆 Les Étoiles Starlife, c’est dans une semaine.', '🏆 The Starlife Stars are one week away.', '🏆 As Estrelas Starlife são daqui a uma semana.', '🏆 In einer Woche sind die Starlife-Sterne.'), n ? 'success' : 'info');
    }
    function enveloppe() {
        const e = E(), s = e.soir; if (!s || s.etat !== 1 || s.i >= s.l.length) return; const x = s.l[s.i], f = forces(); x.moi = Math.max(x.moi, Math.round(f[x.k]));
        const b = x.r.slice().sort((a, c) => c.v - a.v)[0]; x.g = x.nom && x.moi >= b.v ? 'moi' : b.q; s.i++;
        if (x.g === 'moi') { e.tro.push({ k: x.k, an: s.an }); const g = 400000 * Math.pow(Math.max(1, p().level), 1.6); p().cash += convertPrice(g); s.gain = (s.gain || 0) + g; S().pieces += 10; p().buzz += 12; triggerConfetti(); Sim.noter(`🏆 ${L(...PRIX_AN.find(q => q[0] === x.k)[2])}`); }
        fini('prix');
    }
    const DISCOURS = [['👪', ['Merci à ma famille !', 'Thank you to my family!', 'Obrigado à minha família!', 'Danke an meine Familie!'], () => { p().relations.family.affection = borne((p().relations.family.affection || 50) + 20); Monde.faire({ b: { moral: 20 } }); }], ['⭐', ['C’est pour vous, les fans !', 'This is for you, fans!', 'É para vocês, fãs!', 'Das ist für euch, Fans!'], () => { p().fans += Math.floor(vaut(p().fans * .02 + 200)); }], ['😂', ['Je le pose sur mon frigo !', 'This is going on my fridge!', 'Vai para cima da geladeira!', 'Der kommt auf meinen Kühlschrank!'], () => { p().buzz += 25; }]];
    const discours = i => { const s = E().soir; if (!s || s.dis) return; s.dis = 1; DISCOURS[i][2](); notify('👏👏👏', 'success'); fini('prix'); };
    const entrer = () => { const s = E().soir; if (s && s.etat === 0 && jour() % AN === 0) { s.etat = 1; fini('prix'); } };
    const TRO = k => (PRIX_AN.find(x => x[0] === k) || ['', '🏆'])[1];
    // Le palmarès : [icône, nom, valeur, paliers]. Chaque palier donne des pièces.
    const PALMARES = [
        ['🎵', ['Sons sortis', 'Songs released', 'Músicas lançadas', 'Songs raus'], () => S().totalSons || 0, [10, 50, 150, 400, 1000]], ['💽', ['Disques sortis', 'Records released', 'Discos lançados', 'Platten raus'], () => albums().length, [1, 5, 15, 40]],
        ['📊', ['Semaines n°1', 'Weeks at number one', 'Semanas em 1º', 'Wochen auf Platz 1'], () => E().n1, [1, 8, 25, 60]], ['🚐', ['Tournées finies', 'Tours completed', 'Turnês concluídas', 'Touren geschafft'], () => E().tours, [1, 4, 12, 30]],
        ['🎤', ['Concerts', 'Concerts', 'Shows', 'Konzerte'], () => game.stats.concertsDone, [10, 60, 200, 500]], ['🏆', ['Trophées', 'Trophies', 'Troféus', 'Trophäen'], () => E().tro.length, [1, 6, 18, 40]],
        ['🎼', ['Styles appris', 'Styles learned', 'Estilos aprendidos', 'Gelernte Stile'], () => E().acquis.length, [2, 6, 12, 18]], ['★', ['Styles maîtrisés', 'Styles mastered', 'Estilos dominados', 'Gemeisterte Stile'], () => Object.values(E().sty).filter(v => v >= 100).length, [1, 4, 10, 20]],
        ['🧪', ['Styles inventés', 'Styles invented', 'Estilos inventados', 'Erfundene Stile'], () => E().fus.length, [1, 2, 3]], ['🤝', ['Contrats remplis', 'Contracts fulfilled', 'Contratos cumpridos', 'Erfüllte Verträge'], () => E().honore, [1, 3, 6, 12]],
        ['🌠', ['Stars de ton label', 'Stars on your label', 'Estrelas do seu selo', 'Stars deines Labels'], () => E().stars || 0, [1, 3, 6, 12]], ['⭐', ['Fans', 'Fans', 'Fãs', 'Fans'], () => p().fans, [1e4, 1e5, 1e6, 1e7, 5e7]], ['▶️', ['Écoutes', 'Streams', 'Streams', 'Streams'], () => p().streams, [1e6, 1e8, 1e9, 1e10, 1e11]]
    ];
    const gainPal = i => 5 + i * 5, aPrendre = () => PALMARES.reduce((n, x, i) => n + (x[3][E().pal[i] || 0] !== undefined && x[2]() >= x[3][E().pal[i] || 0] ? 1 : 0), 0);
    function prendre(i) { const e = E(), k = e.pal[i] || 0, x = PALMARES[i]; if (x[3][k] === undefined || x[2]() < x[3][k]) return; e.pal[i] = k + 1; S().pieces += gainPal(k); triggerConfetti(); notify(`🪙 +${gainPal(k)}`, 'success'); fini('prix'); }
    function vPrix() {
        const e = E(), s = e.soir, dans = AN - jour() % AN, soir = s && jour() % AN === 0; let haut = '';
        if (soir && s.etat === 1) {
            const der = s.l[s.i - 1], suiv = s.l[s.i], lig = x => { const q = PRIX_AN.find(y => y[0] === x.k); return `<h3>${q[1]} ${L(...q[2])}</h3>`; };
            haut = `<div class="k-soir">${der ? `${lig(der)}<i>${der.g === 'moi' ? '🏆' : '✉️'}</i><p>${der.g === 'moi' ? L('Et le trophée est pour… toi !', 'And the award goes to… you!', 'E o troféu vai para… você!', 'Und die Trophäe geht an… dich!') : `${proteger(X.nom(der.g))} 👏`}</p>` : ''}
                ${suiv ? `${lig(suiv)}<p class="k-nommes">${[...(suiv.nom ? ['moi'] : []), ...suiv.r.map(r => r.q)].map(q => `<span>${X.tete(q)}<small>${proteger(X.nom(q))}</small></span>`).join('')}</p><button class="btn large" onclick="Carriere.enveloppe()">💌 ${L('Ouvrir l’enveloppe', 'Open the envelope', 'Abrir o envelope', 'Umschlag öffnen')}</button>`
                : `<p>🏆 × ${s.l.filter(x => x.g === 'moi').length}${s.gain ? ` · 💰 +${val(s.gain)}` : ''}</p>${s.l.some(x => x.g === 'moi') && !s.dis ? `<h3>${L('Ton discours', 'Your speech', 'Seu discurso', 'Deine Rede')}</h3><div class="b-choix">${DISCOURS.map((d, i) => `<button onclick="Carriere.discours(${i})">${d[0]} ${L(...d[1])}</button>`).join('')}</div>` : ''}`}</div>`;
        } else if (soir) haut = `<div class="k-soir"><h3>✨ ${L('Les Étoiles Starlife', 'The Starlife Stars', 'As Estrelas Starlife', 'Die Starlife-Sterne')}</h3><i>🏆</i><p>${L('C’est ce soir ! Six trophées, une seule scène.', 'It is tonight! Six trophies, one stage.', 'É hoje à noite! Seis troféus, um só palco.', 'Heute Abend! Sechs Trophäen, eine Bühne.')}</p><button class="btn large" onclick="Carriere.entrer()">✨ ${L('Entrer dans la salle', 'Walk in', 'Entrar na sala', 'Den Saal betreten')}</button></div>`;
        else { const f = forces(); haut = `<div class="t-objectif"><b>✨ ${dans === 1 ? L('Les Étoiles Starlife, c’est demain !', 'The Starlife Stars are tomorrow!', 'As Estrelas Starlife são amanhã!', 'Morgen sind die Starlife-Sterne!') : F(['Les Étoiles Starlife dans {n} jours', 'The Starlife Stars in {n} days', 'As Estrelas Starlife em {n} dias', 'Die Starlife-Sterne in {n} Tagen'], { n: dans })}</b>${PRIX_AN.map(x => `<div class="t-but"><small>${x[1]} ${L(...x[2])}</small><div><i style="width:${Math.round(f[x[0]])}%"></i></div></div>`).join('')}<p class="k-aide">${L('Tes chances cette année. Seul ce que tu fais dans l’année compte.', 'Your chances this year. Only what you do this year counts.', 'Suas chances neste ano. Só vale o que você faz no ano.', 'Deine Chancen in diesem Jahr. Es zählt nur, was du dieses Jahr machst.')}</p></div>`; }
        return `${haut}<h3>${L('Ma vitrine', 'My cabinet', 'Minha estante', 'Meine Vitrine')} · ${e.tro.length}</h3>${e.tro.length ? `<div class="k-vitrine">${e.tro.slice(-24).map(t => `<div><i>🏆</i><small>${TRO(t.k)} ${t.an}</small></div>`).join('')}</div>` : `<p class="t-rien">${L('Vide pour l’instant. La poussière est gratuite.', 'Empty for now. The dust is free.', 'Vazia por enquanto. A poeira é de graça.', 'Noch leer. Der Staub ist gratis.')}</p>`}
            <h3>${L('Palmarès', 'Achievements', 'Conquistas', 'Erfolge')}</h3><div class="t-liste">${PALMARES.map((x, i) => [x, i]).sort((a, b) => pretPal(b[1]) - pretPal(a[1])).map(([x, i]) => { const k = e.pal[i] || 0, but = x[3][k], v = Math.floor(x[2]()), ok = but !== undefined && v >= but; return `<button class="${ok ? 'is-on' : ''}" onclick="Carriere.prendre(${i})"><i class="k-ic">${x[0]}</i><span><b>${L(...x[1])}</b><div class="t-but"><div><i style="width:${but === undefined ? 100 : borne(v / but * 100)}%"></i></div></div></span><small>${but === undefined ? '👑' : ok ? `🪙 +${gainPal(k)}` : `${nbCourt(v)}/${nbCourt(but)}`}</small></button>`; }).join('')}</div>`;
    }
    const pretPal = i => { const x = PALMARES[i], b = x[3][E().pal[i] || 0]; return b !== undefined && x[2]() >= b ? 1 : 0; };

    // ═════════ 8. LES GRANDS RÊVES ═════════
    // On les finance petit à petit : [icône, nom, prix, ce que ça change]
    const REVES = [
        ['🏫', ['Une école de musique gratuite', 'A free music school', 'Uma escola de música grátis', 'Eine kostenlose Musikschule'], 60e6], ['🎪', ['Un festival à ton nom', 'A festival named after you', 'Um festival com seu nome', 'Ein Festival mit deinem Namen'], 300e6],
        ['🚌', ['Un studio sur roues pour les villages', 'A studio on wheels for villages', 'Um estúdio sobre rodas para as vilas', 'Ein rollendes Studio für Dörfer'], 1.2e9], ['🏛️', ['Le musée de ta vie', 'The museum of your life', 'O museu da sua vida', 'Das Museum deines Lebens'], 5e9],
        ['🏟️', ['Un stade tout neuf', 'A brand new stadium', 'Um estádio novinho', 'Ein nagelneues Stadion'], 20e9], ['🚀', ['Un concert dans l’espace', 'A concert in space', 'Um show no espaço', 'Ein Konzert im Weltall'], 80e9]
    ];
    const faits = () => { const c = (game.sim || {}).car; return c && c.reve ? c.reve.n : 0; };
    function financer(part) {
        const e = E(), r = e.reve = e.reve || { n: 0, v: 0 }, x = REVES[r.n]; if (!x) return; const reste = convertPrice(x[2]) - r.v, n = Math.min(reste, Math.floor(part >= 1 ? p().cash : p().cash * part)); if (n <= 0) return;
        p().cash -= n; r.v += n;
        if (r.v >= convertPrice(x[2])) { r.n++; r.v = 0; S().pieces += 25; p().buzz += 40; p().perkPoints += 2; triggerConfetti(); const t = L(...x[1]); Sim.noter(`${x[0]} ${t}`); showEventModal(`${x[0]} ${t}`, '', [{ val: '🪙 +25' }, { val: '✨ +2' }, { val: '⭐ +5 %' }], 'star'); }
        fini('accueil');
    }
    function vReves() {
        const r = E().reve || { n: 0, v: 0 }, x = REVES[r.n], prets = REVES.slice(0, r.n).map(y => `<div><i>${y[0]}</i></div>`).join('');
        return `<h3>💭 ${L('Mes grands rêves', 'My big dreams', 'Meus grandes sonhos', 'Meine großen Träume')} ${r.n}/${REVES.length}</h3>${prets ? `<div class="k-vitrine">${prets}</div>` : ''}${x ? `<div class="v-club"><i>${x[0]}</i><h3>${L(...x[1])}</h3><div class="t-but"><div><i style="width:${borne(r.v / convertPrice(x[2]) * 100)}%"></i></div></div><small>${arg(r.v)} / ${val(x[2])}</small><p>${L('Une fois réalisé : +5 % de fans, pour toujours.', 'Once built: +5% fans, forever.', 'Quando pronto: +5% de fãs, para sempre.', 'Wenn es steht: +5 % Fans, für immer.')}</p></div><div class="t-duo"><button class="t-suivre oui" onclick="Carriere.financer(.1)">💰 ${arg(p().cash * .1)}</button><button class="t-suivre" onclick="Carriere.financer(.5)">💰 ${arg(p().cash * .5)}</button></div>` : `<p class="t-tend">👑 ${L('Tous tes rêves sont réalisés. Il faut en inventer d’autres.', 'All your dreams came true. Time to invent new ones.', 'Todos os seus sonhos se realizaram. Hora de inventar outros.', 'Alle Träume sind wahr geworden. Zeit für neue.')}</p>`}`;
    }

    // ═════════ L'APPLI ═════════
    const ONGLETS = [['accueil', '🏠', ['Ma carrière', 'My career', 'Minha carreira', 'Meine Karriere']], ['albums', '💽', ['Disques', 'Records', 'Discos', 'Platten']], ['styles', '🎼', ['Styles', 'Styles', 'Estilos', 'Stile']], ['label', '🤝', ['Label', 'Label', 'Gravadora', 'Label']], ['tournee', '🚐', ['Tournées', 'Tours', 'Turnês', 'Touren']], ['top', '📊', ['Top 10', 'Top 10', 'Top 10', 'Top 10']], ['prix', '🏆', ['Trophées', 'Trophies', 'Troféus', 'Trophäen']]];
    function vAccueil() {
        const e = E(), o = Sim.objectifs(), m = mode(), l = [];
        const carte = (t, ic, n, d, on) => l.push(`<button class="${on ? 'is-on' : ''}" onclick="Carriere.va('${t}')"><i class="k-ic">${ic}</i><span><b>${n}</b><small>${d}</small></span><small>›</small></button>`);
        if (e.soir && jour() % AN === 0 && e.soir.i < 6) carte('prix', '✨', L('Les Étoiles Starlife', 'The Starlife Stars', 'As Estrelas Starlife', 'Die Starlife-Sterne'), L('C’est ce soir !', 'It is tonight!', 'É hoje à noite!', 'Heute Abend!'), 1);
        if (e.tour) carte('tournee', tournee(e.tour.id)[1], etapes(e.tour.id)[e.tour.i], `${e.tour.i}/${etapes(e.tour.id).length} · ${Temps.dejaFait('tournee') ? '☀️' : '🎤'}`, !Temps.dejaFait('tournee'));
        if (e.proj) carte('albums', '💽', proteger(e.proj.n), `📣 ${e.proj.hy} % · 🎵 ${e.proj.pi.length}`, 1);
        else { const t = TYPES.filter(x => !blocage(x)).pop(); carte('albums', '💽', t ? `${L('Prêt pour', 'Ready for', 'Pronto para', 'Bereit für')} : ${L(...t[2])}` : L('Disques', 'Records', 'Discos', 'Platten'), t ? val(t[5]) : blocage(TYPES[0]), !!t); }
        if (e.ct) carte('label', '📄', p().label.name, avancee(e.ct).map(x => `${x[0]} ${Math.round(borne(x[2] / x[3] * 100))} %`).join(' · '));
        else if (e.mon) carte('label', '🏢', proteger(e.mon.n), `👥 ${e.mon.art.length}/${placesArt(e.mon)}`); else carte('label', '🤝', L('Label', 'Label', 'Gravadora', 'Label'), ouverts().length ? F(['{n} offres t’attendent', '{n} offers waiting', '{n} ofertas esperando', '{n} Angebote warten'], { n: ouverts().length }) : `▶ ${nbCourt(p().streams)}/${nbCourt(Math.min(...window.LABELS.map(x => x.reqStreams)))}`, ouverts().length);
        if (!e.tour) carte('tournee', '🚐', L('Tournées', 'Tours', 'Turnês', 'Touren'), F(['{n} terminées', '{n} completed', '{n} concluídas', '{n} geschafft'], { n: e.tours }));
        carte('styles', '🎼', genre(S().genre)[1], `${etoiles(maitrise(S().genre))} · 🔥 ${L(...FAM[m.oui][1])}`);
        carte('top', '📊', 'Top 10', e.meilleur ? `${L('Record', 'Best', 'Recorde', 'Rekord')} : ${Langues.rang(e.meilleur)}` : '–'); carte('prix', '🏆', L('Trophées', 'Trophies', 'Troféus', 'Trophäen'), aPrendre() ? `🪙 × ${aPrendre()}` : `${e.tro.length}`, aPrendre());
        return `<div class="t-objectif"><b>🎯 ${Sim.nomEtape()}</b>${o.map(x => { const v = Math.floor(x[1]()); return `<div class="t-but"><small>${x[0]}</small><div><i style="width:${x[2] ? borne(v / x[2] * 100) : 100}%"></i></div><b>${v >= x[2] ? '✓' : `${nbCourt(v)}/${nbCourt(x[2])}`}</b></div>`; }).join('')}<p class="k-aide">💰 +${val(Sim.prime())} · 🪙 +20</p></div><div class="t-liste" style="margin-top:10px">${l.join('')}</div>${vReves()}`;
    }
    X.ECRANS.carriere = (t = 'accueil', x) => {
        const o = ONGLETS.find(y => y[0] === (t === 'disque' ? 'albums' : t)) || ONGLETS[0];
        X.ecran(`${o[1]} ${L(...o[2])}`, `<div class="k-ecran"><div class="t-puces">${ONGLETS.map(y => `<button class="${y === o ? 'is-on' : ''}" onclick="Carriere.va('${y[0]}')">${y[1]} ${L(...y[2])}</button>`).join('')}</div>${{ accueil: vAccueil, albums: vAlbums, disque: () => vDisque(x), styles: vStyles, label: vLabel, tournee: vTournee, top: vTop, prix: vPrix }[t]()}</div>`);
        const on = document.querySelector('#tel-corps .t-puces .is-on'); if (on) on.parentNode.scrollLeft = document.dir === 'rtl' ? on.offsetLeft + on.offsetWidth - on.parentNode.clientWidth + 20 : on.offsetLeft - 20;
    };
    const enAttente = () => { const e = ((game.sim || {}).car); if (!e) return 0; return aPrendre() + (e.soir && jour() % AN === 0 && e.soir.i < 6 ? 1 : 0) + (e.tour && !Temps.dejaFait('tournee') ? 1 : 0); };

    // ═════════ CHAQUE MATIN ═════════
    function matin() {
        const e = E(), j = jour();
        if (S().totalSons === undefined) S().totalSons = sons().length;
        if (!e.an) e.an = nouvelAn();
        // Un contrat signé dans une ancienne version reçoit une fin et des objectifs
        if (p().label && !e.ct && !e.mon) { const l = maison(p().label.id) || window.LABELS[0], o = offre(l, 1); e.ct = { id: l.id, k: 1, av: l.bonusCash, sv: l.service, deb: j, fin: j + 28, buts: o.buts, fait: { son: 0, alb: 0 }, s0: p().streams }; p().label = { id: l.id, name: l.name, cut: p().label.cut }; }
        if (service() === 'promo') p().buzz += 3;
        bilanLabel();
        ouverts().forEach(l => { e.vus = e.vus || []; if (!e.vus.includes(l.id) && !e.ct && !e.mon) { e.vus.push(l.id); addNews(F(['🤝 {l} veut te signer. Regarde l’appli Carrière.', '🤝 {l} wants to sign you. Check the Career app.', '🤝 {l} quer te contratar. Veja o app Carreira.', '🤝 {l} will dich unter Vertrag nehmen. Schau in die Karriere-App.'], { l: l.name }), 'success'); } });
        if (e.mon) {
            const r = e.mon.art.reduce((a, x) => a + rapport(x), 0), g = convertPrice(r); p().cash += g; e.mon.tot += r; game.stats.totalEarnings += g;
            e.mon.art = e.mon.art.filter(a => { a.no = Math.max(1, a.no - (j - a.der > 12 ? .6 : .2)); a.hu = borne(a.hu - 3); if (a.hu > 0) return true; addNews(F(['🕊️ {a} quitte ton label : personne ne l’appelait.', '🕊️ {a} leaves your label: nobody ever called.', '🕊️ {a} deixou seu selo: ninguém ligava.', '🕊️ {a} verlässt dein Label: Niemand hat angerufen.'], { a: a.n }), 'danger'); return false; });
        }
        if (e.tour && j > e.tour.fin) finTournee(false);
        if (j % 7 === 0) classer();
        if (j % R.jours === 0) { const m = mode(); addNews(`🔥 ${L('À la mode', 'In fashion', 'Na moda', 'Angesagt')} : ${L(...FAM[m.oui][1])}`, 'info'); }
        if (j % AN === AN - 7) preparer();
        // La soirée est passée sans toi : le palmarès se joue quand même, puis l'année repart
        if (j % AN === 0 && j) { if (!e.soir) preparer(); addNews(L('✨ Ce soir : les Étoiles Starlife ! Ouvre l’appli Carrière.', '✨ Tonight: the Starlife Stars! Open the Career app.', '✨ Hoje: as Estrelas Starlife! Abra o app Carreira.', '✨ Heute Abend: die Starlife-Sterne! Öffne die Karriere-App.'), 'success'); }
        if (j % AN === 1 && e.soir) { const s = e.soir; s.etat = 1; while (s.i < s.l.length) enveloppeMuette(); e.soir = null; e.an = nouvelAn(); }
    }
    function enveloppeMuette() { const e = E(), s = e.soir, x = s.l[s.i++], b = Math.max(...x.r.map(r => r.v)); if (x.nom && x.moi >= b) { e.tro.push({ k: x.k, an: s.an }); p().cash += convertPrice(400000 * Math.pow(Math.max(1, p().level), 1.6)); S().pieces += 10; } }
    const sonSorti = s => { s.j = jour(); S().totalSons = (S().totalSons || 0) + 1; compter('son', 1); };

    window.Carriere = { financer, fans: () => faits() * .05, genre, miens, maitrise, etoiles, audience, pratiquer, apprendre: apprendreStyle, fusionner, preferer, melange: (k, id) => { if (k === 'a') melA = melA === id ? '' : id; else melB = melB === id ? '' : id; va('styles'); }, va, commencer, regler: reglerProj, promo, sortir, signer, negocier, rompre, fonder, engager, artiste, agrandir, partir, jouerDate, choixT: (k, i) => { choixT[k] = i; va('tournee'); }, enveloppe, discours, entrer, prendre, matin, sonSorti, enAttente, service, bonus: id => Math.round(maitrise(id) / 100 * R.bonusStyle), etat: E, blocage: id => blocage(type(id)), libres, candidats, ouverts, offre, forces, coutT, coutTitre, coutEtage, tournees: TOURNEES, mode, FAM };
})();
