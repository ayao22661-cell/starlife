/**
 * STARLIFE — Écrans et état de départ
 * Chargé après donnees.js et sim.js, avant moteur.js.
 */
const $id = id => document.getElementById(id);
const proteger = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let game = {
    version: '3.0',
    player: {
        name: 'Artiste', cash: 0, energy: 100, energyMax: 100, buzz: 5, fans: 0, xp: 0, level: 1, perkPoints: 0, streams: 0,
        skills: { flow: 0, lyrics: 0, charisme: 0, biz: 0 },
        inventory: { items: [], songs: [], released: [] },
        relations: {
            partner: { status: 'celibataire', affection: 50, name: '' }, family: { affection: 60 },
            manager: { status: 'none', affection: 50, name: '' }, crew: { affection: 50 }
        },
        socials: {}, itemConditions: {}, sponsors: [], declinedContracts: [], concertsThisYear: 0
    },
    world: { week: 1, year: 1, min: 60 },
    stats: { totalEarnings: 0, concertsDone: 0 }
};
let currentTab = 'inventory', selectedAvatarId = null, pendingSongData = null, instruChoisie = 0;

// Réglages d'équilibre
const PLATFORMS = { video: { pay: .1, weight: .55 }, mobile: { pay: .4, weight: .3 }, streaming: { pay: 1.2, weight: .1 }, premium: { pay: 2.5, weight: .05 } };
const PERKS_TREE = {
    flow: { levels: [0, 5, 10, 15, 20], cost: [1, 2, 3, 4] },
    lyrics: { levels: [0, 5, 10, 15, 20], cost: [1, 2, 3, 4] },
    charisme: { levels: [1, 1.2, 1.4, 1.6, 2], cost: [1, 2, 4, 6] },
    biz: { levels: [1, .9, .8, .75, .6], cost: [2, 3, 4, 5] }
};
const getXpRequirement = niveau => Math.floor(150 * Math.pow(niveau, 2.4));
window.SOCIAL_NETWORKS = [
    { key: 'court', fanRatio: 1.8, nom: ['Vidéos courtes', 'Short videos', 'Vídeos curtos', 'Kurzvideos'] },
    { key: 'photo', fanRatio: 1.2, nom: ['Photos', 'Photos', 'Fotos', 'Fotos'] },
    { key: 'video', fanRatio: .7, nom: ['Chaîne vidéo', 'Video channel', 'Canal de vídeo', 'Videokanal'] },
    { key: 'club', fanRatio: .15, nom: ['Fan-club', 'Fan club', 'Fã-clube', 'Fanclub'] }
];

const UI_PLUS = {
    saved: ['Partie sauvegardée', 'Game saved', 'Jogo salvo', 'Spiel gespeichert'],
    notifTooTired30: ['Il faut 30 ⚡.', 'You need 30 ⚡.', 'Precisa de 30 ⚡.', 'Du brauchst 30 ⚡.'],
    notifNoEnergyAlbum: ['Un album demande 90 ⚡.', 'An album takes 90 ⚡.', 'Um álbum pede 90 ⚡.', 'Ein Album braucht 90 ⚡.'],
    notifNoMoney: ["Pas assez d'argent.", 'Not enough money.', 'Dinheiro insuficiente.', 'Nicht genug Geld.'],
    contractLabelTitle: ['Offre de label', 'Label offer', 'Proposta de gravadora', 'Label-Angebot'],
    contractSponsorTitle: ['Nouveau partenaire', 'New sponsor', 'Novo patrocinador', 'Neuer Sponsor'],
    contractSigningBonus: ['Avance à la signature', 'Signing advance', 'Adiantamento', 'Vorschuss'],
    contractRoyalties: ['Part du label', 'Label share', 'Parte da gravadora', 'Anteil des Labels'],
    contractOnRevenues: ['de tes écoutes', 'of your streams', 'dos seus streams', 'deiner Streams'],
    contractSignBtn: ['Signer', 'Sign', 'Assinar', 'Unterschreiben'],
    contractDeclineBtn: ['Rester indépendant', 'Stay independent', 'Continuar independente', 'Unabhängig bleiben'],
    notifNoEnergy: ["Pas assez d'énergie.", 'Not enough energy.', 'Energia insuficiente.', 'Nicht genug Energie.'],
    perksCharismeName: ['Charisme', 'Charisma', 'Carisma', 'Charisma'], perksCharismeDesc: ["Plus d'écoutes chaque jour.", 'More streams every day.', 'Mais streams todo dia.', 'Mehr Streams pro Tag.'],
    perksBizName: ['Affaires', 'Business sense', 'Tino comercial', 'Geschäftssinn'], perksBizDesc: ['Studio et salles moins chers.', 'Cheaper studio and venues.', 'Estúdio e salas mais baratos.', 'Studio und Hallen günstiger.']
};
const MOIS = {
    fr: ['Janv.', 'Févr.', 'Mars', 'Avril', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'],
    pt: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
    de: ['Jan', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sept', 'Okt', 'Nov', 'Dez']
};
const uiStr = (k, d) => (window.UI_STRINGS && window.UI_STRINGS[k]) || d || '';
window.convertPrice = n => Math.floor(n * ((window.CURRENCY && window.CURRENCY.rate) || 1));
const activeShopItems = () => window.SHOP_ITEMS || [];
const remise = () => PERKS_TREE.biz.levels[game.player.skills.biz];
const remiseSalle = () => (1 - (1 - remise()) * .3) * (Carriere.service() === 'scene' ? .75 : 1); // les grandes salles se négocient moins
const icone = n => `assets/icons/${n}.png`;
const EVENT_ICONS = Object.fromEntries(Object.entries({ bell: 'communication', star: 'diamant', fire: 'flamme-de-feu', disc: 'son', gift: 'ticket', alert: 'alerte' }).map(([k, v]) => [k, `<img src="${icone(v)}" alt="">`]));

// ─────────────────────────────────────────────
// CHOIX DU PAYS
// ─────────────────────────────────────────────
const ASIE = ['jp', 'kr', 'cn', 'in', 'th', 'id'];
function choisirPays() {
    const carte = p => {
        let reprise = null;
        try { reprise = JSON.parse(localStorage.getItem('buzzkingSim_' + p.id)); } catch (e) { /* sauvegarde illisible : nouvelle partie */ }
        return `<button class="pays" style="--c:${p.color}" onclick="lancerPays('${p.id}')"><i>${p.id.toUpperCase()}</i><b>${p.name}</b><small>${p.genres.slice(0, 3).map(g => g[1]).join(', ')}</small>${reprise && reprise.sim ? `<em>${window.T(['Reprendre', 'Resume', 'Retomar', 'Fortsetzen'])} : ${proteger(reprise.player.name)}</em>` : ''}</button>`;
    };
    $id('pays-liste').innerHTML = `<button class="btn second" onclick="Langues.ecran().then(choisirPays)">🗣️ ${Langues.LISTE.find(l => l[0] === window.LANG)[1]}</button>${Compte.boutonPays()}${PaysDuMonde.accueil()}<h3>${window.T(['Afrique, Amériques, Europe', 'Africa, Americas, Europe', 'África, Américas, Europa', 'Afrika, Amerika, Europa'])}</h3><div>${window.PAYS.filter(p => !ASIE.includes(p.id)).map(carte).join('')}</div><h3>${window.T(['Asie', 'Asia', 'Ásia', 'Asien'])}</h3><div>${window.PAYS.filter(p => ASIE.includes(p.id)).map(carte).join('')}</div>`;
    $id('pays-ecran').classList.remove('hidden');
}

function lancerPays(id) {
    const d = window.construirePack(id);
    Object.assign(window, { CURRENCY: d.CURRENCY, AVATARS: d.AVATARS, SPONSORS: d.SPONSORS, LABELS: d.LABELS, CLASH_TARGETS: d.CLASH_TARGETS, CONCERT_VENUES: d.CONCERT_VENUES, BEATS_POOL: d.BEATS_POOL, ACTIONS_POOL: d.ACTIONS, SHOP_ITEMS: d.SHOP_ITEMS, RANDOM_EVENTS: d.RANDOM_EVENTS, LYRICS_DATA: d.LYRICS_DATA });
    window.UI_STRINGS = Object.assign({ months: MOIS[window.LANG] || MOIS.en.map((m, i) => new Date(2026, i, 1).toLocaleDateString(window.LANG, { month: 'short' })) }, d.UI);
    Object.keys(UI_PLUS).forEach(k => { window.UI_STRINGS[k] = window.T(UI_PLUS[k]); });
    window.ACTIVE_SAVE_KEY = 'buzzkingSim_' + id;
    localStorage.setItem('buzzkingSim_pays', id);
    game.player.cash = convertPrice(25000);

    document.querySelectorAll('[data-l]').forEach(e => { e.textContent = window.T(JSON.parse(e.dataset.l)); });
    document.querySelectorAll('[data-u]').forEach(e => { e.textContent = uiStr(e.dataset.u); });
    $id('player-pseudo-input').placeholder = uiStr('onboardingInputPlaceholder');
    $id('pays-ecran').classList.add('hidden');
    $id('loading-screen').style.display = 'flex';
    init();
}

async function demarrer() {
    if (Langues.choisie()) await Langues.appliquer(Langues.choisie());
    else { $id('loading-screen').style.display = 'none'; await Langues.ecran(); }
    if (window.Compte && await Compte.auDebut()) return; // un autre appareil a fait avancer la partie
    const dernier = localStorage.getItem('buzzkingSim_pays');
    if (window.PAYS.some(p => p.id === dernier)) lancerPays(dernier);
    else { $id('loading-screen').style.display = 'none'; choisirPays(); }
}

function showCharacterSelection() {
    $id('avatar-grid').innerHTML = window.AVATARS.map(a => `<button class="profil" id="avatar-card-${a.id}" onclick="selectAvatar('${a.id}')"><img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22/%3E" alt=""><b>${a.name}</b><small>${{ chant: '🎤', danse: '💃', ecriture: '✍️', scene: '🎪' }[a.talent]}</small></button>`).join('');
    $id('character-selection-screen').style.display = 'flex';
    window.AVATARS.forEach(a => Stage3D.portrait(window.specJoueur(a.id)).then(u => { const e = document.querySelector(`#avatar-card-${a.id} img`); if (e && u) e.src = u; }));
}
function selectAvatar(id) {
    selectedAvatarId = id;
    document.querySelectorAll('.profil').forEach(c => c.classList.toggle('is-on', c.id === 'avatar-card-' + id));
    $id('btn-confirm-avatar').disabled = false;
}

// ─────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────
function closeAllMenus() {
    document.querySelectorAll('.menu').forEach(m => { m.classList.remove('menu-open'); m.style.display = 'none'; });
}
function setActiveNav(id) { document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('is-on', b.id === id)); }
const aller = id => Monde.aller(id);
function accueil() { closeAllMenus(); Monde.fermer(); }

// ─────────────────────────────────────────────
// STUDIO
// ─────────────────────────────────────────────
const prixInstru = b => Math.floor(convertPrice(b.price) * remise() * (Carriere.service() === 'studio' ? .6 : 1));
function startRecording(i, theme) {
    const p = game.player, beat = window.BEATS_POOL[i], price = prixInstru(beat);
    if (Temps.voix()) return Guide.manque('voix');
    if (p.energy < 50) return notify('⚡ 50');
    if (p.cash < price) return notify(`💰 ${enMonnaie(price)}`);
    pendingSongData = { name: Monde.titreAuto(), theme, beat, price };
    ouvrirCouplet(theme);
}
function ouvrirCouplet(theme) {
    // Un style inventé emprunte les paroles d'un style de la même famille
    const d = window.LYRICS_DATA[theme] || window.LYRICS_DATA[Carriere.miens().find(g => window.LYRICS_DATA[g] && Sim.donnees.famille(g) === Sim.donnees.famille(theme))] || Object.values(window.LYRICS_DATA)[0], tirer = q => { const l = d.choices.filter(c => c.quality === q); return l[Math.floor(Math.random() * l.length)]; };
    const choix = [tirer('banger'), tirer('average'), tirer('flop')].sort(() => Math.random() - .5);
    const impro = pendingSongData.isImpro, champ = $id('titre-son');
    champ.parentElement.classList.toggle('hidden', !!impro);
    champ.value = impro ? '' : pendingSongData.name;
    const zone = $id('lyrics-choices');
    zone.innerHTML = '';
    choix.forEach(c => { const b = document.createElement('button'); b.className = 'vers'; b.textContent = c.text; b.onclick = () => resolveLyricsMinigame(c); zone.appendChild(b); });
    $id('lyrics-overlay').classList.remove('hidden');
}
// L'impro : un couplet au hasard pour gagner un peu de buzz, deux fois par jour
function launchImproRapide() {
    if (game.player.energy < 10) return Guide.manque('energie', 10);
    if (Temps.dejaFait('impro', 2)) return Guide.manque('demain');
    Temps.fait('impro'); Temps.avancer(20);
    game.player.energy -= 10;
    pendingSongData = { isImpro: true };
    ouvrirCouplet(Object.keys(window.LYRICS_DATA)[Math.floor(Math.random() * 6)]);
    updateUI();
}

// ─────────────────────────────────────────────
// CATALOGUE
// ─────────────────────────────────────────────
function releaseSong(id) {
    const p = game.player, i = p.inventory.songs.findIndex(s => s.id === id);
    if (i < 0) return;
    if (!Distrib.reste()) return Distrib.choisir();
    Distrib.sorti();
    const [son] = p.inventory.songs.splice(i, 1);
    p.inventory.released.unshift(son); Carriere.sonSorti(son); Ensemble.annoncer(son);
    const fans = 10 + Math.floor(son.quality / 100 * p.buzz * 5);
    p.fans += fans;
    p.buzz += Math.floor(son.quality / 20);
    addXP(50);
    addNews(`« ${son.name} » ${L4('est en ligne.', 'is out.', 'está no ar.', 'ist online.')}`, 'success');
    Buzz.presse('son', son.name);
    Stage3D.hype();
    Monde.flotte(Stage3D.moi(), `💿 ⭐+${fans}`);
    triggerConfetti();
    Sim.verifierCarriere();
    updateUI();
    sauver();
}

// ─────────────────────────────────────────────
// BUSINESS
// ─────────────────────────────────────────────
const MAX_CONCERTS = 2; // par semaine de sept jours (voir aussi temps.js)
// joue : le résultat du rythme sur scène ; absent, on monte d'abord sur scène
function bookConcert(id, joue) {
    const p = game.player, v = window.CONCERT_VENUES.find(x => x.id === id), cout = Math.floor(convertPrice(v.cost) * remiseSalle());
    if (Temps.dejaFait('concert')) return Monet.depannage('date') || Guide.manque('demain');
    if (p.concertsThisYear >= MAX_CONCERTS) return Monet.depannage('date') || Guide.manque('dates');
    if (p.energy < 80) return notify('⚡ 80');
    if (p.cash < cout || p.fans < v.reqFans || p.level < v.reqLevel || p.inventory.released.length < v.reqSongs) return;
    const rempli = joue ? joue.rempli : Math.min(1, p.fans / v.reqFans * (.5 + p.buzz / 200 + Sim.etat().talents.scene / 400) * (.7 + Math.random() * .5));
    const foule = Monde.foule(Math.max(3, Math.round(rempli * 8))), salle = { places: v.capacity, pris: Math.floor(v.capacity * rempli) };
    if (!joue && Stage3D.canPlay()) {
        cinema = true;
        Stage3D.spectacle('concert', foule, [0, -1.2, 0], salle);
        Stage3D.pret().then(() => Monde.rythme(8, v => foule.forEach((f, i) => { if (i % 2 === 0) Monde.bulle(Stage3D.acteur(f.id), v === 1 ? '🙌' : v ? '👏' : '😐', 600); }))).then(note => { cinema = false; bookConcert(id, { rempli, note }); });
        return;
    }
    const note = joue ? joue.note : .5, nouveaux = Math.floor(v.capacity * rempli * REGLAGES_TEMPS.fansConcert * note), energie = p.energy;
    p.fans += nouveaux;
    p.cash -= cout;
    p.energy = energie - 80; Temps.fait('concert'); Temps.avancer(120);
    const brut = Math.floor(v.capacity * rempli) * convertPrice(v.ticketPrice), pc = Math.floor(rempli * 100);
    const [buzz, xp, titre] = rempli > .8 ? [20, 1, L4('Salle comble', 'Sold out', 'Casa cheia', 'Ausverkauft')] : rempli > .4 ? [8, .6, L4('Beau concert', 'Good concert', 'Bom show', 'Gutes Konzert')] : [-5, .25, L4('Salle clairsemée', 'Half-empty room', 'Casa meio vazia', 'Halb leerer Saal')];
    // L'équipe et les musiciens prennent leur part du bénéfice
    const recette = Math.floor(brut - Math.max(0, brut - cout) * (1 - REGLAGES_TEMPS.partConcert));
    p.cash += recette;
    const elan = buzz + Math.round((note - .5) * 14);
    p.buzz = Math.max(0, p.buzz + elan);
    p.concertsThisYear++;
    game.stats.concertsDone++;
    game.stats.totalEarnings += recette;
    addXP(Math.floor(v.rewardXP * xp * .5));
    Sim.apresConcert(); Buzz.presse('concert', Math.floor(v.capacity * rempli).toLocaleString());
    Sim.noter(`${v.name}, ${pc} %`);
    addNews(`${v.name} : ${titre.toLowerCase()}`, buzz > 0 ? 'success' : 'info');
    const bilan = () => { showEventModal(`${titre} · ${pc} %`, '', [{ val: '💰 +' + enMonnaie(recette) }, { val: `${elan >= 0 ? '🔥 +' : '−'}${Math.abs(elan)}` }, { val: `⭐ +${nouveaux}` }], elan > 0 ? 'fire' : 'alert'); if (elan > 0) { triggerConfetti(); ouvrirModale(() => { Monet.concert(recette); fermerModale(); }); } };
    if (Stage3D.canPlay()) {
        cinema = true;
        Stage3D.playWeek({ label: '🎤', title: v.name, ic: '👥', fans: Math.floor(v.capacity * rempli), cash: recette, currency: symbole(), gens: foule, public: salle }).then(() => { cinema = false; bilan(); avancerModales(); });
    } else bilan();
    Sim.verifierCarriere();
    updateUI();
    sauver();
}
function buyItem(id) {
    const p = game.player, o = activeShopItems().find(i => i.id === id), prix = convertPrice(o.price);
    if (p.inventory.items.includes(id)) return;
    if (p.cash < prix) return notify('💰 ✕');
    p.cash -= prix;
    p.inventory.items.push(id);
    p.itemConditions[id] = 100;
    if (o.type === 'energy_max') p.energy = p.energyMax;
    notify(o.name + ' ✓', 'success');
    updateUI();
    sauver();
}

// ─────────────────────────────────────────────
// TALENTS (points de niveau)
// ─────────────────────────────────────────────
const NOMS_TALENTS = { flow: 'perksFlow', lyrics: 'perksLyrics', charisme: 'perksCharisme', biz: 'perksBiz' };
function upgradePerk(k) {
    const p = game.player, cout = PERKS_TREE[k].cost[p.skills[k]];
    if (!cout || p.perkPoints < cout) return;
    p.perkPoints -= cout;
    p.skills[k]++;
    updateUI();
    sauver();
}

// ─────────────────────────────────────────────
// MUSIQUE, CONFETTIS, CARTE À PARTAGER
// ─────────────────────────────────────────────
const PISTES = ['Trap_in_Korea', 'For_more_', 'soundtrack_1', 'Trap_in_vibes', 'Untitled', 'Untitled (1)', 'Untitled (2)', 'video_bref', 'Trap_with'];
let piste = 0, isMusicPlaying = false;
const lecteur = new Audio();
lecteur.volume = .3;
lecteur.onended = () => { piste = (piste + 1) % PISTES.length; jouerPiste(); };
function jouerPiste() { lecteur.src = encodeURI(PISTES[piste] + '.m4a'); lecteur.play().catch(() => { isMusicPlaying = false; majMusique(); }); }
function toggleMusic() {
    isMusicPlaying = !isMusicPlaying;
    if (!isMusicPlaying) lecteur.pause();
    else if (lecteur.src) lecteur.play().catch(() => { isMusicPlaying = false; majMusique(); });
    else jouerPiste();
}
const majMusique = () => {};

function triggerConfetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const z = document.createElement('div');
    z.className = 'confettis';
    z.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#FF4B3E', '#FFB81C', '#18A66A', '#1B7FDB'][i % 4]};animation-delay:${Math.random() * .5}s"></i>`).join('');
    document.querySelector('.app-container').appendChild(z);
    setTimeout(() => z.remove(), 3200);
}

function showShareCard(titre) {
    const p = game.player, c = $id('share-canvas'), x = c.getContext('2d'), img = new Image();
    $id('share-card-overlay').style.display = 'flex';
    const dessiner = avecPhoto => {
        x.fillStyle = '#10242B'; x.fillRect(0, 0, 1080, 1350);
        x.fillStyle = '#FF4B3E'; x.fillRect(0, 980, 1080, 370);
        if (avecPhoto) { const k = Math.min(img.width, img.height); x.drawImage(img, (img.width - k) / 2, 0, k, k, 140, 180, 800, 800); }
        x.textAlign = 'center'; x.fillStyle = '#FFB81C'; x.font = '600 76px Fredoka, sans-serif'; x.fillText(titre, 540, 120, 980);
        x.fillStyle = '#fff'; x.font = '600 100px Fredoka, sans-serif'; x.fillText(p.name, 540, 1110, 980);
        x.font = '500 46px Figtree, sans-serif'; x.fillText(`${Sim.nomEtape()} · ${Sim.nomGenre(Sim.etat().genre)} · ${window.PAYS_ACTIF.name}`, 540, 1185, 980);
        x.fillText(`${nbCourt(p.fans)} ${L4('fans', 'fans', 'fãs', 'Fans')} · ${nbCourt(p.streams)} ${L4('écoutes', 'streams', 'streams', 'Streams')}`, 540, 1250, 980);
        x.font = '600 34px Fredoka, sans-serif'; x.fillText('STARLIFE', 540, 1315);
    };
    img.onload = () => dessiner(true);
    img.onerror = () => dessiner(false);
    img.src = p.avatarUrl || 'nouchi.jpg';
}
function showShareCardMenu() { ouvrirModale(() => showShareCard(Sim.nomEtape())); }
function telechargerCarte() {
    try {
        // Appli Android : menu de partage du téléphone (WhatsApp, galerie…)
        if (window.AndroidBridge) return AndroidBridge.shareImage($id('share-canvas').toDataURL('image/jpeg', .9).split(',')[1], `STARLIFE ⭐ ${game.player.name}\nhttps://play.google.com/store/apps/details?id=com.kwenistudio.starlife`);
        const a = document.createElement('a');
        a.href = $id('share-canvas').toDataURL('image/png');
        a.download = 'starlife.png';
        a.click();
    } catch (e) { notify(L4("Fais une capture d'écran : ce mode d'ouverture bloque l'image.", 'Take a screenshot: this opening mode blocks the image.', 'Tire um print: este modo bloqueia a imagem.', 'Mach einen Screenshot: dieser Modus blockiert das Bild.')); }
}
