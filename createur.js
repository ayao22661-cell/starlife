/**
 * STARLIFE — L'espace créateur de Vibz
 * Une série par épisodes, des défis qui deviennent viraux, un salon vocal, une boutique de produits, les dessins des fans
 * et la ligue des créateurs, remise à zéro chaque semaine. Une phrase de plus ? Copie une ligne des listes.
 */
window.REGLAGES_CREATEUR = {
    fans: { defi: 300, boutique: 3000, dessins: 50 }, // abonnés pour ouvrir chaque partie
    episodes: 6, joursDefi: 5, tours: 5, produits: 3,
    demande: .004, prixProduit: 9000, coutProduit: 3000, or: 15, // boutique : ventes, francs CFA par pièce, pièces pour le motif doré
    pointsParJour: 160, ligues: [150, 260, 400, 560, 720, 880] // points moyens des autres en fin de semaine, ligue par ligue
};

(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), R = window.REGLAGES_CREATEUR, X = window.Telephone, N = window.Reseau, T = X.T, F = window.Buzz.F;
    const S = () => Sim.etat(), p = () => game.player, jour = () => S().tours || 0, au = l => l[Math.floor(Math.random() * l.length)], borne = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
    const h = (q, k = 0) => { let n = 7 + k * 131; for (const c of String(q)) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n >>> 3; };
    const nom = q => proteger(X.nom(q)), fan = n => 'f:' + (1 + Math.abs(n) % 900), melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const C = () => { const t = T(), c = t.cr = t.cr || { ser: null, vues: {}, def: null, rec: 0, shop: [], mur: [], lig: null }; if (c.jour !== jour()) { c.jour = jour(); c.d = { pts: 0 }; } return c; };
    const clic = (f, ...a) => `onclick="Createur.${f}(${a.map(x => typeof x === 'number' ? x : `'${proteger(x)}'`).join(',')})"`;
    const fin = e => { sauver(); X.badge(); X.va(e); }, ouvert = k => p().fans >= R.fans[k];
    const jauge = (v, max = 100) => `<div class="t-but c-jauge"><div><i style="width:${borne(v / max * 100)}%"></i></div></div>`;
    const publier = (sc, txt, force, o) => T().fil.push(Object.assign({ qui: 'moi', t: X.now(), sc, txt, cible: Math.round((12 + p().fans * .04) * force), com: X.commentaires(4) }, o));
    const video = fn => { if (Boutique.reste() <= 0) return notify(L('🎬 Plus de vidéos pour aujourd’hui', '🎬 No more videos today', '🎬 Acabaram os vídeos de hoje', '🎬 Für heute keine Videos mehr')); Boutique.video(fn); };
    const pieces = (n, fn) => { if (S().pieces < n) { X.fermer(); return Boutique.ouvrir('pieces'); } S().pieces -= n; fn(); };

    // ═════════ 1. LA SÉRIE ═════════
    // Une saison dure six épisodes, un par jour. Chaque saison, le public préfère un ton : à toi de le deviner.
    const SERIES = {
        cuisine: ['🍳', ['Le Chef faux', 'Off-Key Kitchen', 'Cozinha Desafinada', 'Die schiefe Küche'], 'cuisine', [
            ['Le gâteau refuse de sortir du moule.', 'The cake refuses to leave the tin.', 'O bolo se recusa a sair da forma.', 'Der Kuchen will nicht aus der Form.'], ['Un pigeon entre par la fenêtre et goûte la sauce.', 'A pigeon flies in and tastes the sauce.', 'Um pombo entra pela janela e prova o molho.', 'Eine Taube fliegt herein und probiert die Soße.'],
            ['Ta grand-mère appelle : ce n’est pas la bonne recette.', 'Your grandma calls: wrong recipe.', 'Sua avó liga: receita errada.', 'Deine Oma ruft an: falsches Rezept.'], ['Les spaghettis sont plus longs que prévu.', 'The spaghetti is longer than expected.', 'O espaguete é mais comprido que o previsto.', 'Die Spaghetti sind länger als gedacht.'],
            ['Un voisin sonne, attiré par l’odeur.', 'A neighbour rings, drawn by the smell.', 'Um vizinho toca a campainha, atraído pelo cheiro.', 'Ein Nachbar klingelt, angelockt vom Duft.'], ['Grand final : un repas pour vingt, avec une seule casserole.', 'Grand finale: dinner for twenty, one single pan.', 'Grande final: jantar para vinte com uma só panela.', 'Großes Finale: Essen für zwanzig, ein einziger Topf.']]],
        bus: ['🚌', ['Karaoké du bus', 'Bus Karaoke', 'Karaokê do Ônibus', 'Bus-Karaoke'], 'duo', [
            ['Le chauffeur connaît toutes tes chansons.', 'The driver knows all your songs.', 'O motorista conhece todas as suas músicas.', 'Der Fahrer kennt alle deine Songs.'], ['Un bébé pleure, sauf pendant le refrain.', 'A baby cries, except during the chorus.', 'Um bebê chora, menos no refrão.', 'Ein Baby weint, nur beim Refrain nicht.'],
            ['Le bus est coincé derrière des canards.', 'The bus is stuck behind some ducks.', 'O ônibus está preso atrás de uns patos.', 'Der Bus steckt hinter Enten fest.'], ['Une chorale de retraités monte à l’arrêt.', 'A choir of pensioners gets on.', 'Um coral de aposentados sobe no ponto.', 'Ein Rentnerchor steigt ein.'],
            ['Quelqu’un a oublié un tuba sur le siège.', 'Someone left a tuba on the seat.', 'Alguém esqueceu uma tuba no banco.', 'Jemand hat eine Tuba vergessen.'], ['Grand final : toute la ligne 12 chante avec toi.', 'Grand finale: the whole number 12 sings with you.', 'Grande final: a linha 12 inteira canta com você.', 'Großes Finale: Die ganze Linie 12 singt mit.']]],
        coulisses: ['🎬', ['Les coulisses', 'Backstage Life', 'Nos Bastidores', 'Hinter der Bühne'], 'studio', [
            ['Le micro capte la radio du voisin.', 'The mic picks up the neighbour’s radio.', 'O microfone capta o rádio do vizinho.', 'Das Mikro empfängt das Radio vom Nachbarn.'], ['Ton pantalon craque pendant la danse.', 'Your trousers rip during the dance.', 'Sua calça rasga durante a dança.', 'Deine Hose reißt beim Tanzen.'],
            ['Tu retrouves ta toute première démo.', 'You find your very first demo.', 'Você encontra sua primeira demo.', 'Du findest deine allererste Demo.'], ['L’ingénieur du son s’est endormi sur les boutons.', 'The sound engineer fell asleep on the buttons.', 'O técnico de som dormiu em cima dos botões.', 'Der Tontechniker ist auf den Knöpfen eingeschlafen.'],
            ['Un fan a envoyé une lettre de neuf mètres.', 'A fan sent a nine-metre letter.', 'Um fã mandou uma carta de nove metros.', 'Ein Fan schickt einen neun Meter langen Brief.'], ['Grand final : dix minutes avant de monter sur scène.', 'Grand finale: ten minutes before the show.', 'Grande final: dez minutos antes do show.', 'Großes Finale: zehn Minuten vor dem Auftritt.']]],
        animaux: ['🐾', ['Zoo, c’est moi !', 'My Tiny Zoo', 'Meu Zoológico', 'Mein kleiner Zoo'], 'chien', [
            ['Le chien veut diriger l’émission.', 'The dog wants to host the show.', 'O cachorro quer apresentar o programa.', 'Der Hund will die Show moderieren.'], ['Le perroquet répète tes secrets.', 'The parrot repeats your secrets.', 'O papagaio repete seus segredos.', 'Der Papagei plaudert deine Geheimnisse aus.'],
            ['Une tortue bat ton record de vitesse.', 'A tortoise beats your speed record.', 'Uma tartaruga bate seu recorde.', 'Eine Schildkröte bricht deinen Rekord.'], ['Le chat s’installe sur ton piano. Il refuse de bouger.', 'The cat sits on your piano. It will not move.', 'O gato senta no seu piano e não sai.', 'Die Katze sitzt auf deinem Klavier und bleibt.'],
            ['Un refuge te demande de présenter ses petits protégés.', 'A shelter asks you to introduce its animals.', 'Um abrigo pede que você apresente os bichinhos.', 'Ein Tierheim bittet dich, seine Tiere vorzustellen.'], ['Grand final : le concours du plus beau bâillement.', 'Grand finale: the best yawn contest.', 'Grande final: concurso do melhor bocejo.', 'Großes Finale: der schönste Gähner.']]]
    };
    const TONS = [['😂', ['Faire rire', 'Go for laughs', 'Fazer rir', 'Zum Lachen bringen']], ['❤️', ['Toucher les cœurs', 'Touch hearts', 'Tocar os corações', 'Herzen berühren']], ['🤪', ['Tenter un truc fou', 'Try something wild', 'Tentar algo maluco', 'Etwas Verrücktes wagen']]];
    const RETOURS = [[['J’ai renversé mon thé de rire', 'I laughed and spilled my tea', 'Ri e derrubei meu chá', 'Vor Lachen den Tee verschüttet'], ['Mon chat aussi a ri', 'Even my cat laughed', 'Até meu gato riu', 'Sogar meine Katze hat gelacht'], ['On a remis le passage cinq fois', 'We replayed that bit five times', 'Repetimos essa parte cinco vezes', 'Die Stelle haben wir fünfmal geschaut']],
        [['J’ai appelé ma mère juste après', 'I called my mum right after', 'Liguei pra minha mãe logo depois', 'Ich hab danach Mama angerufen'], ['Je ne pleure pas, c’est un oignon', 'I’m not crying, it’s an onion', 'Não estou chorando, é a cebola', 'Ich weine nicht, das ist eine Zwiebel'], ['Ça fait du bien, merci', 'That felt good, thank you', 'Que coisa boa, obrigado', 'Das tut gut, danke']],
        [['Mais qui a eu cette idée ?!', 'Who even had this idea?!', 'Quem teve essa ideia?!', 'Wer hatte denn diese Idee?!'], ['Je n’ai rien compris. Encore !', 'I understood nothing. More!', 'Não entendi nada. Mais!', 'Nichts verstanden. Mehr davon!'], ['Le casque de cosmonaute, vraiment ?', 'An astronaut helmet, really?', 'Capacete de astronauta, sério?', 'Ein Astronautenhelm, echt jetzt?']]];
    const TIEDE = [['Pas mal, j’attends la suite', 'Not bad, waiting for the next one', 'Nada mal, espero o próximo', 'Nicht schlecht, ich warte auf die nächste'], ['L’autre épisode était plus drôle', 'The other episode was better', 'O outro episódio foi melhor', 'Die andere Folge war besser'], ['J’ai aimé le générique', 'I liked the opening', 'Gostei da abertura', 'Der Vorspann war gut']];
    const saison = k => C().vues[k] || 0, prefere = s => h(s.k + s.n) % 3;
    function lancerSerie(k) { const c = C(); if (c.ser) return; c.ser = { k, n: saison(k) + 1, ep: 0, aud: Math.min(60, 35 + saison(k) * 8), j: jour() - 1, tons: [] }; X.son(880, .1); fin('serie'); }
    const pretSerie = () => { const s = C().ser; return !s || s.j < jour(); };
    function tourner(ton, bonus) {
        const c = C(), s = c.ser; if (!s || s.ep >= R.episodes || (s.j >= jour() && !bonus) || !X.depenser(8)) return;
        const rate = Math.max(0, jour() - s.j - 1), meme = s.tons[s.tons.length - 1] === ton, aime = ton === prefere(s);
        s.aud = borne(s.aud - Math.min(24, rate * 8) + (aime ? 15 : 3) - (meme ? 7 : 0) + Math.round(Math.random() * 5));
        s.tons.push(ton); s.ep++; s.j = Math.max(s.j, jour()); s.avis = [0, 1].map(i => [fan(h(s.k + s.ep, i + jour())), au(aime && !(meme && i) ? RETOURS[ton] : TIEDE)]);
        const f = SERIES[s.k]; publier(f[2], `${f[0]} ${L(...f[1])} · ${s.ep}/${R.episodes}`, .7 + s.aud / 70, { clip: 1, son: L(...f[1]) });
        X.gagner({ fans: .4 + s.aud / 110, buzz: aime ? 3 : 1, inspi: 2, social: 2 }); window.Vibz.fait('serie');
        if (s.ep >= R.episodes) { s.note = Math.max(1, Math.round(s.aud / 20)); triggerConfetti(); } fin('serie');
    }
    function finirSerie() {
        const c = C(), s = c.ser; if (!s || s.ep < R.episodes) return; c.ser = null; c.vues[s.k] = Math.max(saison(s.k), s.n); if (s.note >= 4) c.series = (c.series || 0) + 1;
        const cash = convertPrice(Math.round((15000 + p().fans * .9) * s.note / 3)); p().cash += cash; X.gagner({ pieces: 4 + s.note * 3, fans: s.note * .8, buzz: s.note * 2 }); notify(`💰 +${enMonnaie(cash)}`, 'success'); Sim.noter(`${SERIES[s.k][0]} ${L(...SERIES[s.k][1])} · ${'⭐'.repeat(s.note)}`); fin('serie');
    }
    X.ECRANS.serie = () => {
        const s = C().ser; let html;
        if (!s) html = `<p class="t-tend">${L('Un épisode par jour, six épisodes par saison. Devine le ton que ton public préfère !', 'One episode a day, six per season. Guess the tone your audience loves!', 'Um episódio por dia, seis por temporada. Descubra o tom que o público ama!', 'Eine Folge am Tag, sechs pro Staffel. Finde den Ton, den dein Publikum liebt!')}</p><div class="t-liste">${Object.entries(SERIES).map(([k, f]) => `<button ${clic('lancerSerie', k)}><i class="c-ic">${f[0]}</i><span><b>${L(...f[1])}</b><small>${L('Saison', 'Season', 'Temporada', 'Staffel')} ${saison(k) + 1}</small></span><small>▶️</small></button>`).join('')}</div>`;
        else {
            const f = SERIES[s.k], fini = s.ep >= R.episodes, att = s.j >= jour();
            html = `<div class="c-affiche">${N.image(f[2], 'moi', { fixe: 1 })}<div><h3>${f[0]} ${L(...f[1])}</h3><p>${L('Saison', 'Season', 'Temporada', 'Staffel')} ${s.n}</p></div></div><div class="c-points">${Array.from({ length: R.episodes }, (_, i) => `<i class="${i < s.ep ? 'ok' : i === s.ep ? 'ici' : ''}">${i < s.ep ? TONS[s.tons[i]][0] : i + 1}</i>`).join('')}</div>
                <div class="t-objectif"><b>👥 ${L('Audience', 'Audience', 'Audiência', 'Publikum')} · ${nbCourt(Math.round((20 + p().fans * .3) * (.3 + s.aud / 70)))}</b>${jauge(s.aud)}</div>${s.avis ? s.avis.map(([q, t]) => `<div class="v-com">${X.tete(q)}<p><b>${nom(q)}</b>${L(...t)}</p></div>`).join('') : ''}
                ${fini ? `<div class="v-club"><i>🎬</i><h3>${L('Saison terminée !', 'Season complete!', 'Temporada concluída!', 'Staffel geschafft!')}</h3><p>${'⭐'.repeat(s.note)}</p><button class="btn large" ${clic('finirSerie')}>🎁 ${L('Récupérer', 'Collect', 'Receber', 'Abholen')}</button></div>`
                : att ? `<p class="t-tend">🌙 ${L('Prochain épisode demain. Un jour raté, et le public s’en va un peu.', 'Next episode tomorrow. Skip a day and some viewers leave.', 'Próximo episódio amanhã. Pulou um dia, parte do público vai embora.', 'Nächste Folge morgen. Lässt du einen Tag aus, gehen ein paar Zuschauer.')}</p><button class="btn large" ${clic('episodePlus')}>🎬 ${L('Tourner un épisode de plus', 'Film one more episode', 'Gravar mais um episódio', 'Noch eine Folge drehen')}</button>`
                : jeuEpisode(s)}`;
        }
        X.ecran(`📺 ${L('Ma série', 'My show', 'Minha série', 'Meine Serie')}`, `${html}${N.nav('')}`, 'vibz');
    };
    const jeuEpisode = s => `<div class="v-question"><b>${L('Épisode', 'Episode', 'Episódio', 'Folge')} ${s.ep + 1}</b><p>${L(...SERIES[s.k][3][s.ep])}</p></div><div class="t-choix">${TONS.map(([ic, t], i) => `<button ${clic('tourner', i)}>${ic} ${L(...t)}<em>−8⚡</em></button>`).join('')}</div>`;
    const episodePlus = () => { const c = C(); if (c.d.epi) return notify(L('🌙 Un seul épisode en plus par jour', '🌙 Only one extra episode a day', '🌙 Só um episódio extra por dia', '🌙 Nur eine Extra-Folge pro Tag')); video(() => { c.d.epi = 1; if (c.ser) c.ser.j = jour() - 1; fin('serie'); }); };

    // ═════════ 2. LES DÉFIS VIRAUX ═════════
    const GESTES = [['🦀', 'vague', ['Le pas du crabe', 'The Crab Step', 'O passo do caranguejo', 'Der Krabbenschritt']], ['🧦', 'danse', ['Glisse en chaussettes', 'Sock Slide', 'Deslize de meias', 'Sockenrutschen']], ['🐧', 'duodanse', ['Le salut du pingouin', 'The Penguin Hello', 'O oi do pinguim', 'Der Pinguin-Gruß']], ['🥄', 'cuisine', ['Playback à la cuillère', 'Spoon Karaoke', 'Playback com colher', 'Löffel-Playback']], ['🪑', 'dansevue', ['La danse de la chaise', 'The Chair Dance', 'A dança da cadeira', 'Der Stuhltanz']], ['🎩', 'podium', ['Le défilé du salon', 'Living Room Catwalk', 'Desfile na sala', 'Laufsteg im Wohnzimmer']]];
    const RESULTATS = [[0, '🐌', ['Un petit défi entre amis', 'A little challenge among friends', 'Um desafio entre amigos', 'Eine kleine Challenge unter Freunden']], [1, '👏', ['Joli succès !', 'Nice success!', 'Belo sucesso!', 'Schöner Erfolg!']], [3, '🔥', ['Défi viral !', 'Viral challenge!', 'Desafio viral!', 'Virale Challenge!']], [8, '🌍', ['La planète entière s’y met !', 'The whole planet joined in!', 'O planeta inteiro entrou!', 'Der ganze Planet macht mit!']]];
    let choix = { g: 0, s: 0 };
    const sons = () => p().inventory.released.slice().sort((a, b) => b.quality - a.quality).filter((x, i, l) => l.findIndex(y => y.name === x.name) === i).slice(0, 5), base = () => 30 + p().fans * .012;
    const niveauDefi = d => RESULTATS.filter(r => d.n >= d.b * 6 * r[0]).pop();
    function lancerDefi() {
        const c = C(), g = GESTES[choix.g], s = sons()[choix.s]; if (c.def || !s || !ouvert('defi') || !X.depenser(12)) return;
        c.def = { g: choix.g, s: s.id, sn: s.name, j: jour(), b: Math.round(base()), n: Math.round(base() * .3), k: 1 + (s.quality - 50) / 160 + (h('g' + choix.g, Math.floor(jour() / 3)) % 5) / 10, fait: 0 };
        publier(g[1], `${g[0]} #${L(...g[2]).replace(/[\s’']/g, '')}`, 1.3, { clip: 1, son: s.name }); X.gagner({ buzz: 4, fans: .8, social: 3 }); triggerConfetti(); fin('defi');
    }
    // Une relance par jour : danser encore, inviter une star, ou regarder une vidéo pour une pub gratuite
    function relancer(k) {
        const c = C(), d = c.def; if (!d || d.fini || d.fait === jour() + 1) return; const go = (x, t) => { d.fait = jour() + 1; d.k = Math.min(2.6, d.k * x); d.n += Math.round(d.b * x * .6); notify(t, x > 1.2 ? 'success' : ''); X.gagner({ buzz: 2, social: 2 }); fin('defi'); };
        if (k === 0) { if (X.depenser(10)) go(1.25, `🕺 ${L('Encore plus de monde danse !', 'Even more people are dancing!', 'Mais gente dançando!', 'Noch mehr Leute tanzen!')}`); return; }
        if (k === 1) { const q = au(N.parRang().filter(N.suivi)) || N.parRang()[0], ok = Math.random() < .35 + (N.suivi(q) ? .25 : 0); if (ok) T().fil.push({ qui: q, t: X.now(), sc: GESTES[d.g][1], clip: 1, son: d.sn, txt: `${GESTES[d.g][0]} #${L(...GESTES[d.g][2]).replace(/[\s’']/g, '')}`, cible: 90000 }); return go(ok ? 1.5 : 1.02, ok ? F(['🌟 {q} relève ton défi !', '🌟 {q} takes on your challenge!', '🌟 {q} topou seu desafio!', '🌟 {q} macht bei deiner Challenge mit!'], { q: X.nom(q) }) : F(['😴 {q} dort encore. Demain, peut-être.', '😴 {q} is still asleep. Maybe tomorrow.', '😴 {q} ainda está dormindo. Talvez amanhã.', '😴 {q} schläft noch. Vielleicht morgen.'], { q: X.nom(q) })); }
        video(() => go(1.45, `🚀 ${L('Ton défi est partout !', 'Your challenge is everywhere!', 'Seu desafio está em todo lugar!', 'Deine Challenge ist überall!')}`));
    }
    function defiMatin(dans) {
        const c = C(), d = c.def; if (!d || d.fini) return; d.n = Math.round(d.n * (1.35 + d.k * .45) + d.b * d.k); d.k *= .93; const g = GESTES[d.g], tag = `${g[0]} #${L(...g[2]).replace(/[\s’']/g, '')}`, amis = Monde.contacts().map((x, i) => x.ami > 20 ? 'g' + i : '').filter(Boolean);
        [au(amis), fan(h('def', jour())), fan(h('def2', jour()))].filter(Boolean).slice(0, 2).forEach((q, i) => T().fil.push({ qui: q, t: dans(i * 160, 120 + i * 180), sc: g[1], clip: 1, son: d.sn, txt: tag, cible: 60 + Math.floor(Math.random() * 3000) }));
        if (jour() - d.j >= R.joursDefi) { d.fini = 1; N.note(fan(h('defin', jour())), '🏁', ['a fini ton défi en dernier, mais avec style', 'finished your challenge last, but in style', 'terminou seu desafio por último, mas com estilo', 'hat deine Challenge als Letztes geschafft, aber mit Stil']); }
    }
    function finirDefi() {
        const c = C(), d = c.def; if (!d || !d.fini) return; const i = RESULTATS.indexOf(niveauDefi(d)), s = p().inventory.released.find(x => x.id === d.s), st = d.n * 4; c.def = null; c.rec = Math.max(c.rec, d.n); c.defis = (c.defis || 0) + 1;
        Medias.ajouter(s, st); X.gagner({ pieces: [2, 6, 12, 20][i], fans: 1 + i * 1.6, buzz: 3 + i * 4 }); notify(`▶️ +${nbCourt(st)}`, 'success'); if (i > 1) { triggerConfetti(); Sim.noter(`${GESTES[d.g][0]} ${L(...GESTES[d.g][2])} · ${nbCourt(d.n)} 👥`); } fin('defi');
    }
    const choisir = (k, i) => { choix[k] = i; X.redessiner(); };
    X.ECRANS.defi = () => {
        const c = C(), d = c.def; let html;
        if (!ouvert('defi')) html = ferme('defi');
        else if (!d) html = `<p class="t-tend">${L('Invente un geste, choisis ta chanson, et regarde le monde t’imiter pendant cinq jours.', 'Pick a move, pick your song, and watch the world copy you for five days.', 'Invente um passo, escolha sua música e veja o mundo te imitar por cinco dias.', 'Erfinde eine Bewegung, wähl deinen Song und schau zu, wie dich fünf Tage lang alle nachmachen.')}</p>
            <h4 class="t-sous">🕺 ${L('Le geste', 'The move', 'O passo', 'Die Bewegung')}</h4><div class="v-choix">${GESTES.map((g, i) => `<button class="${choix.g === i ? 'is-on' : ''}" ${clic('choisir', 'g', i)}>${g[0]} ${L(...g[2])}</button>`).join('')}</div><h4 class="t-sous">🎵 ${L('Ta chanson', 'Your song', 'Sua música', 'Dein Song')}</h4>
            ${sons().length ? `<div class="v-choix">${sons().map((s, i) => `<button class="${choix.s === i ? 'is-on' : ''}" ${clic('choisir', 's', i)}>🎵 ${proteger(s.name)}</button>`).join('')}</div><button class="btn large" ${clic('lancerDefi')}>🚀 ${L('Lancer le défi', 'Start the challenge', 'Lançar o desafio', 'Challenge starten')} −12⚡</button>` : `<p class="t-rien">${L('Publie d’abord une chanson.', 'Release a song first.', 'Lance uma música primeiro.', 'Veröffentliche zuerst einen Song.')}</p>`}${c.rec ? `<p class="t-tend">🏆 ${L('Record', 'Record', 'Recorde', 'Rekord')} : ${nbCourt(c.rec)} 👥</p>` : ''}`;
        else {
            const g = GESTES[d.g], r = niveauDefi(d), pret = d.fait !== jour() + 1;
            html = `<div class="c-affiche">${N.image(g[1], 'moi', { fixe: 1 })}<div><h3>${g[0]} ${L(...g[2])}</h3><p>🎵 ${proteger(d.sn)}</p></div></div><div class="v-club"><i>${r[1]}</i><h3>${nbCourt(d.n)}</h3><p>${L('personnes ont relevé ton défi', 'people took your challenge', 'pessoas toparam seu desafio', 'Leute haben mitgemacht')}</p><b>${L(...r[2])}</b></div>
                ${d.fini ? `<button class="btn large" ${clic('finirDefi')}>🎁 ${L('Récupérer', 'Collect', 'Receber', 'Abholen')}</button>` : `<div class="c-points">${Array.from({ length: R.joursDefi }, (_, i) => `<i class="${i < jour() - d.j ? 'ok' : i === jour() - d.j ? 'ici' : ''}">${i + 1}</i>`).join('')}</div><h4 class="t-sous">📣 ${L('Relance du jour', 'Today’s push', 'Empurrãozinho do dia', 'Schub des Tages')}</h4><div class="t-choix">${[`🕺 ${L('Danser encore', 'Dance again', 'Dançar de novo', 'Nochmal tanzen')}<em>−10⚡</em>`, `🌟 ${L('Inviter une star', 'Invite a star', 'Convidar uma estrela', 'Einen Star einladen')}`, `🎬 ${L('Une pub gratuite', 'A free ad', 'Uma propaganda grátis', 'Gratis-Werbung')}<em>🚀</em>`].map((t, i) => `<button ${pret ? clic('relancer', i) : 'disabled'}>${t}</button>`).join('')}</div>`}`;
        }
        X.ecran(`🏁 ${L('Mon défi', 'My challenge', 'Meu desafio', 'Meine Challenge')}`, `${html}${N.nav('')}`, 'vibz');
    };
    const ferme = k => `<div class="v-club"><i>🔒</i><p>${F(['Il te faut {n} abonnés.', 'You need {n} followers.', 'Você precisa de {n} seguidores.', 'Du brauchst {n} Follower.'], { n: nbCourt(R.fans[k]) })}</p>${jauge(p().fans, R.fans[k])}</div>`;

    // ═════════ 3. LE SALON VOCAL ═════════
    // Quatre sortes d'invités, un bon réflexe pour chacun : 0 donner le micro, 1 rassurer, 2 plaisanter, 3 passer une chanson
    const SUJETS = [['🍕', ['L’ananas sur la pizza', 'Pineapple on pizza', 'Abacaxi na pizza', 'Ananas auf Pizza']], ['👻', ['Vos frayeurs les plus bêtes', 'Your silliest scares', 'Seus sustos mais bobos', 'Eure dümmsten Schrecksekunden']], ['🎒', ['Souvenirs d’école', 'School memories', 'Lembranças da escola', 'Schulerinnerungen']], ['🚀', ['Et si on vivait sur la Lune ?', 'What if we lived on the Moon?', 'E se a gente morasse na Lua?', 'Und wenn wir auf dem Mond lebten?']], ['🎵', ['La chanson de votre enfance', 'The song of your childhood', 'A música da sua infância', 'Das Lied eurer Kindheit']], ['😴', ['Vos rêves les plus bizarres', 'Your weirdest dreams', 'Seus sonhos mais estranhos', 'Eure seltsamsten Träume']]];
    const PAROLES = [
        [['Attends, j’ai une histoire incroyable avec un canard !', 'Wait, I have an amazing duck story!', 'Espera, tenho uma história incrível com um pato!', 'Warte, ich hab eine irre Geschichte mit einer Ente!'], ['Moi ! Moi ! J’ai préparé des notes !', 'Me! Me! I prepared notes!', 'Eu! Eu! Fiz até anotações!', 'Ich! Ich! Ich hab Notizen gemacht!'], ['Alors, tout a commencé un mardi…', 'So, it all began on a Tuesday…', 'Então, tudo começou numa terça…', 'Also, alles begann an einem Dienstag …']],
        [['Euh… non, rien. C’est bête.', 'Um… no, nothing. It’s silly.', 'É… não, nada. É bobagem.', 'Äh … nein, nichts. Ist doof.'], ['C’est ma première fois ici, je tremble un peu.', 'First time here, I’m shaking a bit.', 'Primeira vez aqui, estou tremendo um pouco.', 'Mein erstes Mal hier, ich zittere ein bisschen.'], ['Je… je peux parler tout doucement ?', 'Can I… speak very quietly?', 'Posso… falar bem baixinho?', 'Darf ich … ganz leise sprechen?']],
        [['On m’avait promis des chips.', 'I was promised crisps.', 'Me prometeram salgadinho.', 'Man hat mir Chips versprochen.'], ['C’était mieux quand il n’y avait que moi.', 'It was better when it was just me.', 'Era melhor quando era só eu.', 'Es war besser, als nur ich da war.'], ['Ce sujet, je l’avais eu avant tout le monde.', 'I thought of this topic first.', 'Eu pensei nesse assunto primeiro.', 'Das Thema hatte ich zuerst.']],
        [['… (on entend une mouche)', '… (you can hear a fly)', '… (dá pra ouvir uma mosca)', '… (man hört eine Fliege)'], ['… (quelqu’un mange une pomme)', '… (someone is eating an apple)', '… (alguém está comendo uma maçã)', '… (jemand isst einen Apfel)'], ['… (tout le monde attend que quelqu’un parle)', '… (everyone waits for someone to talk)', '… (todo mundo espera alguém falar)', '… (alle warten, dass jemand redet)']]];
    const REFLEXES = [['🎙️', ['Donner le micro', 'Pass the mic', 'Dar o microfone', 'Mikro geben']], ['🤗', ['Rassurer', 'Reassure', 'Tranquilizar', 'Mut machen']], ['😂', ['Plaisanter', 'Crack a joke', 'Fazer piada', 'Witz machen']], ['🎵', ['Passer une chanson', 'Play a song', 'Tocar uma música', 'Song abspielen']]];
    let sl = null;
    function ouvrirSalon(i) {
        const c = C(), go = () => { c.d.salon = (c.d.salon || 0) + 1; const inv = melange([...Monde.contacts().map((x, k) => x.ami > 0 ? 'g' + k : '').filter(Boolean).slice(0, 5), ...N.parRang().filter(N.suivi).slice(0, 3), ...[1, 2, 3].map(k => fan(h('sl' + k, jour())))]).slice(0, 4); sl = { i, inv, t: 0, amb: 45, max: 0, suite: [], ordre: melange([0, 1, 2, 3, Math.floor(Math.random() * 4)]) }; tirage(); X.va('salon'); };
        if (!c.d.salon) { if (X.depenser(6)) go(); } else if (c.d.salon < 2) video(go);
    }
    function tirage() { const k = sl.ordre[sl.t]; sl.k = k; sl.q = sl.inv[(sl.t + h('p' + jour())) % sl.inv.length]; sl.mot = au(PAROLES[k]); }
    function reagir(i) {
        if (!sl || sl.fini) return; const bon = i === sl.k, moyen = i === 2 || (i === 3 && sl.k !== 0); sl.amb = borne(sl.amb + (bon ? 14 : moyen ? 2 : -9)); sl.max = Math.max(sl.max, sl.amb); sl.suite.push(bon); X.son(bon ? 880 : 300, .1); if (bon) for (let n = 0; n < 4; n++) setTimeout(voler, n * 90);
        if (++sl.t >= R.tours) { sl.fini = 1; const n = sl.suite.filter(Boolean).length; X.gagner({ social: 8, moral: 3, fans: .2 + n * .22, buzz: n > 3 ? 4 : 1, ami: 2, pieces: n === R.tours ? 5 : 0 }, sl.inv[0]); window.Vibz.fait('salon'); if (n === R.tours) triggerConfetti(); sauver(); } else tirage();
        X.redessiner();
    }
    function voler() { const z = $('c-salon'); if (!z) return; const e = document.createElement('i'); e.className = 'v-vole'; e.textContent = au(['❤️', '😂', '👏', '🌟']); e.style.right = 10 + Math.random() * 220 + 'px'; z.append(e); setTimeout(() => e.remove(), 1300); }
    const auditeurs = () => Math.round((6 + p().fans * .004) * (.4 + sl.amb / 60));
    X.ECRANS.salon = () => {
        const c = C(); let html;
        if (!sl || (sl.fini && sl.vu)) { sl = null; const n = c.d.salon || 0; html = `<p class="t-tend">${L('Ouvre le micro et garde une bonne ambiance : chaque invité a besoin d’une réaction différente.', 'Open the mic and keep a good mood: each guest needs a different reaction.', 'Abra o microfone e mantenha o clima bom: cada convidado precisa de uma reação diferente.', 'Mach das Mikro auf und halte die Stimmung: Jeder Gast braucht eine andere Reaktion.')}</p><div class="t-choix">${[0, 1, 2].map(k => (jour() * 3 + k) % SUJETS.length).map(k => `<button ${n < 2 ? clic('ouvrirSalon', k) : 'disabled'}>${SUJETS[k][0]} ${L(...SUJETS[k][1])}<em>${n ? n < 2 ? '🎬' : '🌙' : '−6⚡'}</em></button>`).join('')}</div>`; }
        else {
            const [ic, t] = SUJETS[sl.i]; if (sl.fini) sl.vu = 1;
            html = `<div class="c-salon" id="c-salon"><h3>${ic} ${L(...t)}</h3><p>🎧 ${nbCourt(auditeurs())}</p><div>${['moi', ...sl.inv].map(q => `<span class="${!sl.fini && q === sl.q ? 'parle' : ''}">${X.tete(q)}<small>${nom(q).split(' ')[0]}</small></span>`).join('')}</div>${jauge(sl.amb)}</div>
                ${sl.fini ? `<div class="v-club"><i>${sl.amb > 80 ? '🤩' : sl.amb > 50 ? '😊' : '😅'}</i><h3>${sl.suite.filter(Boolean).length}/${R.tours}</h3><p>${sl.amb > 80 ? L('Personne ne voulait raccrocher !', 'Nobody wanted to hang up!', 'Ninguém queria desligar!', 'Niemand wollte auflegen!') : sl.amb > 50 ? L('Une bien belle soirée.', 'A lovely evening.', 'Uma noite muito boa.', 'Ein schöner Abend.') : L('On a surtout entendu la mouche.', 'Mostly we heard the fly.', 'O que mais se ouviu foi a mosca.', 'Man hörte vor allem die Fliege.')}</p><button class="btn large" ${clic('quitterSalon')}>${L('Fermer le salon', 'Close the room', 'Fechar a sala', 'Raum schließen')}</button></div>`
                : `<div class="b-dit c-parole">${X.tete(sl.q)}<span><b>${nom(sl.q)}</b><br>${L(...sl.mot)}</span></div><div class="c-quatre">${REFLEXES.map(([a, b], i) => `<button ${clic('reagir', i)}><i>${a}</i>${L(...b)}</button>`).join('')}</div>`}`;
        }
        X.ecran(`🎙️ ${L('Salon vocal', 'Voice room', 'Sala de voz', 'Sprachraum')}`, `${html}${N.nav('')}`, 'vibz');
    };
    const quitterSalon = () => { sl = null; X.va('salon'); };

    // ═════════ 4. LA BOUTIQUE ═════════
    const PRODUITS = [['👕', ['T-shirt', 'T-shirt', 'Camiseta', 'T-Shirt'], 1.2], ['🧢', ['Casquette', 'Cap', 'Boné', 'Kappe'], 1], ['☕', ['Tasse', 'Mug', 'Caneca', 'Tasse'], .8], ['🧸', ['Peluche', 'Plush toy', 'Pelúcia', 'Kuscheltier'], 1.5], ['🎒', ['Sac à dos', 'Backpack', 'Mochila', 'Rucksack'], 1.8], ['🖼️', ['Affiche', 'Poster', 'Pôster', 'Poster'], .6]];
    const MOTIFS = ['⭐', '🔥', '🎤', '🦁', '🌈', '🍕', '👑', '🚀'], TEINTES = ['#1767B3', '#E23B2E', '#FFB81C', '#12804F', '#8A5BD6', '#10242B', '#F08FB0', '#F2F2EA'];
    const TARIFS = [['🎈', ['Petit prix', 'Cheap', 'Barato', 'Günstig'], .7, 1.55], ['👌', ['Prix juste', 'Fair price', 'Preço justo', 'Fairer Preis'], 1, 1], ['💎', ['Luxe', 'Luxury', 'Luxo', 'Luxus'], 1.7, .5]];
    const AVIS = [['Ma mère me l’a déjà volé. Cinq étoiles.', 'My mum already stole it. Five stars.', 'Minha mãe já pegou pra ela. Cinco estrelas.', 'Meine Mama hat es schon geklaut. Fünf Sterne.'], ['Je dors avec. Je me lave avec. Aidez-moi.', 'I sleep in it. I shower in it. Help me.', 'Durmo com isso. Tomo banho com isso. Socorro.', 'Ich schlafe damit. Ich dusche damit. Hilfe.'], ['Mon chien en veut un aussi.', 'My dog wants one too.', 'Meu cachorro quer um também.', 'Mein Hund will auch eins.'], ['Arrivé avec un petit mot. J’ai fondu.', 'It came with a little note. I melted.', 'Chegou com um bilhetinho. Derreti.', 'Kam mit einem Zettelchen. Ich bin geschmolzen.'], ['Trois personnes m’ont demandé où je l’ai acheté.', 'Three people asked where I got it.', 'Três pessoas perguntaram onde comprei.', 'Drei Leute haben gefragt, woher ich es habe.'], ['La couleur est encore plus belle en vrai.', 'The colour is even nicer in real life.', 'A cor é ainda mais bonita ao vivo.', 'Die Farbe ist in echt noch schöner.']];
    let neuf = { p: 0, m: 0, c: 0, t: 1, o: 0 };
    const objet = (x, c = '') => `<div class="c-objet ${c} ${x.o ? 'or' : ''}" style="--c:${TEINTES[x.c]}"><i>${PRODUITS[x.p][0]}</i><u>${MOTIFS[x.m]}</u></div>`;
    const mode = x => 1 + (h('mo' + x.m, Math.floor(jour() / 7)) % 7) / 10 + (h('co' + x.c, Math.floor(jour() / 7)) % 5) / 10; // les goûts changent chaque semaine
    const demande = x => R.demande * Math.pow(p().fans, .68) * TARIFS[x.t][3] * mode(x) * (x.o ? 1.5 : 1) * Math.max(.08, Math.exp(-(jour() - x.j) / 7)) / PRODUITS[x.p][2];
    const prixVente = x => convertPrice(R.prixProduit * PRODUITS[x.p][2] * TARIFS[x.t][2]), stock = () => Math.max(10, Math.round(R.demande * Math.pow(p().fans, .68) * 5 / 10) * 10), coutLot = x => convertPrice(R.coutProduit * PRODUITS[x.p][2] * stock());
    const dessiner = (k, i) => { neuf[k] = i; X.redessiner(); };
    function fabriquer() {
        const c = C(); if (!ouvert('boutique') || c.shop.length >= R.produits) return; const cout = Math.floor(coutLot(neuf)); if (p().cash < cout) { X.fermer(); return Guide.manque('argent', cout); }
        const go = () => { p().cash -= cout; c.shop.push(Object.assign({ j: jour(), st: stock(), v: 0, g: 0 }, neuf)); publier('mode', `${PRODUITS[neuf.p][0]}${MOTIFS[neuf.m]} ${L('Ma nouvelle collection est là !', 'My new collection is here!', 'Minha nova coleção chegou!', 'Meine neue Kollektion ist da!')}`, 1); X.gagner({ buzz: 3, inspi: 3, social: 2 }); neuf = { p: (neuf.p + 1) % PRODUITS.length, m: neuf.m, c: neuf.c, t: 1, o: 0 }; triggerConfetti(); fin('produits'); };
        neuf.o ? pieces(R.or, go) : go();
    }
    function vendreMatin() {
        const c = C(); let g = 0, n = 0; c.shop.forEach(x => { const v = Math.min(x.st, Math.round(demande(x) * (.75 + Math.random() * .5))); x.st -= v; x.v += v; x.hier = v; const m = Math.floor(convertPrice(v * R.prixProduit * PRODUITS[x.p][2] * TARIFS[x.t][2])); x.g += m; g += m; n += v; });
        c.hier = g; if (g) { p().cash += g; game.stats.totalEarnings += g; c.vendus = (c.vendus || 0) + n; }
    }
    const retirer = i => { C().shop.splice(i, 1); fin('produits'); };
    function reassort(i) { const x = C().shop[i], cout = x && Math.floor(coutLot(x)); if (!x || x.st) return; if (p().cash < cout) { X.fermer(); return Guide.manque('argent', cout); } p().cash -= cout; x.st = stock(); X.son(880, .1); fin('produits'); }
    X.ECRANS.produits = () => {
        const c = C(); let html;
        if (!ouvert('boutique')) html = ferme('boutique');
        else {
            const val = n => enMonnaie(Math.floor(n)), lig = (k, l, f) => `<div class="v-choix">${l.map((x, i) => `<button class="${neuf[k] === i ? 'is-on' : ''}" ${clic('dessiner', k, i)}>${f(x)}</button>`).join('')}</div>`;
            html = `${c.shop.length ? `<div class="t-objectif"><b>💰 ${L('Ventes d’hier', 'Yesterday’s sales', 'Vendas de ontem', 'Verkäufe gestern')} : +${val(c.hier || 0)}</b></div>` : ''}${c.shop.map((x, i) => `<div class="c-produit">${objet(x)}<div><b>${L(...PRODUITS[x.p][1])} · ${val(prixVente(x))}</b><small>📦 ${nbCourt(x.st)} · 🛒 ${nbCourt(x.v)} · 💰 ${nbCourt(Math.floor(x.g))}</small>${x.v ? `<p>${L(...AVIS[(x.j + x.v + i) % AVIS.length])}</p>` : `<p>${L('En vente dès demain matin.', 'On sale from tomorrow morning.', 'À venda amanhã de manhã.', 'Ab morgen früh im Verkauf.')}</p>`}<div class="t-duo">${x.st ? '' : `<button class="t-suivre" ${clic('reassort', i)}>📦 ${L('Refaire du stock', 'Restock', 'Repor estoque', 'Nachbestellen')} · ${nbCourt(Math.floor(coutLot(x)))}</button>`}<button class="t-suivre oui" ${clic('retirer', i)}>${L('Arrêter', 'Stop', 'Parar', 'Beenden')}</button></div></div></div>`).join('')}
                ${c.shop.length < R.produits ? `<h4 class="t-sous">✏️ ${L('Dessine un produit', 'Design a product', 'Desenhe um produto', 'Entwirf ein Produkt')}</h4><div class="c-atelier">${objet(neuf, 'grand')}</div>${lig('p', PRODUITS, x => `${x[0]} ${L(...x[1])}`)}<div class="c-motifs">${MOTIFS.map((m, i) => `<button class="${neuf.m === i ? 'is-on' : ''}" ${clic('dessiner', 'm', i)}>${m}</button>`).join('')}</div><div class="c-teintes">${TEINTES.map((t, i) => `<button class="${neuf.c === i ? 'is-on' : ''}" style="background:${t}" ${clic('dessiner', 'c', i)} aria-label="${i + 1}"></button>`).join('')}</div>
                ${lig('t', TARIFS, x => `${x[0]} ${L(...x[1])}`)}<div class="v-choix"><button class="${neuf.o ? 'is-on' : ''}" ${clic('dessiner', 'o', neuf.o ? 0 : 1)}>✨ ${L('Édition dorée', 'Gold edition', 'Edição dourada', 'Goldedition')} · 🪙 ${R.or}</button></div><p class="t-tend">🔥 ${L('Goût du moment', 'In demand now', 'Na moda agora', 'Gerade gefragt')} : ${MOTIFS.map((m, i) => [h('mo' + i, Math.floor(jour() / 7)) % 7, m]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]).join(' ')}</p>
                <button class="btn large" ${clic('fabriquer')}>🏭 ${F(['Fabriquer {n} pièces', 'Make {n} items', 'Fabricar {n} unidades', '{n} Stück herstellen'], { n: nbCourt(stock()) })} · ${val(coutLot(neuf))}</button>` : ''}`;
        }
        X.ecran(`🛍️ ${L('Mes produits', 'My merch', 'Meus produtos', 'Meine Fanartikel')}`, `${html}${N.nav('')}`, 'vibz');
    };

    // ═════════ 5. LES DESSINS DES FANS ═════════
    const STYLES = [['craie', 'grayscale(1) contrast(1.6) brightness(1.15)', '#F4F1E8'], ['pop', 'saturate(2.6) contrast(1.3) hue-rotate(-18deg)', '#FFD23F'], ['nuit', 'hue-rotate(170deg) saturate(1.7) brightness(.95)', '#1B1450'], ['vieux', 'sepia(.9) contrast(1.05)', '#D9C49A'], ['menthe', 'hue-rotate(70deg) saturate(1.5)', '#BFEBD8']];
    const DECOS = ['👑', '🦄', '🌈', '🎸', '🍕', '🚀', '🐧', '🌻', '🎩', '🦋'], TITRES = [['Toi, mais en mieux coiffé', 'You, with better hair', 'Você, só que penteado', 'Du, nur besser frisiert'], ['Portrait fait pendant la récré', 'Drawn at break time', 'Retrato feito no recreio', 'In der Pause gemalt'], ['J’ai raté les mains, alors pas de mains', 'I can’t draw hands, so no hands', 'Não sei desenhar mãos, então sem mãos', 'Hände kann ich nicht, also keine Hände'], ['Peint au ketchup (mangé depuis)', 'Painted in ketchup (eaten since)', 'Pintado com ketchup (já comi)', 'Mit Ketchup gemalt (inzwischen gegessen)'], ['Trois heures de travail, deux goûters', 'Three hours of work, two snacks', 'Três horas de trabalho, dois lanches', 'Drei Stunden Arbeit, zwei Snacks'], ['Ma petite sœur a fait le nez', 'My little sister did the nose', 'Minha irmãzinha fez o nariz', 'Die Nase ist von meiner kleinen Schwester'], ['Accroché dans ma cuisine', 'Hanging in my kitchen', 'Pendurado na minha cozinha', 'Hängt in meiner Küche'], ['Pour ton anniversaire, un peu en avance', 'For your birthday, a bit early', 'Pro seu aniversário, um pouco adiantado', 'Zum Geburtstag, etwas zu früh']];
    const dessins = () => [0, 1, 2].map(i => { const n = h('dess' + i, jour()); return { q: fan(n), s: n % STYLES.length, d: (n >> 3) % DECOS.length, t: (n >> 5) % TITRES.length }; });
    const cadre = x => `<div class="c-dessin" style="background:${STYLES[x.s][2]}"><img src="${p().avatarUrl || Monde.VIDE}" style="filter:${STYLES[x.s][1]}" alt=""><u>${DECOS[x.d]}</u></div>`;
    function encadrer(i) { const c = C(); if (c.d.art) return; c.d.art = 1; const x = dessins()[i]; c.mur.unshift(x); c.mur.length = Math.min(c.mur.length, 12); T().suivis[x.q] = T().suivis[x.q] || jour(); publier('livre', `🎨 ${F(['Merci {q} pour ce dessin !', 'Thank you {q} for this drawing!', 'Obrigado {q} pelo desenho!', 'Danke {q} für das Bild!'], { q: X.nom(x.q) })}`, .9); X.gagner({ fans: .7, moral: 5, social: 4 }); X.recevoirTexte(x.q, ['Tu l’as AFFICHÉ ?! Je préviens toute ma famille 😭', 'You PUT IT UP?! Telling my whole family 😭', 'Você PENDUROU?! Vou contar pra família toda 😭', 'Du hast es AUFGEHÄNGT?! Ich sag’s der ganzen Familie 😭']); X.son(990, .2); fin('dessins'); }
    X.ECRANS.dessins = () => {
        const c = C(); X.ecran(`🎨 ${L('Dessins de fans', 'Fan art', 'Desenhos de fãs', 'Fan-Bilder')}`, `${ouvert('dessins') ? `<p class="t-tend">${c.d.art ? L('Le dessin du jour est au mur. D’autres arrivent demain !', 'Today’s drawing is on the wall. More tomorrow!', 'O desenho do dia está na parede. Amanhã tem mais!', 'Das Bild des Tages hängt. Morgen kommen neue!') : L('Choisis un dessin par jour pour ton mur.', 'Pick one drawing a day for your wall.', 'Escolha um desenho por dia pra sua parede.', 'Wähl jeden Tag ein Bild für deine Wand.')}</p>
            ${c.d.art ? '' : dessins().map((x, i) => `<div class="c-produit">${cadre(x)}<div><b>${L(...TITRES[x.t])}</b><small>${nom(x.q)}</small><div class="t-duo"><button class="t-suivre" ${clic('encadrer', i)}>🖼️ ${L('Accrocher', 'Hang it up', 'Pendurar', 'Aufhängen')}</button></div></div></div>`).join('')}<h4 class="t-sous">🖼️ ${L('Mon mur', 'My wall', 'Minha parede', 'Meine Wand')} ${c.mur.length}/12</h4>${c.mur.length ? `<div class="c-mur">${c.mur.map(x => `<button onclick="Telephone.va('profil','${proteger(x.q)}')" aria-label="${nom(x.q)}">${cadre(x)}</button>`).join('')}</div>` : `<p class="t-rien">${L('Un beau mur blanc.', 'A lovely white wall.', 'Uma bela parede branca.', 'Eine schöne weiße Wand.')}</p>`}` : ferme('dessins')}${N.nav('')}`, 'vibz');
    };

    // ═════════ 6. LA LIGUE DES CRÉATEURS ═════════
    const LIGUES = [['🥉', ['Ligue Bronze', 'Bronze League', 'Liga Bronze', 'Bronze-Liga']], ['🥈', ['Ligue Argent', 'Silver League', 'Liga Prata', 'Silber-Liga']], ['🥇', ['Ligue Or', 'Gold League', 'Liga Ouro', 'Gold-Liga']], ['💎', ['Ligue Diamant', 'Diamond League', 'Liga Diamante', 'Diamant-Liga']], ['🌟', ['Ligue des Étoiles', 'Star League', 'Liga das Estrelas', 'Sternen-Liga']], ['👑', ['Ligue Légende', 'Legend League', 'Liga Lenda', 'Legenden-Liga']]];
    const THEMES = [['🎵', 'creer'], ['💬', 'commenter'], ['📤', 'partager'], ['🔴', 'live'], ['❓', 'questions'], ['📺', 'serie'], ['🎙️', 'salon']];
    const G = () => { const c = C(); return c.lig = c.lig || { n: 0, s: Math.floor(jour() / 7), pts: 0 }; }, theme = () => THEMES[Math.floor(jour() / 7) % THEMES.length];
    const ajouter = n => { const c = C(), g = G(), k = Math.min(n, R.pointsParJour - c.d.pts); if (k > 0) { c.d.pts += k; g.pts += k; } };
    const points = o => { if (S().tuto === 'fini') ajouter(Math.round((o.fans || 0) * 10 + (o.buzz || 0) * 2 + (o.social || 0) + Math.max(0, o.ami || 0))); }, geste = m => { if (m === theme()[1]) ajouter(8); };
    // Les autres avancent un peu chaque jour ; leur total de fin de semaine est décidé d'avance
    const table = (g, part) => [...Array.from({ length: 11 }, (_, i) => { const q = i % 4 === 1 ? N.parRang()[h('lg' + i, g.s) % N.parRang().length] : fan(h('lf' + i, g.s)), f = R.ligues[g.n] * (.35 + (h('lp' + i, g.s + g.n * 40) % 1000) / 1000 * 1.25); return [q, Math.round(f * part)]; }).filter((x, i, l) => l.findIndex(y => y[0] === x[0]) === i), ['moi', g.pts]].sort((a, b) => b[1] - a[1]);
    const part = () => Math.min(1, (jour() % 7 + Math.min(1, (game.world.min || 0) / 900)) / 7), place = (g, k) => table(g, k).findIndex(x => x[0] === 'moi') + 1;
    function ligueMatin() {
        const c = C(), g = G(), s = Math.floor(jour() / 7); if (g.s === s) return;
        const r = place(g, 1), sens = r <= 4 && g.n < 5 ? 1 : r > 8 && g.n > 0 ? -1 : 0; if (g.pts || c.res) c.res = { r, n: g.n, sens, pts: g.pts }; c.lig = { n: borne(g.n + sens, 0, 5), s, pts: 0 };
    }
    const lot = r => r.r <= 4 ? [15, 11, 8, 6][r.r - 1] + r.n * 4 : r.r <= 8 ? 2 : 0;
    function encaisser(sauve) {
        const c = C(), r = c.res; if (!r) return; const go = x3 => { c.res = null; const n = lot(r) * (x3 ? 2 : 1); if (r.sens < 0 && sauve) c.lig.n = r.n; if (r.r <= 4) triggerConfetti(); if (r.r === 1) { c.or = (c.or || 0) + 1; Sim.noter(`${LIGUES[r.n][0]} ${L(...LIGUES[r.n][1])} · 🏆`); } if (n) X.gagner({ pieces: n, buzz: r.r <= 4 ? 5 : 0 }); fin('ligue'); };
        sauve ? video(() => go(r.sens >= 0)) : go(false);
    }
    X.ECRANS.ligue = () => {
        const c = C(), g = G(), r = c.res, th = theme(); let html = '';
        if (r) html = `<div class="k-soir"><h3>${LIGUES[r.n][0]} ${L(...LIGUES[r.n][1])}</h3><i>${r.r <= 3 ? ['🥇', '🥈', '🥉'][r.r - 1] : r.sens < 0 ? '😅' : '👏'}</i><p>${F(['Place {n} sur 12', 'Rank {n} of 12', '{n}º lugar de 12', 'Platz {n} von 12'], { n: r.r })} · ${r.sens > 0 ? L('Tu montes !', 'You move up!', 'Você subiu!', 'Du steigst auf!') : r.sens < 0 ? L('Tu descends…', 'You drop down…', 'Você caiu…', 'Du steigst ab …') : L('Tu restes', 'You stay', 'Você fica', 'Du bleibst')}</p><button class="btn large" ${clic('encaisser', 0)}>${lot(r) ? `🪙 +${lot(r)}` : 'OK'}</button>${r.sens < 0 ? `<button class="btn large c-clair" ${clic('encaisser', 1)}>🎬 ${L('Rester dans la ligue', 'Stay in the league', 'Ficar na liga', 'In der Liga bleiben')}</button>` : lot(r) ? `<button class="btn large c-clair" ${clic('encaisser', 1)}>🎬 ×2</button>` : ''}</div>`;
        else { const l = table(g, part()); html = `<div class="v-club"><i>${LIGUES[g.n][0]}</i><h3>${L(...LIGUES[g.n][1])}</h3><p>⏳ ${7 - jour() % 7} ${L('j', 'd', 'd', 'T.')} · ${L('aujourd’hui', 'today', 'hoje', 'heute')} ${c.d.pts}/${R.pointsParJour}</p></div><p class="t-tend">🔥 ${L('Bonus de la semaine', 'Bonus this week', 'Bônus da semana', 'Bonus der Woche')} : <b>${th[0]} ${L(...window.Vibz.MISSIONS[th[1]][2])}</b> · +8</p>
            <div class="t-liste">${l.map(([q, n], i) => `${i === 4 ? `<p class="c-zone">🔼 ${L('Les quatre premiers montent', 'Top four move up', 'Os quatro primeiros sobem', 'Die ersten vier steigen auf')}</p>` : ''}${i === 8 && g.n ? `<p class="c-zone bas">🔽 ${L('Les derniers descendent', 'The last ones go down', 'Os últimos caem', 'Die Letzten steigen ab')}</p>` : ''}<button class="${q === 'moi' ? 'is-on' : ''}" onclick="Telephone.va('profil','${proteger(q)}')"><b class="c-rang">${['🥇', '🥈', '🥉'][i] || i + 1}</b>${X.tete(q)}<span><b>${nom(q)}</b></span><small>${n}</small></button>`).join('')}</div>`; }
        X.ecran(`🏆 ${L('Ligue des créateurs', 'Creators League', 'Liga dos criadores', 'Creator-Liga')}`, `<div class="k-ecran">${html}</div>${N.nav('')}`, 'vibz');
    };

    // ═════════ L'ACCUEIL ═════════
    const etats = () => {
        const c = C(), s = c.ser, d = c.def, g = G(), n = k => `🔒 ${nbCourt(R.fans[k])} ⭐`;
        return [['serie', '📺', L('Ma série', 'My show', 'Minha série', 'Meine Serie'), s ? s.ep >= R.episodes ? '🎁' : `${s.ep}/${R.episodes}${pretSerie() ? '' : ' · 🌙'}` : L('Lance ton émission', 'Start your own show', 'Crie seu programa', 'Starte deine Show'), !!s && pretSerie()],
            ['defi', '🏁', L('Mon défi', 'My challenge', 'Meu desafio', 'Meine Challenge'), !ouvert('defi') ? n('defi') : d ? d.fini ? '🎁' : `${nbCourt(d.n)} 👥` : L('Fais danser le monde', 'Get the world dancing', 'Faça o mundo dançar', 'Bring die Welt zum Tanzen'), !!d && (d.fini || d.fait !== jour() + 1)],
            ['salon', '🎙️', L('Salon vocal', 'Voice room', 'Sala de voz', 'Sprachraum'), c.d.salon ? c.d.salon < 2 ? '🎬 +1' : '🌙' : L('Papote en direct', 'Chat out loud', 'Bata papo ao vivo', 'Plaudere live'), 0],
            ['produits', '🛍️', L('Mes produits', 'My merch', 'Meus produtos', 'Meine Fanartikel'), !ouvert('boutique') ? n('boutique') : c.shop.length ? `💰 +${nbCourt(c.hier || 0)}` : L('Dessine ton T-shirt', 'Design your T-shirt', 'Desenhe sua camiseta', 'Entwirf dein T-Shirt'), c.shop.some(x => !x.st)],
            ['dessins', '🎨', L('Dessins de fans', 'Fan art', 'Desenhos de fãs', 'Fan-Bilder'), !ouvert('dessins') ? n('dessins') : c.d.art ? `✓ ${c.mur.length}/12` : L('3 nouveaux', '3 new', '3 novos', '3 neue'), ouvert('dessins') && !c.d.art],
            ['ligue', LIGUES[g.n][0], L(...LIGUES[g.n][1]), c.res ? '🎁' : `${place(g, part())}/12 · ${g.pts}`, !!c.res]];
    };
    const onglets = k => `<div class="v-onglets">${[['pour', L('Pour toi', 'For you', 'Pra você', 'Für dich'), `Vibz.voirOnglet('pour')`], ['abo', L('Suivis', 'Following', 'Seguindo', 'Gefolgt'), `Vibz.voirOnglet('abo')`], ['cr', L('Créer', 'Create', 'Criar', 'Erstellen'), `Telephone.va('createur')`]].map(([q, t, f]) => `<button class="${q === k ? 'is-on' : ''}" onclick="${f}">${t}${q === 'cr' && enAttente() ? '<u class="c-point"></u>' : ''}</button>`).join('')}</div>`;
    X.ECRANS.createur = () => {
        const g = G(); X.ecran(`🚀 ${L('Espace créateur', 'Creator space', 'Espaço do criador', 'Creator-Bereich')}`, `${onglets('cr')}<div class="v-creer c-tuiles">${etats().map(([k, ic, t, s, du]) => `<button class="${du ? 'du' : ''}" onclick="Telephone.va('${k}')"><i>${ic}</i><b>${t}</b><small>${s}</small></button>`).join('')}</div>${N.nav('')}`, 'vibz'); sauver();
    };
    const enAttente = () => { const c = C(); return (c.res ? 1 : 0) + (c.def && c.def.fini ? 1 : 0) + (c.ser && c.ser.ep >= R.episodes ? 1 : 0); };
    function matin(dans) { if (S().tuto !== 'fini') return; defiMatin(dans); vendreMatin(); ligueMatin(); }

    window.Createur = { matin, points, geste, onglets, enAttente, lancerSerie, tourner, finirSerie, episodePlus, choisir, lancerDefi, relancer, finirDefi, ouvrirSalon, reagir, quitterSalon, dessiner, fabriquer, reassort, retirer, encadrer, encaisser, etat: C };
})();
