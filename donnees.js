/**
 * STARLIFE — Données du jeu (pays, genres, profils, textes)
 *
 * Tous les noms d'artistes, de marques et de labels sont fictifs.
 * Contenu familial : pas d'alcool, de drogue, de paris, de violence ni d'insultes.
 *
 * Un texte = un tableau [français, anglais, portugais, allemand].
 * Tous les prix sont en F CFA : le jeu les convertit dans la monnaie du pays.
 */
(function () {
    'use strict';

    const LANGS = ['fr', 'en', 'pt', 'de'];
    let li = 0;
    const T = a => !Array.isArray(a) ? a : li < 0 ? window.Langues.traduire(a) : (a[li] || a[0]);
    window.reglerLangue = c => { li = LANGS.indexOf(c); };
    window.T = T;
    window.LANG = 'fr';

    // ═════════════════════════════════════════
    // PAYS
    // genres : [id, nom, famille] du plus écouté au moins écouté dans le pays
    // familles : rap · pop · love · dance · roots · rock
    // ═════════════════════════════════════════
    const PAYS = [
        {
            id: 'ci', flag: '🇨🇮', name: "Côte d'Ivoire", city: 'Abidjan', lang: 'fr', color: '#F77F00',
            currency: { symbol: 'F', code: 'XOF', locale: 'fr-FR', rate: 1 },
            genres: [['rap_nouchi', 'Rap ivoire', 'rap'], ['ambiance', 'Coupé-décalé', 'dance'], ['zouglou', 'Zouglou', 'roots'], ['drill', 'Drill ivoire', 'rap'], ['afrobeat', 'Afrobeat', 'dance'], ['afro_love', 'Afro love', 'love']],
            spot: 'la gare de Yopougon', job: "vendeur d'alloco", food: 'garba',
            venues: ['Espace du quartier', 'Allocodrome de Cocody', 'Palais de la Culture', "Parc des Expositions", "Stade d'Ebimpé"],
            rivaux: ['Zara Tempo', 'Le Petit Koro', 'DJ Akwaba', 'Mamie Flow', 'Kouamé Lumière', 'Reine Baoulé'], prenoms: ['Aya', 'Kader', 'Mariam', 'Yao']
        },
        {
            id: 'fr', flag: '🇫🇷', name: 'France', city: 'Paris', lang: 'fr', color: '#1B4FA8',
            currency: { symbol: '€', code: 'EUR', locale: 'fr-FR', rate: 0.00152 },
            genres: [['rap_fr', 'Rap français', 'rap'], ['pop_urbaine', 'Pop urbaine', 'pop'], ['variete', 'Variété française', 'love'], ['electro', 'Électro', 'dance'], ['rnb_fr', 'R&B', 'love'], ['rock_fr', 'Rock', 'rock']],
            spot: 'les quais de Seine', job: 'serveur en crêperie', food: 'croque-monsieur',
            venues: ['Café-concert de Belleville', 'MJC du quartier', 'La Cigale', "L'Olympia", 'Stade de France'],
            rivaux: ['Léo Minuit', 'Capucine V.', 'Le Grand Bleu', 'Nora Soleil', 'Trio Mistral', 'Maxence Or'], prenoms: ['Camille', 'Sacha', 'Inès', 'Lucas']
        },
        {
            id: 'us', flag: '🇺🇸', name: 'United States', city: 'New York', lang: 'en', color: '#B22234',
            currency: { symbol: '$', code: 'USD', locale: 'en-US', rate: 0.00165 },
            genres: [['hiphop', 'Hip-hop', 'rap'], ['pop_us', 'Pop', 'pop'], ['country', 'Country', 'roots'], ['rnb_us', 'R&B / Soul', 'love'], ['rock_us', 'Rock', 'rock'], ['edm', 'Dance / EDM', 'dance']],
            spot: 'the subway station', job: 'diner server', food: 'bagels',
            venues: ['Open Mic Café', 'Brooklyn Block Party', 'Harlem Theater', 'Riverside Arena', 'Big Apple Stadium'],
            rivaux: ['Skyler Bloom', 'Junior Sunset', 'Velvet Joy', 'Dakota Miles', 'The Lanterns', 'Queen Aurora'], prenoms: ['Taylor', 'Jordan', 'Riley', 'Morgan']
        },
        {
            id: 'uk', flag: '🇬🇧', name: 'United Kingdom', city: 'London', lang: 'en', color: '#012169',
            currency: { symbol: '£', code: 'GBP', locale: 'en-GB', rate: 0.0013 },
            genres: [['pop_uk', 'Pop', 'pop'], ['uk_rap', 'UK rap', 'rap'], ['britpop', 'Britpop / Rock', 'rock'], ['grime', 'Grime', 'rap'], ['house_uk', 'House / Garage', 'dance'], ['afroswing', 'Afroswing', 'love']],
            spot: 'Covent Garden', job: 'tea room server', food: 'fish and chips',
            venues: ['The Corner Café', 'Camden Community Hall', 'Brixton Theatre', 'Thames Arena', 'London Stadium'],
            rivaux: ['Poppy Lane', 'Teddy Rainfall', 'The Umbrellas', 'Miss Marigold', 'Big Ben Junior', 'Olive & Finch'], prenoms: ['Alex', 'Charlie', 'Robin', 'Jamie']
        },
        {
            id: 'br', flag: '🇧🇷', name: 'Brasil', city: 'Rio de Janeiro', lang: 'pt', color: '#009C3B',
            currency: { symbol: 'R$', code: 'BRL', locale: 'pt-BR', rate: 0.0093 },
            genres: [['sertanejo', 'Sertanejo', 'roots'], ['funk_br', 'Funk', 'dance'], ['pagode', 'Samba / Pagode', 'roots'], ['pop_br', 'Pop', 'pop'], ['rap_br', 'Rap', 'rap'], ['mpb', 'MPB', 'love']],
            spot: 'o calçadão', job: 'vendedor de açaí', food: 'pão de queijo',
            venues: ['Praça do Bairro', 'Centro Cultural', 'Teatro da Lapa', 'Arena Carioca', 'Estádio do Rio'],
            rivaux: ['Tico Alegria', 'Luana Brisa', 'Os Vaga-lumes', 'MC Girassol', 'Dona Melodia', 'Rei do Verão'], prenoms: ['Ariel', 'Dani', 'Rafa', 'Bia']
        },
        {
            id: 'ng', flag: '🇳🇬', name: 'Nigeria', city: 'Lagos', lang: 'en', color: '#008751',
            currency: { symbol: '₦', code: 'NGN', locale: 'en-NG', rate: 2.5 },
            genres: [['afrobeats', 'Afrobeats', 'dance'], ['street_pop', 'Street-pop', 'pop'], ['amapiano', 'Amapiano', 'dance'], ['highlife', 'Highlife', 'roots'], ['alte', 'Alté / R&B', 'love'], ['naija_rap', 'Naija rap', 'rap']],
            spot: 'Balogun Market', job: 'suya stand helper', food: 'jollof rice',
            venues: ['Neighbourhood Hall', 'Yaba Garden', 'Island Theatre', 'Eko Convention Arena', 'Lagos National Stadium'],
            rivaux: ['Sunny Ade-Bayo Jr', 'Tiwa Moon', 'Captain Jollof', 'Lady Harmattan', 'Golden Tunde', 'Mama Rhythm'], prenoms: ['Tobi', 'Ife', 'Dami', 'Chidi']
        },
        {
            id: 'de', flag: '🇩🇪', name: 'Deutschland', city: 'Berlin', lang: 'de', color: '#C8102E',
            currency: { symbol: '€', code: 'EUR', locale: 'de-DE', rate: 0.00152 },
            genres: [['deutschrap', 'Deutschrap', 'rap'], ['pop_de', 'Deutschpop', 'pop'], ['schlager', 'Schlager', 'love'], ['techno', 'Techno', 'dance'], ['rock_de', 'Rock', 'rock'], ['volksmusik', 'Folk', 'roots']],
            spot: 'Alexanderplatz', job: 'Aushilfe in der Bäckerei', food: 'Brezeln',
            venues: ['Kiezcafé', 'Kulturhaus', 'Theater am Ufer', 'Spree Arena', 'Hauptstadtstadion'],
            rivaux: ['Lotte Funkel', 'Der kleine Bär', 'Mila Mondschein', 'Klaus Konfetti', 'Die Laternen', 'Kaiserin Klang'], prenoms: ['Kim', 'Toni', 'Luca', 'Mika']
        },
        // ── ASIE ──
        {
            id: 'jp', flag: '🇯🇵', name: 'Japon', city: 'Tokyo', lang: 'fr', color: '#BC002D',
            currency: { symbol: '¥', code: 'JPY', locale: 'fr-FR', rate: 0.25 },
            genres: [['jpop', 'J-Pop', 'pop'], ['anisong', 'Rock & génériques anime', 'rock'], ['idol', 'Idol', 'dance'], ['city_pop', 'City pop', 'love'], ['jrap', 'Rap japonais', 'rap'], ['enka', 'Enka', 'roots']],
            spot: 'le carrefour de Shibuya', job: 'caissier en konbini', food: 'ramen',
            venues: ['Live house de Shimokitazawa', 'Salle de Shinjuku', 'Hall de Shibuya', 'Budokan', 'Tokyo Dome'],
            rivaux: ['Hoshi Mirai', 'Yuzu Parade', 'Ren Tsukimi', 'Les Kitsune', 'Sakura Volt', 'Maestro Kaze'], prenoms: ['Haru', 'Aoi', 'Ren', 'Yuki']
        },
        {
            id: 'kr', flag: '🇰🇷', name: 'Corée du Sud', city: 'Séoul', lang: 'fr', color: '#0047A0',
            currency: { symbol: '₩', code: 'KRW', locale: 'fr-FR', rate: 2.4 },
            genres: [['kpop', 'K-Pop', 'dance'], ['k_ballad', 'Ballade coréenne', 'love'], ['k_hiphop', 'K-Hip-hop', 'rap'], ['k_rnb', 'K-R&B', 'love'], ['k_indie', 'K-Indie / Rock', 'rock'], ['trot', 'Trot', 'roots']],
            spot: 'la rue piétonne de Hongdae', job: 'serveur en café', food: 'tteokbokki',
            venues: ['Scène de rue de Hongdae', 'Salle de Mapo', 'Blue Hall', 'Olympic Hall', 'Stade de Séoul'],
            rivaux: ['Luna Bloom', 'Team Nova9', 'Jun Arirang', 'Miso', 'Han River Boys', 'Impératrice Dal'], prenoms: ['Ji-woo', 'Min', 'Seo-yeon', 'Hyun']
        },
        {
            id: 'cn', flag: '🇨🇳', name: 'Chine', city: 'Shanghai', lang: 'fr', color: '#DE2910',
            currency: { symbol: '¥', code: 'CNY', locale: 'fr-FR', rate: 0.0118 },
            genres: [['mandopop', 'Mandopop', 'pop'], ['c_ballad', 'Ballade', 'love'], ['gufeng', 'Gufeng (style ancien)', 'roots'], ['c_rap', 'Rap chinois', 'rap'], ['c_electro', 'Électro', 'dance'], ['c_rock', 'Rock', 'rock']],
            spot: 'la promenade du Bund', job: 'aide en maison de thé', food: 'xiaolongbao',
            venues: ['Maison de thé musicale', 'Salle de Xintiandi', 'Grand Théâtre', 'Arena de Pudong', 'Stade de Shanghai'],
            rivaux: ['Xiao Lanterne', 'Mei Cascade', 'Le Dragon Jade', 'Duo Pivoine', 'Lin Horizon', 'Maître Bambou'], prenoms: ['Mei', 'Jun', 'Lan', 'Tao']
        },
        {
            id: 'in', flag: '🇮🇳', name: 'Inde', city: 'Mumbai', lang: 'fr', color: '#FF9933',
            currency: { symbol: '₹', code: 'INR', locale: 'fr-FR', rate: 0.14 },
            genres: [['bollywood', 'Musique de film', 'love'], ['punjabi', 'Punjabi pop', 'dance'], ['desi_rap', 'Desi hip-hop', 'rap'], ['indie_in', 'Indie pop', 'pop'], ['classique_in', 'Fusion classique', 'roots'], ['bhangra', 'Bhangra', 'dance']],
            spot: 'la promenade de Marine Drive', job: 'vendeur de chai', food: 'vada pav',
            venues: ['Café de Bandra', 'Auditorium du quartier', 'Théâtre de Mumbai', 'Dome de Worli', 'Stade de Mumbai'],
            rivaux: ['Raja Mélodie', 'Anika Star', 'Les Paons', 'DJ Masala', 'Priya Mousson', 'Maharaja Beat'], prenoms: ['Arjun', 'Diya', 'Kiran', 'Meera']
        },
        {
            id: 'th', flag: '🇹🇭', name: 'Thaïlande', city: 'Bangkok', lang: 'fr', color: '#2D2A4A',
            currency: { symbol: '฿', code: 'THB', locale: 'fr-FR', rate: 0.055 },
            genres: [['tpop', 'T-Pop', 'pop'], ['luk_thung', 'Luk thung', 'roots'], ['mor_lam', 'Mor lam', 'dance'], ['th_rap', 'Rap thaï', 'rap'], ['th_indie', 'Indie / Rock', 'rock'], ['th_love', 'Ballade', 'love']],
            spot: 'le marché flottant', job: 'aide sur un stand de rue', food: 'pad thaï',
            venues: ['Scène du marché de nuit', 'Salle de Siam', 'Théâtre royal', 'Impact Arena', 'Stade de Bangkok'],
            rivaux: ['Mali Jasmin', 'Tuk-Tuk Boys', 'Ploy Sirène', 'Lotus Doré', 'Nong Éclair', 'Khun Tempo'], prenoms: ['Mali', 'Nok', 'Ploy', 'Ton']
        },
        {
            id: 'id', flag: '🇮🇩', name: 'Indonésie', city: 'Jakarta', lang: 'fr', color: '#CE1126',
            currency: { symbol: 'Rp', code: 'IDR', locale: 'fr-FR', rate: 26 },
            genres: [['pop_indo', 'Pop indonésienne', 'pop'], ['dangdut', 'Dangdut', 'dance'], ['id_ballad', 'Ballade', 'love'], ['id_indie', 'Indie / Rock', 'rock'], ['id_rap', 'Hip-hop', 'rap'], ['gamelan', 'Fusion gamelan', 'roots']],
            spot: 'la place Fatahillah', job: 'serveur en warung', food: 'nasi goreng',
            venues: ['Warung musical', 'Centre culturel', 'Théâtre de Jakarta', 'Istora', 'Stade de Jakarta'],
            rivaux: ['Putri Hujan', 'Garuda Junior', 'Les Orchidées', 'Budi Ombak', 'Sari Bintang', 'Raja Gong'], prenoms: ['Putri', 'Budi', 'Sari', 'Dewa']
        }
    ];

    // ═════════════════════════════════════════
    // 6 PROFILS : 3 filles, 3 garçons
    // talent = compétence qui démarre plus haut
    // ═════════════════════════════════════════
    const PROFILS = [
        { id: 'boss-lady', sexe: 'f', img: 'boss-lady.jpg', talent: 'ecriture', name: ['La Battante', 'The Fighter', 'A Batalhadora', 'Die Kämpferin'], desc: ['Elle écrit tout elle-même.', 'She writes every word herself.', 'Escreve tudo sozinha.', 'Schreibt alles selbst.'] },
        { id: 'melodie', sexe: 'f', img: 'melodie.svg', talent: 'chant', name: ["La Voix d'or", 'Golden Voice', 'Voz de Ouro', 'Die Goldstimme'], desc: ['Une voix qui donne des frissons.', 'A voice that gives you chills.', 'Uma voz que arrepia.', 'Eine Stimme mit Gänsehaut.'] },
        { id: 'etoile', sexe: 'f', img: 'etoile.svg', talent: 'danse', name: ['La Danseuse', 'The Dancer', 'A Dançarina', 'Die Tänzerin'], desc: ['Elle vit pour le mouvement.', 'She lives to move.', 'Vive para dançar.', 'Lebt für die Bewegung.'] },
        { id: 'prodige', sexe: 'm', img: 'prodige.jpg', talent: 'ecriture', name: ['Le Prodige', 'The Prodigy', 'O Prodígio', 'Das Wunderkind'], desc: ['Il compose depuis ses 10 ans.', 'Composing since he was 10.', 'Compõe desde os 10 anos.', 'Komponiert seit er 10 ist.'] },
        { id: 'seducteur', sexe: 'm', img: 'seducteur.jpg', talent: 'chant', name: ['Le Charmeur', 'The Charmer', 'O Charmoso', 'Der Charmeur'], desc: ['Un sourire et tout le monde chante.', 'One smile and everyone sings.', 'Um sorriso e todos cantam.', 'Ein Lächeln und alle singen.'] },
        { id: 'nouchi', sexe: 'm', img: 'nouchi.jpg', talent: 'scene', name: ['Le Showman', 'The Showman', 'O Showman', 'Der Showman'], desc: ['Né pour faire lever les foules.', 'Born to lift a crowd.', 'Nasceu para o palco.', 'Für die Bühne geboren.'] }
    ];

    // ═════════════════════════════════════════
    // ACTIVITÉS — {spot}, {job}, {food}, {city} remplacés par le pays
    // [id, niveau, énergie, cash, buzz, fans, xp, couleur, titre, description]
    // ═════════════════════════════════════════
    const ACTIONS = [
        ['rest', 1, -25, 0, -3, 0, 5, 'pink', ['Se reposer', 'Take a break', 'Descansar', 'Ausruhen'], ["Rend 25 d'énergie, mais on parle un peu moins de toi.", 'Restores 25 energy, but people talk about you a little less.', 'Recupera 25 de energia, mas falam um pouco menos de você.', 'Gibt 25 Energie zurück, aber man spricht etwas weniger über dich.']],
        ['clash_cible', 1, 30, 0, 0, 0, 0, 'red', ['Battle amicale', 'Friendly battle', 'Batalha amigável', 'Freundschafts-Battle'], ['Défie un autre artiste sur scène. Le public vote !', 'Challenge another artist on stage. The crowd votes!', 'Desafie outro artista no palco. O público vota!', 'Fordere andere auf der Bühne heraus. Das Publikum entscheidet!']],
        ['n1_rue', 1, 20, 10000, 2, 20, 12, 'green', ['Jouer dans la rue', 'Busking', 'Tocar na rua', 'Straßenmusik'], ['Un petit concert improvisé : {spot}.', 'A pop-up gig at {spot}.', 'Um show improvisado: {spot}.', 'Ein spontanes Konzert: {spot}.']],
        ['gombo', 1, 25, 25000, 0, 0, 5, 'green', ['Petit boulot', 'Side job', 'Bico', 'Nebenjob'], ['Quelques heures comme {job} pour payer le studio.', 'A few hours as a {job} to pay for the studio.', 'Algumas horas como {job} para pagar o estúdio.', 'Ein paar Stunden: {job}. So bezahlst du das Studio.']],
        ['n1_tiktok', 1, 15, 0, 8, 25, 10, 'purple', ['Challenge vidéo', 'Video challenge', 'Desafio em vídeo', 'Video-Challenge'], ['Lance une petite danse que tout le monde peut refaire.', 'Start a little dance anyone can copy.', 'Crie uma dancinha fácil de repetir.', 'Starte einen Tanz, den alle nachmachen können.']],
        ['n1_openmic', 1, 20, 0, 5, 40, 18, 'purple', ['Scène ouverte', 'Open mic', 'Palco aberto', 'Offene Bühne'], ['Trois minutes pour convaincre une salle qui ne te connaît pas.', 'Three minutes to win over a room of strangers.', 'Três minutos para conquistar quem não te conhece.', 'Drei Minuten, um Fremde zu überzeugen.']],
        ['n2_live', 2, 25, 0, 8, 60, 12, 'purple', ['Live avec les fans', 'Live with fans', 'Live com os fãs', 'Live mit Fans'], ['Réponds aux questions et chante leurs demandes.', 'Answer questions and take requests.', 'Responda perguntas e cante os pedidos.', 'Beantworte Fragen und singe Wünsche.']],
        ['promo_playlist', 2, 20, -15000, 6, 120, 15, 'purple', ['Entrer dans une playlist', 'Get on a playlist', 'Entrar numa playlist', 'In eine Playlist kommen'], ['Une campagne pour toucher de nouveaux auditeurs.', 'A campaign to reach new listeners.', 'Uma campanha para novos ouvintes.', 'Eine Kampagne für neue Hörer.']],
        ['n2_ecole', 2, 30, 35000, 4, 80, 25, 'green', ['Atelier dans une école', 'School workshop', 'Oficina na escola', 'Workshop in der Schule'], ['Apprends à des enfants à écrire leur première chanson.', 'Help kids write their first song.', 'Ajude crianças a escrever a primeira música.', 'Hilf Kindern bei ihrem ersten Song.']],
        ['radio', 3, 30, -20000, 12, 200, 20, 'purple', ['Passage radio', 'Radio session', 'Sessão na rádio', 'Radio-Session'], ['Interview et chanson en direct le matin à {city}.', 'Interview and live song on the {city} morning show.', 'Entrevista e música ao vivo de manhã em {city}.', 'Interview und Live-Song am Morgen in {city}.']],
        ['n3_tv', 3, 40, 0, 25, 350, 40, 'purple', ['Émission télé', 'TV show', 'Programa de TV', 'TV-Show'], ['Le pays te découvre un samedi soir.', 'The country meets you on a Saturday night.', 'O país te conhece num sábado à noite.', 'Das Land lernt dich am Samstagabend kennen.']],
        ['n3_clip', 3, 25, 0, 0, 0, 0, 'purple', ['Tourner un clip', 'Shoot a music video', 'Gravar um clipe', 'Musikvideo drehen'], ['Décors, danseurs, lumière : ta chanson prend vie.', 'Sets, dancers, lights: your song comes alive.', 'Cenário, dança e luz: sua música ganha vida.', 'Kulissen, Tanz, Licht: dein Song wird lebendig.']],
        ['n3_caritatif', 3, 40, 0, 15, 500, 60, 'green', ['Concert solidaire', 'Charity concert', 'Show solidário', 'Benefizkonzert'], ['Tous les bénéfices vont à une association locale.', 'All proceeds go to a local charity.', 'Toda a renda vai para uma associação.', 'Alle Einnahmen gehen an einen Verein.']],
        ['n4_feat', 4, 70, -500000, 45, 3000, 110, 'purple', ['Duo international', 'International duet', 'Dueto internacional', 'Internationales Duett'], ["Une star d'un autre pays chante avec toi.", 'A star from abroad sings with you.', 'Uma estrela de fora canta com você.', 'Ein Star aus dem Ausland singt mit dir.']],
        ['n4_doc', 4, 45, 250000, 20, 2000, 80, 'purple', ['Documentaire sur ta vie', 'Documentary', 'Documentário', 'Doku über dich'], ["Une équipe te suit pendant une semaine, sans filtre.", 'A crew follows you for a week, no filter.', 'Uma equipe te acompanha por uma semana.', 'Ein Team begleitet dich eine Woche lang.']],
        ['n5_label', 5, 90, -2000000, 60, 8000, 300, 'green', ['Lancer de jeunes talents', 'Mentor new talent', 'Lançar novos talentos', 'Talente fördern'], ['Tu ouvres ta propre maison pour aider les débutants.', 'Open your own house to help beginners.', 'Abra sua casa para ajudar iniciantes.', 'Gründe ein Haus für junge Talente.']],
        ['n5_tournee', 5, 85, 1500000, 40, 10000, 250, 'green', ['Mini-tournée', 'Mini tour', 'Miniturnê', 'Mini-Tour'], ['Cinq villes, cinq soirs, un seul bus.', 'Five cities, five nights, one bus.', 'Cinco cidades, cinco noites, um ônibus.', 'Fünf Städte, fünf Abende, ein Bus.']]
    ];
    const COULEURS = { pink: 'bg-pink-grad', red: 'bg-danger text-white border-none', green: 'bg-green-grad', purple: 'bg-purple-grad' };

    // [id, prix, qMin, qMax, nom, description]
    const PRODS = [
        ['p1', 0, 15, 45, ['Maquette maison', 'Home demo', 'Demo caseira', 'Heim-Demo'], ['Faite dans ta chambre. Ça grésille un peu, mais il y a une idée.', 'Made in your bedroom. A bit fuzzy, but there is an idea.', 'Feita no quarto. Meio chiada, mas tem ideia.', 'Im Zimmer gemacht. Rauscht etwas, hat aber eine Idee.']],
        ['p2', 0, 10, 50, ["L'instru d'un ami", "A friend's beat", 'Base de um amigo', 'Beat von Freunden'], ['Imprévisible : le meilleur ou le pire.', 'Unpredictable: brilliant or not at all.', 'Imprevisível: ótima ou péssima.', 'Unberechenbar: genial oder gar nicht.']],
        ['p3', 10000, 30, 55, ['Licence simple', 'Basic licence', 'Licença simples', 'Einfache Lizenz'], ['Achetée en ligne, propre et efficace.', 'Bought online, clean and simple.', 'Comprada online, limpa e eficaz.', 'Online gekauft, sauber und solide.']],
        ['p4', 40000, 42, 68, ['Session avec musiciens', 'Session players', 'Sessão com músicos', 'Session-Musiker'], ['De vrais instruments, une vraie chaleur.', 'Real instruments, real warmth.', 'Instrumentos de verdade, calor de verdade.', 'Echte Instrumente, echte Wärme.']],
        ['p5', 100000, 58, 82, ['Arrangeur confirmé', 'Seasoned arranger', 'Arranjador experiente', 'Erfahrener Arrangeur'], ['Il sait où placer le refrain.', 'Knows exactly where the chorus goes.', 'Sabe onde colocar o refrão.', 'Weiß, wo der Refrain hingehört.']],
        ['p6', 200000, 68, 90, ['Grand studio', 'Big studio', 'Grande estúdio', 'Großes Studio'], ['Mixage soigné, son de radio.', 'Careful mix, radio-ready.', 'Mixagem caprichada, som de rádio.', 'Feiner Mix, radiotauglich.']],
        ['p7', 500000, 82, 98, ['Producteur de tubes', 'Hitmaker', 'Produtor de hits', 'Hitproduzent'], ['Chaque note a déjà fait danser quelqu\'un.', 'Every note has made someone dance.', 'Cada nota já fez alguém dançar.', 'Jede Note hat schon jemanden tanzen lassen.']],
        ['p8', 900000, 92, 100, ['Orchestre complet', 'Full orchestra', 'Orquestra completa', 'Ganzes Orchester'], ['Soixante musiciens rien que pour toi.', 'Sixty musicians, just for you.', 'Sessenta músicos só para você.', 'Sechzig Musiker, nur für dich.']]
    ];

    // [id, prix, type, bonus, icône, nom, description]
    const BOUTIQUE = [
        ['item_ringlight', 60000, 'fans_multiplier', .03, 'tele', ['Kit vidéo', 'Video kit', 'Kit de vídeo', 'Video-Set'], ['Lumière et trépied pour tes vidéos.', 'Light and tripod for your videos.', 'Luz e tripé para seus vídeos.', 'Licht und Stativ für Videos.']],
        ['item_mic', 200000, 'quality_boost', 3, 'micro', ['Bon micro', 'Good microphone', 'Bom microfone', 'Gutes Mikrofon'], ['Ta voix, enfin nette.', 'Your voice, finally clear.', 'Sua voz, enfim nítida.', 'Deine Stimme, endlich klar.']],
        ['item_velo', 250000, 'energy_max', 5, 'energie', ['Vélo', 'Bicycle', 'Bicicleta', 'Fahrrad'], ['Tu arrives au studio en pleine forme.', 'Arrive at the studio full of energy.', 'Chegue ao estúdio com energia.', 'Komm fit ins Studio.']],
        ['item_instrument', 400000, 'quality_boost', 4, 'son', ['Ton instrument', 'Your own instrument', 'Seu instrumento', 'Eigenes Instrument'], ['Compose à toute heure.', 'Compose at any hour.', 'Componha a qualquer hora.', 'Komponiere zu jeder Zeit.']],
        ['item_drip', 600000, 'fans_multiplier', .05, 'diamant', ['Garde-robe de scène', 'Stage wardrobe', 'Figurino de palco', 'Bühnengarderobe'], ['Un style que l\'on reconnaît de loin.', 'A look people spot from afar.', 'Um estilo que se vê de longe.', 'Ein Look, den man erkennt.']],
        ['item_camera', 900000, 'xp_multiplier', .05, 'tele', ['Caméra pro', 'Pro camera', 'Câmera pro', 'Profi-Kamera'], ['Garde la mémoire de chaque étape.', 'Keep a record of every step.', 'Registre cada etapa.', 'Halte jeden Schritt fest.']],
        ['item_coach', 1800000, 'xp_multiplier', .08, 'communication', ['Coach vocal', 'Vocal coach', 'Preparador vocal', 'Gesangscoach'], ['Tu apprends plus vite.', 'You learn faster.', 'Você aprende mais rápido.', 'Du lernst schneller.']],
        ['item_homestudio', 4000000, 'quality_boost', 6, 'son', ['Home studio', 'Home studio', 'Home studio', 'Home-Studio'], ['Enregistre sans sortir de chez toi.', 'Record without leaving home.', 'Grave sem sair de casa.', 'Nimm zu Hause auf.']],
        ['item_cm', 6000000, 'fans_multiplier', .1, 'communication', ['Équipe réseaux', 'Social media team', 'Equipe de redes', 'Social-Media-Team'], ['Ils parlent à tes fans chaque jour.', 'They talk to your fans every day.', 'Falam com seus fãs todo dia.', 'Sie sprechen täglich mit Fans.']],
        ['item_van', 12000000, 'energy_max', 10, 'ticket', ['Van de tournée', 'Tour van', 'Van de turnê', 'Tour-Van'], ['Dors entre deux villes.', 'Sleep between cities.', 'Durma entre cidades.', 'Schlaf zwischen den Städten.']],
        ['item_danseurs', 20000000, 'fans_multiplier', .12, 'festival', ['Troupe de danse', 'Dance crew', 'Corpo de dança', 'Tanzcrew'], ['Dix danseurs, une énergie folle.', 'Ten dancers, wild energy.', 'Dez dançarinos, muita energia.', 'Zehn Tänzer, volle Energie.']],
        ['item_studio_pro', 50000000, 'quality_boost', 10, 'cabine-dj', ['Studio privé', 'Private studio', 'Estúdio particular', 'Eigenes Studio'], ['Ouvert jour et nuit, à ton nom.', 'Open day and night, in your name.', 'Aberto dia e noite, no seu nome.', 'Tag und Nacht offen, dein Name.']],
        ['item_fondation', 200000000, 'fans_multiplier', .2, 'contrat', ['Fondation musicale', 'Music foundation', 'Fundação musical', 'Musikstiftung'], ['Des instruments gratuits pour les écoles.', 'Free instruments for schools.', 'Instrumentos grátis para escolas.', 'Kostenlose Instrumente für Schulen.']]
    ];

    // [fans requis, revenu/tour, nom, description]
    const PARTENAIRES = [
        [1500, 12000, ['Le resto du coin', 'The corner diner', 'O restaurante da esquina', 'Das Lokal um die Ecke'], ['Ils passent ta musique et te nourrissent : {food} à volonté.', 'They play your music and feed you all the {food} you want.', 'Tocam sua música e te dão {food} à vontade.', 'Sie spielen deine Musik, dafür gibt es {food} satt.']],
        [6000, 30000, ['Jus Pétillou', 'Fizzy Juice', 'Suco Alegria', 'Saft Sprudel'], ['Des jus de fruits locaux qui veulent ta bonne humeur.', 'Local fruit juice that wants your good mood.', 'Sucos locais que querem seu bom humor.', 'Lokale Säfte, die deine gute Laune wollen.']],
        [20000, 60000, ['Baskets Zigzag', 'Zigzag Sneakers', 'Tênis Zigzag', 'Zigzag-Sneaker'], ['Une paire à ton nom.', 'A pair with your name on it.', 'Um par com seu nome.', 'Ein Paar mit deinem Namen.']],
        [60000, 130000, ['Casques Onda', 'Onda Headphones', 'Fones Onda', 'Onda-Kopfhörer'], ["Tu deviens la voix de leur nouveau casque.", 'You become the voice of their new headphones.', 'Você é a voz do novo fone.', 'Du bist die Stimme ihres neuen Kopfhörers.']],
        [200000, 350000, ['Téléphones Nimbo', 'Nimbo Phones', 'Celulares Nimbo', 'Nimbo-Handys'], ['Ton visage sur les affiches de {city}.', 'Your face on posters across {city}.', 'Seu rosto nos cartazes: {city}.', 'Dein Gesicht auf Plakaten in {city}.']],
        [750000, 1000000, ['Club de sport Cométa', 'Cometa Sports Club', 'Clube Cometa', 'Sportclub Kometa'], ["Tu composes l'hymne du club.", "You write the club's anthem.", 'Você compõe o hino do clube.', 'Du schreibst die Vereinshymne.']],
        [2500000, 3000000, ['Chaîne Télé Soleil', 'Sunshine TV', 'TV Sol', 'Sonnen-TV'], ['Un rôle dans leur série familiale.', 'A part in their family series.', 'Um papel na série familiar.', 'Eine Rolle in ihrer Familienserie.']],
        [8000000, 8000000, ['Voitures Électra', 'Electra Cars', 'Carros Electra', 'Electra-Autos'], ['Une voiture électrique et une campagne mondiale.', 'An electric car and a global campaign.', 'Um carro elétrico e campanha mundial.', 'Ein E-Auto und eine weltweite Kampagne.']],
        [25000000, 20000000, ['Compagnie Grand Ciel', 'Big Sky Airlines', 'Companhia Céu Aberto', 'Airline Weiter Himmel'], ['Ton nom peint sur un avion.', 'Your name painted on a plane.', 'Seu nome pintado num avião.', 'Dein Name auf einem Flugzeug.']]
    ];

    const MAISONS = [
        // le dernier mot : ce que le label apporte (voir carriere.js)
        ['label_indie', 2, 400000, 250000, .10, ['Petit Phare Records', 'Little Lighthouse Records', 'Farolzinho Discos', 'Kleiner Leuchtturm Records'], ['Un label à taille humaine qui te laisse libre.', 'A small label that leaves you free.', 'Um selo pequeno que te deixa livre.', 'Ein kleines Label, das dir Freiheit lässt.'], 'libre'],
        ['label_piste', 3, 2000000, 700000, .13, ['Piste aux Étoiles', 'Dancefloor Records', 'Pista Discos', 'Tanzflur Records'], ['Ils savent faire parler de toi.', 'They know how to get people talking.', 'Eles sabem fazer falar de você.', 'Sie bringen dich ins Gespräch.'], 'promo'],
        ['label_babi', 4, 12000000, 2500000, .16, ['Maison Boréale', 'Boreal House', 'Casa Boreal', 'Haus Boreal'], ['La maison dont tout le monde parle au pays.', 'The label everyone in the country talks about.', 'A gravadora de que todos falam.', 'Das Label, über das alle reden.'], 'scene'],
        ['label_velours', 6, 60000000, 8000000, .20, ['Studio Velours', 'Velvet Studio', 'Estúdio Veludo', 'Studio Samt'], ['Les meilleurs micros du monde, et un canapé moelleux.', 'The best microphones in the world, and a soft sofa.', 'Os melhores microfones do mundo e um sofá macio.', 'Die besten Mikros der Welt und ein weiches Sofa.'], 'studio'],
        ['label_major', 8, 400000000, 40000000, .26, ['Planète Musique', 'Planet Music', 'Planeta Música', 'Planet Musik'], ['Le monde entier, mais ils gardent une grosse part.', 'The whole world, but they keep a big share.', 'O mundo inteiro, mas ficam com boa parte.', 'Die ganze Welt, aber sie behalten viel.'], 'monde'],
        ['label_comete', 11, 5000000000, 250000000, .30, ['Comète Internationale', 'Comet International', 'Cometa Internacional', 'Komet International'], ['Même les satellites passent leurs chansons.', 'Even satellites play their songs.', 'Até os satélites tocam as músicas deles.', 'Sogar Satelliten spielen ihre Songs.'], 'star']
    ];

    // Paliers de salles : [coût, fans, sons, niveau, places, billet, XP]
    const SALLES = [[60000, 300, 1, 1, 100, 1000, 50], [450000, 2500, 3, 2, 500, 2000, 150], [15000000, 15000, 6, 3, 4000, 5000, 500], [150000000, 100000, 10, 4, 20000, 10000, 2000], [600000000, 600000, 16, 6, 60000, 13000, 6000]];
    const MONDE = [
        [['Tournée africaine', 'African tour', 'Turnê africana', 'Afrika-Tour'], [900000000, 2000000, 20, 7, 80000, 14000, 9000]],
        [['Tournée asiatique', 'Asian tour', 'Turnê asiática', 'Asien-Tour'], [1800000000, 5000000, 25, 8, 100000, 19500, 16000]],
        [['Tournée mondiale', 'World tour', 'Turnê mundial', 'Welttournee'], [5000000000, 15000000, 32, 10, 200000, 25000, 40000]]
    ];

    // [niveau, effet, titre, description]
    const EVENEMENTS = [
        [1, { buzz: 6, fans: 250 }, ['Repris à l’école', 'Sung at school', 'Cantado na escola', 'In der Schule gesungen'], ['Une chorale de 60 enfants chante ton refrain. Un peu faux, très fort.', 'A choir of 60 children sings your chorus. Slightly off, very loud.', 'Um coral de 60 crianças canta seu refrão. Meio desafinado, bem alto.', 'Ein Chor aus 60 Kindern singt deinen Refrain. Leicht schief, sehr laut.']],
        [1, { cash: 9000, buzz: 3 }, ['Trésor du canapé', 'Sofa treasure', 'Tesouro do sofá', 'Sofa-Schatz'], ['Sous les coussins : des pièces, un médiator et ton vieux badge.', 'Under the cushions: coins, a guitar pick and your old badge.', 'Debaixo das almofadas: moedas, uma palheta e seu crachá antigo.', 'Unter den Kissen: Münzen, ein Plektrum und dein alter Ausweis.']],
        [2, { fans: 1500, buzz: 7 }, ['Danse virale', 'Viral dance', 'Dança viral', 'Virale Tanzeinlage'], ['Un pompier danse sur ton son devant sa caserne. 4 millions de vues.', 'A firefighter dances to your song at the station. 4 million views.', 'Um bombeiro dança sua música no quartel. 4 milhões de visualizações.', 'Ein Feuerwehrmann tanzt vor der Wache zu deinem Song. 4 Millionen Aufrufe.']],
        [2, { energy: -12, buzz: 5 }, ['Alarme en plein concert', 'Alarm mid-concert', 'Alarme no meio do show', 'Alarm mitten im Konzert'], ['Tu transformes l’alarme en rythme. Le public en redemande.', 'You turn the alarm into a beat. The crowd wants more.', 'Você transforma o alarme em batida. O público pede mais.', 'Du machst aus dem Alarm einen Beat. Das Publikum will mehr.']],
        [3, { cash: 60000 }, ['Ta musique dans un ascenseur', 'Your music in a lift', 'Sua música no elevador', 'Deine Musik im Aufzug'], ['Un grand hôtel passe ton son dans l’ascenseur. Les gens refusent de sortir.', 'A big hotel plays your song in the lift. People refuse to get out.', 'Um grande hotel toca sua música no elevador. Ninguém quer sair.', 'Ein großes Hotel spielt deinen Song im Aufzug. Niemand will aussteigen.']],
        [4, { fans: 12000, buzz: 10 }, ['Statue de sable', 'Sand statue', 'Estátua de areia', 'Sandstatue'], ['Un sculpteur fait ton portrait géant sur la plage. La marée aussi veut un autographe.', 'A sculptor makes a giant sand portrait of you. The tide wants an autograph too.', 'Um escultor faz seu retrato gigante na praia. A maré também quer autógrafo.', 'Ein Künstler formt dein Riesenporträt am Strand. Auch die Flut will ein Autogramm.']],
        [1, { fans: 400, buzz: 5 }, ['Le quartier te soutient', 'The neighbourhood backs you', 'O bairro te apoia', 'Das Viertel steht hinter dir'], ['Tes voisins partagent ta chanson dans tous leurs groupes.', 'Your neighbours share your song in every group chat.', 'Os vizinhos compartilham sua música.', 'Deine Nachbarn teilen deinen Song überall.']],
        [1, { xp: 60, energy: 20 }, ['Nuit inspirée', 'Inspired night', 'Noite inspirada', 'Inspirierte Nacht'], ['Une mélodie te réveille à 3 h du matin. Tu la notes vite.', 'A melody wakes you at 3 am. You write it down fast.', 'Uma melodia te acorda às 3h. Você anota.', 'Eine Melodie weckt dich um 3 Uhr. Schnell notiert.']],
        [1, { cash: -5000, energy: -10 }, ['Micro en panne', 'Broken microphone', 'Microfone quebrado', 'Mikro kaputt'], ['Un faux contact. Il faut le faire réparer.', 'A loose wire. It needs repairing.', 'Mau contato. Precisa consertar.', 'Wackelkontakt. Muss repariert werden.']],
        [1, { energy: -20 }, ['Coupure de courant', 'Power cut', 'Queda de luz', 'Stromausfall'], ['La session de studio finit aux bougies.', 'The studio session ends by candlelight.', 'A sessão termina à luz de velas.', 'Die Session endet bei Kerzenlicht.']],
        [2, { fans: 3000, buzz: 8 }, ['Sujet au journal local', 'Local news story', 'Matéria no jornal local', 'Beitrag im Lokal-TV'], ['Ta famille enregistre l\'émission trois fois.', 'Your family records the show three times.', 'Sua família grava o programa três vezes.', 'Deine Familie nimmt die Sendung dreimal auf.']],
        [2, { fans: -300, energy: -10 }, ['Rhume avant la scène', 'Cold before the show', 'Resfriado antes do show', 'Erkältung vor dem Auftritt'], ['Tu annules une date. Les fans comprennent, presque tous.', 'You cancel a date. Most fans understand.', 'Você cancela uma data. Quase todos entendem.', 'Du sagst ab. Fast alle Fans verstehen es.']],
        [3, { cash: 300000, fans: 1500 }, ['Ta chanson dans une pub', 'Your song in an ad', 'Sua música num comercial', 'Dein Song in der Werbung'], ['Une marque de yaourts adore ton refrain.', 'A yoghurt brand loves your chorus.', 'Uma marca de iogurte adora seu refrão.', 'Eine Joghurtmarke liebt deinen Refrain.']],
        [3, { cash: -150000 }, ['Costume perdu', 'Lost costume', 'Figurino perdido', 'Kostüm verloren'], ['Ta valise est partie sans toi. Tu rachètes tout.', 'Your suitcase left without you. You buy it all again.', 'A mala foi embora sem você. Compra tudo de novo.', 'Der Koffer ist weg. Du kaufst alles neu.']],
        [4, { buzz: 20, fans: 6000 }, ['Une expression devient culte', 'A catchphrase is born', 'Um bordão nasce', 'Ein Spruch wird Kult'], ['Tu as inventé un mot en interview. Tout le pays le répète.', 'You made up a word in an interview. Everyone repeats it.', 'Você inventou uma palavra. O país repete.', 'Du hast ein Wort erfunden. Alle sagen es.']],
        [4, { buzz: -10, fans: -4000 }, ['Paroles oubliées en direct', 'Forgotten lyrics on live TV', 'Letra esquecida ao vivo', 'Text live vergessen'], ['Le public a chanté à ta place. Moment gênant, mais tendre.', 'The crowd sang for you. Awkward, but sweet.', 'O público cantou por você. Estranho, mas fofo.', 'Das Publikum sang für dich. Peinlich, aber süß.']],
        [5, { fans: 40000, buzz: 25, xp: 200 }, ['Remix venu de loin', 'A remix from afar', 'Um remix de longe', 'Remix aus der Ferne'], ["Une star étrangère reprend ton titre dans sa langue.", 'A foreign star covers your song in their language.', 'Uma estrela estrangeira regrava sua música.', 'Ein Star singt deinen Song in seiner Sprache.']],
        [5, { cash: -2000000, energy: -30 }, ['Visa en retard', 'Late visa', 'Visto atrasado', 'Visum verspätet'], ['La tournée est décalée, il faut rembourser des billets.', 'The tour is postponed and tickets refunded.', 'A turnê foi adiada, ingressos devolvidos.', 'Tour verschoben, Tickets werden erstattet.']],
        [6, { fans: 80000, xp: 300 }, ["Hommage d'une légende", 'Praise from a legend', 'Elogio de uma lenda', 'Lob einer Legende'], ['Ton idole d\'enfance te cite à la télévision.', 'Your childhood idol names you on TV.', 'Seu ídolo de infância cita você na TV.', 'Dein Kindheitsidol erwähnt dich im TV.']],
        [7, { cash: -8000000, buzz: -15 }, ['Orage sur le festival', 'Storm over the festival', 'Tempestade no festival', 'Gewitter beim Festival'], ['La soirée est annulée pour protéger le public.', 'The night is cancelled to keep everyone safe.', 'Noite cancelada para proteger o público.', 'Abgesagt, damit alle sicher sind.']],
        [8, { fans: 200000, buzz: 20, xp: 400 }, ['Une rue à ton nom', 'A street named after you', 'Uma rua com seu nome', 'Eine Straße mit deinem Namen'], ['{city} inaugure une plaque. Ta famille est au premier rang.', '{city} unveils a plaque. Your family is in the front row.', '{city} inaugura uma placa. Sua família está na primeira fila.', '{city} enthüllt ein Schild. Deine Familie sitzt vorn.']]
    ];

    // Paroles : par famille musicale. b = punchlines, m = moyen, f = raté
    const PAROLES = {
        rap: {
            p: ['Le beat tape. Quelle phrase tu poses ?', 'The beat hits. Which line do you drop?', 'A batida bateu. Qual verso você manda?', 'Der Beat knallt. Welche Zeile bringst du?'],
            b: [['Je suis parti de rien, même mon ombre portait mes sacs.', 'I started with nothing, even my shadow carried bags.', 'Saí do nada, até minha sombra carregava sacola.', 'Ich kam aus dem Nichts, selbst mein Schatten trug Taschen.'], ['Mon stylo court si vite qu\'il a demandé des baskets.', 'My pen runs so fast it asked for sneakers.', 'Minha caneta corre tanto que pediu um tênis.', 'Mein Stift rennt so schnell, er will Sneaker.'], ['Maman, regarde : le balcon est devenu une scène.', 'Mum, look: the balcony turned into a stage.', 'Mãe, olha: a varanda virou palco.', 'Mama, schau: Der Balkon ist jetzt eine Bühne.']],
            m: [['Je travaille tous les jours pour réussir.', 'I work every day to make it.', 'Trabalho todo dia para vencer.', 'Ich arbeite jeden Tag für den Erfolg.'], ['On avance, on ne recule pas.', 'We move forward, never back.', 'A gente avança, não recua.', 'Wir gehen vor, nie zurück.']],
            f: [['Attendez, je cherche une rime avec « orange ».', 'Hold on, I need a rhyme for "orange".', 'Calma, procuro uma rima com "ônibus".', 'Moment, ich suche einen Reim auf „Mensch".'], ['Je suis le roi, sauf le lundi, le lundi je dors.', 'I am the king, except Mondays, Mondays I sleep.', 'Sou o rei, menos segunda, segunda eu durmo.', 'Ich bin der König, außer montags, da schlafe ich.']]
        },
        pop: {
            p: ['Il faut un refrain que tout le monde chantera.', 'You need a chorus everyone will sing.', 'Precisa de um refrão que todos cantem.', 'Du brauchst einen Refrain zum Mitsingen.'],
            b: [['On a repeint le ciel avec nos voix trop hautes.', 'We painted the sky with voices way too loud.', 'Pintamos o céu com vozes altas demais.', 'Wir malten den Himmel mit zu lauten Stimmen.'], ['Danse avec tes doutes, ils ne savent pas les pas.', 'Dance with your doubts, they do not know the steps.', 'Dance com as dúvidas, elas não sabem os passos.', 'Tanz mit den Zweifeln, sie kennen die Schritte nicht.'], ["J'ai gardé l'été dans la poche de ma veste.", 'I kept the summer in my jacket pocket.', 'Guardei o verão no bolso da jaqueta.', 'Ich hab den Sommer in der Jackentasche.']],
            m: [['La la la, c\'est la vie.', 'La la la, that is life.', 'La la la, assim é a vida.', 'La la la, so ist das Leben.'], ['Lève les mains, on est bien.', 'Hands up, we feel good.', 'Mãos pra cima, tudo bem.', 'Hände hoch, uns geht es gut.']],
            f: [['Refrain ici, à compléter plus tard.', 'Chorus goes here, fill in later.', 'Refrão aqui, completar depois.', 'Refrain hier, später ergänzen.'], ['Je chante cette chanson car je chante cette chanson.', 'I sing this song because I sing this song.', 'Canto esta música porque canto esta música.', 'Ich sing dieses Lied, weil ich dieses Lied sing.']]
        },
        love: {
            p: ['Une mélodie douce. Que dit ton cœur ?', 'A soft melody. What does your heart say?', 'Uma melodia suave. O que diz seu coração?', 'Eine sanfte Melodie. Was sagt dein Herz?'],
            b: [['Tu es la seule heure que ma montre veut lire.', 'You are the only hour my watch wants to read.', 'Você é a única hora que meu relógio quer.', 'Du bist die einzige Stunde, die meine Uhr mag.'], ['Même mon silence a appris ton prénom.', 'Even my silence has learned your name.', 'Até meu silêncio aprendeu seu nome.', 'Selbst mein Schweigen kennt deinen Namen.'], ["Garde la lumière allumée, je rentre par la pluie.", 'Leave the light on, I am coming home through the rain.', 'Deixe a luz acesa, volto pela chuva.', 'Lass das Licht an, ich komm durch den Regen.']],
            m: [["Tu me manques quand tu n'es pas là.", 'I miss you when you are not here.', 'Sinto falta quando você não está.', 'Du fehlst mir, wenn du nicht da bist.'], ['Mon cœur bat très fort.', 'My heart beats very fast.', 'Meu coração bate forte.', 'Mein Herz schlägt so schnell.']],
            f: [["Je t'aime autant que ma deuxième pizza préférée.", 'I love you like my second favourite pizza.', 'Te amo como minha segunda pizza favorita.', 'Ich lieb dich wie meine zweitliebste Pizza.'], ["Tu es belle comme un parking bien éclairé.", 'You shine like a well-lit car park.', 'Você brilha como um estacionamento iluminado.', 'Du strahlst wie ein gut beleuchteter Parkplatz.']]
        },
        dance: {
            p: ['La piste attend. Comment tu la fais bouger ?', 'The floor is waiting. How do you move it?', 'A pista espera. Como você agita?', 'Die Tanzfläche wartet. Wie bringst du sie in Bewegung?'],
            b: [['Même les chaises ont quitté la table pour danser.', 'Even the chairs left the table to dance.', 'Até as cadeiras largaram a mesa para dançar.', 'Sogar die Stühle haben den Tisch verlassen.'], ['Grand-père a lâché sa canne au premier refrain.', 'Grandpa dropped his cane at the first chorus.', 'Vovô largou a bengala no primeiro refrão.', 'Opa ließ beim ersten Refrain den Stock fallen.'], ['Le sol a demandé une pause, on a dit encore.', 'The floor asked for a break, we said once more.', 'O chão pediu pausa, a gente disse mais uma.', 'Der Boden wollte Pause, wir riefen: noch mal!']],
            m: [['Tout le monde danse, danse, danse.', 'Everybody dance, dance, dance.', 'Todo mundo dança, dança, dança.', 'Alle tanzen, tanzen, tanzen.'], ['Un pas à gauche, un pas à droite.', 'One step left, one step right.', 'Um passo pra cá, um passo pra lá.', 'Ein Schritt links, ein Schritt rechts.']],
            f: [["Asseyez-vous, j'ai préparé un diaporama.", 'Please sit down, I made a slideshow.', 'Sentem, preparei uma apresentação.', 'Bitte setzen, ich habe Folien vorbereitet.'], ['Dansez doucement, le voisin dort.', 'Dance quietly, the neighbour is asleep.', 'Dancem baixinho, o vizinho dorme.', 'Tanzt leise, der Nachbar schläft.']]
        },
        roots: {
            p: ['Les instruments d\'ici jouent. Quelle histoire tu racontes ?', 'Local instruments play. What story do you tell?', 'Instrumentos da terra. Que história você conta?', 'Instrumente von hier. Welche Geschichte erzählst du?'],
            b: [["L'arbre ne danse pas seul, demande au vent.", 'A tree never dances alone, ask the wind.', 'Árvore não dança sozinha, pergunte ao vento.', 'Kein Baum tanzt allein, frag den Wind.'], ['Ma grand-mère chantait, la pluie prenait des notes.', 'My grandmother sang and the rain took notes.', 'Minha avó cantava, a chuva anotava.', 'Oma sang, und der Regen schrieb mit.'], ['Qui connaît sa route remercie les cailloux.', 'Whoever knows the road thanks the stones.', 'Quem conhece a estrada agradece às pedras.', 'Wer den Weg kennt, dankt den Steinen.']],
            m: [['Mon pays est beau et grand.', 'My country is big and beautiful.', 'Meu país é lindo e grande.', 'Mein Land ist schön und groß.'], ['La vie est un long chemin.', 'Life is a long road.', 'A vida é um longo caminho.', 'Das Leben ist ein langer Weg.']],
            f: [['Le village est loin, il n\'y a pas de réseau.', 'The village is far, there is no signal.', 'A vila é longe, não tem sinal.', 'Das Dorf ist weit, kein Empfang.'], ["J'ai oublié le proverbe, mais il était très bien.", 'I forgot the proverb, but it was a good one.', 'Esqueci o provérbio, mas era bom.', 'Das Sprichwort ist weg, aber es war gut.']]
        },
        rock: {
            p: ['Les guitares montent. Qu\'est-ce que tu cries ?', 'Guitars rise. What do you shout?', 'As guitarras sobem. O que você grita?', 'Die Gitarren werden lauter. Was rufst du?'],
            b: [["On avait seize ans et l'orage nous devait des excuses.", 'We were sixteen and the storm owed us an apology.', 'Tínhamos dezesseis e a chuva nos devia desculpas.', 'Wir waren sechzehn, das Gewitter schuldete uns was.'], ['Monte le son, que la lune ouvre sa fenêtre.', 'Turn it up till the moon opens her window.', 'Aumenta o som até a lua abrir a janela.', 'Mach lauter, bis der Mond das Fenster öffnet.'], ['Je cours plus vite que la version triste de moi.', 'I run faster than the sad version of me.', 'Corro mais que a versão triste de mim.', 'Ich lauf schneller als mein trauriges Ich.']],
            m: [['La route est longue, la nuit aussi.', 'The road is long, so is the night.', 'A estrada é longa, a noite também.', 'Die Straße ist lang, die Nacht auch.'], ['On est jeunes et on y va.', 'We are young, here we go.', 'Somos jovens e vamos lá.', 'Wir sind jung und los.']],
            f: [['Ma guitare est désaccordée, faites comme si.', 'My guitar is out of tune, just pretend.', 'Minha guitarra desafinou, finjam que não.', 'Die Gitarre ist verstimmt, tut einfach so.'], ['Je suis un rebelle, mais je rentre à 19 h.', 'I am a rebel, but I am home by seven.', 'Sou rebelde, mas volto às sete.', 'Ich bin ein Rebell, aber um 19 Uhr daheim.']]
        }
    };
    const REACTIONS = {
        b: [['Silence dans le studio, puis tout le monde applaudit.', 'Silence in the studio, then applause.', 'Silêncio no estúdio, depois aplausos.', 'Stille im Studio, dann Applaus.'], ["C'est LA phrase que les fans vont reprendre.", 'That is THE line fans will sing back.', 'É A frase que os fãs vão cantar.', 'Das ist DIE Zeile, die Fans mitsingen.']],
        m: [['Correct. Ça passe, sans plus.', 'Fine. It does the job.', 'Correto. Passa, nada mais.', 'Okay. Geht so durch.']],
        f: [["L'ingénieur du son a ri dans son micro.", 'The sound engineer laughed into the mic.', 'O técnico de som riu no microfone.', 'Die Tontechnik hat ins Mikro gelacht.']]
    };

    // Textes d'interface communs, par-dessus ceux de la langue
    const UI = {
        appSubtitle: ["La vie d'artiste", 'The artist life', 'A vida de artista', 'Das Künstlerleben'],
        onboardingHeadline: ['TON NOM DE SCÈNE', 'YOUR STAGE NAME', 'SEU NOME ARTÍSTICO', 'DEIN KÜNSTLERNAME'],
        onboardingBody: ['Il sera sur les affiches, les disques et peut-être un jour sur une rue de {city}.', 'It will be on posters, on records, and maybe one day on a street in {city}.', 'Vai estar nos cartazes, nos discos e talvez um dia numa rua: {city}.', 'Er steht auf Plakaten, auf Platten und vielleicht mal auf einer Straße in {city}.'],
        onboardingInputPlaceholder: ['Nom de scène', 'Stage name', 'Nome artístico', 'Künstlername'],
        onboardingValidateBtn: ['Choisir ce nom', 'Choose this name', 'Escolher este nome', 'Namen wählen'],
        charSelectHeadline: ['Qui es-tu ?', 'Who are you?', 'Quem é você?', 'Wer bist du?'],
        charSelectSubHeadline: ['Choisis ton profil. Chacun démarre avec un talent.', 'Pick a profile. Each one starts with a talent.', 'Escolha um perfil. Cada um começa com um talento.', 'Wähle ein Profil. Jedes startet mit einem Talent.'],
        charSelectBtn: ['Continuer', 'Continue', 'Continuar', 'Weiter'],
        tutorialHeadline: ['COMMENT JOUER', 'HOW TO PLAY', 'COMO JOGAR', 'SO WIRD GESPIELT'],
        tutorialWelcomePrefix: ['Bienvenue,', 'Welcome,', 'Boas-vindas,', 'Willkommen,'],
        tutorialEnergyHighlight: ['« Mois suivant »', '"Next month"', '"Próximo mês"', '„Nächster Monat"'],
        tutorialEnergyText2: ['pour gagner tes revenus. Ton artiste fête son anniversaire tous les 12 tours.', 'to collect your income. Your artist has a birthday every 12 turns.', 'para receber sua renda. Seu artista faz aniversário a cada 12 turnos.', 'und du bekommst dein Einkommen. Alle 12 Runden ist Geburtstag.'],
        tutorialProjectsTitle: ['Ta musique.', 'Your music.', 'Sua música.', 'Deine Musik.'],
        tutorialProjectsText: ['Enregistre au Studio, puis publie dans le Catalogue. Plus tard, sors un', 'Record in the Studio, then release from the Catalogue. Later, put out an', 'Grave no Estúdio e lance no Catálogo. Mais tarde, lance um', 'Nimm im Studio auf und veröffentliche im Katalog. Später kommt ein'],
        tutorialAlbumWord: ['album', 'album', 'álbum', 'Album'],
        tutorialAlbumText: [': il rapporte bien plus.', ': it earns far more.', ': rende muito mais.', ': das bringt viel mehr.'],
        tutorialClashTitle: ['Ta vie.', 'Your life.', 'Sua vida.', 'Dein Leben.'],
        tutorialClashText: ["Forme, moral, amis, inspiration : prends soin de toi dans l'onglet Vie. Un artiste épuisé écrit moins bien.", 'Health, mood, friends, inspiration: take care of yourself in the Life tab. A tired artist writes worse songs.', 'Saúde, humor, amigos, inspiração: cuide-se na aba Vida. Artista cansado escreve pior.', 'Fitness, Laune, Freunde, Inspiration: Achte im Tab Leben auf dich. Wer müde ist, schreibt schlechter.'],
        tutorialContractsTitle: ['Ta carrière.', 'Your career.', 'Sua carreira.', 'Deine Karriere.'],
        tutorialContractsText: ["Huit étapes, d'amateur à légende. Remplis les objectifs pour passer à la suivante.", 'Eight stages, from amateur to legend. Meet the goals to move up.', 'Oito etapas, de amador a lenda. Cumpra os objetivos para avançar.', 'Acht Stufen, vom Amateur zur Legende. Erfülle die Ziele, um aufzusteigen.'],
        tutorialBtn: ['Commencer', 'Start', 'Começar', 'Los geht es'],
        btnNextWeek: ['Mois suivant', 'Next month', 'Próximo mês', 'Nächster Monat'],
        weekSummary: ['est terminé.', 'is over.', 'terminou.', 'ist vorbei.'],
        weekShort: ['sem.', 'wk', 'sem.', 'Wo.'],
        weekTitleCalm: ['Mois tranquille', 'Quiet month', 'Mês tranquilo', 'Ruhiger Monat'],
        weekTitleGood: ['Bon rythme', 'Good pace', 'Bom ritmo', 'Guter Lauf'],
        weekTitleRising: ['Tu montes', 'On the rise', 'Subindo', 'Es geht aufwärts'],
        weekTitleFire: ['Mois en feu', 'Month on fire', 'Mês pegando fogo', 'Monat in Flammen'],
        weekTitleViral: ['Tout le monde te chante', 'Everyone sings you', 'Todos cantam você', 'Alle singen dich'],
        weekTipNoSongs: ["Tu n'as encore rien publié. Enregistre au Studio, puis publie dans le Catalogue.", 'Nothing released yet. Record in the Studio, then release from the Catalogue.', 'Nada lançado ainda. Grave no Estúdio e lance no Catálogo.', 'Noch nichts veröffentlicht. Nimm auf und veröffentliche im Katalog.'],
        weekTipLowBuzz: ["On t'oublie un peu. Tente un challenge vidéo ou une battle amicale.", 'People are forgetting you. Try a video challenge or a friendly battle.', 'Estão te esquecendo. Tente um desafio em vídeo ou uma batalha amigável.', 'Man vergisst dich. Mach eine Video-Challenge oder ein Battle.'],
        weekTipLowCash: ["Il ne reste presque plus d'argent. Un petit boulot dépanne.", 'Almost out of money. A side job helps.', 'Quase sem dinheiro. Um bico ajuda.', 'Fast kein Geld mehr. Ein Nebenjob hilft.'],
        clashTitle: ['CHOISIS TON ADVERSAIRE', 'PICK YOUR OPPONENT', 'ESCOLHA O ADVERSÁRIO', 'WÄHLE DEIN GEGENÜBER'],
        clashOverlayTitle: ['CHOISIS TON ADVERSAIRE', 'PICK YOUR OPPONENT', 'ESCOLHA O ADVERSÁRIO', 'WÄHLE DEIN GEGENÜBER'],
        notifClashOnce: ['Une seule battle par jour.', 'Only one battle a day.', 'Só uma batalha por dia.', 'Nur ein Battle am Tag.'],
        clashWinNews: ['BATTLE GAGNÉE', 'BATTLE WON', 'BATALHA VENCIDA', 'BATTLE GEWONNEN'],
        clashWinDesc1: ['Le public te préfère à', 'The crowd picked you over', 'O público preferiu você a', 'Das Publikum wählte dich statt'],
        clashFansStolen: ['fans gagnés', 'fans won', 'fãs ganhos', 'Fans gewonnen'],
        clashWinDesc: ['Belle prestation. Vous vous serrez la main sous les applaudissements.', 'Great performance. You shake hands to applause.', 'Bela apresentação. Vocês apertam as mãos sob aplausos.', 'Starker Auftritt. Ihr gebt euch unter Applaus die Hand.'],
        clashFailNews: ['BATTLE PERDUE', 'BATTLE LOST', 'BATALHA PERDIDA', 'BATTLE VERLOREN'],
        clashFailDesc2: ["l'emporte cette fois.", 'wins this time.', 'venceu desta vez.', 'gewinnt dieses Mal.'],
        clashFailDesc: ['Le vote était serré. Vous promettez de vous revoir.', 'The vote was close. You promise a rematch.', 'A votação foi apertada. Vai ter revanche.', 'Es war knapp. Ihr wollt eine Revanche.'],
        lyricsOverlayTitle: ['TON COUPLET', 'YOUR VERSE', 'SEU VERSO', 'DEINE STROPHE'],
        studioThemeLabel: ['Genre du morceau', 'Song genre', 'Gênero da música', 'Genre'],
        studioLyricsTheme: ['Genre du morceau', 'Song genre', 'Gênero da música', 'Genre'],
        songThemeLabel: ['Genre', 'Genre', 'Gênero', 'Genre'],
        menuBizTitle: ['Business', 'Business', 'Negócios', 'Business'], navBiz: ['Business', 'Business', 'Negócios', 'Business'],
        navHome: ['Accueil', 'Home', 'Início', 'Start'], navStudio: ['Studio', 'Studio', 'Estúdio', 'Studio'], navCatalogue: ['Catalogue', 'Catalogue', 'Catálogo', 'Katalog'],
        menuStudioSubtitle: ['Crée ton prochain titre', 'Make your next song', 'Crie sua próxima música', 'Mach deinen nächsten Song'],
        menuActionsSubtitle: ['Gagne des fans, de l\'argent, de l\'expérience', 'Earn fans, money and experience', 'Ganhe fãs, dinheiro e experiência', 'Sammle Fans, Geld und Erfahrung'],
        btnUnderstood: ['Continuer', 'Continue', 'Continuar', 'Weiter'],
        newGame: ['Une nouvelle vie commence.', 'A new life begins.', 'Uma nova vida começa.', 'Ein neues Leben beginnt.'],
        welcomeBack: ['Bon retour, ', 'Welcome back, ', 'Bem-vindo de volta, ', 'Willkommen zurück, '],
        shareLegendLine: ["Vis la vie d'artiste", 'Live the artist life', 'Viva a vida de artista', 'Lebe das Künstlerleben'],
        relPartner: ['Amour', 'Love', 'Amor', 'Liebe'], relCrew: ['Amis', 'Friends', 'Amigos', 'Freunde'],
        relAffectionLabel: ['complicité', 'closeness', 'afinidade', 'Nähe'],
        relFamilyVisite: ['Déjeuner en famille', 'Family lunch', 'Almoço em família', 'Familienessen'],
        careerTitleLvl1: ['Jeune talent', 'Young talent', 'Jovem talento', 'Junges Talent'], careerTitleLvl2: ['Artiste indépendant', 'Independent artist', 'Artista independente', 'Unabhängig'],
        bizPassiveLabel: ['Revenus par semaine', 'Income per week', 'Renda por semana', 'Einnahmen pro Woche'],
        contractWeeklyIncome: ['Revenu par jour', 'Income per day', 'Renda por dia', 'Einkommen pro Tag'],
        perksFlowName: ['Technique', 'Technique', 'Técnica', 'Technik'], perksFlowDesc: ['Augmente la qualité de tes sons.', 'Raises the quality of your songs.', 'Aumenta a qualidade das músicas.', 'Erhöht die Qualität deiner Songs.'],
        perksLyricsName: ['Écriture', 'Songwriting', 'Composição', 'Songwriting'], perksLyricsDesc: ['Tes textes touchent plus juste.', 'Your lyrics hit home.', 'Suas letras tocam mais.', 'Deine Texte treffen besser.'],
        dashImproTitle: ['Impro', 'Improv', 'Improviso', 'Impro']
    };

    // ═════════════════════════════════════════
    // CONSTRUCTION DU PACK D'UN PAYS
    // ═════════════════════════════════════════
    function construirePack(id) {
        const P = PAYS.find(p => p.id === id) || PAYS[0];
        window.PAYS_ACTIF = P;
        const F = a => T(a).replace(/\{(spot|job|food|city)\}/g, (_, k) => P[k]);
        const prix = v => Math.floor(v * P.currency.rate);

        const ui = {};
        Object.keys(UI).forEach(k => { ui[k] = F(UI[k]); });
        ui.studioAlbumCost = prix(2000000).toLocaleString() + ' ' + P.currency.symbol + ' · 90 ⚡';
        ui.bizStreamsLabel = 'Streams (' + P.currency.symbol + ')';
        ui.bizSponsorsLabel = T(['Partenaires', 'Sponsors', 'Patrocínios', 'Sponsoren']) + ' (' + P.currency.symbol + ')';
        ui.notifItemRepairNoMoneyEnd = P.currency.symbol;

        const lyrics = {}, themes = {};
        const local = window.PAROLES_LOCALES && window.PAROLES_LOCALES[id];
        P.genres.concat(window.GENRES_MONDE || []).forEach(([gid, nom, fam]) => {
            themes[gid] = T(nom);
            if (local && local[gid]) { lyrics[gid] = local[gid]; return; }
            const L = PAROLES[fam], pick = a => T(a[Math.floor(Math.random() * a.length)]);
            lyrics[gid] = {
                prompt: T(L.p),
                choices: [
                    ...L.b.map(t => ({ text: T(t), quality: 'banger', effect: { buzz: 3, xp: 25 }, msg: pick(REACTIONS.b) })),
                    ...L.m.map(t => ({ text: T(t), quality: 'average', effect: { xp: 10 }, msg: pick(REACTIONS.m) })),
                    ...L.f.map(t => ({ text: T(t), quality: 'flop', effect: { buzz: -2, xp: 3 }, msg: pick(REACTIONS.f) }))
                ]
            };
        });

        const salle = (nom, s, i) => ({ id: 'c_' + i, name: nom, cost: s[0], reqFans: s[1], reqSongs: s[2], reqLevel: s[3], capacity: s[4], ticketPrice: s[5], rewardXP: s[6] });
        return {
            packName: P.name, packId: P.id, CURRENCY: P.currency, UI: ui,
            AVATARS: PROFILS.map(a => ({ id: a.id, sexe: a.sexe, img: a.img, talent: a.talent, name: T(a.name), desc: T(a.desc) })),
            SPONSORS: PARTENAIRES.map((s, i) => ({ id: 'part_' + i, reqFans: s[0], weekly: prix(s[1]), name: T(s[2]), desc: F(s[3]) })),
            LABELS: MAISONS.map(m => ({ id: m[0], reqLevel: m[1], reqStreams: m[2], bonusCash: m[3], cut: m[4], name: T(m[5]), desc: T(m[6]), service: m[7] })),
            CLASH_TARGETS: P.rivaux.map((n, i) => ({ name: n, power: [1, 2, 3, 5, 7, 9][i], req: [1, 1, 2, 3, 4, 5][i], desc: P.genres[i % 6][1], color: ['border-blue-500', 'border-yellow-500', 'border-green-500', 'border-blue-400', 'border-red-500', 'border-yellow-600'][i] })),
            CONCERT_VENUES: P.venues.map((n, i) => salle(n, SALLES[i], i)).concat(MONDE.map((m, i) => salle(T(m[0]), m[1], 'monde' + i))),
            BEATS_POOL: PRODS.map(b => ({ id: b[0], price: b[1], qualityMin: b[2], qualityMax: b[3], name: T(b[4]), desc: T(b[5]) })),
            ACTIONS: ACTIONS.map(a => ({ id: a[0], reqLevel: a[1], energy: a[2], cash: a[3], buzz: a[4], fans: a[5], xp: a[6], color: COULEURS[a[7]], title: T(a[8]), desc: F(a[9]) })),
            SHOP_ITEMS: BOUTIQUE.map(s => ({ id: s[0], price: s[1], type: s[2], boost: s[3], icon: `<img src="assets/icons/${s[4]}.png" alt="" width="40" height="40">`, name: T(s[5]), desc: T(s[6]) + ' ' + bonusTexte(s[2], s[3]) })),
            RANDOM_EVENTS: EVENEMENTS.map(e => ({ reqLevel: e[0], effect: Object.assign({}, e[1], e[1].cash ? { cash: prix(e[1].cash) } : {}), type: Object.values(e[1])[0] > 0 ? 'positive' : 'negative', title: T(e[2]), desc: F(e[3]) })),
            LYRICS_DATA: lyrics, THEME_LABELS: themes, IMPRO_STYLES: Object.keys(lyrics)
        };
    }
    function bonusTexte(type, v) {
        if (type === 'quality_boost') return T([`+${v} qualité`, `+${v} quality`, `+${v} qualidade`, `+${v} Qualität`]);
        if (type === 'energy_max') return T([`+${v} énergie par jour`, `+${v} energy a day`, `+${v} energia por dia`, `+${v} Energie am Tag`]);
        return `+${Math.round(v * 100)} % ` + (type === 'xp_multiplier' ? 'XP' : T(['fans', 'fans', 'fãs', 'Fans']));
    }

    window.PAYS = PAYS;
    window.construirePack = construirePack;
})();

// Animaux à adopter : [icône, taille, prix, nom]
window.ANIMAUX = {
    chien: ['🐕', .62, 40000, ['Shiba', 'Shiba', 'Shiba', 'Shiba']], husky: ['🐺', .74, 60000, ['Husky', 'Husky', 'Husky', 'Husky']], chat: ['🐱', .34, 25000, ['Chat', 'Cat', 'Gato', 'Katze']], lapin2: ['🐰', .55, 20000, ['Lapin', 'Bunny', 'Coelho', 'Hase']], vache: ['🐮', 1.35, 300000, ['Vache', 'Cow', 'Vaca', 'Kuh']], cheval: ['🐴', 1.75, 900000, ['Cheval', 'Horse', 'Cavalo', 'Pferd']]
};