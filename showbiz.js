/**
 * STARLIFE — Le showbiz, et les amis au milieu
 * Une cote showbiz (0 à 100) face à l'amitié. Les stars et les amis appellent le même soir : à toi de choisir.
 * Mentir à un ami peut se savoir. Trop de paillettes et c'est la grande dispute.
 */
window.REGLAGES_SHOWBIZ = { jourUn: 2, fansGala: 500, coteGala: 10, tousLes: 2, demasque: .55, ecart: 30, disputeCote: 45, disputeGalas: 3, grandeFete: 60000, tenueAmi: 12000 };
(function () {
    'use strict';
    const R = window.REGLAGES_SHOWBIZ, X = window.Telephone, N = window.Reseau, F = window.Buzz.F;
    const L = (...a) => window.T(a), S = () => Sim.etat(), jour = () => S().tours || 0, p = () => game.player, au = l => l[Math.floor(Math.random() * l.length)], borne = v => Math.max(0, Math.min(100, v)), amis = () => Monde.contacts(), attendre = ms => new Promise(ok => setTimeout(ok, ms));
    const E = () => { const s = S(); return s.sb = s.sb || { cote: 0, ch: null, eux: 0, nous: 0, dernier: -9, dernierGala: -9, faits: {}, dispute: 0 }; };
    const NIVEAUX = [[0, '🙂', ['Nouvelle tête', 'New face', 'Cara nova', 'Neues Gesicht']], [15, '🎟️', ['Sur la liste', 'On the list', 'Na lista', 'Auf der Liste']], [35, '✨', ['Habitué des galas', 'Gala regular', 'Figura dos galas', 'Gala-Stammgast']], [60, '💎', ['VIP', 'VIP', 'VIP', 'VIP']], [85, '👑', ['Icône', 'Icon', 'Ícone', 'Ikone']]];
    const niveau = c => NIVEAUX.reduce((n, x, i) => c >= x[0] ? i : n, 0);
    const proches = () => amis().map((c, i) => i).filter(i => amis()[i].ami >= 20);
    const amitie = () => { const l = amis().map(c => c.ami).sort((a, b) => b - a).slice(0, 4); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0; };
    function coter(n) {
        const e = E(), avant = niveau(e.cote); e.cote = borne(e.cote + n); const ap = niveau(e.cote);
        if (ap > avant) { triggerConfetti(); notify(`${NIVEAUX[ap][1]} ${L(...NIVEAUX[ap][2])}`, 'success'); }
        return `✨${n > 0 ? '+' : '−'}${Math.abs(n)}`;
    }
    const lierAmi = (i, n) => { const c = amis()[i]; if (!c) return ''; c.ami = Math.max(1, borne(c.ami + n)); if (n > 0) c.semaine = jour(); return `👥${n > 0 ? '+' : '−'}${Math.abs(n)}`; };

    // ───────── LE MÊME SOIR : [icône, l'ami, la star, ce que dit l'ami si tu viens, ce que dit la star si tu viens] ─────────
    const SOIRS = [
        ['🎂', ['C’est mon anniversaire ce soir ! Le gâteau a ta tête dessus.', 'It is my birthday tonight! Your face is on the cake.', 'Hoje é meu aniversário! O bolo tem a sua cara.', 'Heute ist mein Geburtstag! Dein Gesicht ist auf dem Kuchen.'], ['Gala ce soir. Tapis rouge, caméras, petits fours. Je t’ai mis sur la liste.', 'Gala tonight. Red carpet, cameras, tiny snacks. You are on the list.', 'Gala hoje. Tapete vermelho, câmeras, salgadinhos. Você está na lista.', 'Gala heute Abend. Roter Teppich, Kameras, Häppchen. Du stehst auf der Liste.'],
            ['Tu as mangé ton propre nez. Meilleur anniversaire du monde.', 'You ate your own nose. Best birthday ever.', 'Você comeu o próprio nariz. Melhor aniversário do mundo.', 'Du hast deine eigene Nase gegessen. Bester Geburtstag aller Zeiten.'], ['Tu as souri à 40 photographes. Un seul avait enlevé le cache.', 'You smiled at 40 photographers. Only one had the lens cap off.', 'Você sorriu para 40 fotógrafos. Só um tirou a tampa da lente.', 'Du hast 40 Fotografen angelächelt. Nur einer hatte den Deckel ab.']],
        ['🎤', ['Mon premier concert, c’est ce soir ! Il y a trois places vendues. Dont ma mère, deux fois.', 'My first concert is tonight! Three tickets sold. Two of them to my mum.', 'Meu primeiro show é hoje! Vendi três ingressos. Dois para minha mãe.', 'Mein erstes Konzert ist heute! Drei Karten verkauft. Zwei davon an meine Mutter.'], ['Plateau télé dans deux heures. Il manque quelqu’un à côté de moi.', 'TV show in two hours. There is an empty seat next to me.', 'Programa de TV em duas horas. Falta alguém ao meu lado.', 'TV-Show in zwei Stunden. Neben mir ist noch ein Platz frei.'],
            ['Tu as chanté plus fort que moi depuis le public. Merci, je crois.', 'You sang louder than me from the crowd. Thanks, I think.', 'Você cantou mais alto que eu na plateia. Obrigado, acho.', 'Du hast im Publikum lauter gesungen als ich. Danke, glaube ich.'], ['Tu as fait rire l’animateur. Il a avalé sa fiche.', 'You made the host laugh. He swallowed his notes.', 'Você fez o apresentador rir. Ele engoliu a ficha.', 'Der Moderator hat gelacht und seine Karte verschluckt.']],
        ['💔', ['Sale journée. Tu peux passer ? J’ai de la glace et zéro moral.', 'Awful day. Can you come over? I have ice cream and zero morale.', 'Dia horrível. Pode vir? Tenho sorvete e zero ânimo.', 'Mieser Tag. Kannst du kommen? Ich hab Eis und null Laune.'], ['Je fais une fête sur mon toit. Tout le monde vient. Même les gens du toit d’en face.', 'Party on my rooftop. Everyone is coming. Even the roof across the street.', 'Festa no meu terraço. Todo mundo vem. Até o terraço da frente.', 'Party auf meinem Dach. Alle kommen. Sogar das Dach gegenüber.'],
            ['On a fini la glace. Et les larmes. Merci d’être là.', 'We finished the ice cream. And the tears. Thanks for being here.', 'Acabamos com o sorvete. E com as lágrimas. Obrigado por estar aqui.', 'Das Eis ist leer. Die Tränen auch. Danke, dass du da bist.'], ['Un pigeon t’a demandé un selfie. Tu es quelqu’un, maintenant.', 'A pigeon asked you for a selfie. You are somebody now.', 'Um pombo pediu selfie com você. Agora você é alguém.', 'Eine Taube wollte ein Selfie mit dir. Jetzt bist du wer.']],
        ['🏀', ['Finale du tournoi ce soir. Il nous manque un joueur. Et un ballon.', 'Tournament final tonight. We need one more player. And a ball.', 'Final do torneio hoje. Falta um jogador. E uma bola.', 'Heute ist das Finale. Uns fehlt ein Spieler. Und ein Ball.'], ['Séance photo avec moi, couverture de magazine. Mets quelque chose qui brille.', 'Photo shoot with me, magazine cover. Wear something shiny.', 'Ensaio de fotos comigo, capa de revista. Use algo que brilhe.', 'Fotoshooting mit mir, Titelseite. Zieh was Glänzendes an.'],
            ['Défaite 48 à 6. Mais quel style sur les 6 !', 'We lost 48 to 6. But what style on those 6!', 'Perdemos de 48 a 6. Mas que estilo nos 6!', '6 zu 48 verloren. Aber was für ein Stil bei den 6!'], ['Magnifique. On ne voit que ton coude, mais quel coude.', 'Gorgeous. Only your elbow is showing, but what an elbow.', 'Lindo. Só aparece seu cotovelo, mas que cotovelo.', 'Großartig. Man sieht nur deinen Ellbogen, aber was für einen.']],
        ['🍲', ['Ma mère cuisine pour toi depuis ce matin. Elle a sorti la grande marmite.', 'My mum has been cooking for you since morning. She got the big pot out.', 'Minha mãe cozinha pra você desde cedo. Pegou a panela grande.', 'Meine Mutter kocht seit heute früh für dich. Sie hat den großen Topf geholt.'], ['Dîner de stars. L’assiette est immense, la nourriture est minuscule. Tu viens ?', 'Celebrity dinner. Huge plate, tiny food. Coming?', 'Jantar de estrelas. Prato enorme, comida minúscula. Vem?', 'Star-Dinner. Riesiger Teller, winziges Essen. Kommst du?'],
            ['Elle t’a resservi six fois. Tu fais partie de la famille.', 'She refilled your plate six times. You are family now.', 'Ela encheu seu prato seis vezes. Você é da família.', 'Sie hat dir sechsmal nachgelegt. Du gehörst zur Familie.'], ['Tu as mangé la décoration. Tout le monde a fait pareil par politesse.', 'You ate the decoration. Everyone did the same to be polite.', 'Você comeu a decoração. Todos fizeram igual por educação.', 'Du hast die Deko gegessen. Alle haben aus Höflichkeit mitgemacht.']],
        ['🎮', ['Soirée jeux, comme chaque semaine. Ta manette t’attend. Elle est triste.', 'Game night, like every week. Your controller is waiting. It looks sad.', 'Noite de jogos, como toda semana. Seu controle te espera. Está triste.', 'Spieleabend, wie jede Woche. Dein Controller wartet. Er ist traurig.'], ['Je reçois un prix ce soir et je veux que tu me le donnes. Répète ton air ému.', 'I am getting an award tonight and I want you to hand it over. Practise looking moved.', 'Vou ganhar um prêmio hoje e quero que você entregue. Treine a cara de emoção.', 'Ich bekomme heute einen Preis und du sollst ihn überreichen. Üb schon mal gerührt gucken.'],
            ['Tu as perdu douze fois avec le sourire. Reviens quand tu veux.', 'You lost twelve times with a smile. Come back any time.', 'Você perdeu doze vezes sorrindo. Volte sempre.', 'Zwölfmal verloren und immer gelächelt. Komm gern wieder.'], ['Tu as pleuré avant moi. Le public a adoré.', 'You cried before I did. The crowd loved it.', 'Você chorou antes de mim. O público adorou.', 'Du hast vor mir geweint. Das Publikum fand es toll.']]
    ];
    const starDuJour = () => { const l = N.parRang(), k = l.filter(q => N.STARS[q.slice(2)].seuil <= p().fans * 12); return au((k.length ? k : l).slice(k.length > 4 ? -5 : 0, k.length ? undefined : 3)); };
    const encours = () => { const c = S().sb && S().sb.ch; return c && c.j === jour() && c.etat < 2 && X.now() >= c.t ? c : null; };
    const enAttente = () => (encours() ? 1 : 0) + (S().sb && S().sb.dispute === 1 ? 1 : 0);

    function matin(dans) {
        if (S().tuto !== 'fini') return; const e = E(), c = e.ch;
        e.faits = {};
        if (c && c.etat < 2) { // Personne n'a eu de réponse
            if (c.vu) { lierAmi(c.i, -4); e.cote = borne(e.cote - 3); notify(`📵 ${F(['Tu n’as répondu ni à {a}, ni à {b}.', 'You answered neither {a} nor {b}.', 'Você não respondeu nem {a} nem {b}.', 'Du hast weder {a} noch {b} geantwortet.'], { a: amis()[c.i].n, b: X.nom(c.q) })}`); }
            e.ch = null;
        }
        // L'excuse tient… ou pas
        if (c && c.excuse && !c.su) {
            c.su = 1;
            if (Math.random() < R.demasque) {
                const a = amis()[c.i]; lierAmi(c.i, -14); a.fache = 1; a.semaine = jour();
                Buzz.poster('m:potins', X.now() + 2, F(['« Au lit avec 40 de fièvre », disait {moi} à {a}. La photo du gala dit autre chose.', '“In bed with a fever,” {moi} told {a}. The gala picture says otherwise.', '“De cama, com febre”, disse {moi} para {a}. A foto do gala diz outra coisa.', '„Mit Fieber im Bett“, sagte {moi} zu {a}. Das Gala-Foto sagt etwas anderes.'], { a: a.n }), { sujet: 'moi', cible: Math.round(300 + p().fans * .08) });
                X.recevoirTexte('g' + c.i, ['J’ai vu la photo du gala. Belle fièvre. Elle danse bien.', 'I saw the gala picture. Nice fever. It dances well.', 'Vi a foto do gala. Bela febre. Ela dança bem.', 'Ich hab das Gala-Foto gesehen. Schönes Fieber. Es tanzt gut.']);
            }
        }
        // Le showbiz oublie vite, et les amis remarquent les absences
        if (jour() - e.dernierGala > 3 && e.cote > 0) e.cote = borne(e.cote - 2);
        const loin = proches().filter(i => i !== (c || {}).i);
        if (e.cote - amitie() > R.ecart && loin.length && Math.random() < .5) { const i = au(loin); lierAmi(i, -5); X.recevoirTexte('g' + i, au([['Je t’ai vu à la télé. C’est là qu’on se voit, maintenant ?', 'I saw you on TV. Is that where we meet now?', 'Vi você na TV. É lá que a gente se vê agora?', 'Ich hab dich im Fernsehen gesehen. Treffen wir uns jetzt nur noch da?'], ['Il faut un badge VIP pour te parler ?', 'Do I need a VIP badge to talk to you?', 'Precisa de crachá VIP pra falar com você?', 'Braucht man einen VIP-Ausweis, um mit dir zu reden?']])); }
        if (!e.dispute && e.cote >= R.disputeCote && e.eux >= R.disputeGalas && proches().length > 1) { e.dispute = 1; setTimeout(() => notify(`⚡ ${L('Tes amis veulent te parler', 'Your friends want to talk', 'Seus amigos querem conversar', 'Deine Freunde wollen reden')}`), 2500); return; }
        const l = proches(); if (e.dispute === 1 || jour() < R.jourUn || !l.length || jour() - e.dernier < R.tousLes) return;
        e.no = ((e.no === undefined ? h() : e.no) + 1) % SOIRS.length; e.dernier = jour();
        e.ch = { i: au(l), q: starDuJour(), k: e.no, j: jour(), t: dans(20, 160), etat: 0 };
    }
    const h = () => Math.floor(Math.random() * SOIRS.length);
    function tic() {
        const c = encours(); if (!c || c.vu) return; c.vu = 1;
        notify(`✨ ${F(['{a} ou {b} ? Ce soir, il faut choisir', '{a} or {b}? Tonight you must choose', '{a} ou {b}? Hoje é preciso escolher', '{a} oder {b}? Heute musst du wählen'], { a: amis()[c.i].n, b: X.nom(c.q) })}`); X.son(660, .1); X.son(880, .15, .12); X.badge(); sauver();
    }

    // ───────── LES CHOIX ─────────
    const chances = c => Math.min(.85, .35 + amis()[c.i].ami / 400 + E().cote / 300);
    const peutInviter = c => amis()[c.i].ami >= 35 && E().cote >= 15;
    function fin(c, txt, fx, ou) {
        c.etat = 2; c.fin = txt; notify(fx.filter(Boolean).join('  '), 'success'); updateUI(); X.badge(); sauver();
        if (!ou) return X.va('showbiz');
        X.fermer(); ou(); setTimeout(() => { const a = Stage3D.acteur(ou.id) || Stage3D.moi(); if (a) Monde.bulle(a, `<span class="dit">${txt}</span>`, 5200); }, 2600);
    }
    function choisir(k) {
        const c = encours(), e = E(); if (!c || c.etat !== 0) return; const s = SOIRS[c.k], a = amis()[c.i];
        if (k === 0) {
            e.nous++; const ou = Decor.ouvert(c.i) ? () => Decor.chez(c.i) : null; if (ou) ou.id = 'g' + c.i;
            const fx = [lierAmi(c.i, 12), coter(-4)]; Monde.faire({ b: { moral: 14, social: 12 } }); return fin(c, L(...s[3]), fx, ou);
        }
        if (k === 1) { c.etat = 1; sauver(); return X.redessiner(); } // Reste à le dire à l'ami
        if (k === 2) {
            if (!X.depenser(20)) return; const ok = Math.random() < chances(c); e.eux += ok ? 1 : 0; e.nous += ok ? 1 : 0;
            if (ok) p().buzz += 5;
            return fin(c, ok ? L('Deux soirées, un seul taxi, zéro retard. Personne ne sait comment tu as fait.', 'Two parties, one taxi, zero delay. Nobody knows how you did it.', 'Duas festas, um táxi, zero atraso. Ninguém sabe como você conseguiu.', 'Zwei Partys, ein Taxi, null Verspätung. Niemand weiß, wie du das geschafft hast.')
                : L('Coincé dans les bouchons entre les deux. Tu as fêté ça avec le chauffeur.', 'Stuck in traffic between the two. You celebrated with the driver.', 'Preso no trânsito entre as duas. Você comemorou com o motorista.', 'Zwischen beiden im Stau. Gefeiert hast du mit dem Fahrer.'), ok ? [lierAmi(c.i, 8), coter(8), '🔥+5'] : [lierAmi(c.i, -6), coter(-5)]);
        }
        // Emmener l'ami : le meilleur des deux mondes, s'il a de quoi s'habiller
        if (!peutInviter(c) || !Monde.faire({ prix: R.tenueAmi, e: 8, b: { moral: 12, social: 14 } })) return;
        e.eux++; e.nous++; S().avec = c.i; const ou = () => gala(true); ou.id = 'g' + c.i;
        fin(c, L('Je connais personne, tout brille, et il y a trois fourchettes. J’adore.', 'I know nobody, everything shines, and there are three forks. I love it.', 'Não conheço ninguém, tudo brilha e tem três garfos. Adorei.', 'Ich kenne niemanden, alles glänzt, und es gibt drei Gabeln. Ich liebe es.'), [lierAmi(c.i, 12), coter(6)], ou);
    }
    function avouer(vrai) {
        const c = encours(), e = E(); if (!c || c.etat !== 1) return; e.eux++; N.lier(c.q, 10); p().buzz += 5;
        const fx = [coter(10), '🔥+5']; if (vrai) fx.unshift(lierAmi(c.i, -5)); else c.excuse = 1;
        const ou = () => gala(true); ou.id = 'star0'; fin(c, L(...SOIRS[c.k][4]), fx, ou);
    }
    // La grande dispute : eux, nous, ou tout le monde à la même table
    function dispute(k) {
        const e = E(), l = proches(); if (e.dispute !== 1) return;
        if (k === 0) { e.cote = borne(e.cote - 20); l.forEach(i => lierAmi(i, 14)); Monde.faire({ b: { moral: 25, social: 25 } }); e.mot = L('Ils ont dit « on t’attendait ». Puis ils t’ont fait faire la vaisselle.', 'They said “we were waiting for you”. Then they made you do the dishes.', 'Eles disseram “a gente te esperava”. Depois te fizeram lavar a louça.', 'Sie sagten „wir haben gewartet“. Dann musstest du abwaschen.'); }
        else if (k === 1) { l.forEach((i, n) => { lierAmi(i, -10); if (n < 2) { amis()[i].fache = 1; amis()[i].semaine = jour(); } }); coter(15); p().buzz += 12; e.mot = L('Tout le monde applaudit. Ton téléphone, lui, ne sonne plus beaucoup.', 'Everyone applauds. Your phone, though, does not ring much any more.', 'Todos aplaudem. Já o seu telefone quase não toca mais.', 'Alle applaudieren. Nur dein Handy klingelt kaum noch.'); }
        else {
            if (amitie() < 40) return notify(`👥 ${Math.round(amitie())}/40`); if (!Monde.faire({ prix: R.grandeFete, e: 15, b: { moral: 30, social: 30 } })) return;
            l.forEach(i => { lierAmi(i, 10); amis()[i].jaloux = 0; }); coter(10); p().buzz += 15; e.uni = 1; triggerConfetti();
            e.mot = L('Une star fait la vaisselle avec ta voisine. Tes deux mondes n’en font plus qu’un.', 'A star is doing the dishes with your neighbour. Your two worlds are now one.', 'Uma estrela lava a louça com sua vizinha. Seus dois mundos viraram um só.', 'Ein Star wäscht mit deiner Nachbarin ab. Deine zwei Welten sind jetzt eine.');
            Buzz.poster('m:potins', X.now() + 2, F(['{moi} a mis les stars et les copains à la même table. Il ne reste plus de riz.', '{moi} sat the stars and the old friends at one table. There is no rice left.', '{moi} juntou estrelas e amigos na mesma mesa. Acabou o arroz.', '{moi} hat Stars und alte Freunde an einen Tisch gesetzt. Der Reis ist alle.']), { sujet: 'moi', cible: Math.round(600 + p().fans * .12) });
        }
        e.dispute = 2; e.eux = 0; updateUI(); X.badge(); sauver(); X.va('showbiz');
    }

    // ───────── LA PAGE DU TÉLÉPHONE ─────────
    const bt = (f, t, off) => `<button onclick="Showbiz.${f}" ${off ? 'disabled' : ''}>${t}</button>`;
    const ouvert = () => p().fans >= R.fansGala || E().cote >= R.coteGala;
    X.ECRANS.showbiz = () => {
        const e = E(), c = encours(), am = amitie(), k = niveau(e.cote), part = Math.round(am + e.cote ? am / (am + e.cote) * 100 : 50), s = c && SOIRS[c.k];
        const dit = (q, t) => `<p class="b-dit">${X.tete(q)}<span><b>${proteger(X.nom(q))}</b><br>${L(...t)}</span></p>`;
        let carte = '';
        if (e.dispute === 1) carte = `<div class="b-bloc s-carte"><p class="b-fin">⚡ ${L('La grande dispute', 'The big argument', 'A grande briga', 'Der große Streit')}</p>${proches().slice(0, 2).map((i, n) => dit('g' + i, [['On te voit plus dans les magazines que dans la rue.', 'We see you in magazines more than in the street.', 'A gente te vê mais nas revistas do que na rua.', 'Wir sehen dich öfter in Zeitschriften als auf der Straße.'], ['Alors, c’est eux ou c’est nous ?', 'So, is it them or us?', 'E aí, são eles ou nós?', 'Also, die oder wir?']][n])).join('')}
            <div class="b-choix">${bt('dispute(0)', `👥 ${L('Mes amis d’abord', 'My friends first', 'Meus amigos primeiro', 'Meine Freunde zuerst')}`)}${bt('dispute(1)', `✨ ${L('Le showbiz, c’est ma vie', 'Showbiz is my life', 'O showbiz é minha vida', 'Showbiz ist mein Leben')}`)}${bt('dispute(2)', `🤝 ${L('Tous à la même table', 'Everyone at one table', 'Todos na mesma mesa', 'Alle an einen Tisch')} · ${Monde.prix(R.grandeFete)} · 👥 ${Math.round(am)}/40`)}</div></div>`;
        else if (c) carte = `<div class="b-bloc s-carte"><p class="b-fin">${s[0]} ${L('Le même soir…', 'On the same night…', 'Na mesma noite…', 'Am selben Abend…')}</p>${dit('g' + c.i, s[1])}${dit(c.q, s[2])}${c.etat === 0
            ? `<div class="b-choix">${bt('choisir(0)', `👥 ${F(['Aller voir {a}', 'Go to {a}', 'Ir ver {a}', 'Zu {a} gehen'], { a: amis()[c.i].n })}`)}${bt('choisir(1)', `✨ ${F(['Suivre {b}', 'Go with {b}', 'Ir com {b}', 'Mit {b} gehen'], { b: X.nom(c.q) })}`)}${bt('choisir(2)', `🏃 ${L('Tenter les deux', 'Try both', 'Tentar as duas', 'Beides versuchen')} · ${Math.round(chances(c) * 100)} % · −20⚡`)}${bt('choisir(3)', `💛 ${F(['Emmener {a} au gala', 'Bring {a} to the gala', 'Levar {a} ao gala', '{a} zur Gala mitnehmen'], { a: amis()[c.i].n })} · ${peutInviter(c) ? Monde.prix(R.tenueAmi) : '👥35 ✨15'}`, !peutInviter(c))}</div>`
            : `<p class="b-amb"><small>${F(['Que dis-tu à {a} ?', 'What do you tell {a}?', 'O que você diz para {a}?', 'Was sagst du {a}?'], { a: amis()[c.i].n })}</small></p><div class="b-choix">${bt('avouer(1)', `🙏 ${L('La vérité', 'The truth', 'A verdade', 'Die Wahrheit')}`)}${bt('avouer(0)', `🤒 ${L('« J’ai 40 de fièvre »', '“I have a fever”', '“Estou com febre”', '„Ich hab Fieber“')}`)}</div>`}</div>`;
        else if (e.ch && e.ch.fin) carte = `<div class="b-bloc s-carte"><p class="b-fin">${SOIRS[e.ch.k][0]}</p><p>${e.ch.fin}</p></div>`;
        else if (e.mot) carte = `<div class="b-bloc s-carte"><p>${e.mot}</p></div>`;
        else carte = `<p class="t-rien">${L('Soirée libre. Profites-en !', 'A free evening. Enjoy it!', 'Noite livre. Aproveita!', 'Ein freier Abend. Genieß ihn!')}</p>`;
        X.ecran('✨ Showbiz', `<div class="s-tete"><i>${NIVEAUX[k][1]}</i><b>${L(...NIVEAUX[k][2])}</b><small>✨ ${Math.round(e.cote)}/100${NIVEAUX[k + 1] ? ` · ${NIVEAUX[k + 1][1]} ${NIVEAUX[k + 1][0]}` : ''}</small></div>
            <div class="b-duel"><i style="width:${part}%"></i><b>👥 ${Math.round(am)}</b><b>${Math.round(e.cote)} ✨</b></div>${carte}
            <div class="b-choix" style="padding:10px 0">${bt('gala()', ouvert() ? `🥂 ${L('Aller à la soirée VIP', 'Go to the VIP party', 'Ir à festa VIP', 'Zur VIP-Party gehen')}` : `🔒 ${L('Soirée VIP', 'VIP party', 'Festa VIP', 'VIP-Party')} · ⭐ ${R.fansGala}`, !ouvert())}</div>`);
    };

    // ───────── LA SOIRÉE VIP ─────────
    function gala(force) {
        if (!force && !ouvert()) return notify(`🔒 ${L('Soirée VIP', 'VIP party', 'Festa VIP', 'VIP-Party')} · ⭐ ${R.fansGala}`);
        X.fermer(); E().dernierGala = jour(); Monde.aller('gala');
    }
    const vedettes = () => { const l = N.parRang(), j = jour() * 5, c = S().sb && S().sb.ch, q = c && c.j === jour() && c.etat === 2 ? [c.q] : []; for (let k = 0; q.length < 3; k++) { const x = l[(j + k * 4 + k) % l.length]; if (!q.includes(x)) q.push(x); } return q; };
    Decor.decors.gala = (g, e, O) => {
        const T3 = O.THREE; O.piece(g, 15, 8.4, 4.8, '#4A1533', '#2A1622');
        const tapis = O.sol(g, '#C21F2B', 13, .012, 1.9); tapis.position.set(0, .012, .6);
        const or = new T3.MeshStandardMaterial({ color: '#E8B530', metalness: .75, roughness: .3 }), lueur = new T3.MeshBasicMaterial({ color: '#FFF0C2' });
        [-6.4, -3.1, 3.1, 6.4].forEach(x => { const c = new T3.Mesh(new T3.CylinderGeometry(.2, .24, 4.8, 12), new T3.MeshStandardMaterial({ color: '#F2E6D8', roughness: .6 })); c.position.set(x, 2.4, -3.9); g.add(c); [.12, 4.6].forEach(y => { const b = new T3.Mesh(new T3.CylinderGeometry(.33, .33, .22, 12), or); b.position.set(x, y, -3.9); g.add(b); }); });
        // Deux lustres et le cordon doré
        [-3.4, 3.4].forEach(x => { const a = new T3.Mesh(new T3.TorusGeometry(.62, .05, 8, 24), or); a.rotation.x = Math.PI / 2; a.position.set(x, 3.7, -1); g.add(a); for (let i = 0; i < 10; i++) { const b = new T3.Mesh(new T3.SphereGeometry(.075, 8, 6), lueur); b.position.set(x + Math.cos(i * .628) * .62, 3.8, -1 + Math.sin(i * .628) * .62); g.add(b); } });
        for (let x = -6; x <= 6; x += 2) { const q = new T3.Mesh(new T3.CylinderGeometry(.035, .05, .9, 8), or); q.position.set(x, .45, -.75); g.add(q); }
        O.enseigne(g, 'STARLIFE GALA', '#10242B', 0, 3.5, -4.05, 5.4);
        return O.dedans(15, { dist: 8.4, haut: 3, angle: 5, pan: 7, suit: .9 }, { limites: [-6.6, 6.6, -.4, 2.6], ciel: '#2A0F20', soleil: 1.7, lumieres: [['#FFD98A', 15, -3.4, 3.2, -.6], ['#FFD98A', 15, 3.4, 3.2, -.6], ['#FF7BB0', 9, 0, 3, -2.8]], objets: [
            ['piano', { h: 1.3, x: 0, z: -2.7, act: 'galapiano', ic: '🎹', vx: 0, vz: -.2 }], ['meubles/table_medium_long', { k: O.M, x: 4.9, z: -2.7, act: 'buffet', ic: '🍢', vx: 4.9, vz: -.2 }], ['gateau', { h: .55, x: 4.5, y: .66, z: -2.7 }], ['donut', { l: .3, x: 5.3, y: .66, z: -2.6 }], ['sushi', { l: .35, x: 5.7, y: .66, z: -2.8 }], ['soda', { h: .22, x: 3.9, y: .66, z: -2.6 }],
            ['camera', { h: 1.4, x: -5.3, z: 2.3, ry: 150 }], ['projecteur', { h: 1.8, x: -6.4, z: -1, ry: 60 }], ['projecteur', { h: 1.8, x: -2.9, z: -2.7, ry: -10 }], ['ville/base', { k: .02, x: -4.6, y: -.02, z: .6, act: 'poser', ic: '📸', haut: 2, vx: -4.6, vz: .6 }], ['trophee', { h: .9, x: 2, z: -3.2 }],
            ['plante', { h: 1.5, x: -6.7, z: -3.2 }], ['plante', { h: 1.5, x: 6.8, z: -3.2 }], ['canape', { l: 1.9, x: 6.7, z: 1.4, ry: -90, act: 'repos', ic: '🛋️' }], ['limousine', { h: 1.4, x: -11, z: -1 }], ['portemanteau', { h: 1.8, x: -6.9, z: 1.6, act: 'sortie', ic: '🚪' }]] });
    };
    // Les invités, derrière le cordon ; les photographes devant le tapis
    const foule = l => { for (let i = 0; i < 13; i++) l.push({ x: -5.9 + i * .98 + Math.random() * .3, z: -1.35 - i % 3 * .42, ry: (Math.random() - .5) * .7, mode: i % 4 ? 'fixe' : 'danse', clip: i % 3 ? 'applaudit' : 'repos' }); };
    const HUMEURS = [ // Ce que la star attend de toi : [bonne réponse, sa phrase]
        [0, ['On me dit toujours que je suis génial. Toi, tu en penses quoi ? Au hasard.', 'People always say I am brilliant. What do you think? Just wondering.', 'Sempre dizem que sou genial. E você, o que acha? Só perguntando.', 'Alle sagen, ich sei großartig. Und du? Nur so gefragt.']], [0, ['Trois heures de coiffure. Dis quelque chose, vite.', 'Three hours of hairdressing. Say something, quick.', 'Três horas de cabeleireiro. Diga alguma coisa, rápido.', 'Drei Stunden beim Friseur. Sag was, schnell.']],
        [1, ['Ce gala est plus long qu’un lundi. Réveille-moi.', 'This gala is longer than a Monday. Wake me up.', 'Este gala é mais longo que uma segunda-feira. Me acorda.', 'Diese Gala ist länger als ein Montag. Weck mich auf.']], [1, ['Personne n’ose rire ici. Les costumes sont trop serrés.', 'Nobody dares to laugh here. The suits are too tight.', 'Ninguém ousa rir aqui. Os ternos estão apertados.', 'Hier traut sich keiner zu lachen. Die Anzüge sind zu eng.']],
        [2, ['Je cherche une idée pour mon prochain morceau. Tu as une oreille ?', 'I need an idea for my next track. Got a good ear?', 'Procuro uma ideia para minha próxima música. Tem bom ouvido?', 'Ich such eine Idee für meinen nächsten Song. Hast du ein gutes Ohr?']], [2, ['Le pianiste joue bien, mais il manque un truc. Quoi ?', 'The pianist is good, but something is missing. What?', 'O pianista toca bem, mas falta algo. O quê?', 'Der Pianist ist gut, aber etwas fehlt. Was?']]
    ];
    function gens(lieu, l) { if (lieu === 'gala') vedettes().forEach((q, k) => l.push({ id: 'star' + k, spec: N.spec(q), x: [-2, 1.6, 4.4][k], z: [.3, .1, .5][k], ry: [20, -10, -25][k], act: 'vedette', ic: '👑' })); }
    const fait = k => E().faits[k], noter = k => { E().faits[k] = 1; E().dernierGala = jour(); sauver(); };
    Object.assign(Monde.TOUCHE, {
        sortie: () => Monde.aller('ville'),
        poser: r => Monde.roue(r, [{ ic: '📸', nom: L('Prendre la pose', 'Strike a pose', 'Fazer pose', 'Posieren'), c: fait('pose') ? '☀️' : '−6⚡', off: fait('pose'), fn: Monde.seul(async () => {
            await Stage3D.marcher(r.x, r.z, .2); const n = niveau(E().cote), f = Math.round(15 + p().fans * .004); if (!Monde.faire({ e: 6, buzz: 4 + n, fans: f, b: { moral: 8 } })) return; noter('pose');
            const cachet = convertPrice(5000 * (n + 1)); p().cash += cachet; updateUI(); const m = Stage3D.moi(); m.angle = 0; Stage3D.geste(m, 'selfie', 3); for (let i = 0; i < 4; i++) { Monde.bulle(m, '📸', 500); await attendre(650); }
            Monde.flotte(m, `${coter(3)} ⭐+${f}`); Buzz.presse('soiree', 'Starlife Gala');
        }) }]),
        vedette: r => { const k = +r.qui.slice(4), q = vedettes()[k], a = S().avec, ami = a >= 0 && amis()[a]; Monde.roue(r, [
            { ic: '💬', nom: L('Discuter', 'Chat', 'Papo', 'Reden'), c: fait('v' + k) ? '☀️' : '−4⚡', off: fait('v' + k), fn: Monde.seul(async () => {
                if (!X.depenser(4)) return; const act = await Monde.approcher(r.qui); if (!act) return; const H = HUMEURS[(jour() * 3 + k * 2 + q.length) % HUMEURS.length]; Stage3D.jouer(act, 'parle', 1.6);
                const rep = await new Promise(ok => { Monde.feuille('👑', proteger(X.nom(q)), [], `<p class="histoire">${L(...H[1])}</p><div class="b-choix">${[['💐', L('Faire un compliment', 'Pay a compliment', 'Fazer um elogio', 'Ein Kompliment machen')], ['😂', L('Lancer une blague', 'Crack a joke', 'Contar uma piada', 'Einen Witz machen')], ['🎵', L('Parler musique', 'Talk music', 'Falar de música', 'Über Musik reden')]].map(([ic, t], i) => `<button data-k="${i}">${ic} ${t}</button>`).join('')}</div>`);
                    const f = document.getElementById('feuille'), fini = v => { m.disconnect(); ok(v); }, m = new MutationObserver(() => { if (!f.classList.contains('show')) setTimeout(() => fini(-1), 50); }); f.querySelectorAll('.b-choix button').forEach(b => { b.onclick = () => fini(+b.dataset.k); }); m.observe(f, { attributes: true, attributeFilter: ['class'] }); });
                Monde.fermer(); if (rep < 0) return Monde.lacher(act); noter('v' + k); const bon = rep === H[0]; N.lier(q, bon ? 12 : 3); Monde.faire({ b: { social: 10, inspi: bon ? 8 : 0 } });
                Monde.bulle(act, `<span class="dit">${bon ? L('Toi, je te garde. Assieds-toi à ma table.', 'You, I am keeping. Sit at my table.', 'Você eu quero por perto. Sente na minha mesa.', 'Dich behalte ich. Setz dich an meinen Tisch.') : L('Hmm. Intéressant. Oh, regarde, un petit four.', 'Hmm. Interesting. Oh look, a tiny snack.', 'Hmm. Interessante. Olha só, um salgadinho.', 'Hm. Interessant. Oh, schau, ein Häppchen.')}</span>`, 3200); Stage3D.jouer(act, bon ? 'fete' : 'parle', 1.6); Monde.flotte(act, coter(bon ? 5 : 1)); await attendre(2900); Monde.lacher(act);
            }) },
            ...(ami ? [{ ic: '💛', nom: F(['Présenter {a}', 'Introduce {a}', 'Apresentar {a}', '{a} vorstellen'], { a: ami.n }), c: fait('ami') ? '☀️' : '−4⚡', off: fait('ami'), fn: Monde.seul(async () => {
                if (!X.depenser(4)) return; const act = await Monde.approcher(r.qui); noter('ami'); const m = Stage3D.acteur('g' + a) || Stage3D.moi(); Monde.bulle(m, '😳', 1300); await attendre(1300);
                Monde.bulle(act, `<span class="dit">${L('Enfin quelqu’un de normal ! Raconte-moi ta journée.', 'Finally, somebody normal! Tell me about your day.', 'Enfim alguém normal! Me conta do seu dia.', 'Endlich jemand Normales! Erzähl mir von deinem Tag.')}</span>`, 3000); await attendre(2800); Monde.flotte(m, `${lierAmi(a, 10)} ${coter(2)}`); sauver(); Monde.lacher(act);
            }) }] : []),
            { ic: '📱', nom: proteger(X.nom(q)), fn: () => X.ouvrir('profil', q) }]); },
        buffet: r => Monde.roue(r, [{ ic: '🍢', nom: L('Petits fours', 'Tiny snacks', 'Salgadinhos', 'Häppchen'), c: fait('buffet') ? '☀️' : '🍽️ +30', off: fait('buffet'), fn: Monde.seul(async () => { await Stage3D.marcher(r.x, r.z, .2); noter('buffet'); Monde.faire({ b: { faim: 30, moral: 5 } }); for (const i of ['🍢', '🍣', '🍰']) { Monde.bulle(Stage3D.moi(), i, 700); await attendre(750); } }) }]),
        galapiano: r => Monde.roue(r, [{ ic: '🎹', nom: L('Jouer pour les stars', 'Play for the stars', 'Tocar para as estrelas', 'Für die Stars spielen'), c: fait('piano') ? '☀️' : '−12⚡', off: fait('piano'), fn: Monde.seul(async () => {
            await Stage3D.marcher(r.x, r.z, .2); const f = Math.round(20 + p().fans * .005); if (!Monde.faire({ e: 12, buzz: 6, fans: f, talent: 'scene', b: { inspi: 14, moral: 12 } })) return; noter('piano'); const m = Stage3D.moi(); m.angle = 0; Stage3D.geste(m, 'micro', 4); Foule.ambiance(5, 12); await attendre(4000); triggerConfetti(); Monde.flotte(m, `${coter(5)} ⭐+${f}`);
        }) }])
    });
    window.Showbiz = { matin, tic, enAttente, choisir, avouer, dispute, gala, gens, foule, ouvert, etat: E };
})();
