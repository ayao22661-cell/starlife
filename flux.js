/**
 * STARLIFE — Le réseau qui vit tout seul
 * Toute la journée, et aussi pendant ton absence, les gens publient, se répondent et racontent des histoires en plusieurs épisodes.
 * Les publications viennent d'une « source ». Aujourd'hui elle est inventée sur le téléphone ; pour une version en ligne,
 * il suffira d'en brancher une autre avec Flux.brancher({ lire }), qui rend des publications au même format.
 */
window.REGLAGES_FLUX = {
    pause: [12, 28],     // minutes de jeu entre deux nouvelles publications
    histoires: 3,        // histoires en cours en même temps
    suite: [70, 260],    // minutes de jeu entre deux épisodes d'une histoire
    absence: 10,         // publications au plus pendant une absence
    memoire: 75          // publications des autres gardées dans le fil
};

(function () {
    'use strict';
    const L = (...a) => window.T(a), R = window.REGLAGES_FLUX, X = window.Telephone, N = window.Reseau, T = X.T, B = window.Buzz, F = B.F;
    const p = () => game.player, S = () => Sim.etat(), au = l => l[Math.floor(Math.random() * l.length)], entre = ([a, b]) => a + Math.random() * (b - a);
    const E = () => { const t = T(); return t.fx = t.fx || { p: 0, h: [], vus: [], dits: [] }; }, fan = () => 'f:' + (1 + Math.floor(Math.random() * 900));

    // Deux phrases tirées au hasard : la situation, puis la chute. Toutes les paires doivent fonctionner.
    const DEBUTS = [
        ['J’ai essayé de faire la sieste.', 'I tried to take a nap.', 'Tentei tirar um cochilo.', 'Ich wollte ein Nickerchen machen.'], ['J’ai rangé mon placard.', 'I tidied my cupboard.', 'Arrumei meu armário.', 'Ich habe meinen Schrank aufgeräumt.'],
        ['Premier jour de sport.', 'First day of exercise.', 'Primeiro dia de exercício.', 'Erster Tag Sport.'], ['J’ai invité mes voisins à manger.', 'I invited my neighbours for dinner.', 'Convidei meus vizinhos pra jantar.', 'Ich habe meine Nachbarn zum Essen eingeladen.'],
        ['Petite promenade ce matin.', 'Little walk this morning.', 'Uma voltinha hoje de manhã.', 'Kleiner Spaziergang heute Morgen.'], ['J’ai voulu réparer ma lampe.', 'I wanted to fix my lamp.', 'Quis consertar meu abajur.', 'Ich wollte meine Lampe reparieren.'],
        ['Réunion très sérieuse au travail.', 'Very serious meeting at work.', 'Reunião muito séria no trabalho.', 'Sehr ernstes Meeting bei der Arbeit.'], ['J’ai appris à faire du roller.', 'I learned to roller skate.', 'Aprendi a andar de patins.', 'Ich habe Rollschuhlaufen gelernt.'],
        ['Journée sans téléphone.', 'A day without my phone.', 'Um dia sem celular.', 'Ein Tag ohne Handy.'], ['J’ai planté des tomates.', 'I planted tomatoes.', 'Plantei tomates.', 'Ich habe Tomaten gepflanzt.'],
        ['J’ai chanté dans l’ascenseur.', 'I sang in the lift.', 'Cantei no elevador.', 'Ich habe im Aufzug gesungen.'], ['J’ai fait mes courses le ventre vide.', 'I went shopping on an empty stomach.', 'Fui ao mercado com fome.', 'Ich war hungrig einkaufen.']
    ];
    const CHUTES = [
        ['Résultat : trois voisins et un tuba.', 'Result: three neighbours and a tuba.', 'Resultado: três vizinhos e uma tuba.', 'Ergebnis: drei Nachbarn und eine Tuba.'], ['Je ne recommencerai pas avant dix ans.', 'I won’t do it again for ten years.', 'Não faço de novo por dez anos.', 'Das mache ich erst in zehn Jahren wieder.'],
        ['Un canard a tout vu.', 'A duck saw everything.', 'Um pato viu tudo.', 'Eine Ente hat alles gesehen.'], ['Ma grand-mère a applaudi.', 'My grandma clapped.', 'Minha avó aplaudiu.', 'Meine Oma hat geklatscht.'],
        ['Il reste des miettes partout.', 'There are crumbs everywhere.', 'Tem migalha em todo lugar.', 'Überall sind Krümel.'], ['Je suis maintenant une légende du quartier.', 'I am now a local legend.', 'Agora sou uma lenda do bairro.', 'Ich bin jetzt eine Legende im Viertel.'],
        ['Franchement ? Huit sur dix.', 'Honestly? Eight out of ten.', 'Sinceramente? Nota oito.', 'Ehrlich? Acht von zehn.'], ['On m’a demandé un autographe par erreur.', 'Someone asked for my autograph by mistake.', 'Me pediram autógrafo por engano.', 'Jemand wollte aus Versehen ein Autogramm.'],
        ['Mon chat me regarde différemment.', 'My cat looks at me differently now.', 'Meu gato me olha diferente agora.', 'Meine Katze schaut mich jetzt anders an.'], ['La suite demain, si je retrouve ma chaussure.', 'More tomorrow, if I find my shoe.', 'Continua amanhã, se eu achar meu sapato.', 'Fortsetzung morgen, falls ich meinen Schuh finde.'],
        ['J’ai même pleuré un peu. De joie.', 'I even cried a little. Happy tears.', 'Até chorei um pouco. De alegria.', 'Ich habe sogar geweint. Vor Freude.'], ['Conseil : gardez un parapluie.', 'Tip: keep an umbrella.', 'Dica: tenha um guarda-chuva.', 'Tipp: Habt einen Regenschirm dabei.']
    ];
    // Ce que les gens se répondent entre eux
    const REPONSES = [['Raconte tout, je prépare le pop-corn', 'Tell us everything, I’m making popcorn', 'Conta tudo, já fiz a pipoca', 'Erzähl alles, ich mache Popcorn'], ['Il m’est arrivé la même chose mardi', 'Same thing happened to me on Tuesday', 'Aconteceu comigo na terça', 'Mir ist am Dienstag dasselbe passiert'], ['Et le canard, il va bien ?', 'And is the duck okay?', 'E o pato, está bem?', 'Und geht es der Ente gut?'], ['Je suis d’accord avec la personne au-dessus', 'I agree with the person above', 'Concordo com a pessoa de cima', 'Ich stimme der Person über mir zu'], ['La personne en dessous me doit un croissant', 'The person below owes me a croissant', 'A pessoa de baixo me deve um croissant', 'Die Person unter mir schuldet mir ein Croissant'], ['Des preuves en photo !', 'Pictures or it didn’t happen!', 'Quero provas em foto!', 'Beweisfotos bitte!'], ['Je lis ça au lieu de travailler', 'Reading this instead of working', 'Lendo isso em vez de trabalhar', 'Ich lese das, statt zu arbeiten'], ['Mon patron vient de rire aussi', 'My boss just laughed too', 'Meu chefe riu também', 'Mein Chef hat auch gelacht'], ['On devrait en faire un film', 'This should be a film', 'Isso daria um filme', 'Das sollte man verfilmen'], ['Bon courage à toi', 'Good luck to you', 'Força aí', 'Viel Glück dir']];

    // Des histoires en quatre épisodes : [décor, épisodes]
    const HISTOIRES = {
        chat: ['chat', [['Mon chat a disparu. Il aime le thon et le jazz. 🐱', 'My cat is missing. He likes tuna and jazz. 🐱', 'Meu gato sumiu. Ele gosta de atum e jazz. 🐱', 'Mein Kater ist weg. Er mag Thunfisch und Jazz. 🐱'], ['Quelqu’un l’a vu sur le toit d’un restaurant de poisson !', 'Someone saw him on the roof of a fish restaurant!', 'Viram ele no telhado de um restaurante de peixe!', 'Jemand hat ihn auf dem Dach eines Fischrestaurants gesehen!'], ['Il est rentré ! Plus gros qu’avant.', 'He’s home! Rounder than before.', 'Ele voltou! Mais gordinho que antes.', 'Er ist wieder da! Runder als vorher.'], ['Il a ramené un ami. J’ai maintenant deux chats.', 'He brought a friend. I now have two cats.', 'Ele trouxe um amigo. Agora tenho dois gatos.', 'Er hat einen Freund mitgebracht. Ich habe jetzt zwei Katzen.']]],
        plat: ['repas', [['Je me lance : le plus grand sandwich de la rue. 🥖', 'I’m doing it: the biggest sandwich on the street. 🥖', 'Vou fazer: o maior sanduíche da rua. 🥖', 'Ich mache es: das größte Sandwich der Straße. 🥖'], ['Trois mètres. Il ne passe plus par la porte.', 'Three metres. It won’t fit through the door.', 'Três metros. Não passa mais pela porta.', 'Drei Meter. Es passt nicht mehr durch die Tür.'], ['Les pompiers sont là. Ils ont apporté des couverts.', 'The firefighters are here. They brought cutlery.', 'Os bombeiros chegaram. Trouxeram talheres.', 'Die Feuerwehr ist da. Sie hat Besteck mitgebracht.'], ['Tout le quartier a mangé. Il reste la salade.', 'The whole street ate. Only the lettuce is left.', 'O bairro inteiro comeu. Sobrou a alface.', 'Die ganze Straße hat gegessen. Nur der Salat ist übrig.']]],
        amour: ['cafe', [['La personne du café m’a souri. Je fais quoi ?', 'The person at the café smiled at me. What do I do?', 'A pessoa do café sorriu pra mim. O que eu faço?', 'Die Person im Café hat mich angelächelt. Was jetzt?'], ['J’ai dit « bonsoir ». Il était neuf heures du matin.', 'I said “good evening”. It was 9 in the morning.', 'Eu disse “boa noite”. Eram nove da manhã.', 'Ich habe „Guten Abend“ gesagt. Es war neun Uhr morgens.'], ['On a parlé deux heures. De pingouins.', 'We talked for two hours. About penguins.', 'Conversamos duas horas. Sobre pinguins.', 'Wir haben zwei Stunden geredet. Über Pinguine.'], ['On va au zoo samedi ! Merci à tous 💛', 'We’re going to the zoo on Saturday! Thank you all 💛', 'Vamos ao zoológico sábado! Obrigado a todos 💛', 'Samstag gehen wir in den Zoo! Danke an alle 💛']]],
        groupe: ['guitare', [['On cherche un batteur. Aucun niveau demandé.', 'We need a drummer. No skills required.', 'Procuramos baterista. Não precisa saber tocar.', 'Wir suchen einen Drummer. Können nicht nötig.'], ['Un monsieur de 81 ans s’est présenté. Il est incroyable.', 'An 81-year-old man showed up. He’s incredible.', 'Apareceu um senhor de 81 anos. Ele é incrível.', 'Ein 81-Jähriger kam vorbei. Er ist unglaublich.'], ['Premier concert ce soir, dans un garage.', 'First gig tonight, in a garage.', 'Primeiro show hoje à noite, numa garagem.', 'Heute Abend erstes Konzert, in einer Garage.'], ['Douze personnes, et trois ont pleuré. Meilleure soirée !', 'Twelve people, three cried. Best night ever!', 'Doze pessoas, três choraram. Melhor noite!', 'Zwölf Leute, drei haben geweint. Bester Abend!']]],
        course: ['yoga', [['Je cours un marathon dans trois mois. Je viens d’acheter les lacets.', 'Marathon in three months. I just bought the laces.', 'Maratona em três meses. Acabei de comprar os cadarços.', 'Marathon in drei Monaten. Die Schnürsenkel habe ich schon.'], ['Un escargot m’a doublé. Il avait l’air pressé.', 'A snail overtook me. It looked in a hurry.', 'Um caracol me ultrapassou. Parecia com pressa.', 'Eine Schnecke hat mich überholt. Sie hatte es eilig.'], ['Cinq kilomètres sans m’arrêter !', 'Five kilometres without stopping!', 'Cinco quilômetros sem parar!', 'Fünf Kilometer ohne Pause!'], ['Marathon terminé. Avant-dernière place. L’escargot était derrière.', 'Marathon done. Second to last. The snail was behind me.', 'Maratona concluída. Penúltimo lugar. O caracol ficou atrás.', 'Marathon geschafft. Vorletzter Platz. Die Schnecke war hinter mir.']]],
        robot: ['gamer', [['J’ai construit un robot qui fait le café. 🤖', 'I built a robot that makes coffee. 🤖', 'Construí um robô que faz café. 🤖', 'Ich habe einen Roboter gebaut, der Kaffee kocht. 🤖'], ['Il en a fait quarante tasses. Je n’arrive pas à l’arrêter.', 'It made forty cups. I can’t stop it.', 'Ele fez quarenta xícaras. Não consigo parar.', 'Er hat vierzig Tassen gemacht. Er hört nicht auf.'], ['J’ai ouvert un café. Je n’avais pas le choix.', 'I opened a café. I had no choice.', 'Abri uma cafeteria. Não tive escolha.', 'Ich habe ein Café eröffnet. Mir blieb keine Wahl.'], ['Le robot est élu employé du mois.', 'The robot is employee of the month.', 'O robô é o funcionário do mês.', 'Der Roboter ist Mitarbeiter des Monats.']]],
        mystere: ['cinema', [['Quelqu’un dépose une carotte devant ma porte chaque matin.', 'Someone leaves a carrot at my door every morning.', 'Alguém deixa uma cenoura na minha porta toda manhã.', 'Jemand legt mir jeden Morgen eine Karotte vor die Tür.'], ['Ce matin : deux carottes et un mot. « Bientôt. »', 'This morning: two carrots and a note. “Soon.”', 'Hoje: duas cenouras e um bilhete. “Em breve.”', 'Heute: zwei Karotten und ein Zettel. „Bald.“'], ['J’ai fait le guet toute la nuit. Je me suis endormi.', 'I kept watch all night. I fell asleep.', 'Fiquei de vigia a noite toda. Dormi.', 'Ich habe die ganze Nacht gewacht. Ich bin eingeschlafen.'], ['C’était ma voisine : elle m’a fait un bonhomme de neige surprise !', 'It was my neighbour: she built me a surprise snowman!', 'Era minha vizinha: ela fez um boneco de neve surpresa!', 'Es war meine Nachbarin: Sie hat mir einen Schneemann gebaut!']]],
        examen: ['livre', [['Grand examen demain. J’ai ouvert le livre. C’est déjà ça.', 'Big exam tomorrow. I opened the book. That’s a start.', 'Prova importante amanhã. Abri o livro. Já é algo.', 'Morgen große Prüfung. Ich habe das Buch aufgeschlagen. Immerhin.'], ['Je connais la page 3 par cœur. Il y en a 200.', 'I know page 3 by heart. There are 200.', 'Sei a página 3 de cor. São 200.', 'Seite 3 kann ich auswendig. Es sind 200.'], ['La question portait sur la page 3 !!', 'The question was about page 3!!', 'A pergunta era sobre a página 3!!', 'Die Frage war zu Seite 3!!'], ['Reçu ! J’encadre la page 3.', 'I passed! I’m framing page 3.', 'Passei! Vou emoldurar a página 3.', 'Bestanden! Ich rahme Seite 3 ein.']]]
    };

    // Quand il t'arrive quelque chose, les gens en parlent
    const ECHOS = {
        son: ['studio', [['Le nouveau son de {moi} tourne en boucle ici', '{moi}’s new song is on repeat here', 'A música nova de {moi} não para de tocar aqui', 'Der neue Song von {moi} läuft hier in Dauerschleife'], ['Mon bébé s’est endormi sur {moi}. Merci !', 'My baby fell asleep to {moi}. Thank you!', 'Meu bebê dormiu ouvindo {moi}. Obrigado!', 'Mein Baby ist bei {moi} eingeschlafen. Danke!'], ['Qui a déjà appris les paroles de {moi} ? Moi, à moitié.', 'Who already knows {moi}’s lyrics? Me, half of them.', 'Quem já decorou a letra de {moi}? Eu, metade.', 'Wer kann schon den Text von {moi}? Ich, zur Hälfte.']]],
        concert: ['scene', [['J’y étais ! {moi} m’a regardé. Enfin, je crois.', 'I was there! {moi} looked at me. I think.', 'Eu estava lá! {moi} olhou pra mim. Eu acho.', 'Ich war da! {moi} hat mich angeschaut. Glaube ich.'], ['Plus de voix après le concert de {moi}', 'Lost my voice at {moi}’s show', 'Fiquei sem voz no show de {moi}', 'Keine Stimme mehr nach dem Konzert von {moi}'], ['J’ai perdu une chaussure au concert de {moi}. Aucun regret.', 'Lost a shoe at {moi}’s show. No regrets.', 'Perdi um sapato no show de {moi}. Zero arrependimento.', 'Beim Konzert von {moi} einen Schuh verloren. Ich bereue nichts.']]],
        amour: ['duo', [['{moi} est en couple, et moi j’ai une plante', '{moi} is in love, and I have a plant', '{moi} está namorando, e eu tenho uma planta', '{moi} ist verliebt, und ich habe eine Pflanze']]],
        autre: ['cafe', [['Vous avez vu pour {moi} ? Tout le monde en parle !', 'Did you hear about {moi}? Everyone’s talking!', 'Viram o que aconteceu com {moi}? Só se fala nisso!', 'Habt ihr das von {moi} gehört? Alle reden darüber!']]]
    };

    // ───────── FABRIQUER UNE PUBLICATION ─────────
    const amis = () => Monde.contacts().map((c, i) => c.ami > 0 ? 'g' + i : '').filter(Boolean), suivis = () => Object.keys(T().suivis || {}).filter(q => /^[sf]:/.test(q) && N.suivi(q) && X.nom(q));
    // Des gens que tu connais, des gens que tu suis, et des inconnus
    const quelquun = () => { const r = Math.random(), a = amis(), s = suivis(); return r < .22 && a.length ? au(a) : r < .5 && s.length ? au(s) : r < .62 ? au(N.parRang()) : fan(); };
    const parler = (q, n) => Array.from({ length: n }, () => [Math.random() < .3 ? quelquun() : fan(), au(Math.random() < .55 ? REPONSES : X.ADMIRE)]).filter(x => x[0] !== q);
    const creer = (q, o, t = X.now()) => Object.assign({ qui: q, t, sc: 'cafe', disc: parler(q, 2 + Math.floor(Math.random() * 3)), cible: Math.round(N.celebre(q) ? 2e4 + Math.random() * 3e5 : 20 + Math.random() ** 2 * 2500) }, o);
    function phrase() { const e = E(); let a, b, k, n = 0; do { a = Math.floor(Math.random() * DEBUTS.length); b = Math.floor(Math.random() * CHUTES.length); k = a * 100 + b; } while (e.dits.includes(k) && n++ < 20); e.dits = [...e.dits, k].slice(-60); return `${window.T(DEBUTS[a])} ${window.T(CHUTES[b])}`; }
    // La source du téléphone : une nouvelle publication, inventée
    const locale = {
        lire(n) {
            return Array.from({ length: n }, (_, i) => {
                const q = quelquun(), r = Math.random(), t = X.now() - (n - 1 - i) * 9;
                if (r < .55) return creer(q, { txt: phrase(), pensee: Math.floor(Math.random() * 5) }, t);
                const [sc, txt] = au(N.TOUS); return creer(q, { sc: window.PLATEAUX[sc] ? sc : 'cafe', txt }, t);
            });
        }
    };
    let source = locale;

    // ───────── LES HISTOIRES QUI SE SUIVENT ─────────
    function histoires() {
        const e = E(), n = X.now();
        if (e.h.length < R.histoires && Math.random() < .5) { const l = Object.keys(HISTOIRES).filter(k => !e.vus.includes(k) && !e.h.some(x => x.k === k)); if (l.length) e.h.push({ k: au(l), q: fan(), e: 0, t: n }); else e.vus = e.vus.slice(-3); }
        const x = e.h.find(y => y.t <= n); if (!x) return null;
        const [sc, l] = HISTOIRES[x.k], avant = T().fil.find(y => y.hi === x.k && y.he === x.e - 1), aide = avant && (avant.aime || avant.dit || (avant.mes || []).length), o = creer(x.q, { sc, txt: l[x.e], hi: x.k, he: x.e, cible: Math.round((300 + Math.random() * 900) * (1 + x.e * 2.4)) });
        if (aide) { o.disc.unshift([x.q, F(['Merci {moi} pour ton soutien ! 💛', 'Thanks {moi} for the support! 💛', 'Obrigado {moi} pelo apoio! 💛', 'Danke {moi} für deine Unterstützung! 💛'])]); N.note(x.q, '📣', ['te remercie dans la suite de son histoire', 'thanks you in the next part of the story', 'agradece você na continuação da história', 'dankt dir in der Fortsetzung']); }
        if (++x.e >= l.length) { e.h = e.h.filter(y => y !== x); e.vus = [...e.vus, x.k].slice(-6); } else x.t = n + entre(R.suite);
        return o;
    }
    // Tes publications continuent de recevoir des réactions
    function reactions() { const x = T().fil.filter(y => y.qui === 'moi' && (y.com || []).length < 14).pop(); if (!x || Math.random() > .5) return; (x.com = x.com || []).push(...X.commentaires(1).slice(0, 1).map(c => Object.assign(c, { a: X.now() - x.t }))); x.cible += Math.round(2 + x.cible * .015); }
    function ajouter(l) { const f = T().fil; l.filter(x => x && x.qui && X.nom(x.qui)).forEach(x => f.push(x)); f.sort((a, b) => a.t - b.t); const vieux = x => x.qui !== 'moi' && !x.af && x.t <= X.now(); let n = f.filter(x => x.qui !== 'moi').length; while (n-- > R.memoire) { const i = f.findIndex(vieux); if (i < 0) break; f.splice(i, 1); } }

    function tic() {
        if (S().tuto !== 'fini') return; const e = E(), n = X.now(); if (e.p && n < e.p && e.p - n < 300) return;
        e.p = n + entre(R.pause); const h = histoires(); ajouter(h ? [h] : source.lire(1)); reactions();
    }
    // Pendant que le jeu était fermé, la vie a continué
    function absence(h) { if (S().tuto !== 'fini') return 0; const n = Math.min(R.absence, 2 + Math.floor(h * 1.5)), x = histoires(); ajouter([...source.lire(n), ...(x ? [x] : [])]); for (let i = 0; i < Math.min(5, h); i++) reactions(); return n + (x ? 1 : 0); }
    const presse = B.presse;
    B.presse = (k, x) => { presse(k, x); if (S().tuto !== 'fini') return; const [sc, l] = ECHOS[k] || ECHOS.autre, n = X.now(); ajouter([creer(fan(), { sc, txt: F(au(l)) }, n + 8 + Math.random() * 30), ...(p().fans > 300 ? [creer(quelquun(), { sc, txt: F(au(l)) }, n + 60 + Math.random() * 90)] : [])]); };

    window.Flux = { locale, CHUTES, tic, absence, brancher: s => { source = s || locale; }, etat: E };
})();
