/**
 * STARLIFE — Boucle de jeu
 * Sauvegarde, tour mensuel, enregistrement, battles, contrats, fenêtres et notifications.
 * Chargé après ecrans.js (qui déclare `game`, PERKS_TREE, PLATFORMS…).
 */
const L4 = (...a) => window.T(a);
const symbole = () => (window.CURRENCY && window.CURRENCY.symbol) || 'F';
const enMonnaie = n => Math.floor(n).toLocaleString() + ' ' + symbole();
const nettoyer = s => String(s).replace(/[<>]/g, '').trim();
const nbCourt = n => n >= 1e9 ? (n / 1e9).toFixed(1) + L4(' Md', ' B', ' bi', ' Mrd.') : n >= 1e6 ? (n / 1e6).toFixed(1) + L4(' M', 'M', ' mi', ' Mio.') : n >= 1e4 ? Math.floor(n / 1e3) + L4(' k', 'K', ' mil', ' Tsd.') : Math.floor(n).toLocaleString();

// ─────────────────────────────────────────────
// SAUVEGARDE
// ─────────────────────────────────────────────
function sauver() { if (window.ACTIVE_SAVE_KEY) localStorage.setItem(window.ACTIVE_SAVE_KEY, JSON.stringify(game)); }
function saveGame() { sauver(); notify(uiStr('saved'), 'success'); }

function loadGame() {
    let lu;
    try { lu = JSON.parse(localStorage.getItem(window.ACTIVE_SAVE_KEY)); } catch (e) { return false; }
    if (!lu || !lu.player || !lu.sim) return false; // sans « sim » : partie de l'ancienne version
    const fusion = (base, plus) => {
        const r = Object.assign({}, base, plus);
        Object.keys(base).forEach(k => {
            if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) r[k] = fusion(base[k], (plus && plus[k]) || {});
        });
        return r;
    };
    game = fusion(game, lu);
    return true;
}

function confirmReset() {
    localStorage.removeItem(window.ACTIVE_SAVE_KEY);
    localStorage.removeItem('buzzkingSim_pays');
    location.reload();
}
// Changer de pays sans perdre la partie en cours
function changerPays() {
    sauver();
    localStorage.removeItem('buzzkingSim_pays');
    location.reload();
}

// ─────────────────────────────────────────────
// DÉMARRAGE
// ─────────────────────────────────────────────
function init() {
    const reprise = loadGame();
    Sim.etat();
    setTimeout(() => {
        const ecran = document.getElementById('loading-screen');
        ecran.classList.add('opacity-0');
        setTimeout(() => { ecran.style.display = 'none'; }, 500);
        const accueil = document.getElementById('onboarding-overlay');
        if (reprise) {
            accueil.classList.add('hidden');
            afficherAvatar();
            addNews(uiStr('welcomeBack') + game.player.name, 'info');
        } else {
            addNews(uiStr('newGame'), 'info');
            showCharacterSelection();
        }
        Monde.installer();
        Temps.demarrer();
        updateUI();
        Stage3D.init();
    }, 1200);
}

function afficherAvatar() {
    const img = document.getElementById('player-avatar-img');
    if (!img || !game.player.avatarUrl) return;
    img.src = game.player.avatarUrl;
    img.classList.remove('hidden');
}

function confirmCharacterSelection() {
    const avatar = window.AVATARS.find(a => a.id === selectedAvatarId);
    if (!avatar) return;
    document.getElementById('character-selection-screen').style.display = 'none';
    const suite = v => { Sim.etat().visage = v; Sim.profilChoisi(avatar); updateUI(); Monde.majPortrait(); };
    // Tes propres modèles 3D gardent leur visage ; sinon chacun fabrique le sien
    if (window.PERSONNAGES_3D[avatar.id]) return suite(null);
    Visage.ouvrir(window.visageDepart(avatar.id), Object.assign({}, window.PROVISOIRES[avatar.id], { sexe: avatar.sexe }), suite);
}

function submitPseudo() {
    const nom = nettoyer(document.getElementById('player-pseudo-input').value) || L4('Nova', 'Nova', 'Nova', 'Nova');
    game.player.name = nom;
    document.getElementById('step-pseudo').classList.add('hidden');
    document.getElementById('step-tutorial').classList.remove('hidden');
    document.getElementById('welcome-pseudo-text').textContent = `${uiStr('tutorialWelcomePrefix')} ${nom}`;
    updateUI();
}

function startGameOnboarding() {
    const o = document.getElementById('onboarding-overlay');
    if (!isMusicPlaying) toggleMusic();
    o.classList.add('opacity-0');
    setTimeout(() => {
        o.classList.add('hidden');
        addNews(L4(`${game.player.name} commence sa carrière.`, `${game.player.name} starts a career.`, `${game.player.name} começa a carreira.`, `${game.player.name} startet die Karriere.`), 'success');
        sauver();
        updateUI();
        Monde.tuto();
    }, 450);
}

// ─────────────────────────────────────────────
// INTERFACE
// ─────────────────────────────────────────────
function updateUI() {
    const p = game.player, mettre = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    p.buzz = Math.max(0, Math.min(100, p.buzz));
    p.fans = Math.max(0, Math.floor(p.fans));
    if (window.Stage3D) Stage3D.update(game);

    mettre('stat-cash', nbCourt(p.cash) + ' ' + symbole());
    mettre('stat-energy', Math.floor(p.energy));
    mettre('stat-fans', nbCourt(p.fans));
    mettre('stat-streams', nbCourt(p.streams));
    mettre('player-title', p.name);
    mettre('player-stage', Sim.nomEtape());
    mettre('stat-buzz-text', Math.floor(p.buzz) + ' %');
    document.getElementById('bar-buzz').style.width = p.buzz + '%';
    mettre('stat-beats', p.inventory.songs.length + p.inventory.released.length);
    mettre('stat-level', p.level);
    document.getElementById('bar-xp').style.width = Math.min(100, p.xp / getXpRequirement(p.level) * 100) + '%';

    Temps.afficher();
    Monde.besoins();
    checkMilestones();
}

function openMenu(id) {
    closeAllMenus();
    const menu = document.getElementById(`menu-${id}`);
    if (!menu) return;
    menu.style.display = 'flex';
    if (id === 'credits') renderCredits();
    // setTimeout plutôt que requestAnimationFrame : le menu s'ouvre même si l'onglet est en arrière-plan
    setTimeout(() => menu.classList.add('menu-open'), 20);
}

let minuteurNotif;
function notify(txt, type) {
    const b = document.getElementById('global-notif');
    clearTimeout(minuteurNotif);
    b.textContent = txt;
    b.dataset.type = typeof type === 'string' ? type : 'info';
    b.classList.add('show');
    minuteurNotif = setTimeout(() => b.classList.remove('show'), typeof type === 'number' ? type : 2600);
}

function addNews(txt, type = 'info') {
    if (window.Telephone) Telephone.actu(txt);
    const c = document.getElementById('news-container');
    const d = document.createElement('div');
    d.className = 'news-item news-' + type;
    const date = document.createElement('small'), corps = document.createElement('span');
    date.textContent = Sim.moisCourt();
    corps.textContent = txt;
    d.append(date, corps);
    c.prepend(d);
    while (c.children.length > 12) c.lastChild.remove();
}

// ─────────────────────────────────────────────
// FENÊTRES : une seule à la fois, les autres attendent leur tour
// ─────────────────────────────────────────────
const fileModales = [];
let modaleOuverte = false, cinema = false;
function ouvrirModale(fn, enPremier) { fileModales[enPremier ? 'unshift' : 'push'](fn); avancerModales(); }
function avancerModales() {
    if (modaleOuverte || cinema || !fileModales.length) return;
    modaleOuverte = true;
    fileModales.shift()();
}
function fermerModale() { modaleOuverte = false; setTimeout(avancerModales, 160); }

function showEventModal(title, desc, effects, icon = 'bell', enPremier) {
    ouvrirModale(() => {
        document.getElementById('event-icon').innerHTML = EVENT_ICONS[icon] || EVENT_ICONS.bell;
        document.getElementById('event-title').textContent = title;
        document.getElementById('event-desc').textContent = desc || '';
        const fx = document.getElementById('event-effects');
        fx.innerHTML = '';
        (effects || []).forEach(e => {
            const s = document.createElement('span');
            s.className = 'fx ' + (/^[−-]/.test(String(e.val)) ? 'fx-bad' : 'fx-good');
            s.textContent = e.val;
            fx.appendChild(s);
        });
        document.getElementById('event-overlay').style.display = 'flex';
        document.getElementById('event-modal').classList.remove('hidden');
    }, enPremier);
}
function closeEventModal() {
    document.getElementById('event-overlay').style.display = 'none';
    fermerModale();
}

function showLifeEventModal(ev) {
    ouvrirModale(() => {
        const o = document.createElement('div');
        o.id = 'life-event-modal';
        o.className = 'event-overlay';
        o.style.display = 'flex';
        o.innerHTML = `<div class="event-modal"><div class="life-icon">${ev.icon}</div><h2>${ev.title}</h2><div class="life-choices"></div></div>`;
        const zone = o.querySelector('.life-choices');
        ev.choices.forEach(c => {
            const b = document.createElement('button');
            b.className = 'btn second';
            b.textContent = c.text;
            b.onclick = () => { c.action(); o.remove(); Sim.verifierCarriere(); updateUI(); sauver(); fermerModale(); };
            zone.appendChild(b);
        });
        document.querySelector('.app-container').appendChild(o);
    });
}

// ─────────────────────────────────────────────
// PROGRESSION
// ─────────────────────────────────────────────
// Bonus des objets achetés : 1 + somme des boosts du même type
function getMultiplier(type) {
    return activeShopItems().reduce((m, i) => i.type === type && game.player.inventory.items.includes(i.id) && (game.player.itemConditions || {})[i.id] !== 0 ? m + i.boost : m, 1)
        * (type === 'fans_multiplier' ? Sim.multiFans() : 1);
}

function addXP(n) {
    game.player.xp += Math.round(n * getMultiplier('xp_multiplier'));
    checkLevelUp();
}

function checkLevelUp() {
    let monte = 0;
    while (game.player.xp >= getXpRequirement(game.player.level)) {
        game.player.xp -= getXpRequirement(game.player.level);
        game.player.level++;
        game.player.perkPoints += 2;
        monte++;
    }
    if (!monte) return;
    game.player.energyMax = Math.min(200, game.player.energyMax + 2 * monte); game.player.energy = game.player.energyMax;
    showEventModal(L4('Niveau ', 'Level ', 'Nível ', 'Level ') + game.player.level,
        '',
        [{ val: `✨ +${monte * 2}` }, { val: `⚡ ${game.player.energyMax}` }], 'star');
    triggerConfetti();
}

function checkMilestones() {
    const p = game.player, paliers = [500, 5000, 25000, 100000, 1000000, 10000000];
    const atteint = paliers.filter(v => p.fans >= v).pop() || 0;
    if (atteint <= (p.palierFans || 0)) return;
    p.palierFans = atteint;
    triggerConfetti();
    Sim.noter(`${nbCourt(atteint)} fans`);
    const titre = `${nbCourt(atteint)} FANS`;
    if (atteint === 10000000) showEventModal(L4('Légende vivante', 'Living legend', 'Lenda viva', 'Lebende Legende'),
        L4(`On chantera ${p.name} pendant des générations.`, `Generations will sing ${p.name}.`, `Gerações vão cantar ${p.name}.`, `Generationen werden ${p.name} singen.`), [{ val: '+' + nbCourt(atteint) + ' fans' }], 'star');
    ouvrirModale(() => showShareCard(titre));
}

function closeShareCard() {
    document.getElementById('share-card-overlay').style.display = 'none';
    fermerModale();
}

// ─────────────────────────────────────────────
// ACTIVITÉS
// ─────────────────────────────────────────────
function performAction(act) {
    if (act.id === 'clash_cible') { launchTargetedClash(); return; }
    if (Temps.dejaFait(act.id)) return Guide.manque('demain');
    Temps.fait(act.id); Sim.etat().activites = (Sim.etat().activites || 0) + 1;
    const p = game.player;
    p.energy = Math.min(p.energyMax, p.energy - act.energy);
    p.cash += act.cash < 0 ? -convertPrice(-act.cash) : convertPrice(act.cash);
    p.buzz += act.buzz;
    p.fans += Math.floor(act.fans * REGLAGES_TEMPS.fansActivite * getMultiplier('fans_multiplier'));
    Temps.avancer(REGLAGES_TEMPS.activite);
    addXP(act.xp);
    Sim.apresAction(act);
    Sim.verifierCarriere();
    if (window.Stage3D) Stage3D.hype();
    updateUI();
    sauver();
}

// Battle amicale : un vote du public, sans perte de fans
const launchTargetedClash = () => Monde.choisirRival();

// gagne : résultat de la battle jouée ; sans 3D, le public tire au sort
function executeFinalClash(rival, gagne) {
    const p = game.player, scene = Sim.etat().talents.scene;
    p.energy -= 30;
    Temps.avancer(REGLAGES_TEMPS.activite);
    p.clashDoneThisWeek = true;
    const chance = Math.min(.9, Math.max(.3, .55 + p.level * .05 + scene * .003 - rival.power * .05));
    window.dernierClash = gagne === undefined ? Math.random() < chance : !!gagne;
    if (window.dernierClash) {
        const buzz = rival.power * 6, fans = Math.floor(rival.power * 30 * (1 + p.level * .25) * getMultiplier('fans_multiplier'));
        p.buzz += buzz; p.fans += fans;
        addXP(rival.power * 8);
        if (window.Stage3D) Stage3D.hype();
        addNews(`${uiStr('clashWinDesc1')} ${rival.name}.`, 'success');
        showEventModal('🏆 ' + p.name, '', [{ val: `🔥 +${buzz}` }, { val: `⭐ +${fans.toLocaleString()}` }], 'star');
    } else {
        p.buzz -= 5;
        addXP(rival.power * 4);
        addNews(`${rival.name} ${uiStr('clashFailDesc2')}`, 'info');
        showEventModal('🏆 ' + rival.name, '', [{ val: '−5 🔥' }, { val: `📈 +${rival.power * 4}` }], 'bell');
    }
    Sim.etat().talents.scene = Math.min(100, scene + 1);
    Clash.fin(rival, window.dernierClash);
    updateUI();
    sauver();
}

// ─────────────────────────────────────────────
// STUDIO
// ─────────────────────────────────────────────
function resolveLyricsMinigame(choix) {
    document.getElementById('lyrics-overlay').classList.add('hidden');
    if (pendingSongData && !pendingSongData.isImpro) pendingSongData.name = nettoyer(document.getElementById('titre-son').value) || pendingSongData.name;
    game.player.buzz += choix.effect.buzz || 0;
    addXP(choix.effect.xp || 0);
    Monde.bulle(Stage3D.moi(), { banger: '🤩', average: '🙂', flop: '😅' }[choix.quality], 1800);
    Stage3D.danser(Stage3D.moi(), 2.5);
    if (pendingSongData.isImpro) return finishRecording(choix.quality);
    Monde.rythme(6).then(note => finishRecording(choix.quality, note));
}

function finishRecording(couplet, note = .5) {
    if (!pendingSongData) return;
    const { theme, beat, price, isImpro } = pendingSongData, p = game.player, duo = Monde.contacts()[Sim.etat().duo] || (Sim.etat().duoArt ? { n: Sim.etat().duoArt, ami: 0 } : null);
    let { name } = pendingSongData;
    pendingSongData = null;
    if (isImpro) { p.buzz += 1; updateUI(); return; }

    p.cash -= price;
    p.energy -= 50;
    const objets = activeShopItems().filter(i => i.type === 'quality_boost' && p.inventory.items.includes(i.id) && (p.itemConditions || {})[i.id] !== 0).reduce((s, i) => s + i.boost, 0);
    const brut = beat.qualityMin + Math.random() * (beat.qualityMax - beat.qualityMin)
        + PERKS_TREE.flow.levels[p.skills.flow] + PERKS_TREE.lyrics.levels[p.skills.lyrics]
        + objets + Sim.bonusQualite(theme) + (couplet === 'banger' ? 5 : couplet === 'flop' ? -5 : 0) + (note - .5) * 14 + (duo ? 8 : 0);
    if (duo) { name += ` feat. ${duo.n}`; duo.ami = Math.min(100, duo.ami + 10); if (Sim.etat().duoArt === duo.n) p.buzz += 4; Sim.etat().duo = -1; Sim.etat().duoArt = Sim.etat().duoQui = ''; }
    const quality = Math.round(Math.max(5, Math.min(100, brut)));
    p.inventory.songs.push({ id: 'song_' + Date.now(), name, theme, quality, streams: 0, weeksOld: 0 });
    Sim.apresSon(theme);
    addXP(20);
    addNews(`${L4('Nouveau son', 'New song', 'Nova música', 'Neuer Song')} : « ${name} », ${quality} %`, 'success');
    updateUI();
    sauver();
    setTimeout(Monde.sons, 1500);
}

// Un album demande du temps : un seul tous les 28 jours de jeu
function releaseAlbum() {
    const p = game.player, cout = convertPrice(2000000);
    if (p.inventory.released.filter(s => !s.isAlbum).length < 5) return notify('🎵 5');
    const attente = Sim.etat().album === undefined ? 0 : Sim.etat().album + 28 - Sim.etat().tours;
    if (attente > 0) return notify(`💿 ${L4('Prochain album dans', 'Next album in', 'Próximo álbum em', 'Nächstes Album in')} ${attente} ${L4('j', 'd', 'd', 'T.')}`);
    if (p.cash < cout) return notify(`💰 ${enMonnaie(cout)}`);
    if (p.energy < 90) return notify('⚡ 90');
    Sim.etat().album = Sim.etat().tours; Temps.avancer(120);
    const nom = Monde.titreAuto();

    p.cash -= cout;
    p.energy -= 90;
    // La qualité d'un album est la moyenne de tes cinq meilleurs sons, plus ton talent
    const top = p.inventory.released.filter(s => !s.isAlbum).map(s => s.quality).sort((a, b) => b - a).slice(0, 5);
    const quality = Math.round(Math.max(20, Math.min(100, top.reduce((a, b) => a + b, 0) / 5 + 5 + Sim.bonusQualite(Sim.etat().genre) / 2)));
    p.inventory.released.unshift({ id: 'album_' + Date.now(), name: nom, theme: Sim.etat().genre, quality, weeksOld: 0, isAlbum: true, streams: 0 });
    const fans = Math.floor(3000 * p.level * quality / 100 * getMultiplier('fans_multiplier'));
    p.fans += fans;
    p.buzz += 40;
    Sim.noter(`Album : ${nom}`);
    addNews(`${L4('Nouvel album', 'New album', 'Novo álbum', 'Neues Album')} : « ${nom} »`, 'success');
    showEventModal('💽 ' + nom, '', [{ val: '★'.repeat(Math.max(1, Math.round(quality / 20))) }, { val: `⭐ +${fans.toLocaleString()}` }, { val: '🔥 +40' }], 'disc');
    triggerConfetti();
    Sim.verifierCarriere();
    updateUI();
    sauver();
}

function repairItem(id, prix) {
    const p = game.player, objet = activeShopItems().find(i => i.id === id), etat = (p.itemConditions || {})[id] ?? 100;
    if (!objet || etat >= 100) return;
    const cout = Math.floor(prix * .3 * (100 - etat) / 100); // même calcul que le prix affiché
    if (p.cash < cout) return notify('💰 ✕');
    p.cash -= cout;
    p.itemConditions[id] = 100;
    notify(`${objet.name} ✓`, 'success');
    updateUI();
    sauver();
}

// ─────────────────────────────────────────────
// CONTRATS
// ─────────────────────────────────────────────
let pendingContract = null;
function checkContracts() {
    const p = game.player;
    p.sponsors = p.sponsors || [];
    p.declinedContracts = p.declinedContracts || [];
    const libre = c => !p.declinedContracts.includes(c.id);
    const label = !p.label && window.LABELS.filter(l => p.streams >= l.reqStreams && p.level >= l.reqLevel && libre(l)).pop();
    if (label) return offerContract(label, 'label');
    Sponsors.matin();
}

function offerContract(c, type) {
    ouvrirModale(() => {
        pendingContract = { c, type };
        const label = type === 'label', o = document.getElementById('contract-overlay');
        o.innerHTML = `<div class="event-modal"><img src="assets/icons/contrat.png" alt="" width="56" height="56">
            <p class="contract-kind">${uiStr(label ? 'contractLabelTitle' : 'contractSponsorTitle')}</p>
            <h2>${c.name}</h2>
            <div class="contract-gain"><b>+ ${enMonnaie(label ? convertPrice(c.bonusCash) : Sponsors.jour(c))}</b><small>${uiStr(label ? 'contractSigningBonus' : 'contractWeeklyIncome')}</small>
            ${label ? `<small>${uiStr('contractRoyalties')} : ${Math.round(c.cut * 100)} % ${uiStr('contractOnRevenues')}</small>` : ''}</div>
            <button onclick="handleContract(true)" class="btn">${uiStr('contractSignBtn')}</button>
            <button onclick="handleContract(false)" class="btn second">${label ? uiStr('contractDeclineBtn') : L4('Refuser', 'Decline', 'Recusar', 'Ablehnen')}</button></div>`;
        o.classList.remove('hidden');
    });
}

function handleContract(oui) {
    document.getElementById('contract-overlay').classList.add('hidden');
    if (!pendingContract) return;
    const { c, type } = pendingContract, p = game.player;
    pendingContract = null;
    if (!oui) p.declinedContracts.push(c.id);
    else if (type === 'label') { p.label = c; p.cash += convertPrice(c.bonusCash); }
    else p.sponsors.push(c);
    if (oui) { const t = `${L4('Contrat signé', 'Contract signed', 'Contrato assinado', 'Vertrag unterschrieben')} : ${c.name}`; addNews(t, 'success'); Sim.noter(t); }
    Sim.verifierCarriere();
    updateUI();
    sauver();
    fermerModale();
}

// ─────────────────────────────────────────────
// UN NOUVEAU JOUR (dormi : on a passé la nuit au lit)
// ─────────────────────────────────────────────
function processNextWeek(force, dormi) {
    if (!force && (modaleOuverte || cinema || Monde.occupe())) return false;
    const w0 = game.world;
    // Tous les sept jours, un petit film sur scène résume la semaine
    cinema = Stage3D.canPlay() && w0.week % 7 === 0;
    closeAllMenus();
    Monde.fermer();
    const p = game.player, w = game.world, moisFini = Sim.moisCourt(), fansAvant = p.fans, cashAvant = p.cash;

    w.week += 1;
    const nouveauMois = (w.week - 1) % 7 === 0;
    if (nouveauMois) { p.concertsThisYear = 0; Distrib.semaine(); }
    if (w.week > 49) {
        w.week = 1;
        w.year++;
    }
    Temps.matin();
    p.clashDoneThisWeek = false;
    Monde.moisSuivant();

    // Écoutes
    let ecoutes = 0, revenu = 0;
    const charisme = PERKS_TREE.charisme.levels[p.skills.charisme] || 1;
    // Le public n'écoute pas tout : ton meilleur titre compte plein, les suivants de moins en moins
    const classement = p.inventory.released.map(s => s.quality * (s.isAlbum ? 7 : 1) * (s.isClassic ? .8 : Math.max(.1, 1 - (s.weeksOld || 0) * (s.isAlbum ? .02 : .05)))).sort((a, b) => b - a);
    p.inventory.released.forEach(son => {
        const force = son.quality * (son.isAlbum ? 7 : 1) * (son.isClassic ? .8 : Math.max(.1, 1 - (son.weeksOld || 0) * (son.isAlbum ? .02 : .05)));
        const place = 1 / (1 + classement.indexOf(force) * .35);
        son.weeksOld = (son.weeksOld || 0) + .35;
        son.platformStreams = son.platformStreams || {};
        if (!son.isClassic && son.weeksOld >= 12 && son.quality >= 85) {
            son.isClassic = true;
            addNews(`« ${son.name} » ${L4('devient un classique.', 'becomes a classic.', 'vira um clássico.', 'wird ein Klassiker.')}`, 'success');
        }
        const elan = son.isClassic ? .8 : Math.max(.1, 1 - son.weeksOld * (son.isAlbum ? .02 : .05));
        const volume = (p.buzz * 500 + p.fans * .5) * (1 + Math.min(12, p.level) * .15) * charisme * son.quality / 100 * elan * (son.isAlbum ? 7 : 1) * place * Sim.multiStreams(son) * REGLAGES_TEMPS.ecoutes;
        Object.entries(PLATFORMS).forEach(([k, pf]) => {
            const n = Math.floor(volume * pf.weight * (.8 + Math.random() * .4));
            son.platformStreams[k] = (son.platformStreams[k] || 0) + n;
            ecoutes += n;
            revenu += n * pf.pay;
        });
        son.streams = Object.values(son.platformStreams).reduce((a, b) => a + b, 0);
        certifier(son);
    });
    // Carrière très longue : les vieux sons oubliés quittent la liste, pour garder une sauvegarde légère
    if (p.inventory.released.length > 400) { const l = p.inventory.released, vieux = l.filter(s => !s.isAlbum && !s.isClassic && s.weeksOld > 12).sort((x, y) => x.streams - y.streams).slice(0, l.length - 400); p.inventory.released = l.filter(s => !vieux.includes(s)); }
    // Au-delà d'un million par jour, chaque écoute de plus rapporte moins : l'argent garde sa valeur toute la vie
    if (revenu > 1e6) revenu = 1e6 * Math.pow(revenu / 1e6, .6);
    // Coup de pouce des débuts : les petites royalties comptent jusqu'à cinq fois plus, puis l'effet s'efface
    revenu *= 1 + 4 / (1 + revenu / 4e4);
    revenu = convertPrice(Math.floor(revenu * REGLAGES_TEMPS.argentEcoutes));
    if (p.label) revenu = Math.floor(revenu * (1 - p.label.cut));
    // Chaque matin, on touche ce que la veille a rapporté : écoutes et sponsors, en proportion de sa carrière
    const marques = Sponsors.parJour(), paie = revenu + marques + (p.royalties || 0); // p.royalties : reste d'une ancienne partie
    p.royalties = 0;
    p.revenuJour = p.dernierRevenu = revenu;
    p.cash += paie;
    p.streams += ecoutes;
    p.fans += Math.floor(ecoutes * REGLAGES_TEMPS.fansParEcoute * getMultiplier('fans_multiplier') * 3e6 / (3e6 + p.fans)); // plus on est connu, plus chaque nouveau fan se mérite
    game.stats.totalEarnings += revenu + marques;
    if (ecoutes) addNews(`+${ecoutes.toLocaleString()} streams`, 'success');

    // Usure du matériel
    p.itemConditions = p.itemConditions || {};
    p.inventory.items.forEach(id => {
        p.itemConditions[id] = Math.max(0, (p.itemConditions[id] ?? 100) - 2);
        if (p.itemConditions[id] === 0) { const o = activeShopItems().find(i => i.id === id); if (o) addNews(`${o.name} : ${L4('à réparer', 'needs repair', 'precisa de conserto', 'muss repariert werden')}`, 'danger'); }
    });

    // Vie : besoins, loyer, énergie, anniversaire, étapes de carrière
    Sim.finDeTour(nouveauMois, dormi);
    if (p.buzz > 8) p.buzz = Math.floor(p.buzz * .85); // on parle un peu moins de toi chaque matin

    if (Math.random() < .55 && !evenementDeVie()) evenementHasard();
    (window.SOCIAL_NETWORKS || []).forEach(n => { p.socials[n.key] = { followers: Math.floor(p.fans * n.fanRatio), weeklyGain: 0 }; });
    checkContracts();
    updateUI();
    sauver();

    let fans = p.fans - fansAvant, cash = p.cash - cashAvant;
    const cumul = p.cumulMois = p.cumulMois || { fans: 0, cash: 0 };
    cumul.fans += fans; cumul.cash += cash;
    if (nouveauMois) { ({ fans, cash } = cumul); p.cumulMois = null; }
    const rang = [50000, 10000, 2000, 500].findIndex(v => fans > v);
    const titre = uiStr(['weekTitleViral', 'weekTitleFire', 'weekTitleRising', 'weekTitleGood'][rang] || 'weekTitleCalm');
    if (cinema) {
        Stage3D.playWeek({ label: moisFini, title: titre, fans, cash, currency: symbole(), gens: Monde.foule(rang < 0 ? 3 : 8 - rang), public: { places: 1e6, pris: Math.min(1e6, p.fans * 4) } }).then(() => { cinema = false; avancerModales(); });
    } else Monde.nuit(`⭐ ${fans < 0 ? '−' : '+'}${nbCourt(Math.abs(fans))}  ▶ +${nbCourt(ecoutes)}  💰 +${nbCourt(paie)} ${symbole()}`);
    Monde.tuto();
    return true;
}
function certifier(son) {
    const k = son.isAlbum ? 5 : 1;
    son.certifications = son.certifications || [];
    [['Or', 20e6, 250000, ['Disque d\'or', 'Gold record', 'Disco de ouro', 'Goldene Schallplatte']], ['Platine', 45e6, 600000, ['Disque de platine', 'Platinum record', 'Disco de platina', 'Platin-Schallplatte']], ['Diamant', 75e6, 1500000, ['Disque de diamant', 'Diamond record', 'Disco de diamante', 'Diamant-Schallplatte']]].forEach(([id, seuil, prime, nom]) => {
        if (son.streams < seuil * k || son.certifications.includes(id)) return;
        son.certifications.push(id);
        game.player.cash += convertPrice(prime * k);
        const t = `${window.T(nom)} : « ${son.name} »`;
        Sim.noter(t);
        addNews(t, 'success');
        showEventModal(window.T(nom), `« ${son.name} »`, [{ val: '+' + enMonnaie(convertPrice(prime * k)) }], 'disc');
    });
}

function evenementDeVie() {
    if (Sim.etat().tours < 2 || Math.random() > .3) return false;
    const possibles = Sim.evenementsVie().filter(e => e.id !== game.player.dernierEvt && e.condition());
    if (!possibles.length) return false;
    const e = possibles[Math.floor(Math.random() * possibles.length)];
    game.player.dernierEvt = e.id;
    showLifeEventModal(e);
    return true;
}

function evenementHasard() {
    const p = game.player;
    if (Math.random() > Math.min(.4, .18 + p.level * .03)) return;
    const possibles = window.RANDOM_EVENTS.filter(e => p.level >= e.reqLevel);
    const e = possibles[Math.floor(Math.random() * possibles.length)], f = e.effect, fx = [];
    const ajoute = (n, unite) => { if (n) fx.push({ val: `${n < 0 ? '−' : '+'}${Math.abs(n).toLocaleString()} ${unite}` }); };
    if (f.cash) { const n = Math.max(f.cash, -p.cash); p.cash += n; ajoute(n, symbole()); }
    if (f.fans) { const n = Math.max(f.fans, -p.fans); p.fans += n; ajoute(n, '⭐'); }
    if (f.buzz) { p.buzz += f.buzz; ajoute(f.buzz, '🔥'); }
    if (f.energy) { p.energy = Math.max(0, Math.min(p.energyMax, p.energy + f.energy)); ajoute(f.energy, '⚡'); }
    if (f.xp) { addXP(f.xp); ajoute(f.xp, '📈'); }
    addNews(e.title, e.type === 'positive' ? 'success' : 'danger');
    showEventModal(e.title, '', fx, e.type === 'positive' ? 'gift' : 'alert');
}

// Crédits des modèles 3D (assets/3d/credits.js)
function renderCredits() {
    document.getElementById('credits-list').innerHTML = `<section class="sim-card"><h3 class="sim-h">${L4('Modèles 3D', '3D models', 'Modelos 3D', '3D-Modelle')}</h3>
        <p class="sim-p">${L4('Merci à ces artistes qui partagent leur travail gratuitement.', 'Thanks to these artists who share their work for free.', 'Obrigado a estes artistas que compartilham seu trabalho.', 'Danke an alle, die ihre Werke kostenlos teilen.')}</p>
        ${(window.CREDITS_3D || []).map(c => `<div class="sim-log"><small>${c[2]}</small>${c[0]}, ${c[1]} · <a href="${c[3]}" target="_blank" rel="noopener">${c[3].split('/')[2]}</a></div>`).join('')}</section>`;
}
