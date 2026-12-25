/**
 * STARLIFE — Monétisation
 *
 *  1. Vidéos au choix du joueur : boutique, retour au jeu ×2, concert ×2, cadeau du jour ×2, dépannage argent / énergie / voix
 *  2. Achats : pièces, pack de départ, tirelire, sans pub, abonnement VIP
 *  3. Entracte : une pub entre deux journées, rare, jamais pour qui a acheté « sans pub », le pack ou le VIP
 *
 * Sur Android, tout passe par window.AndroidBridge (AdMob et Google Play). Dans un navigateur : mode démo, rien n'est payé.
 * Règle d'or des achats : on livre, on sauvegarde, et SEULEMENT après on confirme à Google (confirmDelivery).
 */
window.REGLAGES_MONETISATION = {
    videosContexte: 6,                                  // vidéos proposées pendant le jeu, par vrai jour (en plus de la boutique)
    entracte: { jourMin: 4, minutes: 12, apresVideo: 5 }, // à partir du 4e jour de jeu ; délais en minutes réelles
    vipPieces: 20,                                      // pièces offertes au VIP, par vrai jour
    tirelire: { depart: 40, min: 120, max: 400 },
    packDepart: { pieces: 300, objet: 'chevalblanc' },
    // Prix en pièces
    prix: { son: 20, date: 40, sortie: 20, buzz: 25, change: 30, energie: 15 },
    // Prix affichés tant que Google Play n'a pas répondu (les vrais prix viennent de la Play Console)
    catalogue: { pieces_100: '0,99 €', pieces_550: '4,99 €', pieces_1200: '9,99 €', pieces_2600: '19,99 €', pack_depart: '1,99 €', tirelire: '2,99 €', sans_pub: '2,99 €', vip_mensuel: '3,99 €', pack_mode: '3,99 €', pack_chateau: '4,99 €', pack_superstar: '9,99 €', pack_compagnons: '3,99 €', pack_garage: '4,99 €', pack_fete: '3,99 €', pack_monde: '4,99 €' }
};

(function () {
    'use strict';
    const R = window.REGLAGES_MONETISATION, A = window.AndroidBridge, L = (...a) => window.T(a), S = () => Sim.etat(), p = () => game.player;
    const date = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
    const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
    // Les droits et les reçus appartiennent au téléphone, pas à une partie
    const droits = lire('starlife_droits', {}), recus = lire('starlife_recus', []), prixPlay = {};
    const garder = () => { localStorage.setItem('starlife_droits', JSON.stringify(droits)); localStorage.setItem('starlife_recus', JSON.stringify(recus.slice(-300))); };
    const vip = () => !!droits.vip_mensuel, sansEntracte = () => vip() || !!droits.sans_pub || !!droits.pack_depart;
    const prix = sku => prixPlay[sku] || R.catalogue[sku];
    const pret = () => !!game.sim && !!game.sim.profil;
    const dire = t => { notify(t, 'success'); updateUI(); sauver(); };

    // ───────── VIDÉOS ─────────
    let attente = null, derniereVideo = 0;
    const videoPrete = () => vip() || !A || A.isAdReady();
    // Rend true si la vidéo a été vue jusqu'au bout. Le VIP a son bonus sans regarder.
    function regarder() {
        if (vip()) return Promise.resolve(true);
        if (!A) return Boutique.pubDemo();
        if (attente) return Promise.resolve(false);
        if (!A.isAdReady()) { notify(L('🎬 Pas de vidéo pour le moment. Vérifie ta connexion.', '🎬 No video right now. Check your connection.', '🎬 Sem vídeo agora. Verifique a conexão.', '🎬 Gerade kein Video. Prüfe deine Verbindung.')); return Promise.resolve(false); }
        return new Promise(ok => { attente = ok; A.watchAd('bonus'); });
    }
    function compteur() { const s = S(); if (!s.pubsJeu || s.pubsJeu.jour !== date()) s.pubsJeu = { jour: date(), n: 0 }; return s.pubsJeu; }
    // Une tuile « regarder une vidéo », ou rien s'il n'y en a plus aujourd'hui
    let occupe = false;
    function tuile(ic, nom, note, gagner) {
        if (compteur().n >= R.videosContexte || !videoPrete()) return [];
        return [{ ic, nom, note, on: true, v: vip() ? '👑' : '🎬', fn: async () => {
            if (occupe) return; occupe = true;
            let vue = false; try { vue = await regarder(); } finally { occupe = false; }
            if (vue !== true) return;
            compteur().n++; derniereVideo = Date.now(); gagner();
        } }];
    }
    const NOM_X2 = () => L('Doubler', 'Double it', 'Dobrar', 'Verdoppeln');

    // Une dépense en pièces ; sans assez de pièces, on montre où en trouver
    const enPieces = (ic, nom, note, n, fn, plein) => ({ ic, nom, note, v: plein ? '✓' : `🪙 ${n}`, off: !!plein, fn: () => { if (S().pieces < n) return Boutique.ouvrir('pieces'); S().pieces -= n; fn(); } });
    const niveau2 = () => Math.max(1, p().level * p().level);
    const AIDE = () => 15000 * niveau2(), CHANGE = () => 60000 * niveau2();
    const changer = suite => enPieces('💱', L('Échanger', 'Exchange', 'Trocar', 'Tauschen'), `+${Monde.prix(CHANGE())}`, R.prix.change, () => { p().cash += convertPrice(CHANGE()); dire(`💰 +${Monde.prix(CHANGE())}`); suite(); });
    const campagne = suite => enPieces('📣', L('Campagne', 'Campaign', 'Campanha', 'Kampagne'), '🔥 +20', R.prix.buzz, () => { p().buzz = Math.min(100, p().buzz + 20); dire('🔥 +20'); suite(); }, p().buzz >= 100);

    // ───────── LES MOMENTS DU JEU ─────────
    // Il manque quelque chose : la solution gratuite d'abord, puis les raccourcis. false = le jeu fait comme d'habitude.
    function depannage(quoi, n) {
        const s = S(), J = p(), fini = () => Monde.fermer();
        if (s.tuto !== 'fini') return false;
        if (quoi === 'argent') Monde.feuille('💰', `${nbCourt(J.cash)} / ${nbCourt(n)} ${symbole()}`, [
            { ic: '💼', nom: L('Gagner', 'Earn', 'Ganhar', 'Verdienen'), note: L('Gratuit', 'Free', 'Grátis', 'Gratis'), v: '👆', fn: () => Guide.comment('argent') },
            ...tuile('💰', L('Coup de pouce', 'Boost', 'Ajuda', 'Starthilfe'), `+${Monde.prix(AIDE())}`, () => { J.cash += convertPrice(AIDE()); dire(`💰 +${Monde.prix(AIDE())}`); fini(); }),
            changer(fini)]);
        else if (quoi === 'energie') Monde.feuille('⚡', `${Math.floor(J.energy)} / ${n}`, [
            { ic: '🛏️', nom: L('Se reposer', 'Rest', 'Descansar', 'Ausruhen'), note: L('Gratuit', 'Free', 'Grátis', 'Gratis'), v: '👆', fn: () => { fini(); Monde.guider('maison', 'dormir'); } },
            ...tuile('⚡', L('Énergie', 'Energy', 'Energia', 'Energie'), '⚡ +50', () => { J.energy = Math.min(J.energyMax, J.energy + 50); dire('⚡ +50'); fini(); }),
            enPieces('🔋', L('Pleine forme', 'Full energy', 'Energia total', 'Volle Energie'), `⚡ ${J.energyMax}`, R.prix.energie, () => { J.energy = J.energyMax; dire(`⚡ ${J.energyMax}`); fini(); })]);
        else if (quoi === 'voix') {
            if (s.sonPlus === Temps.jour()) return false; // un seul son en plus par jour de jeu
            const encore = () => { s.sonPlus = Temps.jour(); s.faits.son = Math.max(0, (s.faits.son || 0) - 1); dire('🎙️ +1'); fini(); };
            Monde.feuille('🍯', L('Ta voix est fatiguée', 'Your voice is tired', 'Sua voz está cansada', 'Deine Stimme ist müde'), [
                { ic: '🌙', nom: L('Attendre demain', 'Wait for tomorrow', 'Esperar amanhã', 'Bis morgen warten'), note: L('Gratuit', 'Free', 'Grátis', 'Gratis'), v: '👆', fn: fini },
                ...tuile('🍯', L('Miel et citron', 'Honey and lemon', 'Mel e limão', 'Honig und Zitrone'), '🎙️ +1', encore),
                enPieces('🎙️', L('Un son de plus', 'One more song', 'Mais uma música', 'Noch ein Song'), '🎙️ +1', R.prix.son, encore)]);
        } else if (quoi === 'date') {
            if (s.datePlus === Temps.jour()) return false; // une seule date en plus par jour de jeu
            Monde.feuille('🎫', L('Plus de date', 'No dates left', 'Sem datas', 'Keine Termine'), [
                { ic: '🌙', nom: L('Attendre', 'Wait', 'Esperar', 'Warten'), note: L('Gratuit', 'Free', 'Grátis', 'Gratis'), v: '👆', fn: fini },
                enPieces('🎫', L('Date spéciale', 'Special date', 'Data especial', 'Sondertermin'), '🎤 +1', R.prix.date, () => { s.datePlus = Temps.jour(); s.faits.concert = 0; J.concertsThisYear = Math.min(J.concertsThisYear, MAX_CONCERTS - 1); dire('🎫 +1'); Monde.salles(); })]);
        } else return false;
        return true;
    }
    // Plus de sortie cette semaine : une de plus par jour de jeu
    function sortie(fn) {
        const s = S(); if (Distrib.reste() || s.sortiePlus === Temps.jour() || s.tuto !== 'fini') return [];
        const g = () => { s.sortiePlus = Temps.jour(); dire('💿 +1'); fn(); }, nom = L('Une sortie de plus', 'One more release', 'Mais um lançamento', 'Noch eine Veröffentlichung');
        return [...tuile('💿', nom, '💿 +1', g), enPieces('💿', nom, '💿 +1', R.prix.sortie, g)];
    }
    // Après un beau concert : doubler la recette
    function concert(recette) {
        if (S().tuto !== 'fini' || !(recette > 0)) return;
        const t = tuile('💰', NOM_X2(), `+${nbCourt(recette)} ${symbole()}`, () => { p().cash += recette; triggerConfetti(); dire(`💰 +${enMonnaie(recette)}`); Monde.fermer(); });
        if (t.length) Monde.feuille('🎤', L('Un rappel ?', 'Encore?', 'Bis?', 'Zugabe?'), [...t, { ic: '👋', nom: L('Non merci', 'No thanks', 'Não, obrigado', 'Nein danke'), v: '👆', fn: () => Monde.fermer() }]);
    }
    // Au retour dans le jeu : doubler ce que les sons ont rapporté
    const absence = gain => gain > 0 ? tuile('💰', NOM_X2(), `+${nbCourt(gain)} ${symbole()}`, () => { p().cash += gain; dire(`💰 +${enMonnaie(gain)}`); Monde.fermer(); }) : [];
    // Le cadeau du jour, déjà pris : le doubler
    const cadeau = (serie, n) => serie.x2 === date() ? [] : tuile('🎁', NOM_X2(), `🪙 +${n}`, () => { serie.x2 = date(); S().pieces += n; dire(`🪙 +${n}`); Temps.calendrier(); });

    // ───────── ENTRACTE ─────────
    let dernierEntracte = Date.now(); // jamais juste après l'ouverture du jeu
    function entracte() {
        const E = R.entracte, t = Date.now();
        if (!A || sansEntracte() || S().tuto !== 'fini' || Temps.jour() < E.jourMin || modaleOuverte || cinema) return;
        if (t - dernierEntracte < E.minutes * 6e4 || t - derniereVideo < E.apresVideo * 6e4) return;
        if (A.showInterstitial()) dernierEntracte = t;
    }

    // ───────── ACHATS ─────────
    let achat = false;
    function acheter(sku) {
        if (achat) return;
        if (!A && Compte.actif()) return notify(`📱 ${L('Avec un compte, les achats se font dans l’application Android.', 'With an account, purchases are made in the Android app.', 'Com uma conta, as compras são feitas no app Android.', 'Mit Konto kaufst du in der Android-App.')}`);
        if (!A) { livrer(sku, 'demo-' + Date.now()); return; } // navigateur : démo gratuite
        achat = true; A.purchase(sku);
    }
    function livrer(sku, jeton) {
        if (!pret()) return; // pas de partie ouverte : l'achat sera représenté au prochain restore()
        if (!recus.includes(jeton)) {
            const s = S(), n = /^pieces_(\d+)$/.exec(sku);
            const donne = v => { s.pieces += v; vues = s.pieces; if (!A) s.demoP = (s.demoP || 0) + v; }; // pièces de démo : elles restent hors du compte
            let txt = '✓';
            if (n) { donne(+n[1]); txt = `🪙 +${n[1]}`; }
            else if (sku === 'tirelire') { const v = Math.max(R.tirelire.min, s.tirelire || 0); donne(v); s.tirelire = 0; txt = `🐷 🪙 +${v}`; }
            else if (sku === 'pack_depart') { donne(R.packDepart.pieces); if (!s.objets.includes(R.packDepart.objet)) { s.objets.push(R.packDepart.objet); s.voiture = R.packDepart.objet; } txt = `🎁 🪙 +${R.packDepart.pieces}`; }
            else if (sku === 'sans_pub') txt = '🚫🎬 ✓';
            else if (sku === 'vip_mensuel') txt = '👑 VIP';
            else if (PACKS[sku]) { donne(PACKS[sku]); txt = `🎁 🪙 +${PACKS[sku]}`; }
            if (sku in { pack_depart: 1, sans_pub: 1, vip_mensuel: 1 } || PACKS[sku]) droits[sku] = 1;
            sauver(); recus.push(jeton); garder();
            if (sku === 'vip_mensuel') cadeauVip();
            triggerConfetti(); dire(txt);
        }
        if (A) A.confirmDelivery(jeton);
    }
    function cadeauVip() {
        if (!vip() || !pret() || S().vipLe === date()) return;
        S().vipLe = date(); S().pieces += R.vipPieces; dire(`👑 🪙 +${R.vipPieces}`);
    }

    // ───────── LES OFFRES ─────────
    // Packs de style : leur contenu (garde.js) suit l'achat, dans toutes les parties
    const PACKS = { pack_mode: 100, pack_chateau: 100, pack_superstar: 500, pack_compagnons: 100, pack_garage: 150, pack_fete: 100, pack_monde: 100 };
    const OFFRES = {
        pack_superstar: { ic: '🌟', nom: () => L('Pack Superstar', 'Superstar pack', 'Pacote Superstar', 'Superstar-Paket'), note: () => `🪙 500 + 🚀 + 👗 + 🏰`, liste: () => [`🚀 ${L('La base spatiale, la tenue en or et l’auréole', 'The space base, the solid gold outfit and the halo', 'A base espacial, a roupa de ouro e a auréola', 'Die Raumstation, das Gold-Outfit und der Heiligenschein')}`, `👗🏰 ${L('Tout le pack Mode et tout le pack Château', 'Everything in the Fashion and Castle packs', 'Tudo dos pacotes Moda e Castelo', 'Alles aus dem Mode- und dem Schloss-Paket')}`, '🪙 500'] },
        pack_monde: { ic: '🌍', nom: () => L('Pack Tour du monde', 'World tour pack', 'Pacote Volta ao mundo', 'Weltreise-Paket'), note: () => `🪙 100 + ${Modes.MONDE.length} 👘`, liste: () => [`👘 ${L('Toutes les tenues du monde, tout de suite', 'Every world outfit, right away', 'Todas as roupas do mundo, na hora', 'Alle Outfits der Welt, sofort')}`, `👒 ${L('Tous les chapeaux et bijoux des régions', 'Every regional hat and jewel', 'Todos os chapéus e joias das regiões', 'Alle Hüte und Schmuckstücke der Regionen')}`, `🎨 ${L('Treize motifs de tissu', 'Thirteen fabric patterns', 'Treze estampas de tecido', 'Dreizehn Stoffmuster')}`, `🪙 100 ${L('pièces', 'coins', 'moedas', 'Münzen')}`] },
        pack_mode: { ic: '👗', nom: () => L('Pack Mode', 'Fashion pack', 'Pacote Moda', 'Mode-Paket'), note: () => '🪙 100 + ✨', liste: () => [`✨ ${L('Trois tenues de scène : paillettes, néon et galaxie', 'Three stage outfits: sequins, neon and galaxy', 'Três roupas de palco: lantejoulas, neon e galáxia', 'Drei Bühnen-Outfits: Pailletten, Neon und Galaxie')}`, `🪽 ${L('Les ailes d’ange et les lunettes étoile', 'The angel wings and star glasses', 'As asas de anjo e os óculos de estrela', 'Die Engelsflügel und die Sternbrille')}`, '🪙 100'] },
        pack_chateau: { ic: '🏰', nom: () => L('Pack Château', 'Castle pack', 'Pacote Castelo', 'Schloss-Paket'), note: () => '🪙 100 + 👑', liste: () => [`🏰 ${L('Un vrai château pour maison, et sa fontaine royale', 'A real castle to live in, with its royal fountain', 'Um castelo de verdade, com fonte real', 'Ein echtes Schloss mit königlichem Brunnen')}`, `👑 ${L('La tenue royale et la décoration blanc et or', 'The royal outfit and white and gold decor', 'A roupa real e a decoração branca e dourada', 'Das königliche Outfit und die Deko in Weiß und Gold')}`, '🪙 100'] },
        pack_compagnons: { ic: '🐲', nom: () => L('Pack Dragon', 'Dragon pack', 'Pacote Dragão', 'Drachen-Paket'), note: () => '🪙 100 + 🐲🦄🔥', liste: () => [`🐲 ${L('Trois compagnons : bébé dragon, bébé licorne et phénix', 'Three pets: baby dragon, baby unicorn and phoenix', 'Três mascotes: bebê dragão, bebê unicórnio e fênix', 'Drei Haustiere: Babydrache, Baby-Einhorn und Phönix')}`, `👗 ${L('La tenue dragon, ses ailes et ses cornes', 'The dragon outfit, wings and horns', 'A roupa de dragão, as asas e os chifres', 'Das Drachen-Outfit mit Flügeln und Hörnern')}`, `🦕 ${L('Un dinosaure géant au jardin et un fond de téléphone', 'A giant dinosaur in the garden and a phone wallpaper', 'Um dinossauro gigante no jardim e um fundo de celular', 'Ein Riesendino im Garten und ein Handy-Hintergrund')}`, '🪙 100'] },
        pack_garage: { ic: '🛸', nom: () => L('Pack Garage', 'Garage pack', 'Pacote Garagem', 'Garagen-Paket'), note: () => '🪙 150 + 🛸🚀', liste: () => [`🛸 ${L('Soucoupe volante, fusée, moto néon et bolide en or', 'Flying saucer, rocket, neon bike and golden racer', 'Disco voador, foguete, moto neon e carro de ouro', 'Untertasse, Rakete, Neon-Motorrad und goldener Flitzer')}`, `🏠 ${L('La maison soucoupe', 'The saucer house', 'A casa disco voador', 'Das Ufo-Haus')}`, '🪙 150'] },
        pack_fete: { ic: '🎆', nom: () => L('Pack Fête', 'Party pack', 'Pacote Festa', 'Party-Paket'), note: () => '🪙 100 + 🎆🎠', liste: () => [`🎆 ${L('Feu d’artifice et pluie royale pendant tes concerts', 'Fireworks and royal rain at your concerts', 'Fogos e chuva real nos seus shows', 'Feuerwerk und königlicher Regen bei deinen Konzerten')}`, `🪩 ${L('Deux tenues de fête et la queue de paon', 'Two party outfits and the peacock tail', 'Duas roupas de festa e a cauda de pavão', 'Zwei Party-Outfits und das Pfauenrad')}`, `🎠 ${L('Un manège dans ton jardin', 'A merry-go-round in your garden', 'Um carrossel no seu jardim', 'Ein Karussell in deinem Garten')}`, '🪙 100'] },
        pack_depart: { img: 'chevalblanc', nom: () => L('Pack de départ', 'Starter pack', 'Pacote inicial', 'Startpaket'), note: () => `🪙 ${R.packDepart.pieces} + 🐎`, liste: () => [`🪙 ${R.packDepart.pieces} ${L('pièces', 'coins', 'moedas', 'Münzen')}`, `🐎 ${L('Un cheval blanc, introuvable ailleurs', 'A white horse, found nowhere else', 'Um cavalo branco exclusivo', 'Ein weißes Pferd, nur hier')}`, `🚫 ${L('Plus de pub entre les journées', 'No more ads between days', 'Sem anúncios entre os dias', 'Keine Werbung zwischen den Tagen')}`] },
        vip_mensuel: { ic: '👑', nom: () => 'VIP', note: () => `🪙 +${R.vipPieces} / ${L('jour', 'day', 'dia', 'Tag')}`, liste: () => [`🪙 +${R.vipPieces} ${L('chaque jour où tu joues', 'every day you play', 'a cada dia que você joga', 'an jedem Tag, an dem du spielst')}`, `🎁 ${L('Les bonus vidéo sans regarder de vidéo', 'Video bonuses without watching videos', 'Bônus de vídeo sem ver vídeos', 'Video-Boni ohne Videos')}`, `🚫 ${L('Aucune pub', 'No ads at all', 'Nenhum anúncio', 'Gar keine Werbung')}`, `🔁 ${L('Abonnement mensuel, renouvelé automatiquement. Tu peux l’arrêter quand tu veux dans Google Play.', 'Monthly subscription, renews automatically. Cancel any time in Google Play.', 'Assinatura mensal com renovação automática. Cancele quando quiser no Google Play.', 'Monatsabo, verlängert sich automatisch. Jederzeit in Google Play kündbar.')}`] },
        sans_pub: { ic: '🚫', nom: () => L('Sans pub', 'No ads', 'Sem anúncios', 'Ohne Werbung'), note: () => L('Pour toujours', 'Forever', 'Para sempre', 'Für immer'), liste: () => [`🚫 ${L('Plus de pub entre les journées, pour toujours', 'No more ads between days, forever', 'Sem anúncios entre os dias, para sempre', 'Nie mehr Werbung zwischen den Tagen')}`, `🎬 ${L('Les vidéos bonus restent, seulement si tu veux', 'Bonus videos stay, only if you want them', 'Os vídeos bônus continuam, só se quiser', 'Bonus-Videos bleiben, nur wenn du willst')}`] },
        tirelire: { ic: '🐷', nom: () => L('Tirelire', 'Piggy bank', 'Cofrinho', 'Sparschwein'), note: () => `🪙 ${S().tirelire || 0} / ${R.tirelire.max}`, liste: () => [`🪙 ${S().tirelire || 0} ${L('pièces t’attendent', 'coins are waiting', 'moedas esperam você', 'Münzen warten')}`, `🐷 ${L('Chaque pièce gagnée en jouant en met une autre ici.', 'Every coin you earn puts another one here.', 'Cada moeda que você ganha guarda outra aqui.', 'Jede verdiente Münze legt hier eine weitere ab.')}`] }
    };
    const possede = sku => !!droits[sku] || ((sku === 'pack_mode' || sku === 'pack_chateau') && !!droits.pack_superstar) || (sku === 'sans_pub' && !!droits.pack_depart);
    function fiche(sku) {
        const o = OFFRES[sku], vide = sku === 'tirelire' && (S().tirelire || 0) < R.tirelire.min;
        Monde.feuille(o.ic || '🎁', o.nom(), [
            { img: o.img && Monde.ap(o.img), ic: o.ic, nom: possede(sku) ? '✓' : L('Acheter', 'Buy', 'Comprar', 'Kaufen'), note: vide ? `🪙 ${R.tirelire.min} min.` : '', on: !vide, v: possede(sku) ? '✓' : A ? prix(sku) + (sku === 'vip_mensuel' ? L(' / mois', ' / month', ' / mês', ' / Monat') : '') : Compte.actif() ? '📱 Android' : L('Démo : offert', 'Demo: free', 'Demo: grátis', 'Demo: gratis'), off: vide || possede(sku), fn: () => { acheter(sku); if (!A) Boutique.ouvrir('offres'); } },
            { ic: '↩️', nom: L('Retour', 'Back', 'Voltar', 'Zurück'), v: '👆', fn: () => Boutique.ouvrir('offres') }
        ], o.liste().map(t => `<p class="aide">${t}</p>`).join(''));
    }
    const offres = () => ['pack_depart', 'pack_monde', 'pack_compagnons', 'pack_garage', 'pack_fete', 'pack_mode', 'pack_chateau', 'pack_superstar', 'vip_mensuel', 'sans_pub', 'tirelire'].map(sku => { const o = OFFRES[sku], a = possede(sku); return { img: o.img && Monde.ap(o.img), ic: o.ic, nom: o.nom(), note: o.note(), on: a, v: a ? '✓' : A ? prix(sku) : '👆', off: a, jauge: sku === 'tirelire' ? (S().tirelire || 0) / R.tirelire.max * 100 : undefined, fn: () => fiche(sku) }; });

    // ───────── CE QU'ANDROID NOUS DIT ─────────
    window.Monet = {
        sortie,
        onAd(ok) { const f = attente; attente = null; if (f) f(ok === true); },
        onPurchase(sku, ok, jeton) { achat = false; if (ok && jeton) livrer(sku, jeton); },
        onRestoredPurchase(sku, jeton) { livrer(sku, jeton); },
        // Prix réels, dans la monnaie du joueur
        onPrices(json) { try { Object.assign(prixPlay, JSON.parse(json)); } catch (e) { /* prix indicatifs */ } },
        // Ce que Google Play dit que le joueur possède : un abonnement arrêté s'éteint ici
        onDroits(json) { try { const l = JSON.parse(json); ['vip_mensuel', 'sans_pub', 'pack_depart', ...Object.keys(PACKS)].forEach(k => { if (l.includes(k)) droits[k] = 1; else delete droits[k]; }); garder(); cadeauVip(); } catch (e) { /* on garde les droits connus */ } },
        restaurer() { if (A) A.restore(); notify(L('Achats vérifiés', 'Purchases checked', 'Compras verificadas', 'Käufe geprüft'), 'success'); },
        // Google demande un lien vers la politique de confidentialité dans le jeu lui-même
        reglages: () => [{ ic: '🔏', nom: L('Politique de confidentialité', 'Privacy policy', 'Política de privacidade', 'Datenschutzerklärung'), fn: () => { location.href = A ? 'https://kwenistudio.vercel.app/confidentialite/starlife' : 'confidentialite.html'; } }, ...(!A ? [] : [
            { ic: '🧾', nom: L('Mes achats', 'My purchases', 'Minhas compras', 'Meine Käufe'), note: L('Restaurer', 'Restore', 'Restaurar', 'Wiederherstellen'), fn: () => Monet.restaurer() },
            ...(A.isPrivacyOptionsRequired() ? [{ ic: '🛡️', nom: L('Confidentialité', 'Privacy', 'Privacidade', 'Datenschutz'), fn: () => A.showPrivacyOptions() }] : [])])],
        regarder, acheter, prix, possede, vip, depannage, concert, absence, cadeau, entracte, offres, fiche, changer, campagne
    };

    // ───────── SUIVI ─────────
    // La tirelire suit les pièces gagnées en jouant (les achats, eux, ne comptent pas)
    let vues = null;
    const majUI = window.updateUI;
    window.updateUI = function () {
        if (pret()) {
            const s = S();
            if (s.tirelire === undefined) s.tirelire = R.tirelire.depart;
            if (vues !== null && s.pieces > vues) s.tirelire = Math.min(R.tirelire.max, s.tirelire + s.pieces - vues);
            vues = s.pieces;
        }
        return majUI.apply(this, arguments);
    };
    const nouveauJour = window.processNextWeek;
    window.processNextWeek = function () {
        const r = nouveauJour.apply(this, arguments);
        if (r) { cadeauVip(); setTimeout(entracte, 2600); setTimeout(proposer, 5200); }
        return r;
    };
    // Le pack de départ se présente une seule fois, au troisième jour ; « Noter le jeu » après une vraie réussite
    function proposer() {
        const s = S();
        if (modaleOuverte || cinema || document.hidden || Monde.occupe() || Telephone.ouvert() || document.querySelector('#feuille.show')) return;
        if (!s.packVu && !droits.pack_depart && Temps.jour() >= 3 && s.tuto === 'fini') { s.packVu = 1; sauver(); return fiche('pack_depart'); }
        if (A && s.etape >= 2 && !localStorage.getItem('starlife_avis')) { localStorage.setItem('starlife_avis', '1'); A.requestReview(); }
    }
    // Dès qu'une partie est ouverte : achats en attente, droits, cadeau VIP
    const guet = setInterval(() => { if (!pret()) return; clearInterval(guet); if (A) A.restore(); cadeauVip(); }, 1000);
})();
