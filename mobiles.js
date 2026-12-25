/**
 * STARLIFE — Les téléphones
 * Du petit modèle offert au modèle en or : chacun a sa forme, son système et ses performances.
 * Un meilleur téléphone fait de meilleures photos (plus de fans), publie plus et ouvre tout sans attendre. Tout marche déjà avec le premier.
 */
(function () {
    'use strict';
    const L = (...a) => window.T(a), S = () => Sim.etat(), St = window.Style, $ = id => document.getElementById(id), u = n => [n, n, n, n];
    // photo : multiplie les fans gagnés ; pubs, jeux : par jour, en plus ; direct : énergie en moins ; attente : ouverture d'une appli, en ms ; n : écran, photo, vitesse, batterie sur 5
    const MOBILES = [
        { id: 'tel0', nom: u('Brikko 1'), os: 'klic', sys: 'Klic OS', an: 'v1', col: '#5A6470', photo: 1, pubs: 0, jeux: 0, direct: 0, attente: 520, n: [1, 1, 1, 2], dit: ['Il téléphone. C’est déjà ça.', 'It makes calls. That is a start.', 'Ele faz ligações. Já é algo.', 'Es kann telefonieren. Immerhin.'] },
        { id: 'tel1', nom: u('Pico Go'), os: 'pico', sys: 'Pico', an: '2', col: '#17A2A2', c: 25000, photo: 1.08, pubs: 0, jeux: 1, direct: 1, attente: 260, n: [2, 2, 2, 2], dit: ['Coloré, solide, sympa.', 'Colourful, sturdy, friendly.', 'Colorido, forte e simpático.', 'Bunt, robust, freundlich.'] },
        { id: 'tel2', nom: u('Pico Max'), os: 'pico', sys: 'Pico', an: '3', col: '#0B1A20', c: 180000, photo: 1.16, pubs: 1, jeux: 1, direct: 2, attente: 90, n: [3, 3, 3, 3], dit: ['Grand écran, petits prix.', 'Big screen, small price.', 'Tela grande, preço pequeno.', 'Großes Display, kleiner Preis.'] },
        { id: 'tel3', nom: u('Ondo S'), os: 'ondo', sys: 'Ondo UI', an: '7', col: '#8A5BD6', c: { p: 40 }, photo: 1.25, pubs: 1, jeux: 2, direct: 3, attente: 0, n: [3, 4, 4, 3], dit: ['Tout en bulles et en douceur.', 'All bubbles, all smooth.', 'Todo em bolhas, bem suave.', 'Lauter Blasen, ganz sanft.'] },
        { id: 'tel4', nom: u('Ondo Ultra'), os: 'ondo', sys: 'Ondo UI', an: '8', col: '#C5D0DA', c: 1500000, photo: 1.33, pubs: 1, jeux: 2, direct: 4, attente: 0, n: [4, 4, 4, 5], dit: ['Zoom jusqu’au dernier rang du stade.', 'Zooms to the last row of the stadium.', 'Zoom até a última fila do estádio.', 'Zoomt bis in die letzte Stadionreihe.'] },
        { id: 'tel5', nom: u('Nova Flex'), os: 'nova', sys: 'Nova', an: 'X', col: '#10242B', c: { p: 120 }, photo: 1.42, pubs: 2, jeux: 3, direct: 5, attente: 0, pli: 1, n: [5, 4, 5, 4], dit: ['Il se plie. Toi, jamais.', 'It bends. You never do.', 'Ele dobra. Você, nunca.', 'Es knickt ein. Du nie.'] },
        { id: 'tel6', nom: u('Zenit Pro'), os: 'zenit', sys: 'ZenitOS', an: '20', col: '#8E8B86', c: { p: 200 }, photo: 1.55, pubs: 2, jeux: 4, direct: 6, attente: 0, n: [5, 5, 5, 4], dit: ['Titane, verre et trois appareils photo.', 'Titanium, glass and three cameras.', 'Titânio, vidro e três câmeras.', 'Titan, Glas und drei Kameras.'] },
        { id: 'tel7', nom: u('Zenit Royal'), os: 'zenit', sys: 'ZenitOS', an: '20', col: '#E8B530', c: { p: 350 }, photo: 1.7, pubs: 3, jeux: 5, direct: 7, attente: 0, or: 1, n: [5, 5, 5, 5], dit: ['En or. Même la sonnerie brille.', 'Solid gold. Even the ringtone shines.', 'De ouro. Até o toque brilha.', 'Aus Gold. Sogar der Klingelton glänzt.'] }
    ];
    // Une partie commencée avant l'arrivée des modèles garde un beau téléphone
    const actuel = () => { const s = S(); if (!s.mobile) { s.mobile = (s.tours || 0) > 1 ? 'tel2' : 'tel0'; s.acquis = s.acquis || []; if (s.mobile === 'tel2') s.acquis.push('tel1', 'tel2'); } return MOBILES.find(x => x.id === s.mobile) || MOBILES[0]; };
    const niveau = () => MOBILES.indexOf(actuel()), classe = () => { const m = actuel(); return ` ${m.id} os-${m.os}${m.or ? ' en-or' : ''}${m.pli ? ' pli' : ''}`; };
    // Les performances passent par les réglages que le téléphone lit déjà
    const R = window.REGLAGES_TELEPHONE, base = Object.assign({}, R), regle = (k, f) => Object.defineProperty(R, k, { get: () => game.sim ? f(actuel()) : base[k], configurable: true });
    regle('pubsParJour', m => base.pubsParJour + m.pubs); regle('partiesPayees', m => base.partiesPayees + m.jeux); regle('energieDirect', m => base.energieDirect - m.direct);

    const mini = m => `<span class="mini-tel ${m.id} os-${m.os}${m.pli ? ' pli' : ''}" style="--coque:${m.col}"><b></b><i></i><i></i><i></i><i></i><i></i><i></i></span>`;
    const NOTES = [['🖥️', ['Écran', 'Screen', 'Tela', 'Display']], ['📷', ['Photo', 'Camera', 'Câmera', 'Kamera']], ['⚡', ['Vitesse', 'Speed', 'Velocidade', 'Tempo']], ['🔋', ['Batterie', 'Battery', 'Bateria', 'Akku']]];
    const plus = m => [`⭐ ×${m.photo.toLocaleString(window.LANG === 'en' ? 'en' : undefined)}`, m.pubs ? `📸 +${m.pubs}` : '', m.jeux ? `🎮 +${m.jeux}` : '', m.direct ? `🔴 −${m.direct}⚡` : ''].filter(Boolean).join(' · ');
    Telephone.ECRANS.mobiles = () => {
        const mien = actuel();
        Telephone.ecran(`📱 ${L('Téléphones', 'Phones', 'Celulares', 'Handys')}`, `<p class="aide">${L('Meilleur téléphone, meilleures photos : plus de fans à chaque publication.', 'Better phone, better photos: more fans with every post.', 'Celular melhor, fotos melhores: mais fãs a cada post.', 'Besseres Handy, bessere Fotos: mehr Fans mit jedem Beitrag.')}</p>${MOBILES.map(m => { const on = m === mien, a = St.a(m); return `<article class="mob ${on ? 'is-on' : ''}">${mini(m)}<div><h3>${L(...m.nom)}</h3><small>${m.sys} ${m.an}</small><p>${L(...m.dit)}</p><ul>${NOTES.map(([ic, n], i) => `<li><span>${ic} ${L(...n)}</span><i style="--n:${m.n[i] * 20}%"></i></li>`).join('')}</ul><p class="mob-plus">${plus(m)}</p><button class="btn" ${on ? 'disabled' : `onclick="Mobiles.prendre('${m.id}')"`}>${on ? `✓ ${L('Le tien', 'Yours', 'O seu', 'Deins')}` : a ? L('Utiliser', 'Use', 'Usar', 'Nutzen') : St.etiquette(m)}</button></div></article>`; }).join('')}`);
    };
    function prendre(id) {
        const m = MOBILES.find(x => x.id === id), s = S(); s.acquis = s.acquis || [];
        if (!St.a(m) && St.manque(m)) return Guide.manque('argent', convertPrice(m.c));
        const mettre = () => { actuel(); s.mobile = id; coque(); sauver(); updateUI(); allumer(m); };
        St.debloquer(m, mettre, () => { if (Telephone.ouvert()) Telephone.va('mobiles'); else Telephone.ouvrir('mobiles'); });
    }
    // Le premier allumage : le logo du système, puis l'accueil
    function allumer(m) {
        Telephone.ouvert() ? Telephone.va('accueil') : (Monde.fermer(), Telephone.ouvrir('accueil'));
        const e = document.createElement('div'); e.className = 'mob-demarre os-' + m.os; e.innerHTML = `<b>${m.sys}</b><i></i>`; $('tel').append(e); setTimeout(() => e.classList.add('fini'), 1700); setTimeout(() => e.remove(), 2100);
    }
    const coque = () => window.Catalogue.coque();
    // Un petit modèle prend un instant pour ouvrir une appli
    function attendre(fn) { const m = actuel(); if (!m.attente || document.hidden) return fn(); const e = document.createElement('div'); e.className = 'mob-charge'; e.innerHTML = '<i></i>'; $('tel').append(e); setTimeout(() => { e.remove(); if (Telephone.ouvert()) fn(); }, m.attente); }
    // Les grands modèles affichent des infos dès l'accueil
    function widgets() {
        const n = niveau(); if (n < 2) return ''; const p = game.player, W = [['⭐', nbCourt(p.fans), 'Telephone.va(\'profil\',\'moi\')'], ['💰', `${nbCourt(p.cash)}`, 'Telephone.va(\'banque\')'], ...(n > 2 ? [['🔥', `${Math.round(p.buzz)} %`, 'Guide.comment(\'buzz\')'], ['🎧', nbCourt(p.streams), 'Telephone.va(\'oreillo\')']] : [])];
        return `<div class="mob-widgets">${W.map(([i, v, f]) => `<button onclick="${f}">${i}<b>${v}</b></button>`).join('')}</div>`;
    }
    // Chaque système arrive avec son propre papier peint
    const PAPIERS = { pico: 'linear-gradient(150deg,#FFB81C,#E2457A 55%,#6B1B4A)', ondo: 'radial-gradient(circle at 20% 15%,#B9A2F2,transparent 45%),radial-gradient(circle at 85% 60%,#1FA3C4,transparent 50%),linear-gradient(160deg,#5B3DB0,#2B2060)', nova: 'radial-gradient(circle at 80% 10%,#124E5C,transparent 45%),linear-gradient(180deg,#0B1A20,#070B24)', zenit: 'linear-gradient(135deg,#2B2060,#8A5BD6 35%,#E2457A 65%,#FFB81C)' };
    const papier = () => { const m = actuel(); return m.or ? 'linear-gradient(135deg,#0B1A20,#4A2E0C 45%,#C9962B 75%,#4A2E0C)' : PAPIERS[m.os]; };
    window.Mobiles = { papier, MOBILES, actuel, niveau, classe, prendre, mini, attendre, widgets, photo: () => actuel().photo };
})();
