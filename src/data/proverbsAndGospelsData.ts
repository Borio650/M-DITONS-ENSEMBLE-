import type { EmblemKind, MeditationSeed, ThemeId } from '../types/meditation';

/**
 * OCTOBRE 2027 (31 jours) :
 * Livre des Proverbes — EXACTEMENT 1 verset par jour du 1er au 31 octobre,
 * correspondant dans l'ordre aux chapitres 1 à 31 !
 */
type RawProverb = [
  chapter: number,
  verseRef: string,
  title: string,
  theme: ThemeId,
  verse: string,
  reflection: string,
  prayer: string,
  emblem: EmblemKind,
];

const OCTOBER_PROVERBS_31: RawProverb[] = [
  [1, 'Proverbes 1:7', 'Le commencement de la science', 'sagesse', 'La crainte de l’Éternel est le commencement de la science ; les insensés méprisent la sagesse et l’instruction.', 'Premier jour d’octobre, premier chapitre des Proverbes : la vraie sagesse commence dans l’humilité respectueuse devant Dieu.', 'Seigneur, ouvre mon intelligence et garde mon cœur humble pour apprendre de toi.', 'lamp'],
  [2, 'Proverbes 2:6', 'Dieu donne la sagesse', 'sagesse', 'Car l’Éternel donne la sagesse ; de sa bouche sortent la connaissance et l’intelligence.', 'La sagesse n’est pas réservée à une élite intellectuelle : elle se reçoit comme un don cherché avec sincérité.', 'Donne-moi aujourd’hui le discernement dont j’ai besoin dans mes décisions.', 'book'],
  [3, 'Proverbes 3:5-6', 'Confie-toi de tout ton cœur', 'foi', 'Confie-toi en l’Éternel de tout ton cœur, et ne t’appuie pas sur ta sagesse ; reconnais-le dans toutes tes voies, et il aplanira tes sentiers.', 'Un des joyaux les plus aimés des Proverbes : laisser Dieu tenir la carte rend la marche beaucoup plus paisible.', 'Je te confie mes chemins et mes projets sans vouloir tout deviner à l’avance.', 'path'],
  [4, 'Proverbes 4:23', 'Garde ton cœur plus que tout', 'paix', 'Garde ton cœur plus que toute autre chose, car de lui viennent les sources de la vie.', 'Tout ce que nous laissons entrer dans nos pensées façonne nos paroles et nos actes : veillons avec soin sur notre source intérieure.', 'Veille sur mon cœur aujourd’hui et garde-le pur, paisible et bienveillant.', 'heart'],
  [5, 'Proverbes 5:21', 'Sous le regard de Dieu', 'sagesse', 'Car les voies de l’homme sont devant les yeux de l’Éternel, qui observe tous ses sentiers.', 'Ce regard n’est pas celui d’un juge froid mais d’un Père fidèle qui nous encourage à choisir l’intégrité.', 'Aide-moi à vivre dans la transparence et la fidélité en chaque lieu.', 'sun'],
  [6, 'Proverbes 6:6-8', 'L’école de la constance', 'force', 'Va vers la fourmi... elle prépare en été sa nourriture, elle amasse pendant la moisson de quoi manger.', 'La régularité modeste accomplit bien plus que les grands élans sans lendemain.', 'Donne-moi le courage de la persévérance dans les petites fidélités du jour.', 'wheat'],
  [7, 'Proverbes 7:1-2', 'Conserver ses paroles', 'sagesse', 'Mon fils, retiens mes paroles, et garde avec toi mes préceptes.', 'Ce que nous gardons précieusement dans la mémoire nous protège lorsque surgissent les décisions rapides.', 'Grave ta Parole dans mon cœur comme un trésor familier.', 'scroll'],
  [8, 'Proverbes 8:11', 'Plus précieuse que les perles', 'sagesse', 'Car la sagesse vaut mieux que les perles, elle a plus de valeur que tous les objets de prix.', 'Les biens matériels s’usent, mais un jugement droit et apaisé enrichit toute une existence.', 'Apprends-moi à désirer ta sagesse plus que les réussites éphémères.', 'crown'],
  [9, 'Proverbes 9:10', 'Connaître le Saint', 'sagesse', 'Le commencement de la sagesse, c’est la crainte de l’Éternel ; et la science des saints, c’est l’intelligence.', 'Connaître Dieu transforme la manière dont nous comprenons le monde, nos relations et nos priorités.', 'Seigneur, fais grandir en moi la vraie intelligence qui vient de te connaître.', 'star'],
  [10, 'Proverbes 10:12', 'L’amour couvre toutes les fautes', 'amour', 'La haine excite les querelles, mais l’amour couvre toutes les fautes.', 'Là où la rancune attise le feu, l’amour sait choisir la discrétion, le pardon et l’apaisement.', 'Fais de moi un artisan d’apaisement et de pardon dans ma famille.', 'olive'],
  [11, 'Proverbes 11:25', 'L’âme bienfaisante sera rassasiée', 'gratitude', 'L’âme bienfaisante sera rassasiée, et celui qui arrose sera lui-même arrosé.', 'La générosité contredit les peurs du manque : donner avec joie ouvre notre propre vie à la bénédiction.', 'Aide-moi à arroser aujourd’hui la vie des autres de bonté et d’encouragement.', 'chalice'],
  [12, 'Proverbes 12:25', 'Une bonne parole réjouit', 'amour', 'L’inquiétude dans le cœur de l’homme l’abat, mais une bonne parole le réjouit.', 'Un mot sincère prononcé au bon moment peut relever quelqu’un que le souci accable.', 'Inspire-moi une bonne parole qui apporte un souffle neuf aujourd’hui.', 'dove'],
  [13, 'Proverbes 13:20', 'La valeur des compagnons', 'sagesse', 'Celui qui fréquente les sages devient sage.', 'Nous ressemblons peu à peu à ceux que nous écoutons et aux pensées que nous fréquentons.', 'Entoure ma vie de présences vraies qui élèvent vers la sagesse et la paix.', 'path'],
  [14, 'Proverbes 14:30', 'Un cœur calme, vie du corps', 'paix', 'Un cœur calme est la vie du corps, mais l’envie est la carie des os.', 'La paix intérieure rayonne jusque sur notre santé et nos relations ; se comparer vole la joie.', 'Libère mon cœur de l’envie et installe en lui un calme profond.', 'olive'],
  [15, 'Proverbes 15:1', 'Une réponse douce', 'paix', 'Une réponse douce calme la fureur, mais une parole dure excite la colère.', 'Il suffit parfois de baisser la voix et de choisir la douceur pour désamorcer un conflit naissant.', 'Mets aujourd’hui une réponse douce et sage sur mes lèvres.', 'dove'],
  [16, 'Proverbes 16:9', 'L’Éternel dirige les pas', 'foi', 'Le cœur de l’homme médite sa voie, mais c’est l’Éternel qui dirige ses pas.', 'Préparer avec sérieux est utile ; laisser à Dieu le dernier mot sur nos itinéraires apporte la sérénité.', 'Je te confie mes plans de cette semaine : dirige mes pas selon ta volonté.', 'anchor'],
  [17, 'Proverbes 17:17', 'Un ami aime en tout temps', 'amour', 'L’ami aime en tout temps, et dans le malheur il se montre un frère.', 'La fidélité amicale se prouve dans la constance, surtout lorsque la saison devient difficile.', 'Merci pour les amis fidèles et aide-moi à être un appui vrai pour les miens.', 'heart'],
  [18, 'Proverbes 18:10', 'Une tour forte', 'force', 'Le nom de l’Éternel est une tour forte ; le juste s’y réfugie, et se trouve en sûreté.', 'Une retraite sûre accessible à toute heure du jour : invoquer simplement le nom du Seigneur.', 'Je me réfugie aujourd’hui en toi, Seigneur, ma tour forte et sûre.', 'shield'],
  [19, 'Proverbes 19:21', 'Le dessein de Dieu subsiste', 'esperance', 'Il y a dans le cœur de l’homme beaucoup de projets, mais c’est le dessein de l’Éternel qui s’accomplit.', 'Quand un plan échoue, souvenons-nous que Dieu n’a jamais échoué dans son dessein bon pour nous.', 'Donne-moi un cœur souple qui sait accueillir les changements avec foi.', 'path'],
  [20, 'Proverbes 20:7', 'La joie des enfants d’un juste', 'sagesse', 'Le juste marche dans son intégrité ; heureux ses enfants après lui !', 'La cohérence silencieuse d’une vie honnête laisse le plus bel héritage qui soit.', 'Affermis mon intégrité pour que ma vie laisse une trace de paix.', 'wheat'],
  [21, 'Proverbes 21:21', 'Justice et miséricorde', 'amour', 'Celui qui poursuit la justice et la miséricorde trouve la vie, la justice et la gloire.', 'Tenir ensemble exigence de vérité et tendresse de cœur mène à une vie pleinement féconde.', 'Apprends-moi à unir toujours la vérité et la compassion.', 'olive'],
  [22, 'Proverbes 22:1', 'La réputation plus que la richesse', 'sagesse', 'La réputation est préférable à de grandes richesses, et la grâce vaut mieux que l’argent et que l’or.', 'La bienveillance et l’honnêteté construisent une confiance durable qu’aucun trésor ne peut acheter.', 'Garde mon nom et mes choix empreints de droiture et de bienveillance.', 'crown'],
  [23, 'Proverbes 23:18', 'Un avenir et une espérance', 'esperance', 'Car il est un avenir, et ton espérance ne sera pas anéantie.', 'Cette assurance simple protège de l’abattement : Dieu garantit l’avenir de ceux qui marchent avec lui.', 'Soutiens mon espérance lorsque la fatigue tente de me faire douter.', 'star'],
  [24, 'Proverbes 24:16', 'Le juste se relève', 'force', 'Car sept fois le juste tombe, et il se relève.', 'La fidélité ne signifie pas ne jamais trébucher, mais toujours saisir la main de Dieu pour se relever.', 'Quand je tombe ou doute, relève-moi avec douceur et courage.', 'flame'],
  [25, 'Proverbes 25:11', 'Des paroles dites à propos', 'sagesse', 'Comme des pommes d’or sur des ciselures d’argent, ainsi est une parole dite à propos.', 'Savoir parler avec tact — et parfois savoir se taire — est un art précieux que Dieu enseigne.', 'Donne-moi le tact et la justesse dans mes conversations aujourd’hui.', 'lamp'],
  [26, 'Proverbes 26:20', 'Éteindre la querelle', 'paix', 'Faute de bois, le feu s’éteint ; et quand il n’y a point de rapporteur, la querelle s’apaise.', 'Refuser d’alimenter les rumeurs ou les rancœurs suffit souvent à ramener la paix dans un lieu.', 'Garde ma langue de toute parole qui divise ou attise la tension.', 'waves'],
  [27, 'Proverbes 27:17', 'Le fer aiguise le fer', 'amour', 'Comme le fer aiguise le fer, ainsi un homme aiguise la personnalité de son ami.', 'Des amitiés sincères nous aident à grandir, à voir plus clair et à rester debout.', 'Merci pour les personnes qui m’aident à devenir meilleur et plus vrai.', 'anchor'],
  [28, 'Proverbes 28:13', 'Confesser et obtenir miséricorde', 'pardon', 'Celui qui cache ses transgressions ne prospère point, mais celui qui les avoue et les délaisse obtient miséricorde.', 'La lumière libère toujours : reconnaître ses torts ouvre aussitôt la porte au pardon de Dieu.', 'Donne-moi le courage de la sincérité et la paix de ta miséricorde.', 'cross'],
  [29, 'Proverbes 29:25', 'Se confier met en sécurité', 'foi', 'La crainte des hommes tend un piège, mais celui qui se confie en l’Éternel est protégé.', 'Vouloir plaire à tout prix enferme ; s’appuyer sur le regard aimant de Dieu libère et protège.', 'Libère-moi du regard inquiet des autres et enracine ma sécurité en toi.', 'shield'],
  [30, 'Proverbes 30:5', 'Toute parole est éprouvée', 'foi', 'Toute parole de Dieu est éprouvée. Il est un bouclier pour ceux qui cherchent en lui un refuge.', 'À travers les siècles, les promesses divines demeurent intactes comme un bouclier sûr.', 'Je m’appuie aujourd’hui sur ta Parole éprouvée et fidèle.', 'book'],
  [31, 'Proverbes 31:30', 'Une vie qui craint le Seigneur', 'gratitude', 'La grâce est trompeuse, et la beauté est vaine ; la femme qui craint l’Éternel est celle qui sera louée.', 'Dernier jour d’octobre, 31e et dernier chapitre des Proverbes : la véritable beauté d’une vie réside dans un cœur fidèle, sage et généreux.', 'Merci pour ces 31 jours de sagesse. Fais briller en moi une beauté intérieure qui t’honore.', 'crown'],
];

/**
 * NOVEMBRE 2027 (30 jours) :
 * Nouveau Testament — Ministère, miracles, guérisons et paraboles de Jésus
 */
type RawNT = [
  book: string,
  ref: string,
  title: string,
  theme: ThemeId,
  secondary: string,
  verse: string,
  reflection: string,
  prayer: string,
  emblem: EmblemKind,
];

const NOVEMBER_MINISTRY_MIRACLES: RawNT[] = [
  ['Matthieu', 'Matthieu 5:3', 'Heureux les pauvres en esprit', 'paix', 'Béatitudes', 'Heureux les pauvres en esprit, car le royaume des cieux est à eux !', 'En ouvrant novembre avec les Évangiles, Jésus renverse les échelles du monde : le royaume s’ouvre à ceux qui savent leur besoin de Dieu.', 'Seigneur Jésus, garde en moi un cœur simple qui t’attend et te fait place.', 'crown'],
  ['Matthieu', 'Matthieu 5:9', 'Les artisans de paix', 'paix', 'Béatitudes', 'Heureux ceux qui procurent la paix, car ils seront appelés fils de Dieu !', 'La paix ne tombe pas toujours du ciel sans nous : elle se construit par des gestes d’écoute et de réconciliation.', 'Fais de moi aujourd’hui un artisan humble de ta paix.', 'olive'],
  ['Matthieu', 'Matthieu 5:14', 'La lumière du monde', 'lumiere', 'Enseignement', 'Vous êtes la lumière du monde. Une ville située sur une montagne ne peut être cachée.', 'En reflétant la lumière de Jésus, nos vies simples éclairent notre quartier, notre travail et notre maison.', 'Que ma vie laisse passer un rayon discret et vrai de ta lumière.', 'lamp'],
  ['Matthieu', 'Matthieu 6:9-10', 'Notre Père qui es aux cieux', 'priere', 'Prière', 'Notre Père qui es aux cieux ! Que ton nom soit sanctifié ; que ton règne vienne.', 'Jésus nous apprend une prière limpide qui relie notre filiation confiante au désir du règne de Dieu.', 'Notre Père, apprends-moi à prier avec simplicité et confiance chaque matin.', 'book'],
  ['Matthieu', 'Matthieu 6:33', 'Cherchez d’abord son royaume', 'foi', 'Confiance', 'Cherchez premièrement le royaume et la justice de Dieu ; et toutes ces choses vous seront données par-dessus.', 'Remettre Dieu en premier met toutes nos autres inquiétudes à leur juste place.', 'Seigneur, que ton royaume et ta justice orientent mes choix de ce jour.', 'sun'],
  ['Matthieu', 'Matthieu 8:2-3', 'Le lépreux purifié', 'amour', 'Miracle', 'Seigneur, si tu le veux, tu peux me rendre pur. Jésus étendit la main, le toucha, et dit : Je le veux, sois pur.', 'Avant même la guérison, Jésus tend la main et touche celui que tous évitaient. Sa compassion brise l’isolement.', 'Jésus compatissant, touche aujourd’hui ce qui a besoin de guérison en moi.', 'heart'],
  ['Marc', 'Marc 4:39', 'La tempête apaisée', 'paix', 'Miracle', 'Il se réveilla, menaça le vent, et dit à la mer : Silence ! tais-toi ! Et le vent cessa, et il y eut un grand calme.', 'Dans la barque secouée par les vagues, une seule parole de Jésus installe un grand calme. Il est encore dans la barque.', 'Parle sur mes inquiétudes aujourd’hui, Seigneur, et ramène un grand calme.', 'waves'],
  ['Marc', 'Marc 5:34', 'Va en paix, ta foi t’a sauvée', 'foi', 'Miracle', 'Ma fille, ta foi t’a sauvée ; va en paix, et sois guérie de ton mal.', 'Jésus s’arrête au milieu d’une foule pressée pour honorer une femme timide et lui rendre sa dignité.', 'Merci, Jésus, de toujours t’arrêter devant une foi fragile et sincère.', 'dove'],
  ['Marc', 'Marc 6:41-42', 'La multiplication des pains', 'gratitude', 'Miracle', 'Il prit les cinq pains et les deux poissons, et, levant les yeux vers le ciel, il rendit grâces... Tous mangèrent et furent rassasiés.', 'Nos ressources paraissent parfois minuscules, mais offertes et bénies entre les mains de Jésus elles nourrissent en abondance.', 'Je dépose entre tes mains le peu que j’ai : bénis-le et multiplie-le pour le bien.', 'wheat'],
  ['Matthieu', 'Matthieu 14:27', 'Rassurez-vous, c’est moi', 'force', 'Miracle', 'Mais Jésus leur dit aussitôt : Rassurez-vous, c’est moi ; n’ayez pas peur !', 'Au cœur de la quatrième veille de la nuit, lorsque tout semble hors de contrôle, Jésus marche vers nous sur les eaux.', 'Au milieu des nuits agitées, fais-moi entendre ta voix rassurante.', 'anchor'],
  ['Matthieu', 'Matthieu 11:28', 'Venez à moi, vous qui êtes fatigués', 'paix', 'Invitation', 'Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos.', 'Aucune exigence préalable, aucune performance : simplement venir avec sa fatigue réelle et recevoir le repos promis.', 'Je viens à toi ce matin tel que je suis : accorde repos à mon âme.', 'olive'],
  ['Luc', 'Luc 5:4-6', 'La pêche miraculeuse', 'foi', 'Miracle', 'Avance en pleine eau, et jetez vos filets... Sur ta parole, je jetterai le filet.', 'Après une nuit infructueuse, Pierre obéit simplement « sur ta parole ». C’est là que survient l’abondance.', 'Sur ta parole, Seigneur, j’avance aujourd’hui avec une confiance renouvelée.', 'waves'],
  ['Luc', 'Luc 7:13-14', 'Jeune homme, lève-toi', 'esperance', 'Miracle', 'Le Seigneur, l’ayant vue, fut ému de compassion pour elle, et lui dit : Ne pleure pas ! ... Jeune homme, je te le dis, lève-toi !', 'Devant la douleur d’une mère à Naïn, Jésus agit sans même qu’on le lui demande : la compassion ouvre la porte à la vie.', 'Console ceux qui traversent le deuil et fais lever l’espérance autour d’eux.', 'sun'],
  ['Luc', 'Luc 10:33-34', 'Le bon Samaritain', 'amour', 'Parabole', 'Un Samaritain, qui voyageait, étant venu là, fut ému de compassion lorsqu’il le vit.', 'Aimer son prochain commence par ouvrir les yeux, s’arrêter sur le chemin et prendre soin concrètement.', 'Évite-moi de passer mon chemin indifférent devant celui qui souffre.', 'heart'],
  ['Luc', 'Luc 13:12-13', 'La femme courbée redressée', 'esperance', 'Miracle', 'Femme, tu es délivrée de ton infirmité. Et il lui imposa les mains. À l’instant elle se redressa.', 'Dix-huit ans sans pouvoir lever les yeux vers le ciel : une rencontre avec Jésus redresse et rend la louange.', 'Redresse aujourd’hui ce qui courbe mon cœur et rends-moi la joie.', 'dove'],
  ['Luc', 'Luc 15:4-5', 'La brebis retrouvée', 'pardon', 'Parabole', 'Lequel de vous, s’il a cent brebis... ne laisse les quatre-vingt-dix-neuf autres... pour aller après celle qui est perdue ?', 'Dieu ne se résigne jamais à l’absence d’un seul enfant : il cherche avec persévérance et se réjouit quand il retrouve.', 'Merci, Bon Berger, de m’avoir cherché et ramené avec tant de douceur.', 'wheat'],
  ['Luc', 'Luc 15:20', 'Le père court à sa rencontre', 'pardon', 'Parabole', 'Comme il était encore loin, son père le vit et fut ému de compassion, il courut se jeter à son cou et le baisa.', 'Le sommet des paraboles : un père qui scrute l’horizon et court accueillir l’enfant qui rentre à la maison.', 'Merci, Père, pour cet accueil immense qui ne me ferme jamais ta porte.', 'heart'],
  ['Luc', 'Luc 17:15-16', 'Revenir dire merci', 'gratitude', 'Miracle', 'L’un d’eux, se voyant guéri, revint sur ses pas, glorifiant Dieu à haute voix.', 'Dix guéris, un seul revenu pour remercier : cultiver la mémoire des grâces ouvre le cœur au salut profond.', 'Je reviens vers toi ce matin simplement pour te dire merci.', 'harp'],
  ['Luc', 'Luc 18:27', 'Possible à Dieu', 'foi', 'Enseignement', 'Ce qui est impossible aux hommes est possible à Dieu.', 'Lorsque nos calculs déclarent l’affaire close, la puissance créatrice de Dieu reste intacte.', 'Seigneur, j’accueille aujourd’hui ce qui me dépasse en croyant en ta puissance.', 'star'],
  ['Luc', 'Luc 19:5-6', 'Aujourd’hui dans ta maison', 'pardon', 'Rencontre', 'Zachée, hâte-toi de descendre ; car il faut que je demeure aujourd’hui dans ta maison.', 'Jésus s’invite sans reproche à la table de celui que tout le monde jugeait — et cette accueil transforme sa vie entière.', 'Entre librement aujourd’hui dans ma maison et transforme mon cœur.', 'lamp'],
  ['Jean', 'Jean 2:5', 'Les noces de Cana', 'gratitude', 'Miracle', 'Sa mère dit aux serviteurs : Faites tout ce qu’il vous dira.', 'Premier signe accompli par Jésus : dans une fête humaine où le vin manque, Dieu change l’ordinaire en joie nouvelle.', 'Seigneur, aide-moi à faire simplement ce que tu me demandes aujourd’hui.', 'chalice'],
  ['Jean', 'Jean 4:14', 'L’eau vive', 'esperance', 'Rencontre', 'Celui qui boira de l’eau que je lui donnerai n’aura jamais soif.', 'Jésus rencontre la femme samaritaine à midi et lui révèle une source intérieure qui ne tarit jamais.', 'Désaltère aujourd’hui ma soif profonde de sens et de paix.', 'waves'],
  ['Jean', 'Jean 5:8', 'Lève-toi et marche', 'force', 'Miracle', 'Lève-toi, lui dit Jésus, prends ton lit, et marche.', 'Près de la piscine de Béthesda, Jésus réveille une volonté endormie depuis trente-huit ans et redonne mouvement à la vie.', 'Éveille aujourd’hui mon cœur à la confiance et fais-moi avancer.', 'path'],
  ['Jean', 'Jean 6:35', 'Le pain de vie', 'foi', 'Enseignement', 'Je suis le pain de vie. Celui qui vient à moi n’aura jamais faim.', 'Comme le pain nourrit le corps chaque jour, la présence de Jésus nourrit et soutient l’âme au quotidien.', 'Rassasie mon cœur ce matin de ta Parole et de ta présence.', 'wheat'],
  ['Jean', 'Jean 8:12', 'La lumière de la vie', 'lumiere', 'Enseignement', 'Je suis la lumière du monde ; celui qui me suit ne marchera pas dans les ténèbres, mais il aura la lumière de la vie.', 'Suivre Jésus éclaire le chemin un pas après l’autre sans jamais nous laisser dans la nuit complète.', 'Conduis mes pas aujourd’hui loin des ombres, dans ta lumière.', 'sun'],
  ['Jean', 'Jean 9:25', 'J’étais aveugle, et maintenant je vois', 'lumiere', 'Miracle', 'Je sais une chose, c’est que j’étais aveugle et que maintenant je vois.', 'Le plus simple et le plus fort témoignage du monde : raconter concrètement comment Jésus a ouvert nos yeux.', 'Ouvre encore mes yeux intérieurs sur ta grâce dans ma vie.', 'lamp'],
  ['Jean', 'Jean 10:11', 'Le bon berger', 'amour', 'Enseignement', 'Je suis le bon berger. Le bon berger donne sa vie pour ses brebis.', 'Nous ne sommes pas des numéros perdus dans un troupeau anonyme : le Berger connaît chacun par son nom.', 'Merci de me connaître par mon nom et de veiller sur moi.', 'olive'],
  ['Jean', 'Jean 11:25', 'La résurrection et la vie', 'esperance', 'Miracle', 'Je suis la résurrection et la vie. Celui qui croit en moi vivra, quand même il serait mort.', 'Devant le tombeau de Lazare, Jésus pleure avec ses amis puis appelle la vie hors de la pierre roulée.', 'Appelle à la vie ce qui semble éteint ou fatigué dans ma journée.', 'cross'],
  ['Jean', 'Jean 14:27', 'Je vous laisse la paix', 'paix', 'Promesse', 'Je vous laisse la paix, je vous donne ma paix. Je ne vous la donne pas comme le monde la donne.', 'La paix de Jésus ne dépend pas de l’absence de bruit mais de sa présence fidèle dans le cœur.', 'Reçois mon inquiétude et dépose en moi ta paix durable.', 'dove'],
  ['Jean', 'Jean 15:5', 'La vigne et les sarments', 'force', 'Enseignement', 'Je suis le cep, vous êtes les sarments. Celui qui demeure en moi et en qui je demeure porte beaucoup de fruit.', 'En terminant novembre, retenons ce secret : demeurer attaché à Jésus suffit à porter du fruit en saison.', 'Aide-moi à demeurer simplement en toi chaque heure de cette journée.', 'olive'],
];

/**
 * DÉCEMBRE 2027 (31 jours) :
 * Nouveau Testament — L'Avent, les prophéties, la naissance de Jésus,
 * les bergers, les mages, la lumière de Noël et l'action de grâce de fin d'année.
 */
const DECEMBER_NATIVITY_CHRISTMAS: RawNT[] = [
  ['Ésaïe', 'Ésaïe 9:2', 'Une grande lumière', 'lumiere', 'Avent', 'Le peuple qui marchait dans les ténèbres voit une grande lumière.', 'Entrons en décembre dans l’attente joyeuse de la naissance de Jésus : la promesse d’une lumière qui traverse la nuit.', 'Prépare mon cœur en ce début de décembre à accueillir ta grande lumière.', 'star'],
  ['Ésaïe', 'Ésaïe 7:14', 'Emmanuel, Dieu avec nous', 'esperance', 'Prophétie', 'Voici, la jeune fille deviendra enceinte, elle enfantera un fils, et elle lui donnera le nom d’Emmanuel.', 'Au cœur de l’hiver, la promesse éblouissante d’un Dieu qui ne reste pas lointain mais choisit d’être « avec nous ».', 'Merci, Emmanuel, d’habiter au milieu de nos joies comme de nos hivers.', 'flame'],
  ['Ésaïe', 'Ésaïe 9:6', 'Prince de la paix', 'paix', 'Prophétie', 'Car un enfant nous est né, un fils nous est donné... On l’appellera Admirable, Conseiller, Dieu puissant, Père éternel, Prince de la paix.', 'Le pouvoir de Dieu entre dans le monde sous les traits d’un nouveau-né qui porte la paix.', 'Prince de la paix, viens régner avec douceur dans mon foyer.', 'crown'],
  ['Michée', 'Michée 5:2', 'Bethléem, petite mais choisie', 'esperance', 'Prophétie', 'Et toi, Bethléem Éphrata, petite entre les milliers de Juda, de toi sortira pour moi celui qui dominera.', 'Dieu aime choisir les lieux discrets et humbles pour accomplir ses plus grandes œuvres.', 'Apprends-moi à ne jamais mépriser les petits commencements.', 'star'],
  ['Luc', 'Luc 1:13-14', 'Ta prière a été exaucée', 'priere', 'Annonce', 'Ne crains point, Zacharie ; car ta prière a été exaucée... Il sera pour toi un sujet de joie et d’allégresse.', 'Même après des années de silence, Dieu n’oublie jamais les prières sincères déposées devant lui.', 'Seigneur, ravive ma foi dans l’attente de tes réponses.', 'lamp'],
  ['Luc', 'Luc 1:28', 'Le Seigneur est avec toi', 'paix', 'Annonciation', 'Je te salue, toi à qui une grâce a été faite ; le Seigneur est avec toi.', 'L’histoire de Noël commence dans une maison ordinaire de Nazareth par une salutation de grâce et de paix.', 'Rappelle-moi aujourd’hui cette parole apaisante : le Seigneur est avec moi.', 'dove'],
  ['Luc', 'Luc 1:30', 'Ne crains point', 'foi', 'Annonciation', 'L’ange lui dit : Ne crains point, Marie ; car tu as trouvé grâce devant Dieu.', 'Chaque fois que Dieu entre dans une vie, sa première parole rassure le cœur humain : « Ne crains point ».', 'Chasse mes inquiétudes par la certitude de ta grâce bienveillante.', 'heart'],
  ['Luc', 'Luc 1:37', 'Rien n’est impossible à Dieu', 'foi', 'Annonciation', 'Car rien n’est impossible à Dieu.', 'Une courte phrase qui soutient la foi face aux promesses qui semblent dépasser la logique humaine.', 'Seigneur, affermis ma confiance dans ta toute-puissance aimante.', 'sun'],
  ['Luc', 'Luc 1:38', 'Qu’il me soit fait selon ta parole', 'foi', 'Obéissance', 'Marie dit : Je suis la servante du Seigneur ; qu’il me soit fait selon ta parole !', 'La disponibilité humble et confiante ouvre la porte aux merveilles de Dieu.', 'Je te dis oui aujourd’hui, Seigneur, dans la confiance et la paix.', 'olive'],
  ['Luc', 'Luc 1:46-47', 'Mon âme exalte le Seigneur', 'gratitude', 'Magnificat', 'Mon âme exalte le Seigneur, et mon esprit se réjouit en Dieu, mon Sauveur.', 'L’attente de Marie déborde en chant de gratitude : la joie de Noël naît d’un cœur qui reconnaît l’action de Dieu.', 'Que mon âme te loue aujourd’hui pour ta fidélité envers moi.', 'harp'],
  ['Luc', 'Luc 1:78-79', 'Le soleil levant', 'lumiere', 'Cantique', 'Grâce aux entrailles de la miséricorde de notre Dieu, en vertu de laquelle le soleil levant nous a visités d’en haut.', 'Comme l’aube dissipe doucement l’obscurité, la venue de Jésus vient éclairer ceux qui sont dans l’ombre.', 'Éclaire les zones sombres de ce monde par la douceur de ton lever de soleil.', 'sun'],
  ['Matthieu', 'Matthieu 1:20', 'Joseph, ne crains pas', 'paix', 'Annonce', 'Joseph, fils de David, ne crains pas de prendre avec toi Marie, ta femme.', 'Joseph choisit le courage silencieux de la confiance et de la protection : un pilier humble de la nuit de Noël.', 'Donne-moi la force discrète et fidèle de Joseph pour protéger les miens.', 'shield'],
  ['Matthieu', 'Matthieu 1:21', 'Il sauvera son peuple', 'pardon', 'Nom de Jésus', 'Tu lui donneras le nom de Jésus ; c’est lui qui sauvera son peuple de ses péchés.', 'Le nom même de Jésus signifie « Dieu sauve » : toute sa mission est déjà inscrite dans son nom.', 'Merci, Jésus, d’être venu sauver et restaurer avec tant de miséricorde.', 'cross'],
  ['Matthieu', 'Matthieu 1:23', 'Dieu avec nous', 'amour', 'Emmanuel', 'On lui donnera le nom d’Emmanuel, ce qui signifie Dieu avec nous.', 'Au milieu des joies comme des solitudes de décembre, une certitude lumineuse : Dieu est avec nous.', 'Reste tout près de moi et de ceux qui se sentent seuls en cette saison.', 'heart'],
  ['Luc', 'Luc 2:4-5', 'En route vers Bethléem', 'foi', 'Nativité', 'Joseph aussi monta de la Galilée... vers la ville de David, appelée Bethléem.', 'Même un décret impérial sert le plan discret de Dieu pour accomplir ses promesses anciennes.', 'Guide mes déplacements et mes projets dans ta fidélité souveraine.', 'path'],
  ['Luc', 'Luc 2:7', 'Pas de place à l’hôtellerie', 'amour', 'Nativité', 'Elle enfanta son fils premier-né. Elle l’emmaillota, et le coucha dans une crèche, parce qu’il n’y avait pas de place pour eux dans l’hôtellerie.', 'Le Roi du ciel s’est contenté d’une mangeoire. Ouvrons-lui aujourd’hui une vraie place dans notre emploi du temps et notre cœur.', 'Seigneur, fais que mon cœur ne soit jamais trop encombré pour t’accueillir.', 'flame'],
  ['Luc', 'Luc 2:8-9', 'La gloire brille pour les bergers', 'lumiere', 'Nativité', 'Il y avait, dans cette même contrée, des bergers qui passaient dans les champs les veilles de la nuit... la gloire du Seigneur resplendit autour d’eux.', 'La première grande annonce de Noël n’est pas adressée aux palais mais à des bergers modestes qui veillent dans la nuit.', 'Merci d’appeler les humbles et les travailleurs ordinaires dans ta lumière.', 'star'],
  ['Luc', 'Luc 2:10', 'Une grande joie pour tout le peuple', 'gratitude', 'Nativité', 'Ne craignez point ; car je vous annonce une bonne nouvelle, qui sera pour tout le peuple le sujet d’une grande joie.', 'L’Évangile est avant tout une bonne nouvelle universelle qui n’exclut personne de la joie.', 'Fais rayonner autour de moi cette bonne nouvelle pleine de joie.', 'sun'],
  ['Luc', 'Luc 2:11', 'Aujourd’hui vous est né un Sauveur', 'esperance', 'Nativité', 'C’est qu’aujourd’hui, dans la ville de David, il vous est né un Sauveur, qui est le Christ, le Seigneur.', 'Trois titres qui résument tout Noël : Sauveur pour nos cœurs, Christ attendu, Seigneur de notre vie.', 'Je t’accueille aujourd’hui comme mon Sauveur et mon Seigneur.', 'crown'],
  ['Luc', 'Luc 2:14', 'Paix sur la terre', 'paix', 'Chant des anges', 'Gloire à Dieu dans les lieux très hauts, et paix sur la terre parmi les hommes qu’il agrée !', 'Quand Dieu est honoré en haut, sa paix descend doucement sur les foyers et sur les cœurs ici-bas.', 'Répands ta paix sur la terre et dans nos relations familiales.', 'olive'],
  ['Luc', 'Luc 2:16-17', 'Les bergers s’empressent', 'foi', 'Bergers', 'Ils y allèrent en hâte, et ils trouvèrent Marie et Joseph, et le petit enfant couché dans la crèche.', 'Après avoir entendu la nouvelle, les bergers marchent vers la crèche puis racontent simplement ce qu’ils ont vu.', 'Donne-moi cet empressement joyeux à te chercher et à témoigner de toi.', 'path'],
  ['Luc', 'Luc 2:19', 'Garder et repasser dans son cœur', 'priere', 'Méditation', 'Marie gardait toutes ces choses, et les repassait dans son cœur.', 'Le modèle même de la méditation biblique : garder une parole de Dieu et la laisser mûrir doucement dans le silence du cœur.', 'Apprends-moi à garder et méditer tes paroles dans la paix de mon cœur.', 'book'],
  ['Matthieu', 'Matthieu 2:1-2', 'Nous avons vu son étoile', 'lumiere', 'Mages', 'Où est le roi des Juifs qui vient de naître ? car nous avons vu son étoile en Orient.', 'Des chercheurs venus de loin lèvent les yeux vers une étoile et osent se mettre en marche vers le Roi nouveau-né.', 'Attire vers ta lumière tous ceux qui cherchent un sens véritable à leur vie.', 'star'],
  ['Matthieu', 'Matthieu 2:10-11', 'Une très grande joie', 'gratitude', 'Mages', 'Quand ils aperçurent l’étoile, ils furent saisis d’une très grande joie... Ils ouvrirent leurs trésors, et lui offrirent en présent de l’or, de l’encens et de la myrrhe.', 'À l’approche de Noël, les mages nous enseignent que la vraie adoration ouvre nos trésors avec joie.', 'Je t’offre ce que j’ai de plus vrai : mon temps, mon cœur et ma confiance.', 'crown'],
  ['Jean', 'Jean 1:14', 'La Parole faite chair', 'amour', 'Noël', 'Et la parole a été faite chair, et elle a habité parmi nous, pleine de grâce et de vérité.', 'En ce 25 décembre, célébrons le mystère lumineux de Noël : la Parole éternelle de Dieu est venue planter sa tente tout près de nous.', 'Joyeux Noël, Seigneur Jésus ! Merci d’avoir habité parmi nous, plein de grâce et de vérité.', 'flame'],
  ['Jean', 'Jean 1:4-5', 'La lumière luit dans les ténèbres', 'lumiere', 'Noël', 'En elle était la vie, et la vie était la lumière des hommes. La lumière luit dans les ténèbres, et les ténèbres ne l’ont point reçue.', 'Les ténèbres ne peuvent jamais étouffer la vraie lumière de Christ : elle continue de briller avec constance.', 'Que ta lumière invincible continue d’éclairer mon chemin et celui des miens.', 'lamp'],
  ['Jean', 'Jean 1:12', 'Enfants de Dieu', 'amour', 'Grâce', 'Mais à tous ceux qui l’ont reçue... elle a donné le pouvoir de devenir enfants de Dieu.', 'Accueillir l’enfant de Bethléem nous fait devenir nous-mêmes enfants bien-aimés de la maison du Père.', 'Merci pour ce cadeau incomparable : appartenir à ta famille pour toujours.', 'heart'],
  ['Jean', 'Jean 1:16', 'Grâce sur grâce', 'gratitude', 'Plénitude', 'Et nous avons tous reçu de sa plénitude, et grâce pour grâce.', 'Les grâces de Dieu ne s’épuisent pas à la fin d’une année : elles se succèdent comme des vagues douces sur la rive.', 'Je te bénis pour chaque grâce reçue au fil des douze mois de cette année.', 'waves'],
  ['Luc', 'Luc 2:29-30', 'Le cantique de Siméon', 'paix', 'Promesse', 'Maintenant, Seigneur, tu laisses ton serviteur s’en aller en paix, selon ta parole. Car mes yeux ont vu ton salut.', 'Attendre Dieu toute une vie trouve sa récompense lumineuse : voir sa promesse accomplie et reposer en paix.', 'Garde mon cœur fidèle et paisible dans l’attente de tes promesses.', 'dove'],
  ['Luc', 'Luc 2:52', 'Croître en sagesse et en grâce', 'sagesse', 'Croissance', 'Et Jésus croissait en sagesse, en stature, et en grâce, devant Dieu et devant les hommes.', 'L’enfant de Noël grandit dans la patience du quotidien : nous aussi sommes appelés à croître doucement chaque année.', 'Fais-moi grandir encore en sagesse, en douceur et en grâce devant toi.', 'wheat'],
  ['Apocalypse', 'Apocalypse 21:5', 'Je fais toutes choses nouvelles', 'esperance', 'Fin d’année', 'Et celui qui était assis sur le trône dit : Voici, je fais toutes choses nouvelles.', 'En ce 31 décembre 2027, après 365 jours de méditations partagées, entrons dans demain avec la certitude que Dieu renouvelle toute chose.', 'Merci pour ces 365 jours dans ta Parole. Renouvelle nos cœurs et bénis l’année qui vient.', 'star'],
];

export function buildProverbsAndNT(): MeditationSeed[] {
  const oct: MeditationSeed[] = OCTOBER_PROVERBS_31.map(
    ([chapter, verseRef, title, theme, verse, reflection, prayer, emblem]) => ({
      title,
      reference: verseRef,
      book: 'Proverbes',
      testament: 'Ancien Testament',
      section: 'proverbes',
      theme,
      secondaryTheme: `Proverbes · Chapitre ${chapter}/31`,
      verse,
      reflection,
      prayer,
      emblem,
      palette: 'amber',
      readMinutes: 2,
    }),
  );

  const nov: MeditationSeed[] = NOVEMBER_MINISTRY_MIRACLES.map(
    ([book, reference, title, theme, secondary, verse, reflection, prayer, emblem]) => ({
      title,
      reference,
      book,
      testament: 'Nouveau Testament',
      section: 'nouveau_testament',
      theme,
      secondaryTheme: `${secondary} · ${book}`,
      verse,
      reflection,
      prayer,
      emblem,
      palette: 'crimson',
      readMinutes: 3,
    }),
  );

  const dec: MeditationSeed[] = DECEMBER_NATIVITY_CHRISTMAS.map(
    ([book, reference, title, theme, secondary, verse, reflection, prayer, emblem]) => ({
      title,
      reference,
      book,
      testament: book === 'Ésaïe' || book === 'Michée' ? 'Ancien Testament' : 'Nouveau Testament',
      section: 'nouveau_testament',
      theme,
      secondaryTheme: `${secondary} · ${book}`,
      verse,
      reflection,
      prayer,
      emblem,
      palette: 'bronze',
      readMinutes: 3,
    }),
  );

  return [...oct, ...nov, ...dec];
}
