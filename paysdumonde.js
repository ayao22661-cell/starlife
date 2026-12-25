/**
 * STARLIFE — Tous les pays du monde
 * Le joueur dont le pays n'a pas son propre décor choisit ici : drapeau, ville, monnaie, plat, prénoms et styles de musique de chez lui.
 * Chargé juste après donnees.js : le pays choisi rejoint window.PAYS avant que les autres modules la lisent.
 */
(function () {
    'use strict';
    // code|région|ville|autres villes|monnaie|combien pour 1 dollar|plat|styles à soi (nom:famille ou id d'un style du monde)
    const LIGNES = `
SN|sahel|Dakar|Thiès,Saint-Louis,Kaolack,Ziguinchor|XOF|605|thiéboudiène|Mbalax:dance
ML|sahel|Bamako|Sikasso,Ségou,Kayes,Mopti|XOF|605|tô|Wassoulou:roots
BF|sahel|Ouagadougou|Koudougou,Banfora,Kaya,Bobo-Dioulasso|XOF|605|riz gras|Warba:dance
NE|sahel|Niamey|Maradi,Zinder,Tahoua,Agadez|XOF|605|dambou|Desert blues:rock
GN|sahel|Conakry|Kindia,Labé,Boké,Kankan|GNF|8650|riz au gras|Mandingue:roots
GM|sahel|Banjul|Brikama,Bakau,Farafenni,Serekunda|GMD|72|domoda|Mbalax:dance
MR|sahel|Nouakchott|Rosso,Kaédi,Kiffa,Nouadhibou|MRU|40|thiéboudiène|Azawan:roots
TD|sahel|N’Djamena|Abéché,Sarh,Doba,Moundou|XAF|605|boule|Saï:dance
GH|golfe|Accra|Tamale,Cape Coast,Takoradi,Kumasi|GHS|11|waakye|Highlife:roots;Azonto:dance
TG|golfe|Lomé|Kpalimé,Atakpamé,Kara,Sokodé|XOF|605|foufou|Agbadja:dance
BJ|golfe|Cotonou|Ouidah,Abomey,Parakou,Porto-Novo|XOF|605|amiwo|Zinli:roots
LR|golfe|Monrovia|Buchanan,Kakata,Ganta,Gbarnga|LRD|180|jollof rice|Hipco:rap
SL|golfe|Freetown|Kenema,Makeni,Koidu,Bo|SLE|23|cassava leaves|Bubu:dance
GW|golfe|Bissau|Bafatá,Gabú,Cacheu,Bolama|XOF|605|caldo de mancarra|Gumbé:dance
CV|lusoaf|Praia|Assomada,Espargos,Tarrafal,Mindelo|CVE|95|cachupa|Morna:love;Funaná:dance
ST|lusoaf|São Tomé|Trindade,Neves,Santana,Santo António|STN|21|calulu|Ússua:roots
AO|lusoaf|Luanda|Benguela,Lobito,Lubango,Huambo|AOA|915|muamba|Kizomba:love;Kuduro:dance
MZ|lusoaf|Maputo|Beira,Nampula,Tete,Matola|MZN|64|matapa|Marrabenta:dance
CM|centre|Douala|Bafoussam,Garoua,Kribi,Yaoundé|XAF|605|ndolé|Makossa:dance;Bikutsi:roots
GA|centre|Libreville|Franceville,Oyem,Lambaréné,Port-Gentil|XAF|605|poulet nyembwe|Ntcham:rap
CG|centre|Brazzaville|Dolisie,Ouesso,Nkayi,Pointe-Noire|XAF|605|saka-saka|Rumba:m_rumba;Ndombolo:dance
CD|centre|Kinshasa|Goma,Bukavu,Kisangani,Lubumbashi|CDF|2600|pondu|Rumba:m_rumba;Ndombolo:dance
CF|centre|Bangui|Berbérati,Bouar,Bambari,Bimbo|XAF|605|gozo|Montenguéné:dance
GQ|centre|Malabo|Ebebiyín,Mongomo,Luba,Bata|XAF|605|succotash|Rumba:m_rumba
RW|centre|Kigali|Huye,Musanze,Rubavu,Muhanga|RWF|1450|isombe|Kinyatrap:rap
BI|centre|Bujumbura|Ngozi,Rumonge,Muyinga,Gitega|BIF|2950|ibiharage|Afrofusion:pop
KE|est|Nairobi|Kisumu,Nakuru,Eldoret,Mombasa|KES|129|ugali|Gengetone:rap;Benga:roots
TZ|est|Dar es Salaam|Arusha,Mwanza,Dodoma,Zanzibar|TZS|2500|chipsi mayai|Bongo Flava:pop;Singeli:dance
UG|est|Kampala|Jinja,Gulu,Mbarara,Entebbe|UGX|3600|rolex|Kidandali:dance
ET|corne|Addis Ababa/Addis-Abeba|Hawassa,Bahir Dar,Gondar,Dire Dawa|ETB|150|injera|Ethio-jazz:m_jazz;Eskista:dance
ER|corne|Asmara|Keren,Massawa,Mendefera,Dekemhare|ERN|15|injera|Guayla:dance
DJ|corne|Djibouti|Ali Sabieh,Tadjourah,Obock,Dikhil|DJF|178|skoudehkaris|Balwo:love
SO|corne|Mogadishu/Mogadiscio|Kismayo,Baidoa,Bosaso,Hargeisa|SOS|571|bariis|Qaraami:love
SD|corne|Khartoum|Port Sudan,Kassala,El Obeid,Omdurman|SDG|600|ful medames|Haqiba:roots
SS|corne|Juba|Wau,Malakal,Yei,Bor|SSP|4600|kisra|Afrobeat:dance
ZA|sud|Johannesburg|Durban,Pretoria,Soweto,Cape Town|ZAR|17.3|bunny chow|Amapiano:dance;Kwaito:rap
ZW|sud|Harare|Mutare,Gweru,Victoria Falls,Bulawayo|ZWG|26|sadza|Sungura:roots;Zimdancehall:dance
ZM|sud|Lusaka|Kitwe,Ndola,Kabwe,Livingstone|ZMW|23|nshima|Zamrock:rock;Kalindula:roots
BW|sud|Gaborone|Francistown,Maun,Kasane,Molepolole|BWP|13.4|seswaa|Motswako:rap
NA|sud|Windhoek|Swakopmund,Oshakati,Rundu,Walvis Bay|NAD|17.3|kapana|Shambo:dance
LS|sud|Maseru|Teyateyaneng,Mafeteng,Leribe,Mohale’s Hoek|LSL|17.3|papa|Famo:roots
SZ|sud|Mbabane|Manzini,Siteki,Nhlangano,Lobamba|SZL|17.3|emasi|Amapiano:dance
MW|sud|Lilongwe|Mzuzu,Zomba,Mangochi,Blantyre|MWK|1735|nsima|Manganje:roots
MG|ocean|Antananarivo|Toamasina,Antsirabe,Mahajanga,Fianarantsoa|MGA|4450|romazava|Salegy:dance;Tsapiky:roots
MU|ocean|Port Louis|Curepipe,Quatre Bornes,Mahébourg,Vacoas|MUR|46|dholl puri|Séga:dance;Seggae:roots
RE|ocean|Saint-Denis|Saint-Pierre,Saint-Paul,Le Tampon,Saint-Benoît|EUR|0.92|cari|Maloya:roots;Séga:dance
SC|ocean|Victoria|Anse Royale,Beau Vallon,Praslin,La Digue|SCR|14.5|grilled fish|Moutya:roots
KM|ocean|Moroni|Mutsamudu,Fomboni,Domoni,Mitsamiouli|KMF|455|langouste|Twarab:love
YT|ocean|Mamoudzou|Koungou,Dzaoudzi,Sada,Bandraboua|EUR|0.92|mataba|M’godro:dance
MA|maghreb|Casablanca|Fès,Tanger,Agadir,Marrakech|MAD|9.3|couscous|Chaabi:dance;Gnawa:roots
DZ|maghreb|Alger|Constantine,Annaba,Tlemcen,Oran|DZD|131|couscous|Raï:dance;Chaâbi:roots
TN|maghreb|Tunis|Sousse,Bizerte,Djerba,Sfax|TND|3|brik|Mezoued:dance
LY|maghreb|Tripoli|Misrata,Sabha,Tobruk,Benghazi|LYD|5.4|bazin|Marskawi:roots
EG|orient|Cairo/Le Caire|Giza,Luxor,Aswan,Alexandria|EGP|48|koshari|Mahraganat:rap;Shaabi:dance
SA|orient|Riyadh/Riyad|Dammam,Mecca,Medina,Jeddah|SAR|3.75|kabsa|Khaliji:dance
AE|orient|Dubai/Dubaï|Sharjah,Ajman,Al Ain,Abu Dhabi|AED|3.67|machboos|Khaliji:dance
QA|orient|Doha|Al Rayyan,Al Wakrah,Al Khor,Lusail|QAR|3.64|machboos|Khaliji:dance
KW|orient|Kuwait City/Koweït|Hawalli,Salmiya,Jahra,Farwaniya|KWD|0.31|machboos|Khaliji:dance
BH|orient|Manama|Muharraq,Riffa,Isa Town,Sitra|BHD|0.38|machboos|Fijiri:roots
OM|orient|Muscat/Mascate|Sohar,Nizwa,Sur,Salalah|OMR|0.38|shuwa|Khaliji:dance
YE|orient|Sanaa|Taiz,Ibb,Mukalla,Aden|YER|240|saltah|Adeni:roots
JO|orient|Amman|Irbid,Aqaba,Madaba,Zarqa|JOD|0.71|mansaf|Dabke:dance
LB|orient|Beirut/Beyrouth|Sidon,Tyre,Byblos,Tripoli|LBP|89500|manakish|Dabke:dance
SY|orient|Damascus/Damas|Homs,Latakia,Hama,Aleppo|SYP|11000|kibbeh|Dabke:dance
IQ|orient|Baghdad/Bagdad|Mosul,Najaf,Erbil,Basra|IQD|1310|masgouf|Choubi:dance
PS|orient|Ramallah|Nablus,Hebron,Bethlehem,Gaza|ILS|3.4|musakhan|Dabke:dance
IL|israel|Tel Aviv|Haifa,Eilat,Beersheba,Jerusalem|ILS|3.4|shakshuka|Mizrahi:dance
TR|turquie|Istanbul|Bursa,Antalya,Izmir,Ankara|TRY|42|simit|Arabesk:love;Anadolu rock:rock
CY|egee|Limassol|Larnaca,Paphos,Ayia Napa,Nicosia|EUR|0.92|halloumi|Laïkó:love
AZ|turquie|Baku/Bakou|Sumqayit,Lankaran,Sheki,Ganja|AZN|1.7|plov|Mugham:roots
KZ|steppe|Almaty|Shymkent,Karaganda,Aktobe,Astana|KZT|520|beshbarmak|Q-pop:pop
UZ|steppe|Tashkent/Tachkent|Bukhara,Namangan,Khiva,Samarkand|UZS|12100|plov|Shashmaqam:roots
KG|steppe|Bishkek/Bichkek|Jalal-Abad,Karakol,Naryn,Osh|KGS|87|laghman|Komuz folk:roots
TJ|steppe|Dushanbe/Douchanbé|Kulob,Bokhtar,Khorog,Khujand|TJS|9.3|qurutob|Falak:roots
TM|steppe|Ashgabat|Mary,Dashoguz,Balkanabat,Turkmenabat|TMT|3.5|plov|Bagshy:roots
IR|perse|Tehran/Téhéran|Shiraz,Tabriz,Mashhad,Isfahan|IRR|42000|ghormeh sabzi|Bandari:dance
AF|perse|Kabul/Kaboul|Herat,Mazar-i-Sharif,Jalalabad,Kandahar|AFN|66|kabuli palaw|Attan:dance
ES|iberie|Madrid|Sevilla,Bilbao,Valencia,Barcelona|EUR|0.92|tortilla|Flamenco:roots;Rumba catalana:dance
PT|portugal|Lisboa/Lisbonne|Braga,Coimbra,Faro,Porto|EUR|0.92|pastel de nata|Fado:love;Pimba:dance
IT|italie|Roma/Rome|Napoli,Torino,Bologna,Milano|EUR|0.92|pizza|Canzone:love;Tarantella:roots
SM|italie|San Marino/Saint-Marin|Serravalle,Borgo Maggiore,Domagnano|EUR|0.92|piadina|Canzone:love
MT|italie|Valletta/La Valette|Sliema,Mdina,Victoria,Birkirkara|EUR|0.92|pastizzi|Għana:roots
GR|egee|Athens/Athènes|Patras,Heraklion,Larissa,Thessaloniki|EUR|0.92|souvlaki|Laïkó:love;Rebetiko:roots
BE|benelux|Bruxelles|Liège,Gent,Charleroi,Antwerpen|EUR|0.92|gaufres|New beat:dance;Chanson:love
NL|benelux|Amsterdam|Utrecht,Eindhoven,Den Haag,Rotterdam|EUR|0.92|stroopwafel|Hardstyle:dance;Nederpop:pop
LU|benelux|Luxembourg|Differdange,Dudelange,Echternach,Esch-sur-Alzette|EUR|0.92|gromperekichelcher|Chanson:love
CH|alpes|Zürich|Basel,Lausanne,Bern,Genève|CHF|0.8|rösti|Mundartrock:rock;Yodel:roots
AT|alpes|Wien/Vienne|Graz,Linz,Innsbruck,Salzburg|EUR|0.92|Apfelstrudel|Austropop:pop;Walzer:love
LI|alpes|Vaduz|Schaan,Balzers,Triesen,Eschen|CHF|0.8|Käsknöpfle|Mundartrock:rock
MC|france2|Monaco|Monte-Carlo,La Condamine,Fontvieille|EUR|0.92|barbajuan|Chanson:love
AD|iberie|Andorra la Vella/Andorre-la-Vieille|Escaldes,Encamp,Sant Julià,Ordino|EUR|0.92|trinxat|Rumba catalana:dance
IE|irlande|Dublin|Galway,Limerick,Waterford,Cork|EUR|0.92|soda bread|Trad:roots;Indie folk:rock
SE|nord|Stockholm|Malmö,Uppsala,Umeå,Göteborg|SEK|9.4|kanelbullar|Swedish house:dance;Visa:love
NO|nord|Oslo|Trondheim,Stavanger,Tromsø,Bergen|NOK|10|vafler|Black metal:m_metal;Folkemusikk:roots
DK|nord|København/Copenhague|Odense,Aalborg,Esbjerg,Aarhus|DKK|6.4|smørrebrød|Dansktop:love
FI|nord|Helsinki|Turku,Oulu,Rovaniemi,Tampere|EUR|0.92|korvapuusti|Metal:m_metal;Humppa:dance
IS|nord|Reykjavík|Akureyri,Keflavík,Selfoss,Húsavík|ISK|126|skyr|Post-rock:rock;Rímur:roots
PL|slave|Warszawa/Varsovie|Gdańsk,Wrocław,Łódź,Kraków|PLN|3.65|pierogi|Disco polo:dance
CZ|slave|Praha/Prague|Ostrava,Plzeň,Olomouc,Brno|CZK|21|svíčková|Polka:dance
SK|slave|Bratislava|Prešov,Nitra,Žilina,Košice|EUR|0.92|bryndzové halušky|Polka:dance
SI|slave|Ljubljana|Celje,Koper,Bled,Maribor|EUR|0.92|potica|Turbo-polka:dance
HR|slave|Zagreb|Rijeka,Osijek,Zadar,Split|EUR|0.92|štrukli|Klapa:roots
BA|slave|Sarajevo|Tuzla,Zenica,Mostar,Banja Luka|BAM|1.7|ćevapi|Sevdah:love
RS|slave|Beograd/Belgrade|Niš,Subotica,Kragujevac,Novi Sad|RSD|101|ćevapi|Turbo-folk:dance
ME|slave|Podgorica|Nikšić,Bar,Budva,Kotor|EUR|0.92|kačamak|Turbo-folk:dance
MK|slave|Skopje|Bitola,Ohrid,Prilep,Tetovo|MKD|53|tavče gravče|Čalgija:roots
BG|slave|Sofia|Varna,Burgas,Ruse,Plovdiv|BGN|1.7|banitsa|Chalga:dance
UA|slave|Kyiv|Kharkiv,Odesa,Dnipro,Lviv|UAH|42|varenyky|Kolomyika:dance
BY|slave|Minsk|Brest,Vitebsk,Grodno,Gomel|BYN|3|draniki|Belarusian folk:roots
RU|slave|Moscow/Moscou|Kazan,Sochi,Yekaterinburg,Saint Petersburg|RUB|80|blini|Hardbass:dance;Chastushka:roots
RO|balkan|București/Bucarest|Iași,Timișoara,Constanța,Cluj-Napoca|RON|4.4|sarmale|Manele:dance
MD|balkan|Chișinău|Tiraspol,Cahul,Orhei,Bălți|MDL|17|mămăligă|Hora:roots
HU|balkan|Budapest|Szeged,Pécs,Győr,Debrecen|HUF|335|lángos|Csárdás:roots
AL|balkan|Tirana|Vlorë,Shkodër,Sarandë,Durrës|ALL|83|byrek|Tallava:dance
XK|balkan|Prishtina|Peja,Gjakova,Mitrovica,Prizren|EUR|0.92|flija|Tallava:dance
GE|caucase|Tbilisi/Tbilissi|Kutaisi,Rustavi,Zugdidi,Batumi|GEL|2.7|khachapuri|Polyphony:roots
AM|caucase|Yerevan/Erevan|Vanadzor,Dilijan,Goris,Gyumri|AMD|383|lavash|Rabiz:dance
LT|balte|Vilnius|Klaipėda,Šiauliai,Palanga,Kaunas|EUR|0.92|cepelinai|Sutartinės:roots
LV|balte|Riga|Daugavpils,Jelgava,Jūrmala,Liepāja|EUR|0.92|pīrāgi|Dainas:roots
EE|balte|Tallinn|Narva,Pärnu,Viljandi,Tartu|EUR|0.92|kohuke|Runo song:roots
GL|nord|Nuuk|Sisimiut,Ilulissat,Qaqortoq,Aasiaat|DKK|6.4|suaasat|Vaigat:dance
FO|nord|Tórshavn|Klaksvík,Runavík,Tvøroyri,Fuglafjørður|DKK|6.4|drýlur|Kvæði:roots
CA|anglo|Toronto|Ottawa,Calgary,Vancouver,Montréal|CAD|1.4|poutine|Indie rock:rock;Folk canadien:roots
AU|anglo|Sydney|Perth,Adelaide,Brisbane,Melbourne|AUD|1.52|lamington|Pub rock:rock;Bush ballad:roots
NZ|anglo|Auckland|Hamilton,Dunedin,Christchurch,Wellington|NZD|1.74|pavlova|Dub:roots
BM|anglo|Hamilton|St. George’s,Somerset,Flatts Village|BMD|1|johnnycakes|Gombey:dance
MX|latino|Ciudad de México/Mexico|Puebla,Tijuana,Monterrey,Guadalajara|MXN|18.5|tacos|Corridos:roots;Cumbia:dance
GT|latino|Ciudad de Guatemala/Guatemala|Antigua,Escuintla,Cobán,Quetzaltenango|GTQ|7.7|tamales|Marimba:roots;Cumbia:dance
HN|latino|Tegucigalpa|La Ceiba,Comayagua,Choluteca,San Pedro Sula|HNL|26|baleadas|Punta:dance
SV|latino|San Salvador|Santa Ana,San Miguel,Sonsonate,La Libertad|USD|1|pupusas|Cumbia:dance
NI|latino|Managua|León,Masaya,Estelí,Granada|NIO|36.8|gallo pinto|Palo de Mayo:dance
CR|latino|San José|Heredia,Limón,Puntarenas,Alajuela|CRC|505|gallo pinto|Calypso:roots;Cumbia:dance
PA|latino|Ciudad de Panamá/Panama|Colón,David,Santiago,Bocas del Toro|PAB|1|sancocho|Reggaeton:m_reggaeton;Típico:roots
CO|latino|Bogotá|Cali,Barranquilla,Cartagena,Medellín|COP|3900|arepas|Vallenato:roots;Cumbia:dance;Reggaeton:m_reggaeton
VE|latino|Caracas|Valencia,Barquisimeto,Mérida,Maracaibo|VES|230|arepas|Joropo:roots;Salsa:m_salsa
EC|latino|Quito|Cuenca,Ambato,Manta,Guayaquil|USD|1|ceviche|Pasillo:love;Cumbia:dance
PE|latino|Lima|Cusco,Trujillo,Iquitos,Arequipa|PEN|3.4|ceviche|Huayno:roots;Chicha:dance
BO|latino|La Paz|Cochabamba,Sucre,Oruro,Santa Cruz|BOB|6.9|salteñas|Caporales:dance;Huayño:roots
CL|latino|Santiago|Valparaíso,Antofagasta,La Serena,Concepción|CLP|945|empanadas|Cueca:roots;Trap chileno:rap
AR|latino|Buenos Aires|Rosario,Mendoza,Mar del Plata,Córdoba|ARS|1450|empanadas|Tango:love;Cumbia villera:dance
UY|latino|Montevideo|Salto,Colonia,Punta del Este,Paysandú|UYU|40|chivito|Candombe:dance;Murga:roots
PY|latino|Asunción|Encarnación,Luque,Areguá,Ciudad del Este|PYG|7100|chipa|Guarania:love;Polca paraguaya:roots
CU|latino|La Habana/La Havane|Trinidad,Cienfuegos,Holguín,Santiago de Cuba|CUP|24|ropa vieja|Salsa:m_salsa;Son cubano:roots
DO|latino|Santo Domingo|La Vega,Puerto Plata,Punta Cana,Santiago|DOP|63|mangú|Bachata:love;Merengue:dance;Dembow:rap
PR|latino|San Juan|Ponce,Mayagüez,Caguas,Bayamón|USD|1|mofongo|Reggaeton:m_reggaeton;Salsa:m_salsa;Plena:roots
JM|caraibe|Kingston|Montego Bay,Ocho Rios,Negril,Spanish Town|JMD|160|ackee and saltfish|Dancehall:dance;Reggae:m_reggae
TT|caraibe|Port of Spain|Chaguanas,Scarborough,Arima,San Fernando|TTD|6.8|doubles|Soca:dance;Calypso:roots
BB|caraibe|Bridgetown|Holetown,Oistins,Speightstown,Bathsheba|BBD|2|cou-cou|Soca:dance;Spouge:roots
BS|caraibe|Nassau|Freeport,Marsh Harbour,George Town,West End|BSD|1|conch salad|Junkanoo:dance
GY|caraibe|Georgetown|Linden,New Amsterdam,Bartica,Lethem|GYD|209|roti|Chutney:dance;Reggae:m_reggae
SR|caraibe|Paramaribo|Nieuw Nickerie,Moengo,Albina,Lelydorp|SRD|38|pom|Kaseko:dance
BZ|caraibe|Belize City|San Ignacio,Dangriga,Placencia,Belmopan|BZD|2|rice and beans|Punta rock:dance;Brukdown:roots
LC|caraibe|Castries|Soufrière,Gros Islet,Vieux Fort,Dennery|XCD|2.7|green fig|Dennery segment:dance
GD|caraibe|St. George’s|Gouyave,Grenville,Sauteurs,Victoria|XCD|2.7|oil down|Soca:dance;Jab jab:rap
VC|caraibe|Kingstown|Georgetown,Port Elizabeth,Layou,Barrouallie|XCD|2.7|roasted breadfruit|Soca:dance;Big drum:roots
AG|caraibe|St. John’s|Codrington,Bolans,Liberta,All Saints|XCD|2.7|fungee|Soca:dance;Benna:roots
DM|caraibe|Roseau|Portsmouth,Marigot,Mahaut,Soufrière|XCD|2.7|callaloo|Bouyon:dance;Cadence:roots
KN|caraibe|Basseterre|Charlestown,Sandy Point,Cayon,Dieppe Bay|XCD|2.7|goat water|Soca:dance
AW|caraibe|Oranjestad|San Nicolas,Noord,Savaneta,Santa Cruz|AWG|1.8|keshi yena|Tumba:dance
CW|caraibe|Willemstad|Barber,Soto,Westpunt,Sint Michiel|ANG|1.8|keshi yena|Tumba:dance
HT|antilles|Port-au-Prince|Gonaïves,Jacmel,Les Cayes,Cap-Haïtien|HTG|131|riz djon djon|Kompa:love;Rara:roots;Raboday:dance
GP|antilles|Pointe-à-Pitre|Basse-Terre,Le Gosier,Sainte-Anne,Les Abymes|EUR|0.92|bokit|Zouk:love;Gwo ka:roots
MQ|antilles|Fort-de-France|Le Lamentin,Sainte-Marie,Le Marin,Schœlcher|EUR|0.92|accras|Zouk:love;Bèlè:roots
GF|antilles|Cayenne|Kourou,Matoury,Saint-Georges,Saint-Laurent|EUR|0.92|bouillon d’awara|Kasékò:dance;Zouk:love
PK|indus|Karachi|Islamabad,Multan,Peshawar,Lahore|PKR|281|biryani|Qawwali:roots;Bhangra:dance
BD|indus|Dhaka/Dacca|Sylhet,Khulna,Rajshahi,Chittagong|BDT|122|bhuna khichuri|Baul:roots
MV|indus|Malé|Addu City,Fuvahmulah,Kulhudhuffushi,Hithadhoo|MVR|15.4|mas huni|Boduberu:dance
NP|himalaya|Kathmandu/Katmandou|Lalitpur,Biratnagar,Dharan,Pokhara|NPR|142|dal bhat|Dohori:roots
BT|himalaya|Thimphu/Thimphou|Paro,Punakha,Phuntsholing,Bumthang|BTN|89|ema datshi|Rigsar:pop
LK|himalaya|Colombo|Galle,Jaffna,Negombo,Kandy|LKR|305|kottu|Baila:dance
VN|vietnam|Ho Chi Minh City/Hô Chi Minh-Ville|Huế,Hải Phòng,Đà Nẵng,Hà Nội|VND|26300|phở|V-pop:pop;Bolero:love
PH|philippines|Manila/Manille|Baguio,Iloilo,Davao,Cebu|PHP|58|adobo|OPM:love;Budots:dance;Kundiman:roots
MY|malais|Kuala Lumpur|Ipoh,Kuching,Johor Bahru,George Town|MYR|4.15|nasi lemak|Dangdut:dance;Irama Malaysia:roots
SG|malais|Singapore/Singapour|Jurong,Tampines,Bishan,Sentosa|SGD|1.3|chicken rice|Mandopop:love
BN|malais|Bandar Seri Begawan|Seria,Tutong,Kuala Belait,Bangar|BND|1.3|ambuyat|Dangdut:dance
TL|malais|Dili|Maliana,Suai,Ermera,Baucau|USD|1|ikan sabuko|Tebe-tebe:dance
KH|mekong|Phnom Penh|Battambang,Kampot,Sihanoukville,Siem Reap|KHR|4010|amok|Khmer rock:rock;Romvong:dance
LA|mekong|Vientiane|Savannakhet,Pakse,Vang Vieng,Luang Prabang|LAK|21700|laap|Lam:roots
MM|mekong|Yangon/Rangoun|Bago,Mawlamyine,Naypyidaw,Mandalay|MMK|2100|mohinga|Saing waing:roots
TW|chine2|Taipei|Tainan,Hualien,Taichung,Kaohsiung|TWD|31|beef noodles|Mandopop:pop;Hokkien pop:love
HK|chine2|Hong Kong|Kowloon,Sha Tin,Tsuen Wan,Tuen Mun|HKD|7.8|dim sum|Cantopop:pop
MO|chine2|Macau/Macao|Taipa,Coloane,Cotai|MOP|8|egg tarts|Cantopop:pop
MN|mongolie|Ulaanbaatar/Oulan-Bator|Darkhan,Erdenet,Khovd,Choibalsan|MNT|3560|buuz|Khöömii:roots
KP|coree2|Pyongyang|Hamhung,Wonsan,Nampo,Kaesong|KPW|900|naengmyeon|Trot:roots
PG|pacifique|Port Moresby|Madang,Goroka,Mount Hagen,Lae|PGK|4.2|mumu|Stringband:roots
FJ|pacifique|Suva|Nadi,Labasa,Levuka,Lautoka|FJD|2.25|kokoda|Vude:dance
SB|pacifique|Honiara|Gizo,Auki,Munda,Kirakira|SBD|8.2|poi|Bamboo band:roots
VU|pacifique|Port Vila|Luganville,Isangel,Sola,Lakatoro|VUV|120|lap lap|String band:roots
NC|pacifique|Nouméa|Dumbéa,Bourail,Koné,Lifou|XPF|110|bougna|Kaneka:roots
PF|pacifique|Papeete|Bora Bora,Moorea,Raiatea,Huahine|XPF|110|poisson cru|Tamure:dance
WS|pacifique|Apia|Salelologa,Vaitele,Lufilufi,Falealupo|WST|2.75|palusami|Siva:dance
TO|pacifique|Nukuʻalofa|Neiafu,Pangai,Haveluloto,Vaini|TOP|2.4|lu pulu|Lakalaka:roots
KI|pacifique|Tarawa|Betio,Bikenibeu,Bonriki,Kiritimati|AUD|1.52|palusami|Te buki:dance
TV|pacifique|Funafuti|Vaiaku,Nanumea,Vaitupu,Nui|AUD|1.52|pulaka|Fatele:dance
NR|pacifique|Yaren|Denigomodu,Aiwo,Anabar,Meneng|AUD|1.52|coconut fish|String band:roots
FM|pacifique|Palikir|Kolonia,Weno,Tofol,Colonia|USD|1|breadfruit|Pacific pop:pop
MH|pacifique|Majuro|Ebeye,Jaluit,Laura,Rita|USD|1|bwiro|Jobwa:roots
PW|pacifique|Koror|Ngerulmud,Airai,Melekeok,Meyuns|USD|1|taro|Matamatong:dance
GU|pacifique|Hagåtña|Dededo,Tamuning,Yigo,Mangilao|USD|1|kelaguen|Chamorrita:roots`.trim().split('\n').map(l => l.split('|'));

    // région : continent, arbres (ref), peau, plats du menu (mets), prénoms de femmes, d'hommes, styles qui complètent
    const AF = ['afro', 'rap', 'rnb', 'gospel', 'pop', 'dancehall'], EU = ['pop', 'rap', 'electro', 'rock', 'rnb', 'folk'], LAT = ['m_reggaeton', 'trap', 'popl', 'rock', 'balade', 'electro'], AR = ['popa', 'rap', 'balade', 'electro', 'rock', 'folk'], ASI = ['pop', 'balade', 'rap', 'rock', 'electro', 'folk'], CA = ['m_reggae', 'rap', 'pop', 'rnb', 'gospel', 'afro'];
    const REGIONS = {
        sahel: ['af', 'ci', 'ci', 'ci', 'Awa,Fatou,Aminata,Mariama', 'Moussa,Ibrahima,Ousmane,Amadou', AF], golfe: ['af', 'ci', 'ci', 'ci', 'Akosua,Afi,Ama,Grace', 'Kofi,Kwame,Sena,Daniel', AF],
        lusoaf: ['af', 'ci', 'ci', 'ci', 'Luena,Cesária,Nádia,Yara', 'Nelo,Djoy,Edson,Paulo', AF], centre: ['af', 'ci', 'ci', 'ci', 'Merveille,Nadine,Divine,Grâce', 'Junior,Patrick,Blaise,Christian', AF],
        est: ['af', 'ci', 'ci', 'ci', 'Amina,Wanjiru,Neema,Zuri', 'Juma,Baraka,Otieno,Elijah', AF], corne: ['af', 'ci', 'ci', 'ci', 'Hana,Selam,Liya,Amina', 'Dawit,Yonas,Abdi,Samuel', AF],
        sud: ['af', 'ci', 'ci', 'ci', 'Thandi,Naledi,Lerato,Chipo', 'Sipho,Thabo,Tendai,Kagiso', AF], ocean: ['af', 'ci', 'br', 'ci', 'Soa,Anaïs,Miora,Voahirana', 'Rado,Kevin,Naina,Ludovic', AF],
        maghreb: ['af', 'ci', 'med', 'ci', 'Yasmine,Salma,Imane,Nour', 'Yassine,Mehdi,Amine,Karim', AR], orient: ['as', 'ci', 'med', 'ci', 'Layla,Nour,Salma,Rania', 'Omar,Karim,Youssef,Ziad', AR],
        israel: ['as', 'ci', 'med', 'fr', 'Noa,Maya,Tamar,Yael', 'Noam,Itai,Daniel,Omer', AR.map(x => x === 'popa' ? 'pop' : x)], turquie: ['eu', 'fr', 'med', 'fr', 'Elif,Aylin,Zeynep,Leyla', 'Emre,Kerem,Can,Tural', EU],
        steppe: ['as', 'fr', 'th', 'cn', 'Aida,Dilnoza,Madina,Aigerim', 'Timur,Arman,Rustam,Nursultan', ASI], perse: ['as', 'fr', 'med', 'ci', 'Parisa,Shirin,Laleh,Nasrin', 'Dariush,Navid,Farhad,Omid', AR.map(x => x === 'popa' ? 'pop' : x)],
        iberie: ['eu', 'fr', 'eur', 'fr', 'Lucía,Carmen,Alba,Martina', 'Pablo,Hugo,Álvaro,Marc', ['popl', 'm_reggaeton', 'rap', 'rock', 'electro', 'balade']], portugal: ['eu', 'fr', 'eur', 'fr', 'Beatriz,Inês,Matilde,Leonor', 'Duarte,Tomás,Gonçalo,Rui', EU],
        italie: ['eu', 'fr', 'eur', 'fr', 'Giulia,Chiara,Martina,Sofia', 'Matteo,Lorenzo,Marco,Davide', EU], egee: ['eu', 'fr', 'eur', 'fr', 'Eleni,Maria,Katerina,Sofia', 'Nikos,Giorgos,Yannis,Andreas', EU],
        benelux: ['eu', 'fr', 'fr', 'fr', 'Emma,Lotte,Julie,Yasmina', 'Daan,Lukas,Noah,Bilal', EU], alpes: ['eu', 'fr', 'eur', 'de', 'Lena,Anna,Léa,Sophie', 'Jonas,Lukas,Nico,Felix', EU], france2: ['eu', 'fr', 'eur', 'fr', 'Camille,Manon,Inès,Clara', 'Hugo,Théo,Louis,Karim', EU],
        irlande: ['eu', 'fr', 'eur', 'uk', 'Aoife,Niamh,Ciara,Saoirse', 'Conor,Sean,Finn,Liam', EU], nord: ['eu', 'fr', 'eur', 'de', 'Freja,Ingrid,Astrid,Elsa', 'Erik,Magnus,Lars,Oskar', EU],
        slave: ['eu', 'fr', 'eur', 'de', 'Anna,Katarina,Milena,Daria', 'Jan,Nikola,Marek,Ivan', EU], balkan: ['eu', 'fr', 'eur', 'de', 'Elena,Ioana,Maria,Arta', 'Andrei,Adrian,Stefan,Luan', EU],
        caucase: ['eu', 'fr', 'med', 'fr', 'Nino,Ani,Mariam,Lilit', 'Giorgi,Tigran,Levan,Aram', EU], balte: ['eu', 'fr', 'eur', 'de', 'Ieva,Liis,Laura,Kristina', 'Janis,Tomas,Markus,Karl', EU],
        anglo: ['am', 'fr', 'us', 'us', 'Olivia,Chloe,Ruby,Mia', 'Liam,Jack,Noah,Cooper', EU], latino: ['am', 'ci', 'lat', 'br', 'Valentina,Camila,Sofía,Lucía', 'Mateo,Santiago,Diego,Andrés', LAT],
        caraibe: ['am', 'ci', 'ci', 'ci', 'Keisha,Naomi,Shanice,Imani', 'Jaden,Marlon,Andre,Kemar', CA], antilles: ['am', 'ci', 'ci', 'ci', 'Fabiola,Daphnée,Rose,Mirlande', 'Wilner,Jimmy,Stanley,Ricardo', CA],
        indus: ['as', 'ci', 'in', 'in', 'Ayesha,Zara,Sana,Nadia', 'Bilal,Hamza,Imran,Rahim', ASI], himalaya: ['as', 'ci', 'in', 'in', 'Sita,Anjali,Nimali,Dilani', 'Bikash,Nuwan,Ravi,Tenzin', ASI],
        vietnam: ['as', 'ci', 'kr', 'th', 'Linh,Mai,Thao,Huong', 'Minh,Nam,Long,Tuan', ASI], philippines: ['as', 'ci', 'th', 'id', 'Althea,Jasmine,Angel,Maria', 'Paolo,Miguel,Jericho,Marco', ASI],
        malais: ['as', 'ci', 'th', 'id', 'Aisyah,Mei Ling,Nurul,Farah', 'Hafiz,Wei Jie,Amir,Ravi', ASI], mekong: ['as', 'ci', 'th', 'th', 'Sophea,Dara,Thida,Chanthy', 'Sokha,Vuthy,Aung,Bounmy', ASI],
        chine2: ['as', 'kr', 'cn', 'cn', 'Yi-ting,Mei,Ka-yan,Shu-fen', 'Chun,Wei,Ka-ho,Hao', ASI], mongolie: ['as', 'fr', 'th', 'cn', 'Saran,Oyuna,Nomin,Altan', 'Bat,Temur,Ganbold,Tulga', ASI], coree2: ['as', 'kr', 'kr', 'kr', 'Eun-ha,Su-mi,Hana,Ok-ju', 'Chol,Sung-min,Yong,Jin', ASI],
        pacifique: ['as', 'ci', 'th', 'id', 'Leilani,Moana,Sina,Hina', 'Tane,Sione,Manu,Iosefa', ['m_reggae', 'pop', 'rap', 'rnb', 'gospel', 'electro']]
    };
    // Dans l'ordre de PAYS_TEXTES.langues : fr en pt de es id ja ko zh hi th vi it tr ru ar
    const STYLES = {
        afro: ['dance', ...Array(6).fill('Afrobeats'), 'アフロビーツ', '아프로비츠', '非洲节拍', 'अफ़्रोबीट्स', 'แอโฟรบีตส์', 'Afrobeats', 'Afrobeats', 'Afrobeats', 'Афробитс', 'أفروبيتس'], rap: ['rap', ...Array(6).fill('Rap'), 'ラップ', '랩', '说唱', 'रैप', 'แร็ป', 'Rap', 'Rap', 'Rap', 'Рэп', 'راب'], rnb: ['love', ...Array(16).fill('R&B')],
        gospel: ['m_gospel'], dancehall: ['dance', ...Array(6).fill('Dancehall'), 'ダンスホール', '댄스홀', '舞厅雷鬼', 'डांसहॉल', 'แดนซ์ฮอลล์', 'Dancehall', 'Dancehall', 'Dancehall', 'Дэнсхолл', 'دانسهول'], pop: ['pop', ...Array(6).fill('Pop'), 'ポップ', '팝', '流行', 'पॉप', 'ป๊อป', 'Pop', 'Pop', 'Pop', 'Поп', 'بوب'],
        electro: ['dance', 'Électro', 'Electro', 'Eletrônica', 'Electro', 'Electrónica', 'Elektro', 'エレクトロ', '일렉트로', '电子乐', 'इलेक्ट्रो', 'อิเล็กโทร', 'Electro', 'Elettronica', 'Elektro', 'Электро', 'إلكترو'], rock: ['rock', ...Array(6).fill('Rock'), 'ロック', '록', '摇滚', 'रॉक', 'ร็อก', 'Rock', 'Rock', 'Rock', 'Рок', 'روك'],
        folk: ['roots', ...Array(6).fill('Folk'), 'フォーク', '포크', '民谣', 'लोक', 'โฟล์ก', 'Dân ca', 'Folk', 'Folk', 'Фолк', 'فولك'], trap: ['rap', ...Array(6).fill('Trap'), 'トラップ', '트랩', '陷阱说唱', 'ट्रैप', 'แทรป', 'Trap', 'Trap', 'Trap', 'Трэп', 'تراب'],
        popl: ['pop', 'Pop latine', 'Latin pop', 'Pop latino', 'Latin-Pop', 'Pop latino', 'Pop Latin', 'ラテンポップ', '라틴 팝', '拉丁流行', 'लैटिन पॉप', 'ลาตินป๊อป', 'Pop Latin', 'Pop latino', 'Latin pop', 'Латино-поп', 'بوب لاتيني'], popa: ['pop', 'Pop arabe', 'Arabic pop', 'Pop árabe', 'Arab-Pop', 'Pop árabe', 'Pop Arab', 'アラブポップ', '아랍 팝', '阿拉伯流行', 'अरबी पॉप', 'ป๊อปอาหรับ', 'Pop Ả Rập', 'Pop araba', 'Arap pop', 'Арабский поп', 'بوب عربي'],
        balade: ['love', 'Ballade', 'Ballad', 'Balada', 'Ballade', 'Balada', 'Balada', 'バラード', '발라드', '抒情歌', 'बैलेड', 'บัลลาด', 'Ballad', 'Ballata', 'Balad', 'Баллада', 'بالاد']
    };
    const LIEUX = [['le grand marché', 'the main market', 'o mercado central', 'der große Markt', 'el mercado central', 'pasar besar', '中央市場', '중앙 시장', '大市场', 'बड़ा बाज़ार', 'ตลาดใหญ่', 'chợ lớn', 'il grande mercato', 'büyük pazar', 'большой рынок', 'السوق الكبير'], ['la place centrale', 'the central square', 'a praça central', 'der zentrale Platz', 'la plaza central', 'alun-alun kota', '中央広場', '중앙 광장', '中心广场', 'मुख्य चौक', 'จัตุรัสกลางเมือง', 'quảng trường trung tâm', 'la piazza centrale', 'merkez meydanı', 'центральная площадь', 'الساحة المركزية']];
    const METIERS = [['aide sur un stand du marché', 'market stall helper', 'ajudante de barraca na feira', 'Aushilfe am Marktstand', 'ayudante en un puesto del mercado', 'pembantu kios pasar', '市場の屋台スタッフ', '시장 가판대 도우미', '市场摊位帮工', 'बाज़ार की दुकान में सहायक', 'ผู้ช่วยแผงขายของในตลาด', 'phụ quầy hàng ở chợ', 'aiutante al banco del mercato', 'pazar tezgâhında yardımcı', 'помощник на рынке', 'مساعد في كشك بالسوق'], ['serveur en café', 'café server', 'atendente de café', 'Aushilfe im Café', 'camarero en una cafetería', 'pelayan kafe', 'カフェの店員', '카페 직원', '咖啡馆服务员', 'कैफ़े में वेटर', 'พนักงานคาเฟ่', 'phục vụ quán cà phê', 'cameriere in un caffè', 'kafe garsonu', 'официант в кафе', 'نادل في مقهى']];
    const SALLES = [['Café-concert du quartier', 'Neighbourhood Café', 'Café do Bairro', 'Kiezcafé', 'Café del Barrio', 'Kafe Kampung', '街角のライブカフェ', '동네 라이브 카페', '街区音乐咖啡馆', 'मोहल्ले का कैफ़े', 'คาเฟ่ดนตรีในย่าน', 'Quán nhạc khu phố', 'Caffè del quartiere', 'Mahalle Kafesi', 'Кафе по соседству', 'مقهى الحي'], ['Maison de la culture', 'Culture House', 'Casa da Cultura', 'Kulturhaus', 'Casa de la Cultura', 'Gedung Kesenian', '文化会館', '문화 회관', '文化馆', 'संस्कृति भवन', 'ศูนย์วัฒนธรรม', 'Nhà văn hóa', 'Casa della Cultura', 'Kültür Evi', 'Дом культуры', 'دار الثقافة'],
        ['Grand théâtre', 'Grand Theatre', 'Grande Teatro', 'Großes Theater', 'Gran Teatro', 'Teater Besar', '大劇場', '대극장', '大剧院', 'ग्रैंड थिएटर', 'โรงละครใหญ่', 'Nhà hát lớn', 'Gran Teatro', 'Büyük Tiyatro', 'Большой театр', 'المسرح الكبير'], ...['Arena', 'Stadium'].map(x => Array(16).fill(x))];
    const DITS = { autre: ['Mon pays n’est pas là', 'My country isn’t here', 'Meu país não está aqui', 'Mein Land fehlt', 'Mi país no está', 'Negaraku tidak ada', '自分の国がない', '우리나라가 없어요', '没有我的国家', 'मेरा देश यहाँ नहीं है', 'ไม่มีประเทศของฉัน', 'Không có nước của mình', 'Il mio paese non c’è', 'Ülkem burada yok', 'Моей страны здесь нет', 'بلدي غير موجود'], cherche: ['Cherche ton pays', 'Search your country', 'Procure seu país', 'Such dein Land', 'Busca tu país', 'Cari negaramu', '国をさがす', '나라 찾기', '搜索你的国家', 'अपना देश खोजो', 'ค้นหาประเทศของคุณ', 'Tìm nước của bạn', 'Cerca il tuo paese', 'Ülkeni ara', 'Найди свою страну', 'ابحث عن بلدك'],
        rien: ['Aucun pays trouvé', 'No country found', 'Nenhum país encontrado', 'Kein Land gefunden', 'Ningún país encontrado', 'Negara tidak ditemukan', '見つかりません', '찾을 수 없어요', '没有找到', 'कोई देश नहीं मिला', 'ไม่พบประเทศ', 'Không tìm thấy nước nào', 'Nessun paese trovato', 'Ülke bulunamadı', 'Страна не найдена', 'لم يُعثر على أي بلد'], retour: ['Retour', 'Back', 'Voltar', 'Zurück', 'Volver', 'Kembali', '戻る', '뒤로', '返回', 'वापस', 'กลับ', 'Quay lại', 'Indietro', 'Geri', 'Назад', 'رجوع'], reprendre: ['Reprendre', 'Resume', 'Retomar', 'Fortsetzen', 'Continuar', 'Lanjutkan', '続きから', '이어하기', '继续', 'जारी रखो', 'เล่นต่อ', 'Tiếp tục', 'Riprendi', 'Devam et', 'Продолжить', 'متابعة'] };
    // Monuments au loin : ceux d'un style voisin, jamais ceux d'un autre pays
    const VILLES3D = [[['tour1', 31, -8, -70], ['tour3', 27, 8, -64], ['roue', 23, 24, -56]], [['tour3', 31, -9, -70], ['tour2', 27, 7, -64]], [['tour2', 30, -7, -70], ['roue', 23, 22, -58]]], STYLES3D = { mekong: [['thai', 22, -4, -62]], indus: [['palais', 22, -5, -64]], himalaya: [['temple', 22, -5, -60]], vietnam: [['temple', 22, -5, -60], ['tour2', 27, 14, -66]], chine2: [['tour1', 31, -9, -70], ['pagode', 24, 7, -64]], mongolie: [['temple', 22, -5, -60]], coree2: [['temple', 24, -5, -60]] };
    const COULEURS = ['#C2410C', '#0F766E', '#1D4ED8', '#7E22CE', '#B91C1C', '#15803D', '#A16207', '#BE185D'], MOTS = [['Nova', 'Confetti', 'Melody', 'Comet', 'Mango', 'Papaya'], ['Turbo', 'Pixel', 'Tempo', 'Cosmo', 'Jupiter', 'Zigzag']];
    const L = o => o[Math.max(0, window.PAYS_TEXTES.langues.indexOf(window.LANG))], somme = s => [...s].reduce((n, c) => n * 31 + c.charCodeAt(0) >>> 0, 7);
    const drapeau = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0)));
    const nom = (c, langue = window.LANG || 'en') => { try { return new Intl.DisplayNames([langue], { type: 'region' }).of(c); } catch (e) { return (LIGNES.find(l => l[0] === c) || [c, , c])[2].split('/')[0]; } };
    function symbole(c) {
        if (/^(XOF|XAF|XPF)$/.test(c)) return 'F';
        try { const s = new Intl.NumberFormat('en', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol' }).formatToParts(1).find(x => x.type === 'currency').value; return s.length < 5 ? s : c; } catch (e) { return c; }
    }
    // Les six grands rivaux d'un pays : regions.js ajoute tous les autres artistes
    function rivaux([c, reg]) { const q = REGIONS[reg], g = somme(c), k = g % 4, F = q[4].split(','), M = q[5].split(','); return [0, 1, 2, 3, 4, 5].map(i => { const n = (i % 2 ? M : F)[(k + (i >> 1)) % 4], x = MOTS[i % 2][(g + i) % 6]; return i === 3 ? `DJ ${n} ${x}` : `${n} ${x}`; }); }
    function creer([c, reg, ville, autres, dev, taux, plat, styles]) {
        const [cont, ref, peau, mets, f, m, base] = REGIONS[reg], g = somme(c), F = f.split(','), M = m.split(','), k = g % 4, [ville1, villeFr] = ville.split('/');
        const miens = styles.split(';').map(s => { const [n, fam] = s.split(':'), w = fam.startsWith('m_') && fam; return w ? w : ['x_' + n.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), n, fam]; });
        const suite = base.filter(s => !miens.includes(s) && !miens.some(x => Array.isArray(x) && STYLES[s] && x[1] === STYLES[s][2])), P = {
            id: c.toLowerCase(), monde: 1, flag: drapeau(c), name: nom(c, 'en'), city: ville1, lang: 'en', color: COULEURS[g % 8], cont, ref, peau, mets, mon: STYLES3D[reg] || VILLES3D[g % 3],
            currency: { symbol: symbole(dev), code: dev, locale: 'fr-FR', rate: Math.max(.0013, Number((taux * .00165).toPrecision(3))) }, food: plat, villes: [...autres.split(','), ville1], gens: [F, M],
            rivaux: rivaux([c, reg]), prenoms: [F[0], M[0], F[1], M[1]], genres: [], venues: []
        };
        // Les textes, dans la langue choisie
        P.regler = i => {
            P.name = nom(c); P.city = window.LANG === 'fr' && villeFr || ville1; P.villes[P.villes.length - 1] = P.city; P.spot = LIEUX[g % 2][i]; P.job = METIERS[(g >> 1) % 2][i]; P.venues = SALLES.map((s, k) => k > 2 ? `${P.city} ${s[i]}` : s[i]);
            P.genres = [...miens, ...suite].slice(0, 6).map(s => { if (Array.isArray(s)) return [...s]; const d = STYLES[s] && STYLES[s].length > 1 ? null : s === 'gospel' ? 'm_gospel' : s; if (d) { const w = (window.GENRES_MONDE || []).find(x => x[0] === d) || [d, d.slice(2), 'dance']; return [w[0], window.T(w[1]), w[2]]; } return ['x_' + s, STYLES[s][i + 1], STYLES[s][0]]; });
        };
        P.regler(1);
        return P;
    }
    const sauves = () => LIGNES.filter(l => localStorage.getItem('buzzkingSim_' + l[0].toLowerCase()));
    const dernier = localStorage.getItem('buzzkingSim_pays'), ligne = LIGNES.find(l => l[0].toLowerCase() === dernier);
    if (ligne) window.PAYS.push(creer(ligne));

    // ───────── CHOISIR ─────────
    // Le jeu redémarre : le pays doit être là avant tous les autres modules
    function prendre(c) { localStorage.setItem('buzzkingSim_pays', c.toLowerCase()); location.reload(); }
    const carte = c => { let r = ''; try { const s = JSON.parse(localStorage.getItem('buzzkingSim_' + c.toLowerCase())); if (s && s.sim) r = s.player.name; } catch (e) { /* sauvegarde illisible */ }
        return `<button class="pays pays-mini" style="--c:${COULEURS[somme(c) % 8]}" onclick="PaysDuMonde.prendre('${c}')">${window.AndroidBridge ? `<u>${drapeau(c)}</u>` : `<i>${c}</i>`}<span><b>${nom(c)}</b>${r ? `<em>${L(DITS.reprendre)} : ${proteger(r)}</em>` : ''}</span></button>`; };
    // En haut du premier écran : le pays du téléphone et les parties déjà commencées
    function accueil() {
        const tel = (navigator.languages || [navigator.language]).map(x => (String(x).match(/[-_]([A-Z]{2})\b/) || [])[1]).find(c => LIGNES.some(l => l[0] === c)), l = [...new Set([...sauves().map(x => x[0]), ...(tel ? [tel] : [])])];
        return `${l.length ? `<div>${l.map(carte).join('')}</div>` : ''}<button class="btn large" onclick="PaysDuMonde.ouvrir()">🌍 ${L(DITS.autre)}</button>`;
    }
    const nu = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    function ouvrir() {
        const l = LIGNES.map(x => ({ c: x[0], n: nom(x[0]), q: nu(nom(x[0]) + ' ' + nom(x[0], 'en') + ' ' + x[2]) })).sort((a, b) => a.n.localeCompare(b.n, window.LANG)), z = document.getElementById('pays-liste');
        z.innerHTML = `<button class="btn second" onclick="choisirPays()">← ${L(DITS.retour)}</button><input id="pays-cherche" type="search" autocomplete="off" placeholder="${L(DITS.cherche)}"><div id="pays-monde"></div>`;
        const voir = q => { const t = l.filter(x => x.q.includes(nu(q))); document.getElementById('pays-monde').innerHTML = t.length ? t.map(x => carte(x.c)).join('') : `<p>${L(DITS.rien)}</p>`; };
        document.getElementById('pays-cherche').oninput = e => voir(e.target.value.trim()); voir('');
        document.getElementById('pays-ecran').scrollTop = 0;
    }
    window.PaysDuMonde = { rivaux, drapeau, LIGNES, REGIONS, creer, prendre, accueil, ouvrir };
})();
