/**
 * STARLIFE — Le guide
 * L'objectif du moment, toujours à l'écran, et « comment faire » : buzz, fans, argent, concerts.
 * Toucher une carte montre du doigt où aller.
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), p = () => game.player;
    const va = (lieu, act) => () => Monde.guider(lieu, act);

    // ───────── L'OBJECTIF DU MOMENT ─────────
    // Une seule chose à la fois : la plus utile maintenant
    const manques = v => [p().level < v.reqLevel, p().fans < v.reqFans, p().inventory.released.length < v.reqSongs];
    const coutSalle = v => Math.floor(convertPrice(v.cost) * remiseSalle());
    function conseil() {
        const J = p(), W = game.world, b = Sim.etat().besoins, sortis = J.inventory.released;
        const C = {
            manger: ['🍽️', L('Mange un plat', 'Eat something', 'Coma algo', 'Iss etwas'), 'maison', 'manger'],
            laver: ['🚿', L('Prends une douche', 'Take a shower', 'Tome um banho', 'Geh duschen'), 'sdb', 'douche'],
            soigner: ['🩹', L('Soigne-toi', 'Look after yourself', 'Cuide-se', 'Werd gesund'), () => Sante.ouvrir(), ''],
            dormir: ['😴', L('Repose-toi', 'Get some rest', 'Descanse', 'Ruh dich aus'), 'maison', 'dormir'],
            publier: ['💿', L('Publie ton son', 'Release your song', 'Lance sua música', 'Veröffentliche deinen Song'), 'studio', 'publier'],
            enregistrer: ['🎙️', L('Enregistre un son', 'Record a song', 'Grave uma música', 'Nimm einen Song auf'), 'studio', 'enregistrer'],
            concert: ['🎤', L('Donne un concert', 'Play a concert', 'Faça um show', 'Gib ein Konzert'), 'salle', 'concert'],
            boulot: ['💰', L('Gagne un peu d’argent', 'Earn some money', 'Ganhe um dinheiro', 'Verdiene etwas Geld'), 'marche', 'boulot'],
            video: ['🔥', L('Tourne une vidéo pour le buzz', 'Film a video for buzz', 'Grave um vídeo pelo buzz', 'Dreh ein Video für Buzz'), 'plage', 'video'],
            rue: ['⭐', L('Joue au parc pour des fans', 'Play in the park for fans', 'Toque no parque por fãs', 'Spiel im Park für Fans'), 'parc', 'rue'],
            defi: ['🔥', L('Un rival te défie !', 'A rival challenges you!', 'Um rival desafia você!', 'Ein Rivale fordert dich!'), 'rue', 'rival'],
            jaloux: ['😒', L('Un ami est jaloux', 'A friend is jealous', 'Um amigo está com ciúmes', 'Jemand ist neidisch'), 'maison', 'amis'],
            signer: ['✍️', L('Signe ton sponsor', 'Sign your sponsor', 'Assine o patrocínio', 'Unterschreib beim Sponsor'), () => Sponsors.fiche(), ''],
            marque: ['👀', L('Convaincs ton sponsor', 'Win over your sponsor', 'Convença o patrocinador', 'Überzeuge den Sponsor'), () => Sponsors.fiche(), ''],
            etoiles: ['✨', L('Les Étoiles Starlife, c’est ce soir !', 'The Starlife Stars are tonight!', 'As Estrelas Starlife são hoje!', 'Heute sind die Starlife-Sterne!'), () => Telephone.ouvrir('carriere', 'prix'), ''],
            tournee: ['🚐', L('Joue ta date de tournée', 'Play your tour date', 'Faça o show da turnê', 'Spiel deinen Tour-Termin'), () => Telephone.ouvrir('carriere', 'tournee'), ''],
            disque: ['💽', L('Prépare ton disque', 'Prepare your record', 'Prepare seu disco', 'Bereite deine Platte vor'), () => Telephone.ouvrir('carriere', 'albums'), ''],
            nuit: ['🌙', L('Va te coucher', 'Go to bed', 'Vá dormir', 'Geh schlafen'), 'maison', 'dormir'],
            sortir: ['🎡', L('Profite de ta journée', 'Enjoy your day', 'Aproveite o dia', 'Genieß den Tag'), 'ville', 'plan'],
            tel: ['📱', L('Réponds sur ton téléphone', 'Check your phone', 'Veja seu celular', 'Schau auf dein Handy'), () => Telephone.ouvrir(), ''],
            amis: ['👋', L('Va voir du monde', 'Meet some people', 'Encontre pessoas', 'Triff Leute'), 'ville', 'gens']
        };
        if (b.faim < 25) return C.manger;
        if (Sante.mal() && Object.keys(Sante.mal().soins).length < 1) return C.soigner;
        if (b.propre < 25) return C.laver;
        if (Temps.nuit() && (J.energy < 45 || W.min > 840)) return C.nuit;
        if (b.forme < 20) return C.dormir;
        const K = Carriere.etat();
        if (K.soir && Sim.etat().tours % 49 === 0 && K.soir.i < 6) return C.etoiles;
        if (K.tour && !Temps.dejaFait('tournee') && J.energy >= 45) return C.tournee;
        if (Clash.defie() && J.energy >= 30) return C.defi;
        if (Monde.contacts().some(c => c.jaloux || c.clash || c.paix)) return C.jaloux;
        if (Sponsors.convaincu()) return C.signer;
        if (J.inventory.songs.length && Distrib.reste()) return C.publier;
        const frais = sortis.some(s => (s.weeksOld || 0) < 1.4), libre = J.cash >= Math.min(...window.BEATS_POOL.map(prixInstru));
        if (!frais && J.inventory.songs.length < 3 && !Temps.voix() && J.energy >= 50 && libre) return C.enregistrer;
        if (Temps.concertPossible() && J.energy >= 80 && window.CONCERT_VENUES.some(v => !manques(v).some(Boolean) && J.cash >= coutSalle(v))) return C.concert;
        if (K.proj ? !Temps.dejaFait('promoalbum') : !Carriere.blocage('album') || (!Carriere.blocage('ep') && J.level < 3)) return C.disque;
        if (J.energy < 25) return C.dormir;
        const encore = id => !Temps.dejaFait(id) && J.energy >= Monde.act(id).energy;
        if (J.cash < convertPrice(8000) && encore('gombo')) return C.boulot;
        if (b.social < 30) return C.amis;
        if (Sim.etat().prospect && Math.floor(W.min / 60) % 2) return C.marque;
        if (Telephone.nonLus() && Math.floor(W.min / 45) % 2) return C.tel;
        if (encore('n1_tiktok') && (J.buzz < 45 || !encore('n1_rue'))) return C.video;
        if (encore('n1_rue')) return C.rue;
        return Temps.nuit() ? C.nuit : Telephone.nonLus() ? C.tel : C.sortir;
    }
    let actuel = null;
    function afficher() {
        if (!Sim.etat().profil) return;
        actuel = conseil();
        // La barre verte : le chemin vers la prochaine étape de carrière
        const o = Sim.objectifs(), n = o.length ? o.reduce((s, x) => s + Math.min(1, x[2] ? x[1]() / x[2] : 1), 0) / o.length * 100 : 100;
        $('obj-go').innerHTML = `<i>${actuel[0]}</i><span><b>${actuel[1]}</b><u><s style="width:${n}%"></s></u></span>`;
    }
    const suivre = () => { if (actuel) typeof actuel[2] === 'function' ? actuel[2]() : Monde.guider(actuel[2], actuel[3]); };

    // ───────── COMMENT FAIRE ─────────
    const ONGLETS = [['chemin', '🧭'], ['buzz', '🔥'], ['fans', '⭐'], ['argent', '💰'], ['concerts', '🎤']];
    const tete = o => `<div class="puces">${ONGLETS.map(x => `<button class="${x[0] === o ? 'is-on' : ''}" onclick="Guide.comment('${x[0]}')">${x[1]}</button>`).join('')}</div><p class="aide">${{
        chemin: L('Le buzz 🔥 fait écouter tes sons. Les écoutes amènent des fans ⭐ et de l’argent 💰.', 'Buzz 🔥 gets your songs played. Plays bring fans ⭐ and money 💰.', 'O buzz 🔥 faz ouvirem suas músicas. Isso traz fãs ⭐ e dinheiro 💰.', 'Buzz 🔥 bringt Streams. Streams bringen Fans ⭐ und Geld 💰.'),
        buzz: L('On parle de toi. Le buzz retombe avec le temps : relance-le.', 'People talk about you. Buzz fades with time, so keep it going.', 'Falam de você. O buzz cai com o tempo: reacenda.', 'Man spricht über dich. Buzz lässt nach, also bleib dran.'),
        fans: L('Tes fans écoutent chaque sortie et remplissent tes concerts.', 'Fans play every release and fill your concerts.', 'Os fãs ouvem cada lançamento e enchem seus shows.', 'Fans hören jeden Song und füllen deine Konzerte.'),
        argent: L('Tes sons et tes sponsors paient chaque matin. Plus on t’écoute, plus tu gagnes.', 'Songs and sponsors pay every morning. More plays, more money.', 'Músicas e patrocínios pagam toda manhã. Mais streams, mais dinheiro.', 'Songs und Sponsoren zahlen jeden Morgen. Mehr Streams, mehr Geld.'),
        concerts: L('Touche une salle fermée 🔒 pour voir ce qu’il te manque.', 'Tap a locked venue 🔒 to see what you need.', 'Toque numa casa fechada 🔒 para ver o que falta.', 'Tippe auf eine gesperrte Halle 🔒 und sieh, was fehlt.')
    }[o]}</p>`;
    // Une activité du jeu, avec ses vrais gains
    function tuile(id, img, lieu, repere) {
        const a = Monde.act(id), c = a.cash > 0 ? ` 💰+${nbCourt(convertPrice(a.cash))}` : '', f = p().level < a.reqLevel, d = Temps.dejaFait(id);
        return { img: Monde.ap(img), nom: a.title, note: `${a.buzz > 0 ? `🔥+${a.buzz} ` : ''}${a.fans ? `⭐+${nbCourt(a.fans)}` : ''}${c}`, v: f ? `🔒 📈${a.reqLevel}` : d ? '✓ ☀️' : '👆', off: f || d, aide: () => d ? manque('demain') : notify(`📈 ${a.reqLevel}`), fn: va(lieu, repere) };
    }
    function comment(o) {
        if (o === 'concerts') return Monde.salles(tete(o));
        const son = (note, act = 'enregistrer') => ({ img: Monde.ap(act === 'publier' ? 'platine' : 'micro'), nom: act === 'publier' ? L('Publier un son', 'Release a song', 'Lançar uma música', 'Song veröffentlichen') : L('Enregistrer', 'Record', 'Gravar', 'Aufnehmen'), note, v: '👆', fn: va('studio', act) });
        const concert = note => ({ img: Monde.ap('scene'), nom: L('Concert', 'Concert', 'Show', 'Konzert'), note, v: '👆', fn: () => comment('concerts') });
        const battle = { img: Monde.ap('petitescene'), nom: 'Battle', note: '🔥+6…60 ⭐', v: '👆', fn: va('marche', 'rival') };
        const l = {
            chemin: () => [Object.assign(son('1'), { nom: '1. ' + L('Enregistre', 'Record', 'Grave', 'Aufnehmen'), note: '🎙️ −50⚡' }), Object.assign(son('', 'publier'), { nom: '2. ' + L('Publie', 'Release', 'Lance', 'Raus damit'), note: '⭐+ 🔥+' }),
                { img: Monde.ap('camera'), nom: '3. ' + L('Fais du buzz', 'Make buzz', 'Faça buzz', 'Mach Buzz'), note: '🔥 → ▶', v: '👆', fn: () => comment('buzz') }, { img: Monde.ap('telephone'), nom: '4. ' + L('Gagne des fans', 'Gain fans', 'Ganhe fãs', 'Gewinne Fans'), note: '▶ → ⭐', v: '👆', fn: () => comment('fans') },
                { img: Monde.ap('scene'), nom: '5. ' + L('Monte sur scène', 'Go on stage', 'Suba ao palco', 'Ab auf die Bühne'), note: '⭐ → 🎤', v: '👆', fn: () => comment('concerts') }, { img: Monde.ap('montre'), nom: '6. ' + L('Encaisse', 'Get paid', 'Receba', 'Kassiere'), note: '🎤 + ▶ → 💰', v: '👆', fn: () => comment('argent') }],
            buzz: () => [tuile('n1_tiktok', 'camera', 'plage', 'video'), son('🔥+1…5', 'publier'), battle, concert('🔥+8…27'), tuile('n1_openmic', 'petitescene', 'marche', 'openmic'), tuile('n1_rue', 'guitare', 'parc', 'rue'), tuile('n2_live', 'telephone', 'salle', 'equipe'), tuile('promo_playlist', 'casque', 'salle', 'equipe'), tuile('radio', 'micro', 'salle', 'equipe')],
            fans: () => [son('🔥 × 🎵 → ⭐', 'publier'), tuile('n1_rue', 'guitare', 'parc', 'rue'), tuile('n1_openmic', 'petitescene', 'marche', 'openmic'), battle, concert('👥 → ⭐'), tuile('n2_ecole', 'guitare', 'parc', 'rue')],
            argent: () => [tuile('gombo', 'cafe', 'marche', 'boulot'), tuile('n1_rue', 'guitare', 'parc', 'rue'), son('▶ → 💰 / ☀️', 'publier'), concert('🎫 × 👥 → 💰'),
                (s => ({ img: Monde.ap('tele'), nom: L('Partenaire', 'Sponsor', 'Patrocínio', 'Sponsor'), note: s ? `⭐ ${nbCourt(p().fans)}/${nbCourt(s.reqFans)}` : '✓', jauge: s ? p().fans / s.reqFans * 100 : 100, v: s ? `+${nbCourt(Sponsors.jour(s))} ${symbole()} / ☀️` : '✓', fn: () => Sponsors.fiche() }))(window.SPONSORS.find(s => s.reqFans > p().fans)),
                { img: Monde.ap('trophee'), nom: L('Carrière', 'Career', 'Carreira', 'Karriere'), note: Sim.nomEtape(), v: `+${nbCourt(convertPrice(Sim.prime()))} ${symbole()}`, fn: Monde.carriere }]
        }[o]();
        Monde.feuille('?', '', l, tete(o));
    }
    // ───────── REMPLIR UN ANNEAU ─────────
    // On touche un anneau : à quoi il sert, et où aller pour le remplir
    const BESOINS = {
        forme: ['💪', L => L('Dors et fais du sport.', 'Sleep and exercise.', 'Durma e faça esporte.', 'Schlaf und treib Sport.')],
        faim: ['🍽️', L => L('Le ventre vide, l’énergie ne revient pas.', 'On an empty stomach, energy does not come back.', 'De barriga vazia, a energia não volta.', 'Mit leerem Magen kommt keine Energie zurück.')],
        propre: ['🧼', L => L('Propre, on tombe moins malade.', 'Stay clean and you get ill less often.', 'Limpo, você adoece menos.', 'Wer sauber ist, wird seltener krank.')],
        moral: ['😊', L => L('Amuse-toi un peu, ça remonte vite.', 'Have some fun, it goes up fast.', 'Divirta-se, sobe rápido.', 'Hab etwas Spaß, das hilft schnell.')],
        social: ['👥', L => L('Vois tes amis : discute, blague, danse. Un ami oublié boude !', 'See your friends: chat, joke, dance. A forgotten friend sulks!', 'Veja os amigos: converse, brinque, dance. Amigo esquecido fica de mal!', 'Triff Freunde: reden, scherzen, tanzen. Wer vergessen wird, schmollt!')],
        inspi: ['💡', L => L('L’inspiration rend tes sons meilleurs. Balade-toi et joue de la musique.', 'Inspiration makes better songs. Take a walk and play music.', 'A inspiração melhora suas músicas. Passeie e toque.', 'Inspiration macht bessere Songs. Geh spazieren und spiel Musik.')]
    };
    function besoin(k) {
        if (Sim.etat().tuto !== 'fini') return;
        const b = Sim.etat().besoins, o = Sim.etat().objets || [], ic = BESOINS[k][0], mien = ['guitare', 'piano', 'batterie'].find(x => o.includes(x));
        const t = (e, nom, n, lieu, act) => ({ ic: e, nom: L(...nom), note: n ? `${ic} +${n}` : '', v: '👆', fn: typeof lieu === 'function' ? lieu : va(lieu, act) });
        const l = {
            forme: () => [t('⚽', ['Football', 'Football', 'Futebol', 'Fußball'], 16, () => Telephone.ouvrir('football')), t('😴', ['Dormir', 'Sleep', 'Dormir', 'Schlafen'], '', 'maison', 'dormir'), t('🏀', ['Basket ou course', 'Hoops or run', 'Basquete ou corrida', 'Basketball oder Joggen'], '20…45', 'parc', 'sport'), t('🏋️', ['Salle de sport', 'Gym', 'Academia', 'Fitnessstudio'], '10…26', 'ville', 'sport'), t('🏊', ['Nager', 'Swim', 'Nadar', 'Schwimmen'], '25…30', 'plage', 'surf')],
            faim: () => [t('🍳', ['Manger à la maison', 'Eat at home', 'Comer em casa', 'Zu Hause essen'], '', 'maison', 'manger'), t('🌭', ['Au marché', 'At the market', 'Na feira', 'Auf dem Markt'], '', 'marche', 'manger2'), t('🍝', ['Au restaurant', 'Restaurant', 'Restaurante', 'Restaurant'], '', 'ville', 'resto')],
            propre: () => [t('🚿', ['Douche', 'Shower', 'Ducha', 'Dusche'], 100, 'sdb', 'douche'), t('🛁', ['Bain', 'Bath', 'Banho', 'Bad'], 90, 'sdb', 'bain'), t('🪥', ['Lavabo', 'Sink', 'Pia', 'Waschbecken'], '10…14', 'sdb', 'lavabo'), t('🩹', ['Pharmacie', 'Medicine cabinet', 'Farmacinha', 'Hausapotheke'], '', () => Sante.ouvrir())],
            moral: () => [t('🎬', ['Cinéma', 'Cinema', 'Cinema', 'Kino'], '10…28', 'ville', 'cinema'), t('😎', ['Bronzer', 'Sunbathe', 'Tomar sol', 'Sonnen'], 14, 'plage', 'bronzer'), t('🎮', ['Jeux du téléphone', 'Phone games', 'Jogos do celular', 'Handyspiele'], 6, () => Telephone.ouvrir('jeux')), t('🎱', ['Salle de jeux', 'Arcade', 'Fliperama', 'Spielhalle'], '8…10', 'ville', 'jeux'), t('🎠', ['Balançoire', 'Swing', 'Balanço', 'Schaukel'], 6, 'parc', 'balancoire')],
            social: () => [t('👋', ['Parler à quelqu’un', 'Talk to someone', 'Falar com alguém', 'Mit jemandem reden'], '8…10', 'ville', 'gens'), t('💬', ['Écrire à un ami', 'Text a friend', 'Escrever a um amigo', 'Freund schreiben'], 4, () => Telephone.ouvrir('messages')), t('📞', ['Appeler', 'Call', 'Ligar', 'Anrufen'], '5…6', () => Monde.amis()), t('🧺', ['Pique-nique', 'Picnic', 'Piquenique', 'Picknick'], 35, 'parc', 'piquenique'), t('🎧', ['Sortir danser', 'Go dancing', 'Sair pra dançar', 'Tanzen gehen'], 15, 'ville', 'disco')],
            inspi: () => [t('🚶', ['Balade au parc', 'Walk in the park', 'Passeio no parque', 'Spaziergang im Park'], 35, 'parc', 'fontaine'), mien ? t('🎸', ['Jouer de la musique', 'Play music', 'Tocar música', 'Musik spielen'], 10, 'maison', 'jouer_' + mien) : t('🎸', ['Acheter un instrument', 'Buy an instrument', 'Comprar instrumento', 'Instrument kaufen'], 10, () => Monde.objets('instrument')), t('🐎', ['Monter à cheval', 'Ride a horse', 'Andar a cavalo', 'Reiten'], 12, 'ville', 'ferme'), t('🧘', ['Yoga', 'Yoga', 'Ioga', 'Yoga'], 8, 'ville', 'sport'), t('💭', ['Attraper des rêves', 'Catch dreams', 'Pegar sonhos', 'Träume fangen'], 1, 'maison', 'dormir')]
        }[k]();
        Monde.feuille(ic, `${Math.round(b[k])} %`, l, `<div class="puces">${Object.keys(BESOINS).map(x => `<button class="${x === k ? 'is-on' : ''}" onclick="Guide.besoin('${x}')">${BESOINS[x][0]} ${Math.round(b[x])}</button>`).join('')}</div><p class="aide">${BESOINS[k][1](L)}</p>`);
    }
    // Ce qu'il manque pour jouer dans une salle
    function salle(v, i) {
        const J = p(), c = coutSalle(v), barre = (img, nom, a, b, fn, txt) => ({ img: Monde.ap(img), nom, note: txt || `${nbCourt(a)} / ${nbCourt(b)}`, jauge: b ? a / b * 100 : 100, on: a >= b, v: a >= b ? '✓' : '👆', fn: a >= b ? null : fn });
        Monde.feuille('🎤', v.name, [
            barre('telephone', 'Fans', J.fans, v.reqFans, () => comment('fans')),
            barre('platine', L('Sons publiés', 'Songs out', 'Músicas', 'Songs'), J.inventory.released.length, v.reqSongs, va('studio', 'enregistrer')),
            barre('trophee', L('Niveau', 'Level', 'Nível', 'Level'), J.level, v.reqLevel, () => comment('chemin')),
            barre('montre', L('Location', 'Hire', 'Aluguel', 'Miete'), J.cash, c, () => comment('argent')),
            barre('lampe', L('Énergie', 'Energy', 'Energia', 'Energie'), J.energy, 80, () => manque('energie', 80)),
            barre('micro', L('Dates (7 jours)', 'Dates (7 days)', 'Datas (7 dias)', 'Termine (7 Tage)'), MAX_CONCERTS - J.concertsThisYear, 1, va('', ''), `🎫 ${MAX_CONCERTS - J.concertsThisYear}`)
        ], `<p class="aide">👥 ${nbCourt(v.capacity)} · 🎫 ${nbCourt(convertPrice(v.ticketPrice))} ${symbole()} → 💰 ${nbCourt(v.capacity * convertPrice(v.ticketPrice))} ${symbole()}</p>`);
    }
    // Il manque quelque chose : on le dit et on montre où aller
    function manque(quoi, n) {
        if (Monet.depannage(quoi, n)) return;
        if (quoi === 'demain') return notify(L('☀️ Déjà fait aujourd’hui. À demain !', '☀️ Done for today. See you tomorrow!', '☀️ Já fez hoje. Até amanhã!', '☀️ Heute schon gemacht. Bis morgen!'));
        if (quoi === 'dates') return notify(L('🎫 Prochaines dates la semaine prochaine', '🎫 New dates next week', '🎫 Novas datas na próxima semana', '🎫 Neue Termine nächste Woche'));
        if ((quoi === 'voix' || quoi === 'dates') && Sante.auLit()) return Sante.manque();
        if (quoi === 'voix') return notify(L('🍯 Deux sons par jour. À demain !', '🍯 Two songs a day. See you tomorrow!', '🍯 Duas músicas por dia. Até amanhã!', '🍯 Zwei Songs pro Tag. Bis morgen!'));
        if (quoi === 'energie') { notify(`⚡ ${Math.floor(p().energy)} / ${n}`); return Monde.guider('maison', 'dormir'); }
        notify(`💰 ${enMonnaie(n)}`); comment('argent');
    }

    window.Guide = { afficher, suivre, comment, besoin, salle, manque, conseil };
})();
