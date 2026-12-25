/**
 * STARLIFE — Le buzz : tout ce qui fait vivre Vibz
 * Clashs publics avec répliques, duels entre artistes, rumeurs, vidéos virales, disputes d'amis, comptes d'infos.
 * Une « affaire » = une histoire du jour. Elle vit dans T().aff ; ses publications portent son numéro (x.af).
 * Règle de ton : on se chambre, on ne se blesse jamais. Tous les noms sont inventés.
 */
window.REGLAGES_BUZZ = {
    clashParJour: .8,     // chance qu'un artiste te cherche sur le réseau, chaque jour
    manches: 3,           // répliques dans un clash
    duel: .75,            // chance que deux artistes se clashent entre eux
    rumeur: .6, viral: .5, amis: .5,
    lancer: 5             // énergie pour lancer un clash soi-même (un par jour)
};

(function () {
    'use strict';
    const L = (...a) => window.T(a), R = window.REGLAGES_BUZZ, X = window.Telephone, N = window.Reseau, T = X.T;
    const S = () => Sim.etat(), p = () => game.player, jour = () => S().tours || 0, hasard = n => Math.random() < n;
    const au = l => l[Math.floor(Math.random() * l.length)], melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    // Traduit d'abord, met les noms ensuite
    const F = (t, o = {}) => { let s = L(...t); Object.entries(Object.assign({ moi: p().name }, o)).forEach(([k, v]) => { s = s.split(`{${k}}`).join(v); }); return nettoyer(s); };

    // ───────── LES TEXTES ─────────
    // Un artiste te cherche. Trois phrases, une par manche.
    const ATTAQUES = [
        ['{moi} ? Je croyais que c’était une marque de yaourt.', '{moi}? I thought that was a yoghurt brand.', '{moi}? Pensei que fosse marca de iogurte.', '{moi}? Ich dachte, das ist eine Joghurtmarke.'],
        ['J’ai écouté {moi}. Mon réveil a plus de rythme.', 'I listened to {moi}. My alarm clock has more rhythm.', 'Ouvi {moi}. Meu despertador tem mais ritmo.', 'Ich hab {moi} gehört. Mein Wecker hat mehr Rhythmus.'],
        ['Qui a donné un micro à {moi} ? Sérieusement ?', 'Who gave {moi} a microphone? Seriously?', 'Quem deu um microfone pra {moi}? Sério?', 'Wer hat {moi} ein Mikro gegeben? Im Ernst?'],
        ['{moi} chante si doucement que même les plantes s’endorment.', '{moi} sings so softly even the plants fall asleep.', '{moi} canta tão baixinho que até as plantas dormem.', '{moi} singt so leise, dass sogar Pflanzen einschlafen.'],
        ['Mon petit frère a 6 ans. Il rappe mieux que {moi}.', 'My little brother is 6. He raps better than {moi}.', 'Meu irmãozinho tem 6 anos. Canta melhor que {moi}.', 'Mein kleiner Bruder ist 6. Er rappt besser als {moi}.'],
        ['{moi} en concert : le public a demandé le wifi.', '{moi} live: the crowd asked for the wifi.', '{moi} ao vivo: o público pediu o wi-fi.', '{moi} live: Das Publikum fragte nach dem WLAN.'],
        ['On m’a dit que {moi} copie mes pas de danse. Pauvres pas.', 'They say {moi} copies my dance moves. Poor moves.', 'Dizem que {moi} copia meus passos. Coitados dos passos.', 'Angeblich kopiert {moi} meine Moves. Die armen Moves.'],
        ['Je prête mon public à {moi}, mais il faut me le rendre.', 'I am lending {moi} my crowd, but I want it back.', 'Empresto meu público pra {moi}, mas quero de volta.', 'Ich leih {moi} mein Publikum, aber ich will es zurück.']
    ];
    const RELANCES = [
        ['C’est tout ? J’ai lu mieux sur une boîte de céréales.', 'That’s it? I read better on a cereal box.', 'Só isso? Já li coisa melhor em caixa de cereal.', 'Das war’s? Auf der Müslipackung steht Besseres.'],
        ['Aïe. Presque. Essaie encore.', 'Ouch. Almost. Try again.', 'Ai. Quase. Tenta de novo.', 'Autsch. Fast. Versuch’s nochmal.'],
        ['Mes fans rigolent. Avec moi, pas avec toi.', 'My fans are laughing. With me, not with you.', 'Meus fãs estão rindo. Comigo, não com você.', 'Meine Fans lachen. Mit mir, nicht mit dir.'],
        ['Tu as mis combien de temps pour trouver ça ?', 'How long did it take you to come up with that?', 'Quanto tempo levou pra pensar nisso?', 'Wie lange hast du dafür gebraucht?'],
        ['Je réponds à table, tellement c’est facile.', 'I am answering while eating, it’s that easy.', 'Respondo comendo, de tão fácil que é.', 'Ich antworte beim Essen, so einfach ist das.'],
        ['Mon chien a lu ta réponse. Il est retourné dormir.', 'My dog read your reply. He went back to sleep.', 'Meu cachorro leu sua resposta. Voltou a dormir.', 'Mein Hund hat’s gelesen. Er schläft wieder.']
    ];
    // Tes répliques, en trois styles : 🔥 pique, 😂 autodérision, ❤️ classe
    const REPLIQUES = {
        '🔥': [
            ['Je t’entends mal, il y a trop de bruit dans mon public.', 'I can’t hear you, my crowd is too loud.', 'Não te ouço, meu público está muito alto.', 'Ich hör dich nicht, mein Publikum ist zu laut.'],
            ['Tu parles de moi le matin, à midi et le soir. Fan ?', 'You talk about me morning, noon and night. A fan?', 'Você fala de mim de manhã, tarde e noite. É fã?', 'Du redest morgens, mittags und abends von mir. Fan?'],
            ['Garde ta salive, tu as un refrain à rattraper.', 'Save your breath, you have a chorus to fix.', 'Guarda o fôlego, você tem um refrão pra consertar.', 'Spar dir die Puste, dein Refrain braucht Hilfe.'],
            ['Ton dernier tube, c’était du dentifrice.', 'Your last hit was a mosquito bite.', 'Seu último hit foi um tropeção.', 'Dein letzter Hit war ein Mückenstich.'],
            ['Même l’écho ne veut pas répéter ce que tu dis.', 'Even the echo refuses to repeat you.', 'Nem o eco quer repetir o que você diz.', 'Nicht mal das Echo will dich wiederholen.'],
            ['Je t’envoie une carte postale depuis le sommet.', 'I’ll send you a postcard from the top.', 'Te mando um cartão-postal do topo.', 'Ich schick dir eine Postkarte von ganz oben.']
        ],
        '😂': [
            ['Vrai. Ma voix fait fuir les moustiques, c’est écologique.', 'True. My voice scares mosquitoes away, very green.', 'Verdade. Minha voz espanta mosquito, é ecológico.', 'Stimmt. Meine Stimme vertreibt Mücken, ganz natürlich.'],
            ['Tu as raison, même ma douche m’a demandé d’arrêter.', 'You’re right, even my shower asked me to stop.', 'Tem razão, até meu chuveiro pediu pra eu parar.', 'Stimmt, sogar meine Dusche hat gebeten aufzuhören.'],
            ['J’ai pleuré en lisant ça. J’épluchais un oignon.', 'I cried reading this. I was chopping an onion.', 'Chorei lendo isso. Estava cortando cebola.', 'Ich hab geweint. Hab gerade Zwiebeln geschnitten.'],
            ['Je danse mal, mais au moins je tombe en rythme.', 'I dance badly, but at least I fall on the beat.', 'Danço mal, mas pelo menos caio no ritmo.', 'Ich tanze schlecht, aber ich falle im Takt.'],
            ['Ma mère m’a dit pareil. Elle a mis un cœur, elle.', 'My mum said the same. She added a heart, though.', 'Minha mãe disse o mesmo. Mas ela pôs um coração.', 'Meine Mutter sagt das auch. Aber mit Herz.']
        ],
        '❤️': [
            ['Bravo pour ton travail. Il y a de la place pour deux.', 'Respect for your work. There’s room for both of us.', 'Parabéns pelo trabalho. Tem lugar pra dois.', 'Respekt für deine Arbeit. Es ist Platz für uns beide.'],
            ['Je t’écoutais déjà avant de commencer. Merci.', 'I was listening to you before I started. Thank you.', 'Eu já te ouvia antes de começar. Obrigado.', 'Ich hab dich schon gehört, bevor ich anfing. Danke.'],
            ['Un café, un piano, et on règle ça en chanson ?', 'Coffee, a piano, and we settle it with a song?', 'Um café, um piano, e resolvemos cantando?', 'Kaffee, Klavier, und wir klären das mit einem Song?'],
            ['On fera rire tout le monde, mais on ne se fâche pas.', 'Let’s make people laugh, and stay friends.', 'Vamos fazer rir, mas sem brigar.', 'Lass uns alle zum Lachen bringen, ohne Streit.'],
            ['Mes fans, soyez gentils avec {lui}. C’est un ordre.', 'My fans, be nice to {lui}. That’s an order.', 'Meus fãs, sejam gentis com {lui}. É uma ordem.', 'Meine Fans, seid nett zu {lui}. Das ist ein Befehl.']
        ]
    };
    const PUBLIC = {
        '🔥': [['Allez {moi}, fais chauffer !', 'Come on {moi}, bring the heat!', 'Vai {moi}, esquenta isso!', 'Los {moi}, gib Gas!'], ['On veut une punchline !', 'We want a punchline!', 'Queremos uma punchline!', 'Wir wollen eine Punchline!'], ['Ça va répondre fort 🍿', 'This reply will be spicy 🍿', 'Vem resposta forte 🍿', 'Gleich knallt’s 🍿']],
        '😂': [['Fais-nous rire !', 'Make us laugh!', 'Faz a gente rir!', 'Bring uns zum Lachen!'], ['Je suis déjà mort de rire', 'I am already crying laughing', 'Já tô morrendo de rir', 'Ich lach mich jetzt schon kaputt'], ['Une blague, une blague !', 'A joke, a joke!', 'Uma piada, uma piada!', 'Ein Witz, ein Witz!']],
        '❤️': [['Restez gentils tous les deux…', 'Be nice, both of you…', 'Sejam legais, os dois…', 'Seid nett, ihr zwei…'], ['Moi j’aime les deux', 'I love you both', 'Eu amo os dois', 'Ich mag euch beide'], ['Un feat plutôt qu’un clash ?', 'A duet instead of a fight?', 'Um feat em vez de briga?', 'Lieber ein Feat als Streit?']]
    };
    const BONNE = [['LA RÉPONSE 😭🔥', 'THE REPLY 😭🔥', 'A RESPOSTA 😭🔥', 'DIE ANTWORT 😭🔥'], ['Rideau. C’est fini.', 'Curtain. It’s over.', 'Fim. Acabou.', 'Vorhang zu. Ende.'], ['Je relis ça toutes les cinq minutes', 'I reread this every five minutes', 'Releio isso a cada cinco minutos', 'Ich les das alle fünf Minuten'], ['Quelqu’un va chercher de la glace pour {lui}', 'Someone get some ice for {lui}', 'Tragam gelo pra {lui}', 'Holt mal Eis für {lui}']];
    const MOYENNE = [['Mouais, tu as mieux que ça', 'Hmm, you can do better', 'Hum, você sabe fazer melhor', 'Na ja, das kannst du besser'], ['On attendait autre chose…', 'We expected something else…', 'Esperávamos outra coisa…', 'Wir hatten was anderes erwartet…'], ['Point pour {lui}, désolé', 'Point to {lui}, sorry', 'Ponto pra {lui}, foi mal', 'Punkt für {lui}, sorry']];

    // Deux artistes entre eux
    const DUELS = [
        ['{a} dit avoir inventé le refrain de {b}. {b} sort sa vieille cassette.', '{a} claims to have written {b}’s chorus. {b} pulls out an old tape.', '{a} diz que criou o refrão de {b}. {b} mostra uma fita antiga.', '{a} will den Refrain von {b} erfunden haben. {b} holt eine alte Kassette raus.'],
        ['{a} et {b} portent la même veste. Personne ne veut l’enlever.', '{a} and {b} wear the same jacket. Nobody will take it off.', '{a} e {b} usam a mesma jaqueta. Ninguém quer tirar.', '{a} und {b} tragen dieselbe Jacke. Keiner zieht sie aus.'],
        ['{a} a mangé le gâteau de {b} en coulisses. La guerre est déclarée.', '{a} ate {b}’s cake backstage. It is war.', '{a} comeu o bolo de {b} no camarim. É guerra.', '{a} hat backstage den Kuchen von {b} gegessen. Jetzt herrscht Krieg.'],
        ['{a} veut passer en dernier au festival. {b} aussi.', '{a} wants to close the festival. So does {b}.', '{a} quer fechar o festival. {b} também.', '{a} will das Festival beenden. {b} auch.'],
        ['{a} affirme que {b} chante en play-back sous la douche.', '{a} says {b} lip-syncs in the shower.', '{a} diz que {b} dubla até no chuveiro.', '{a} behauptet, {b} singt sogar unter der Dusche Playback.'],
        ['{a} a bloqué {b}, puis l’a débloqué, puis l’a rebloqué.', '{a} blocked {b}, unblocked, then blocked again.', '{a} bloqueou {b}, desbloqueou e bloqueou de novo.', '{a} hat {b} blockiert, entsperrt und wieder blockiert.']
    ];
    // [rumeur, [réponse, effet, suite] × 3]
    const RUMEURS = [
        [['{moi} dormirait avec son micro sous l’oreiller.', 'Word is {moi} sleeps with a mic under the pillow.', 'Dizem que {moi} dorme com o microfone.', '{moi} schläft angeblich mit dem Mikro unterm Kissen.'], ['Faux, il a son propre lit.', 'False, it has its own bed.', 'Mentira, ele tem a própria cama.', 'Falsch, es hat ein eigenes Bett.']],
        [['{moi} aurait acheté 300 paires de chaussettes en une nuit.', '{moi} reportedly bought 300 pairs of socks in one night.', '{moi} teria comprado 300 pares de meias numa noite.', '{moi} soll in einer Nacht 300 Paar Socken gekauft haben.'], ['301. Une était offerte.', '301. One was free.', '301. Um veio de brinde.', '301. Eins war gratis.']],
        [['On a vu {moi} parler à un pigeon pendant vingt minutes.', '{moi} was seen talking to a pigeon for twenty minutes.', 'Viram {moi} falando com um pombo por vinte minutos.', '{moi} hat zwanzig Minuten mit einer Taube geredet.'], ['Le pigeon a lancé le sujet.', 'The pigeon started it.', 'Foi o pombo que puxou assunto.', 'Die Taube hat angefangen.']],
        [['{moi} ne saurait pas faire cuire un œuf.', 'Apparently {moi} cannot boil an egg.', 'Parece que {moi} não sabe cozinhar um ovo.', '{moi} kann angeblich kein Ei kochen.'], ['L’œuf a refusé de coopérer.', 'The egg refused to cooperate.', 'O ovo não quis colaborar.', 'Das Ei wollte nicht mitmachen.']],
        [['{moi} préparerait un duo secret avec une immense star.', '{moi} may be recording a secret duet with a huge star.', '{moi} estaria preparando um dueto secreto com uma estrela.', '{moi} nimmt wohl heimlich ein Duett mit einem Superstar auf.'], ['Chut. Vous allez tout gâcher.', 'Shh. You will ruin it.', 'Shhh. Vocês vão estragar tudo.', 'Psst. Ihr verratet alles.']],
        [['{moi} aurait perdu une course contre une grand-mère.', '{moi} reportedly lost a race against a grandma.', '{moi} teria perdido uma corrida pra uma vovó.', '{moi} soll ein Rennen gegen eine Oma verloren haben.'], ['Elle avait des baskets neuves.', 'She had brand new sneakers.', 'Ela estava de tênis novo.', 'Sie hatte neue Sneaker.']],
        [['Un sosie de {moi} signe des autographes au marché.', 'A {moi} lookalike is signing autographs at the market.', 'Um sósia de {moi} dá autógrafos na feira.', 'Ein Doppelgänger von {moi} gibt auf dem Markt Autogramme.'], ['Il signe mieux que moi, gardez-le.', 'Better signature than mine, keep that one.', 'Assina melhor que eu, fiquem com ele.', 'Schönere Unterschrift als meine, behaltet sie.']],
        [['{moi} aurait peur des ballons de baudruche.', '{moi} may be scared of balloons.', '{moi} teria medo de balões.', '{moi} hat angeblich Angst vor Luftballons.'], ['Ils savent ce qu’ils ont fait.', 'They know what they did.', 'Eles sabem o que fizeram.', 'Sie wissen, was sie getan haben.']]
    ];
    const VIRALS = [
        ['Une vidéo de {moi} qui trébuche avec style fait le tour du monde.', 'A clip of {moi} tripping in style is going around the world.', 'Um vídeo de {moi} tropeçando com estilo roda o mundo.', 'Ein Video, wie {moi} stilvoll stolpert, geht um die Welt.'],
        ['Tout le monde danse comme {moi} dans le bus. Même le chauffeur.', 'Everyone on the bus dances like {moi}. Even the driver.', 'Todo mundo dança igual {moi} no ônibus. Até o motorista.', 'Im Bus tanzen alle wie {moi}. Sogar der Fahrer.'],
        ['La tête de {moi} surprise est devenue l’image la plus partagée du jour.', '{moi}’s surprised face is today’s most shared picture.', 'A cara de surpresa de {moi} é a imagem mais compartilhada do dia.', 'Das verblüffte Gesicht von {moi} ist das meistgeteilte Bild des Tages.'],
        ['Une école entière chante du {moi} à la récré.', 'A whole school sings {moi} at break time.', 'Uma escola inteira canta {moi} no recreio.', 'Eine ganze Schule singt in der Pause {moi}.'],
        ['Un perroquet chante du {moi}. Mieux que prévu.', 'A parrot sings {moi}. Better than expected.', 'Um papagaio canta {moi}. Melhor que o esperado.', 'Ein Papagei singt {moi}. Besser als erwartet.']
    ];
    const DISPUTES = [
        ['{a} et {b} ne se parlent plus : qui a fini les chips ?', '{a} and {b} stopped talking: who finished the crisps?', '{a} e {b} não se falam: quem acabou com as batatinhas?', '{a} und {b} reden nicht mehr: Wer hat die Chips leer gemacht?'],
        ['{a} a oublié l’anniversaire de {b}. Aïe.', '{a} forgot {b}’s birthday. Ouch.', '{a} esqueceu o aniversário de {b}. Ai.', '{a} hat den Geburtstag von {b} vergessen. Autsch.'],
        ['{a} et {b} ont choisi le même pseudo. Aucun ne cède.', '{a} and {b} picked the same username. Neither backs down.', '{a} e {b} escolheram o mesmo apelido. Ninguém cede.', '{a} und {b} wollen denselben Nutzernamen. Keiner gibt nach.'],
        ['{a} a raconté la fin du film à {b}. En plein film.', '{a} told {b} the ending. During the film.', '{a} contou o final do filme pra {b}. No meio do filme.', '{a} hat {b} das Ende verraten. Mitten im Film.']
    ];
    // Petites phrases du jour, sans photo
    const PENSEES = [
        ['Qui a des snacks ? C’est urgent.', 'Who has snacks? It’s urgent.', 'Quem tem um lanchinho? É urgente.', 'Wer hat Snacks? Es ist dringend.'],
        ['J’ai mis le son de {moi} et mon chat a fait la vague.', 'I played {moi} and my cat did the wave.', 'Coloquei {moi} e meu gato dançou.', 'Ich hab {moi} angemacht und meine Katze hat getanzt.'],
        ['Lundi devrait être facultatif.', 'Monday should be optional.', 'Segunda-feira devia ser opcional.', 'Montag sollte freiwillig sein.'],
        ['Il pleut, j’ai mis mes lunettes de soleil. Question de principe.', 'It’s raining, I wore sunglasses. Matter of principle.', 'Está chovendo e estou de óculos de sol. Por princípio.', 'Es regnet, ich trage Sonnenbrille. Aus Prinzip.'],
        ['Débat : on mange la pizza par la pointe ou par la croûte ?', 'Debate: pizza from the tip or from the crust?', 'Debate: pizza pela ponta ou pela borda?', 'Debatte: Pizza von der Spitze oder vom Rand?'],
        ['J’ai croisé {moi} en ville. J’ai dit « bonne nuit ». Il était midi.', 'I met {moi} in town. I said “good night”. It was noon.', 'Encontrei {moi} na cidade. Falei “boa noite”. Era meio-dia.', 'Hab {moi} in der Stadt getroffen. Ich sagte „Gute Nacht“. Es war Mittag.'],
        ['Mon voisin joue du tambour. Pas bien. Souvent.', 'My neighbour plays the drums. Badly. Often.', 'Meu vizinho toca bateria. Mal. Sempre.', 'Mein Nachbar trommelt. Schlecht. Oft.'],
        ['Objectif du jour : rien. Objectif atteint.', 'Goal of the day: nothing. Goal achieved.', 'Meta do dia: nada. Meta cumprida.', 'Tagesziel: nichts. Ziel erreicht.'],
        ['Je connais toutes les paroles de {moi}. Sauf les paroles.', 'I know every {moi} lyric. Except the words.', 'Sei todas as letras de {moi}. Menos as palavras.', 'Ich kann alle Texte von {moi}. Nur die Wörter nicht.'],
        ['Quelqu’un pour une course jusqu’au marchand de glaces ?', 'Anyone up for a race to the ice cream truck?', 'Alguém topa correr até o carrinho de sorvete?', 'Wer läuft mit mir um die Wette zum Eiswagen?']
    ];
    const POTINS = [
        ['{a} a repris trois fois du dessert au gala. On respecte.', '{a} had dessert three times at the gala. Respect.', '{a} repetiu a sobremesa três vezes na gala. Respeito.', '{a} hat bei der Gala dreimal Nachtisch genommen. Respekt.'],
        ['{a} a dormi dans son taxi. Le chauffeur chantait une berceuse.', '{a} slept in the taxi. The driver sang a lullaby.', '{a} dormiu no táxi. O motorista cantou uma canção de ninar.', '{a} hat im Taxi geschlafen. Der Fahrer sang ein Wiegenlied.'],
        ['{a} et {b} vus au même café. Un duo en préparation ?', '{a} and {b} seen at the same café. A duet coming?', '{a} e {b} vistos no mesmo café. Vem dueto aí?', '{a} und {b} im selben Café gesehen. Kommt ein Duett?'],
        ['{a} apprend le ukulélé. Ses voisins aussi, malgré eux.', '{a} is learning the ukulele. So are the neighbours, sadly.', '{a} aprende ukulele. Os vizinhos também, sem querer.', '{a} lernt Ukulele. Die Nachbarn auch, unfreiwillig.'],
        ['Record : {a} a signé 400 autographes avec un stylo rose.', 'Record: {a} signed 400 autographs with a pink pen.', 'Recorde: {a} deu 400 autógrafos com caneta rosa.', 'Rekord: {a} gab 400 Autogramme mit einem rosa Stift.']
    ];
    // Ce que tu fais dans le jeu passe aux infos
    const PRESSE = {
        son: ['radio', 'studio', ['Nouveau son de {moi} : « {x} ». On monte le volume !', 'New song from {moi}: “{x}”. Turn it up!', 'Música nova de {moi}: “{x}”. Aumenta o som!', 'Neuer Song von {moi}: „{x}“. Lauter!']],
        concert: ['radio', 'scene', ['{moi} sur scène hier : {x} spectateurs, zéro chaise utilisée.', '{moi} on stage: {x} people, not one chair used.', '{moi} no palco: {x} pessoas, nenhuma cadeira usada.', '{moi} live: {x} Leute, kein Stuhl wurde benutzt.']],
        victoire: ['clash', 'guitare', ['Battle : {moi} l’emporte face à {x}. Quelle soirée !', 'Battle: {moi} beats {x}. What a night!', 'Batalha: {moi} vence {x}. Que noite!', 'Battle: {moi} schlägt {x}. Was für ein Abend!']],
        defaite: ['clash', 'guitare', ['Battle : {x} gagne de peu. {moi} demande une revanche ?', 'Battle: {x} wins, barely. Rematch, {moi}?', 'Batalha: {x} ganha por pouco. Revanche, {moi}?', 'Battle: {x} gewinnt knapp. Revanche, {moi}?']],
        maison: ['potins', 'cafe', ['{moi} déménage ! Nouvelle adresse : {x}. On apporte le gâteau.', '{moi} is moving! New place: {x}. We’ll bring cake.', '{moi} se mudou! Novo lar: {x}. A gente leva o bolo.', '{moi} zieht um! Neues Zuhause: {x}. Wir bringen Kuchen.']],
        look: ['potins', 'mode', ['Le nouveau look de {moi} : {x}. Vous validez ?', '{moi}’s new look: {x}. Yes or yes?', 'O novo look de {moi}: {x}. Aprovado?', 'Der neue Look von {moi}: {x}. Gut so?']],
        soiree: ['potins', 'fete', ['Fête chez {x} hier soir. {moi} a dansé sur la table basse.', 'Party at {x}’s last night. {moi} danced on the coffee table.', 'Festa na casa de {x}. {moi} dançou na mesinha.', 'Party bei {x}. {moi} hat auf dem Couchtisch getanzt.']],
        amour: ['potins', 'amis', ['{moi} et {x}, main dans la main. On a pleuré à la rédaction.', '{moi} and {x}, hand in hand. The whole newsroom cried.', '{moi} e {x}, de mãos dadas. A redação chorou.', '{moi} und {x}, Hand in Hand. Die Redaktion hat geweint.']]
    };
    const APRES = [['Bien joué. On remet ça quand tu veux 🤝', 'Well played. Again any time 🤝', 'Mandou bem. Quando quiser, tem mais 🤝', 'Gut gespielt. Jederzeit wieder 🤝'], ['Bon. Aujourd’hui, c’était toi. Demain, on verra.', 'Fine. Today was yours. Tomorrow, we’ll see.', 'Tá. Hoje foi você. Amanhã, veremos.', 'Okay. Heute du. Morgen sehen wir weiter.'], ['Je vais m’entraîner. Beaucoup.', 'I am going to practise. A lot.', 'Vou treinar. Muito.', 'Ich geh üben. Viel.']];

    // ───────── LES AFFAIRES ─────────
    const E = () => { const t = T(); t.aff = t.aff || []; t.affNo = t.affNo || 0; t.palmares = t.palmares || { v: 0, d: 0 }; return t; };
    const affaire = id => E().aff.find(a => a.id === id);
    const visible = a => a.t <= X.now();
    const nouvelle = (type, t, o) => { const e = E(), a = Object.assign({ id: ++e.affNo, type, j: jour(), t }, o); e.aff.push(a); while (e.aff.length > 14) e.aff.shift(); return a; };
    const poster = (qui, t, txt, o = {}) => { const x = Object.assign({ qui, t, txt, sc: 'scene', cible: Math.round((60 + p().fans * .01) * (.6 + Math.random())), avec: '' }, o); T().fil.push(x); return x; };
    const temper = q => ['🔥', '😂', '❤️'][Math.floor(Math.random() * 3)];
    // Ce que le public réclame : la plupart des réactions disent vrai
    const ambiance = v => melange([v, v, v, au(['🔥', '😂', '❤️']), au(['🔥', '😂', '❤️'])]);
    const chaleur = a => Math.round((900 + p().fans * .4) * ({ clash: 2.2, duel: 3, rumeur: 1.2, viral: 1.8, amis: .3 }[a.type] || 1) * (1 + (a.id * 37 % 60) / 100));
    const mot = a => (window.LANG === 'ar' ? '\u200E#' : '#') + ({ clash: () => `${p().name}Vs${X.nom(a.q)}`, duel: () => `${X.nom(a.q)}Vs${X.nom(a.q2)}`, rumeur: () => p().name + '👀', viral: () => p().name + '🌍', amis: () => `${X.nom(a.q)}&${X.nom(a.q2)}` }[a.type]()).replace(/[\s'’.-]+/g, '');
    const ICONES = { clash: '💥', duel: '🥊', rumeur: '👀', viral: '🚀', amis: '💔' };

    function ouvrirClash(q, t, moi) {
        const veut = temper(q), a = nouvelle('clash', t, { q, tour: 0, m: 50, veut, amb: ambiance(veut), l: [], lance: moi ? 1 : 0 });
        const txt = moi ? F(au(REPLIQUES['🔥']), { lui: X.nom(q) }) : F(au(ATTAQUES));
        a.l.push({ moi: moi ? 1 : 0, t: txt });
        if (moi) a.l.push({ moi: 0, t: F(au(RELANCES)) });
        poster(moi ? 'moi' : q, t, moi ? `@${X.nom(q)} ${txt}` : txt, { sc: au(['guitare', 'scene', 'studio']), af: a.id, com: moi ? X.commentaires(4) : undefined, cible: Math.round(300 + p().fans * .06) });
        return a;
    }
    // Trois artistes au hasard parmi ceux de ton niveau et les stars
    const artistes = () => melange([...Clash.adversaires().slice(-8).map(r => 'r:' + r.name), ...Object.keys(N.STARS).map(k => 's:' + k)]);

    // Chaque matin : les histoires du jour, réparties sur la journée
    function matin(dans) {
        const e = E();
        // Un clash laissé sans réponse : l'autre a eu le dernier mot
        e.aff.filter(a => a.type === 'clash' && !a.fini && a.j < jour()).forEach(a => { a.fini = 1; a.gagne = 0; if (!a.lance) { p().buzz = Math.max(0, p().buzz - 2); N.note(a.q, '💥', ['a eu le dernier mot', 'had the last word', 'ficou com a última palavra', 'hatte das letzte Wort']); } });
        // Les duels d'hier ont un vainqueur
        e.aff.filter(a => a.type === 'duel' && !a.fini).forEach(a => {
            a.fini = 1; const g = a.id * 7 % 2 ? a.q : a.q2; a.g = g;
            poster('m:clash', dans(5, 40), F(['{a} et {b} ont fait la paix autour d’un gâteau. Le public a voté {x} !', '{a} and {b} made peace over cake. The crowd voted {x}!', '{a} e {b} fizeram as pazes com bolo. O público votou em {x}!', '{a} und {b} haben sich beim Kuchen versöhnt. Das Publikum wählte {x}!'], { a: X.nom(a.q), b: X.nom(a.q2), x: X.nom(g) }), { sc: 'duo' });
            if (a.camp) { N.note(a.camp, '🤝', ['te remercie de ton soutien', 'thanks you for your support', 'agradece seu apoio', 'dankt dir für deine Unterstützung']); N.lier(a.camp, 8); if (a.camp === g) { p().buzz += 3; } }
        });
        const rivaux = melange(Clash.adversaires().slice(-8)).map(r => 'r:' + r.name), Ar = artistes(), amis = melange(Monde.contacts().map((c, i) => i).filter(i => Monde.contacts()[i].ami > 0)).map(i => 'g' + i);
        if (S().defi) rivaux.unshift('r:' + S().defi);
        const jaloux = Monde.contacts().findIndex(c => c.clash);
        if (jaloux >= 0) ouvrirClash('g' + jaloux, dans(20, 90)); else if (S().defi || hasard(R.clashParJour)) ouvrirClash(rivaux[0], dans(20, 260));
        if (hasard(R.duel) && Ar.length > 1) {
            const a = nouvelle('duel', dans(-60, 240), { q: Ar[0], q2: Ar[1] });
            poster('m:clash', a.t, F(au(DUELS), { a: X.nom(a.q), b: X.nom(a.q2) }), { sc: au(['duo', 'duodanse']), sujet: a.q, avec: a.q2, af: a.id, cible: Math.round(4000 + p().fans * .1) });
        }
        if (p().fans >= 100 && hasard(R.rumeur)) { const k = Math.floor(Math.random() * RUMEURS.length), a = nouvelle('rumeur', dans(60, 480), { k }); poster('m:potins', a.t, F(RUMEURS[k][0]), { sc: au(['mode', 'cafe', 'repas']), sujet: 'moi', af: a.id, cible: Math.round(200 + p().fans * .04) }); }
        if (p().fans >= 300 && hasard(R.viral)) { const a = nouvelle('viral', dans(120, 560), {}); poster('f:' + (1 + Math.floor(Math.random() * 900)), a.t, F(au(VIRALS)), { sc: au(['danse', 'dansevue', 'vague', 'perroquet']), sujet: 'moi', af: a.id, cible: Math.round(500 + p().fans * .12) }); }
        if (amis.length > 1 && hasard(R.amis)) { const a = nouvelle('amis', dans(90, 500), { q: amis[0], q2: amis[1] }); poster('m:potins', a.t, F(au(DISPUTES), { a: X.nom(a.q), b: X.nom(a.q2) }), { sc: 'amis', sujet: a.q, avec: a.q2, af: a.id, cible: 80 }); }
        // Des potins et des petites phrases toute la journée
        poster('m:potins', dans(-120, 200), F(au(POTINS), { a: X.nom(Ar[2] || 's:pom'), b: X.nom(Ar[3] || 's:max') }), { mot: 1, cible: Math.round(900 + Math.random() * 5000) });
        const gens = melange([...amis.slice(0, 3), ...N.public(4), 'f:' + (1 + Math.floor(Math.random() * 900))]);
        melange(PENSEES).slice(0, 5).forEach((t, i) => gens[i] && poster(gens[i], dans(i * 130 - 150, i * 150), F(t), { mot: 1, cible: 10 + Math.round(Math.random() * 200) }));
    }
    // Un événement de ta carrière passe dans les infos
    function presse(k, x = '') { if (S().tuto !== 'fini') return; const [q, sc, t] = PRESSE[k]; poster('m:' + q, X.now() + 3, F(t, { x }), { sc: PLATEAUX[sc] ? sc : 'cafe', sujet: 'moi', cible: Math.round(100 + p().fans * .05) }); }

    // ───────── TES CHOIX ─────────
    function repliquer(id, s) {
        const a = affaire(id); if (!a || a.fini) return;
        const lui = X.nom(a.q), juste = s === a.veut;
        a.l.push({ moi: 1, s, t: F(au(REPLIQUES[s]), { lui }) });
        a.m = Math.max(8, Math.min(92, a.m + (juste ? 16 + Math.random() * 8 : s === '❤️' ? -4 : -12 - Math.random() * 6)));
        const f = N.public(2); a.l.push({ f: f[0], t: F(au(juste ? BONNE : MOYENNE), { lui }) });
        a.tour++; X.son(juste ? 990 : 330, .14); if (juste) X.son(1320, .18, .1);
        if (a.tour >= R.manches) return finirClash(a);
        a.l.push({ moi: 0, t: F(au(RELANCES)) }); a.veut = temper(); a.amb = ambiance(a.veut);
        sauver(); X.redessiner();
    }
    function finirClash(a) {
        const g = a.m >= 50, e = E(); a.fini = 1; a.gagne = g ? 1 : 0; e.palmares[g ? 'v' : 'd']++;
        a.l.push({ moi: 0, t: F(g ? au(APRES) : ['Merci {moi}, c’était drôle. Sans rancune ?', 'Thanks {moi}, that was fun. No hard feelings?', 'Valeu {moi}, foi divertido. Sem mágoa?', 'Danke {moi}, das war lustig. Alles gut?']) });
        poster('m:clash', X.now() + 2, F(g ? ['Le public a tranché : {moi} remporte le clash contre {x} !', 'The crowd has spoken: {moi} wins the clash against {x}!', 'O público decidiu: {moi} vence o duelo contra {x}!', 'Das Publikum hat entschieden: {moi} gewinnt gegen {x}!'] : ['{x} remporte le clash contre {moi}. Quel suspense !', '{x} wins the clash against {moi}. So close!', '{x} vence o duelo contra {moi}. Que suspense!', '{x} gewinnt gegen {moi}. Das war knapp!'], { x: X.nom(a.q) }), { sc: 'duo', sujet: 'moi', avec: a.q, cible: Math.round(400 + p().fans * .08) });
        if (g) { triggerConfetti(); N.abonner(3); }
        const c = /^g\d/.test(a.q) && Monde.contacts()[+a.q.slice(1)]; if (c && c.clash) { c.clash = 0; c.paix = 1; }
        X.gagner(g ? { buzz: 7, fans: 1.6, moral: 6 } : { buzz: 3, fans: .3 }); X.redessiner();
    }
    function paix(id) { const a = affaire(id); if (!a || a.fini) return; a.fini = 1; a.paix = 1; a.l.push({ moi: 1, s: '🤝', t: F(['On fait la paix ? Je t’offre une glace.', 'Peace? I will buy you an ice cream.', 'Paz? Te pago um sorvete.', 'Frieden? Ich geb dir ein Eis aus.']) }, { moi: 0, t: F(['Deux boules, alors. 🤝', 'Two scoops, then. 🤝', 'Duas bolas, então. 🤝', 'Dann aber zwei Kugeln. 🤝']) }); X.gagner({ ami: 8, moral: 5, buzz: 1 }, a.q); X.redessiner(); }
    // Régler ça sur scène, pour de vrai
    function scene(id) {
        const a = affaire(id); if (!a || p().clashDoneThisWeek) return Guide.manque('demain');
        const ami = /^g\d/.test(a.q) ? +a.q.slice(1) : -1, n = X.nom(a.q), t = ami >= 0 ? Clash.ami(ami) : Clash.adversaires().find(r => r.name === n) || { name: n, power: Math.min(13, 4 + Math.floor(p().level / 3)), d: (S().duels || {})[n] || { v: 0, d: 0 } };
        a.scene = 1; X.fermer(); Monde.battle(t);
    }
    function camp(id, k) { const a = affaire(id); if (!a || a.camp || a.fini) return; a.camp = k ? a.q2 : a.q; X.gagner({ ami: 6, buzz: 1, fans: .3 }, a.camp); const autre = k ? a.q : a.q2; if (N.celebre(autre)) N.lier(autre, -2); X.redessiner(); }
    function rumeur(id, k) {
        const a = affaire(id); if (!a || a.r !== undefined) return; a.r = k; a.fini = 1;
        const drole = k === 1; a.rep = F([['Pas du tout. Mais j’adore votre imagination.', 'Not at all. But I love your imagination.', 'Nada disso. Mas adoro a imaginação.', 'Stimmt nicht. Aber tolle Fantasie.'], RUMEURS[a.k][1], ['Je ne confirme rien. Je ne nie rien. Je mange une glace.', 'I confirm nothing. I deny nothing. I am eating ice cream.', 'Não confirmo nada. Não nego nada. Tô tomando sorvete.', 'Ich sage nichts dazu. Ich esse ein Eis.']][k]);
        poster('moi', X.now(), a.rep, { mot: 1, com: X.commentaires(drole ? 6 : 4), cible: Math.round((12 + p().fans * .03) * (drole ? 1.6 : 1)) });
        X.gagner([{ moral: 6, social: 3 }, { buzz: 5, fans: 1 }, { buzz: 8, moral: -2 }].map(o => { if (o.moral < 0) delete o.moral; return o; })[k]); X.redessiner();
    }
    function viral(id, k) {
        const a = affaire(id); if (!a || a.r !== undefined) return; if (k === 0 && !X.depenser(6)) return; a.r = k; a.fini = 1;
        if (k === 0) { poster('moi', X.now(), F(['Puisque vous aimez ça : la suite !', 'Since you like it: part two!', 'Já que gostaram: parte dois!', 'Weil’s euch gefällt: Teil zwei!']), { sc: 'danse', com: X.commentaires(7), cible: Math.round(40 + p().fans * .12) }); X.gagner({ buzz: 9, fans: 2.4 }); N.abonner(4); triggerConfetti(); }
        else X.gagner({ fans: 1, moral: 6 });
        X.redessiner();
    }
    function mediation(id, k) {
        const a = affaire(id); if (!a || a.fini) return; const M = Monde.contacts(), c = [a.q, a.q2].map(q => M[+q.slice(1)]); a.fini = 1; a.r = k;
        if (k === 2) { const ok = c[0].ami + c[1].ami > 40 || hasard(.6); a.ok = ok ? 1 : 0; c.forEach(x => { x.ami = Math.max(1, Math.min(100, x.ami + (ok ? 8 : 2))); x.semaine = jour(); }); X.gagner({ moral: 6, social: ok ? 10 : 4 }); notify(ok ? '🤝 💛 +8' : '😅 💛 +2', 'success'); }
        else { c[k].ami = Math.min(100, c[k].ami + 9); c[1 - k].ami = Math.max(1, c[1 - k].ami - 5); X.gagner({ social: 4 }); notify(`💛 ${c[k].n} +9`, 'success'); }
        X.redessiner();
    }
    // Lancer soi-même un clash : un par jour
    function choisir() {
        const e = E(); if (e.lanceJ === jour()) return Guide.manque('demain');
        const l = melange(Clash.adversaires().slice(-10)).slice(0, 6);
        Monde.feuille('💥', L('Chercher qui ?', 'Call out who?', 'Provocar quem?', 'Wen herausfordern?'), l.map(r => ({ img: Monde.VIDE, nom: proteger(r.name), note: '★'.repeat(Math.ceil(r.power / 3)), v: `−${R.lancer}⚡`, fn: () => { if (!X.depenser(R.lancer)) return; e.lanceJ = jour(); const a = ouvrirClash('r:' + r.name, X.now(), true); a.vu = 1; sauver(); Monde.fermer(); X.ouvrir('vibz'); } })));
        Monde.portraits(l.map((r, i) => [i, Monde.specRival(r)]));
    }

    // ───────── À L'ÉCRAN ─────────
    const bt = (fn, t, off) => `<button ${off ? 'disabled' : `onclick="Buzz.${fn}"`}>${t}</button>`;
    // Sous une publication : l'histoire et ce qu'on peut y faire
    function bloc(x) {
        const a = x.af && affaire(x.af); if (!a) return '';
        if (a.type === 'clash') {
            const lignes = a.l.slice(1).map(m => m.f ? `<p class="b-fan"><b>${proteger(X.nom(m.f))}</b> ${proteger(m.t)}</p>` : `<p class="b-dit ${m.moi ? 'moi' : ''}">${X.tete(m.moi ? 'moi' : a.q)}<span>${proteger(m.t)}</span></p>`).join('');
            const jauge = a.tour ? `<div class="b-duel"><i style="width:${Math.round(a.m)}%"></i><b>${Math.round(a.m)} %</b><b>${100 - Math.round(a.m)} %</b></div>` : '';
            if (a.fini) return `<div class="b-bloc">${lignes}${jauge}<p class="b-fin">${a.paix ? '🤝' : a.gagne ? '🏆 ' + L('Clash gagné !', 'Clash won!', 'Duelo vencido!', 'Clash gewonnen!') : '🤝 ' + L('Clash terminé', 'Clash over', 'Duelo encerrado', 'Clash vorbei')}</p>${a.paix || a.scene || a.j !== jour() ? '' : `<div class="b-choix">${bt(`scene(${a.id})`, `🎤 ${L('Régler ça sur scène', 'Settle it on stage', 'Resolver no palco', 'Auf der Bühne klären')} −30⚡`, p().clashDoneThisWeek)}</div>`}</div>`;
            return `<div class="b-bloc">${lignes}${jauge}<p class="b-amb"><small>${L('Le public réclame', 'The crowd wants', 'O público pede', 'Das Publikum will')}</small> ${a.amb.join(' ')}</p>${N.public(1).map(f => `<p class="b-fan"><b>${proteger(X.nom(f))}</b> ${proteger(F(PUBLIC[a.veut][a.tour % 3]))}</p>`).join('')}
                <div class="b-choix trois">${[['🔥', L('Piquer', 'Fire back', 'Rebater', 'Kontern')], ['😂', L('Rire', 'Joke', 'Brincar', 'Witzeln')], ['❤️', L('Classe', 'Classy', 'Elegância', 'Stilvoll')]].map(([s, n]) => bt(`repliquer(${a.id},'${s}')`, `<i>${s}</i>${n}`)).join('')}</div>${a.tour ? '' : `<div class="b-choix">${bt(`paix(${a.id})`, `🤝 ${L('Faire la paix', 'Make peace', 'Fazer as pazes', 'Frieden schließen')}`)}</div>`}</div>`;
        }
        if (a.type === 'duel') return `<div class="b-bloc">${a.fini ? `<p class="b-fin">🏆 ${proteger(X.nom(a.g))}</p>` : a.camp ? `<p class="b-fin">📣 Team ${proteger(X.nom(a.camp))}</p>` : `<p class="b-amb"><small>${L('Choisis ton camp', 'Pick a side', 'Escolha um lado', 'Wähl deine Seite')}</small></p><div class="b-choix deux">${[a.q, a.q2].map((q, k) => bt(`camp(${a.id},${k})`, `${X.tete(q)}Team ${proteger(X.nom(q))}`)).join('')}</div>`}</div>`;
        if (a.type === 'rumeur') return `<div class="b-bloc">${a.rep ? `<p class="b-dit moi">${X.tete('moi')}<span>${proteger(a.rep)}</span></p>` : `<div class="b-choix">${bt(`rumeur(${a.id},0)`, `🙅 ${L('Démentir', 'Deny it', 'Negar', 'Abstreiten')}`)}${bt(`rumeur(${a.id},1)`, `😂 ${L('En rire', 'Laugh about it', 'Rir disso', 'Drüber lachen')}`)}${bt(`rumeur(${a.id},2)`, `🤫 ${L('Faire du mystère', 'Stay mysterious', 'Fazer mistério', 'Geheimnisvoll bleiben')}`)}</div>`}</div>`;
        if (a.type === 'viral') return `<div class="b-bloc">${a.r !== undefined ? '<p class="b-fin">🚀 ✓</p>' : `<div class="b-choix">${bt(`viral(${a.id},0)`, `🚀 ${L('Faire la suite', 'Make part two', 'Fazer a parte dois', 'Teil zwei drehen')} −6⚡`)}${bt(`viral(${a.id},1)`, `🥹 ${L('Dire merci', 'Say thanks', 'Agradecer', 'Danke sagen')}`)}</div>`}</div>`;
        return `<div class="b-bloc">${a.fini ? `<p class="b-fin">${a.r === 2 ? (a.ok ? '🤝 ' + L('Réconciliés !', 'Friends again!', 'Fizeram as pazes!', 'Versöhnt!') : '😅') : `💛 ${proteger(X.nom([a.q, a.q2][a.r]))}`}</p>` : `<div class="b-choix">${[a.q, a.q2].map((q, k) => bt(`mediation(${a.id},${k})`, `${X.tete(q)}${proteger(X.nom(q))}`)).join('')}${bt(`mediation(${a.id},2)`, `🤝 ${L('Les réconcilier', 'Help them make up', 'Reconciliar os dois', 'Die beiden versöhnen')}`)}</div>`}</div>`;
    }
    const enCours = () => E().aff.filter(a => visible(a) && a.j === jour()).sort((a, b) => !!a.fini - !!b.fini || chaleur(b) - chaleur(a));
    const compte = a => a.af;
    // En haut du fil : les sujets chauds du jour
    const bandeau = () => { const l = enCours(); return `<button class="b-tete" onclick="Telephone.va('buzz')"><b>💥 ${L('Le buzz du jour', 'Today’s buzz', 'O buzz do dia', 'Buzz des Tages')}</b><u>${l.filter(a => !a.fini).length || ''}</u></button><div class="b-sujets">${l.slice(0, 6).map(a => `<button class="${a.fini ? 'fait' : ''}" onclick="Buzz.voir(${a.id})">${ICONES[a.type]} <b>${proteger(mot(a))}</b><small>${nbCourt(chaleur(a))}</small></button>`).join('')}<button onclick="Buzz.choisir()">➕ <b>${L('Lancer un clash', 'Start a clash', 'Começar um duelo', 'Clash starten')}</b><small>−${R.lancer}⚡</small></button></div>`; };
    const postDe = a => T().fil.find(x => x.af === a.id);
    function voir(id) { const a = affaire(id), x = a && postDe(a); if (x) X.va('voir', x.cle || 't' + x.t); }
    X.ECRANS.buzz = () => {
        const l = enCours(), e = E();
        X.ecran(`💥 ${L('Le buzz du jour', 'Today’s buzz', 'O buzz do dia', 'Buzz des Tages')}`, `<div class="t-objectif"><b>${L('Clashs sur Vibz', 'Clashes on Vibz', 'Duelos no Vibz', 'Clashs auf Vibz')} : 🏆 ${e.palmares.v} · 🤝 ${e.palmares.d}</b><small>${L('Lis les réactions du public, puis réponds dans le bon style.', 'Read the crowd’s reactions, then answer in the right style.', 'Leia as reações do público e responda no estilo certo.', 'Lies die Reaktionen und antworte im richtigen Stil.')}</small></div>
            <div class="b-choix" style="padding:10px 0">${bt('choisir()', `💥 ${L('Lancer un clash', 'Start a clash', 'Começar um duelo', 'Clash starten')} −${R.lancer}⚡`, e.lanceJ === jour())}</div>${l.map(postDe).filter(Boolean).map(X.post).join('') || `<p class="t-rien">${L('Calme plat. Pour l’instant…', 'All quiet. For now…', 'Tudo calmo. Por enquanto…', 'Alles ruhig. Noch…')}</p>`}${N.nav('')}`, 'vibz');
    };
    // Une histoire qui te concerne vient d'arriver : on te prévient
    function tic() {
        const l = E().aff.filter(a => !a.vu && visible(a)); if (!l.length) return;
        l.forEach(a => {
            a.vu = 1; if (a.j !== jour()) return;
            if (a.type === 'clash') { N.note(a.q, '💥', ['te cherche sur Vibz', 'calls you out on Vibz', 'te provoca no Vibz', 'fordert dich auf Vibz heraus']); notify(`💥 ${X.nom(a.q)} ${L('te cherche sur Vibz', 'calls you out on Vibz', 'te provoca no Vibz', 'fordert dich auf Vibz heraus')}`); X.son(520, .12); X.son(390, .2, .12); }
            else if (a.type === 'rumeur') { N.note('m:potins', '👀', ['parle de toi', 'is talking about you', 'está falando de você', 'redet über dich']); notify(`👀 ${L('Une rumeur sur toi circule', 'There is a rumour about you', 'Há um boato sobre você', 'Es gibt ein Gerücht über dich')}`); }
            else if (a.type === 'viral') { N.note('m:radio', '🚀', ['Tu fais le tour du réseau !', 'You are all over the network!', 'Você está em toda a rede!', 'Du bist überall im Netz!']); notify(`🚀 ${L('Tu fais le tour du réseau !', 'You are all over the network!', 'Você está em toda a rede!', 'Du bist überall im Netz!')}`, 'success'); }
        });
        X.badge();
    }
    const enAttente = () => pret() ? E().aff.filter(a => a.j === jour() && visible(a) && !a.fini && ['clash', 'rumeur', 'viral'].includes(a.type)).length : 0, pret = () => !!S().tel;

    window.Buzz = { matin, tic, bloc, bandeau, voir, repliquer, paix, scene, camp, rumeur, viral, mediation, choisir, presse, poster, enAttente, enCours, F };
})();
