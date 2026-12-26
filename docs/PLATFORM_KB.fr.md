# Biography Library — Base de connaissances de la plateforme

Version: 1.39 — 2026-12-27

<!-- internal -->
Langue de cette traduction : français. Aligner sur docs/PLATFORM_KB.md (EN). Après toute modification : npm run kb:sync.
<!-- /internal -->

## account_and_biography_model
<!-- public-title: Un compte, une biographie -->

Chaque compte gère une seule biographie : autobiographie ou mémorial (choix irréversible à la création). Impossible d'ajouter une seconde biographie. Autobiographie + mémorial : deux comptes avec e-mails différents. Plusieurs mémoriaux : un compte par personne. Perspectives multiples sur un défunt : comptes séparés. Création via /onboarding. Questions : https://biographylibrary.org/contacts

Supprimer. Quand vous supprimez une biographie ou votre compte, le texte, les photos, les fichiers et les copies conservées dans l’archive sont retirés. Il ne reste qu’un index sans texte ni données personnelles, et l’identifiant UM continue de répondre qu’il a été émis. Les copies de sauvegarde sont effacées dans les 30 jours. Après avoir supprimé une biographie, vous pouvez en créer une autre avec l’introduction, y compris un mémorial.

## platform_intro
<!-- public-title: Qu’est-ce que Biography Library -->

Biography Library est une archive numérique permanente, open source et à but non lucratif, gérée par une association à Lugano. L’application et l’inférence IA d’écriture tournent en Suisse (Infomaniak). La base de données et la connexion sont sur Supabase, en Suisse. Si vous utilisez les réponses vocales, elles peuvent être générées dans l’Union européenne. Les utilisateurs écrivent des autobiographies ou des biographies de membres directs de la famille décédés. Ce n'est pas un réseau social ni une entreprise commerciale de données. L'assistant Aide explique le fonctionnement de la plateforme en langage clair et simple. Il ne fournit pas de conseils juridiques, médicaux, fiscaux ou psychologiques. En cas de doute, orientez vers https://biographylibrary.org/contacts.

## manifesto
<!-- public-title: Principes -->

Principes clés : (1) Chaque vie mérite d'être mémorisée. (2) Seulement votre autobiographie ou celle d'un membre direct de la famille décédé. (3) Open source AGPL v3. (4) IA open source éthique pour aider à écrire (Infomaniak en Suisse) ; ne remplace pas la voix de l’auteur ; désactivable. La voix parlée peut utiliser un fournisseur UE. (5) Identité déclarée à l'inscription, 18+. (6) Confidentialité : visibilité privée, avec le lien seulement ou publique ; données jamais vendues. (7) Modération stricte des contenus illégaux/nocifs. (8) Pas de publicité ni vente de données. (9) Engagement de préservation à long terme. (10) Gouvernance association à but non lucratif à Lugano.

## registration_and_onboarding
<!-- public-title: Inscription et introduction -->

Inscription : prénom, nom, e-mail, mot de passe. 18 ans minimum. Les nouveaux comptes rejoignent une liste d’attente : l’accueil / est la landing ; la connexion est sur /login. Après confirmation de l’e-mail, seule la date d’inscription s’affiche, jamais le numéro de file. Quand l’association accorde l’accès, complétez l’assistant sur /onboarding (pas depuis l’accueil) pour créer votre unique biographie : type, déclarations légales, titre ou noms et visibilité. On ne choisit plus entre chapitres guidés, import ou texte déjà prêt : on arrive sur une page vide. L’accueil affiche seulement la biographie existante. Catalogue et résolveur UM restent publics.

Connexion longue : cochez « Rester connecté sur cet appareil » en vous connectant, ou activez-la dans Paramètres, Appareils connectés. Elle dure 12 mois et se renouvelle à chaque utilisation ; elle convient à un téléphone préparé par un proche pour la personne qui raconte. Sur iPhone et iPad, ajoutez d’abord l’app à l’écran d’accueil, puis connectez-vous depuis celle-ci. Dans les Paramètres, vous pouvez déconnecter un téléphone perdu (il peut rester ouvert une heure au maximum) ou vous déconnecter de tous les appareils. Se déconnecter ne ferme que l’appareil utilisé. Changer le mot de passe déconnecte tous les appareils.

Deux façons d’utiliser l’app : l’accueil vous salue et propose à chaque ouverture deux grands boutons. « Raconter » est le mode simplifié : une question à la fois, en grandes lettres et à écouter si vous voulez, et un seul bouton principal pour parler, avec une pause. Vous relisez ensuite vos mots, et rien n’entre dans la biographie tant que vous n’avez pas choisi « C’est bien ainsi ». Le parcours compte neuf sujets de sept questions chacun ; il est enregistré dans votre compte et reprend là où vous vous étiez arrêté. Vous pouvez choisir une autre question ou un autre sujet. Les neuf sujets deviennent des chapitres : chaque récit va dans le sien, quel que soit l’ordre dans lequel vous racontez. « Relire la biographie » montre un chapitre à la fois ou toute la biographie et la lit à voix haute avec la voix d’Echo, en italien, anglais, français et allemand. La voix d’Echo est produite par un service en France, qui reçoit le texte à lire ; pour les autres langues, ou si le service ne répond pas, ce sont les voix installées sur l’appareil qui lisent. Sous chaque passage, « Modifier » vous permet de dire ce qui est faux, même plusieurs choses à la fois (par exemple « C’était Locarno, pas Lugano »), ou de dire la phrase comme elle doit être, d’ajouter quelque chose ou, s’il s’agit d’un récit, de le raconter à nouveau ou de le supprimer. La correction montre les phrases entières, avant et après, avec les nouveaux mots soulignés. Avec « Corriger encore », on continue à partir du texte déjà corrigé, et rien n’est enregistré tant que vous n’avez pas choisi « C’est bien ainsi ». « Écrire et raconter » est le mode expert : la page, Echo, les photos et la publication. Pour changer, revenez à l’accueil ou, dans « Raconter », ouvrez Paramètres, où se trouvent aussi la taille des lettres et le contraste plus fort. « Raconter » demande les fonctions d’IA activées et un texte encore modifiable. Pour les mémoriaux, il affiche le nom de la personne dont on se souvient et pose d’autres questions, pensées pour ceux qui racontent la vie d’autrui. Un récit fait au téléphone s’ajoute à son chapitre et n’est pas effacé par un éditeur resté ouvert sur un autre appareil. Pendant que vos mots deviennent du texte, vous pouvez choisir « Je le ferai plus tard » : l’enregistrement reste sur l’appareil et vous le reprenez quand vous voulez. Une correction ou un ajout interrompu revient au passage concerné.

Version de l’application : en bas des Paramètres, vous voyez quelle version vous utilisez et si c’est la dernière. Si l’application ouverte est restée en arrière, un avis propose « Mettre à jour ». Elle ne se recharge jamais seule et l’avis n’apparaît pas pendant un enregistrement ni tant qu’un texte n’est pas sauvegardé.

Six mois pour terminer : une biographie jamais publiée doit être terminée dans les 6 mois. L’accueil affiche la date. Dans les trois derniers mois, et à l’échéance, vous y choisissez : la publier pour tout le monde, la partager seulement avec les personnes qui ont le lien, ou prendre 6 mois de plus, une seule fois. Nous espérons que vous la publierez, mais le choix vous appartient toujours : rien n’est partagé ni supprimé automatiquement. Sans choix de votre part, la biographie est mise en pause : vous pouvez la lire et la télécharger, et la modifier à nouveau dès que vous choisissez. En cas de maladie ou de deuil, écrivez à support@biographylibrary.org. Pour les personnes qui avaient déjà un compte, les 6 mois commencent quand elles acceptent les textes mis à jour.

Votre voix : dans les Paramètres, vous pouvez signer un consentement écrit pour conserver jusqu’à 5 courts extraits de votre voix, environ 3 minutes en tout, pris dans les enregistrements faits dans l’application après la signature. C’est facultatif. Les extraits sont seulement conservés, jamais publiés ni utilisés à d’autres fins. Vous pouvez les réécouter, les supprimer ou retirer votre consentement, ce qui efface tout. Les fichiers enregistrés en dehors de l’application ne sont pas utilisés.

Textes mis à jour : quand la politique de confidentialité ou les Conditions changent de façon substantielle, l’application vous demande de les accepter. Sans accepter, vous pouvez toujours lire et télécharger votre biographie ou supprimer votre compte.

Nouveautés : quand une fonction importante arrive, l’accueil affiche un avis qui l’explique. Il reste jusqu’à ce que vous choisissiez « J’ai compris », sur chaque appareil que vous utilisez. S’il y en a plusieurs, vous voyez le plus récent et « Voir les nouveautés précédentes » ouvre les autres.

<!-- internal -->
Non disponible pour les comptes de l’équipe.
<!-- /internal -->

## writing_modes
<!-- public-title: Comment écrire -->

Une seule page, comme un traitement de texte. Il n’y a pas de chapitres de vie déjà écrits ni de mode texte libre. Les chapitres sont les titres que l’auteur marque. Sans titres, le texte reste entier : les chapitres s’ajoutent ensuite, on ne les invente pas. Echo peut proposer un ordre, par exemple chronologique, et laisse de la place à la réflexion, pas à une liste de faits.

Pendant que vous travaillez sur une biographie, Echo conserve une mémoire privée de votre conversation : l'historique de la discussion, un résumé mis à jour et de courtes notes, par exemple les personnes que vous mentionnez, vos préférences, les décisions prises et les sujets encore ouverts. Il utilise cette mémoire uniquement pour vous aider à reprendre votre travail là où vous l'aviez laissé et pour vous suggérer des questions lorsqu'il semble manquer quelque chose. Cette mémoire ne fait jamais partie de la biographie et n'est jamais montrée aux lecteurs. Elle est effacée lorsque la biographie est publiée, ainsi que si vous désactivez les fonctions d'IA ou supprimez la biographie ou votre compte. Pour savoir comment les données liées à l'IA sont traitées, consultez la Politique de confidentialité.

## ai_tools
<!-- public-title: Outils d’écriture IA -->

La vérification grammaticale se trouve dans le panneau Echo sous la page (à côté des boutons du microphone et d’envoi), pas dans un menu de la barre de mise en forme. Sélectionnez le passage à vérifier, jusqu'à 4000 caractères (par exemple un paragraphe), et appuyez sur Vérifier la Grammaire : seul ce passage est vérifié (fautes de frappe et syntaxe, sens préservé) avec Apertus. Si rien n'est sélectionné, ou si la sélection est trop longue, un avis apparaît et rien n'est envoyé à l'IA. Le compteur d'usage reste dans la barre de mise en forme, au-dessus du nombre de caractères, à la hauteur des boutons. Limites journalières (40) et hebdomadaires (200) : chaque vérification compte pour une. Les messages d’Echo et l’écoute ont leurs propres limites. Réinitialisation minuit UTC et lundi UTC. L'IA n'invente pas de faits et ne publie pas seule. Echo et le contrôle grammatical corrigent votre texte sans changer votre voix : ils n'ajoutent ni faits, ni images, ni émotion, et ne rendent pas dramatique un fait simple. Vous voyez toujours la proposition avant son insertion dans la page. Dans une traduction il n'y a aucun outil IA : ni grammaire ni Echo.

## conversation_mode
<!-- public-title: Echo sous la page -->

Il n'y a pas de mode conversation séparé. La biographie est une seule page, toujours modifiable. Echo est dessous : bande noire « Echo — votre assistant à l'écriture », ouverte par défaut. Faites glisser la bande pour choisir la hauteur, touchez-la pour utiliser toute la hauteur, ou utilisez les boutons Agrandir et Fermer ; sur téléphone, Echo se ferme quand vous touchez la page pour écrire. La fermer cache la conversation, le champ et les icônes. Un brouillon n'entre dans la page que si vous l'acceptez. La conversation n'est pas copiée. Les anciens échanges restent et s'ouvrent avec Conversations précédentes. Il n'y a pas de bouton flottant. Voix : vous pouvez parler sans interruption jusqu'à 60 minutes à la fois. L’app transforme le récit en texte peu à peu pendant que vous parlez, et Echo le reçoit en entier quand vous vous arrêtez. Pendant l'enregistrement, une bande rouge REC montre le temps écoulé, et le bouton devient un carré d'arrêt. Un avertissement apparaît 30 secondes avant la fin ; à la limite, l'enregistrement s'arrête et est transcrit tout seul. Si la transcription échoue, un bouton de nouvel essai renvoie seulement les parties manquantes. Pendant que vous parlez, l’enregistrement est aussi conservé sur votre appareil. Si l’app se ferme ou si la connexion manque, votre récit réapparaît au-dessus du champ de message, avec des boutons pour le transformer en texte ou le supprimer ; si l’app est ouverte au retour de la connexion, il repart tout seul. La copie est supprimée dès que le texte arrive, ou après 30 jours. Gardez l’app ouverte et l’écran allumé pendant que vous parlez. Parlez dans la langue du texte, celle choisie dans Outils, Langue du texte : la langue de l'interface ne compte pas. En 24 heures, vous pouvez enregistrer environ 4 heures de récit, ou 60 messages courts. Les réponses d'Echo ne sont pas lues à voix haute tant que vous n'activez pas la voix avec le bouton haut-parleur ; le choix est mémorisé dans ce navigateur, et un autre clic l'éteint.

Echo lit toute la biographie, même longue, et peut chercher un nom ou aller à un chapitre. Echo ne change ni le titre, ni la visibilité, ni les paramètres : il explique où le faire. Dans l’Aide, « Demander à Echo » n’apparaît que si Echo peut vraiment s’ouvrir : fonctions d’IA activées, accès accordé et biographie encore en cours d’écriture. Si le service de voix ne répond pas, ou si la limite d’écoute des dernières 24 heures est atteinte, une voix installée sur l’appareil lit à sa place ; s’il n’y en a pas, Echo ne lit pas à voix haute.

## editor_interface
<!-- public-title: L’éditeur -->

L'éditeur n'a pas de barre du haut. Dans le menu de gauche : titre (clic pour renommer), de la même taille que les titres de chapitre, et nom de l'auteur, puis la liste des chapitres, qui se remplit seulement quand un titre de chapitre est marqué. En bas : état d'enregistrement, Importer du texte ou un audio toujours visible, puis Exporter toujours visible, un filet, puis Outils. Dans Outils : Visibilité (ouvre une fenêtre pour choisir entre Privée par défaut, Famille, avec un lien à copier : toute personne qui a le lien peut lire, sans compte, et Publique, avec choix de licence : une fois publiée, la biographie est dans le catalogue), Mes données ou Qui était cette personne, notes, photos, structure du livre, révision et publication. Sur un original, la langue du texte se choisit dans Outils, Langue du texte ; le bouton Langue à côté de la taille de police y mène. Sur téléphone et tablette, le même menu s'ouvre par l'icône à gauche dans l'en-tête du site. 
<!-- internal -->
Admin est seulement dans le menu du compte à droite, à toute taille.
<!-- /internal -->
 Sur un écran étroit, les styles sont dans le menu Style. Le bouton montre le style choisi jusqu'au changement : Gras, Italique, Titre, Liste •, Liste # ou Citation.

## um_identifier
<!-- public-title: L’identifiant UM -->

Chaque biographie reçoit un identifiant UM permanent à la création. Il n'est ni remplacé ni régénéré. La forme écrite ressemble à UM-0000-XXXX-XXXX-XXXX : UM, trait, année UM d'au moins quatre chiffres, puis le reste. L'an 0 UM est 2026 grégorien. Traits et casse ne changent pas l'identifiant. Seule Biography Library (Lugano, CHE-416.014.530) les émet. 
<!-- internal -->
N'en inventez pas.
<!-- /internal -->
 L'explication publique est sur /um-identifier. L'adresse canonique est https://id.biographylibrary.org/ suivie de l'identifiant. Un identifiant émis répond pour toujours. Si la biographie n'est pas consultable, la page dit que l'identifiant existe et que le contenu n'est pas disponible. L'année UM sert aux dates d'archive (publication, crédits, colophon PDF, pied de page). Ce n'est jamais une année de naissance ou de décès.

## publication_review
<!-- public-title: Ce qui se passe quand vous publiez -->

Après l’envoi, un contrôle automatique lit tout le texte qui sera mis en ligne : chapitres, parties du livre, légendes, noms. Il regarde aussi les photos. S’il ne trouve rien à signaler, la biographie est publiée d’elle-même. S’il n’a que des doutes légers, la biographie vous revient : vous voyez quelle phrase ou photo et pourquoi, et vous pouvez corriger et l’envoyer à nouveau, ou demander qu’une personne la lise telle quelle. Si une personne avait déjà demandé des modifications, c’est aussi une personne qui confirme la correction. S’il y a quelque chose de plus sérieux, ou si le contrôle échoue ou n’est pas certain, une personne lit le texte et décide. Dans les deux cas, rien n’est publié entre-temps. Les souvenirs difficiles racontés avec sobriété, comme la guerre, la maladie, un deuil ou une violence subie, ne sont pas une raison d’arrêter une biographie.

Le cas est confié à un réviseur qui lit la langue du texte. Vous recevez un e-mail et une notification, dans votre langue, au début et à la fin de la révision. Si des modifications sont nécessaires, vous en voyez la raison et le texte redevient modifiable. Si personne lisant cette langue n’est disponible, en cas d’urgence la personne chargée de la révision peut faire traduire le texte automatiquement, uniquement pour décider : la traduction n’est pas publiée.

Depuis la révision du PDF, vous pouvez revenir à l’écriture avec « Revenir à l’écriture » : le texte reste tel quel et la révision du PDF reprend depuis le début. Une traduction peut aussi être supprimée après sa publication ; l’original et ses photos ne sont pas touchés. Une biographie bloquée par l’équipe ne peut être ni envoyée ni publiée tant que le blocage n’est pas levé.

Signalements et recours. Quand quelqu’un signale votre biographie publiée, vous recevez un avis, sans aucune information sur la personne qui l’a signalée. Si le signalement est très grave, la biographie quitte tout de suite le catalogue jusqu’à ce qu’une personne décide : aucun signalement ne la retire à lui seul. Si une personne demande des modifications ou retire la biographie, vous en voyez la raison et vous pouvez faire recours une fois, dans les 14 jours suivant la décision. Après une telle décision, le nouveau texte est toujours confirmé par une personne.

<!-- internal -->
File des réviseurs (/admin/review) : chaque biographie under_review est visible avec le motif (signalée, doutes légers avec révision demandée par l’auteur, photos non contrôlées, contrôle échoué, texte modifié, incomplet), la personne assignée et un avertissement si aucun réviseur ne lit la langue. « Relancer le contrôle » réexamine le texte actuel et le publie s’il le passe. Les langues des réviseurs se règlent dans Administration, Utilisateurs ; à défaut, la langue du profil compte. Un cas n’est jamais assigné à l’auteur de la biographie. Rappels aux jours 7, 21 et 28, puis chaque semaine. Une révision restée deux heures sans cas ouvert en reçoit un par la tâche quotidienne.
Voie de l’auteur : seulement gravité 1, aucun cas humain auparavant, deux retours au maximum, puis une personne décide (table publication_author_checks, encadré dans l’éditeur). Traduction d’urgence : dans la page de lecture, seulement pour l’équipe qui ne lit pas la langue ; si quelqu’un la lit, les noms s’affichent et une confirmation est demandée ; chaque utilisation est écrite dans le cas.
Signalement de niveau 1 : la biographie passe à suspended_pending_verification et aucun document n’est demandé ; une personne la retire ou la republie depuis le cas. Un retrait par l’équipe sans signalement crée un cas déjà décidé (origin staff), pour que l’auteur puisse faire recours.
Équipe : /admin/moderation a le filtre et l’étiquette pour les recours en attente, rappelés chaque semaine. Seuls les administrateurs peuvent prendre un cas confié à un collègue. Une biographie gelée doit être dégelée avant d’être approuvée. Une révision échue se rouvre depuis Administration, Biographies : l’auteur dispose de 30 jours de plus.
<!-- /internal -->

## memorial_review_window
<!-- public-title: Les 30 premiers jours pour les mémoriaux -->

Mémoriaux seulement. Après la première publication, et à nouveau après une republication acceptée, un mémorial public reste au catalogue pendant 30 jours avec la mention « Dans les 30 premiers jours ». Un signalement est possible pendant la fenêtre et le reste pour toujours après. Les autobiographies n'ont pas cette fenêtre.

<!-- internal -->
Il n'existe pas de statut provisional. Les 30 jours sont la date provisional_until. Tant que cette date est dans le futur, la mention reste. La première publication fixe la fenêtre à 30 jours après published_at. Une republication acceptée fixe revised_at et une nouvelle fenêtre de 30 jours à partir de revised_at, sans remplacer published_at. Le premier paquet d'archive d'un mémorial n'est déposé qu'après la fenêtre en cours.
<!-- /internal -->

## book_structure_photos
<!-- public-title: Structure du livre et photos -->

Panneau Structure du livre : avant-propos optionnel (Dédicace, Épigraphe, Préface) et fin (Épilogue, Remerciements, Crédits) pour le PDF. Notes & To-Do : bloc-notes privé, non exporté. Photos : JPG/PNG/WEBP jusqu'à 20 Mo chacune (le serveur les redimensionne et les compresse, et retire la position et les autres données cachées), max 15 en galerie, légendes, réordonner par glisser-déposer ; incluses dans le lecteur et la galerie PDF après le dernier chapitre.

## import_export
<!-- public-title: Importer et exporter -->

Importer du texte ou un audio est toujours visible, juste avant Exporter. On colle ou téléverse .txt, .rtf ou .docx sur la page ; un fichier .txt, .rtf ou .docx peut peser jusqu'à 5 Mo. Un PDF numérique dont le texte se sélectionne est aussi accepté, jusqu'à 30 Mo et 1000 pages. On demande d'abord s'il faut garder la couverture originale. Si oui, cette image est la première page du PDF généré. Si la forme diffère de la page du livre (176×250 mm), on ne l'étire pas : elle reste au centre avec une bordure beige, la même couleur que la quatrième de couverture. Si la forme correspond déjà, elle remplit la page. Gras, italique et titres restent seulement si la police du PDF les enregistre encore. Les titres deviennent des chapitres. Un texte sans titres reste entier. L'intérieur est recomposé en texte, pas en photo des pages. Si le PDF n'est qu'une photo ou un scan, on le dit clairement, sans promettre de reconnaître l'écriture. S'il y a déjà du texte, une question demande de le remplacer ou d'ajouter le nouveau à la fin. Rien n'est choisi d'avance. Importer du texte ou un audio est toujours visible, juste avant Exporter. L'export est PDF, Word et texte de toute la page. Le fichier exporté vous appartient.

L’importation conserve le texte placé avant le premier titre, les retours à la ligne, les lettres accentuées des anciens fichiers texte et, depuis les fichiers .rtf, le gras, l’italique et les titres. Les photos contenues dans un fichier Word ne sont pas importées, et un avis le signale : ajoutez-les dans Photos. Les fichiers PDF et Word contiennent la dédicace, la préface et les autres parties du livre activées, avec les dates dans la langue du texte. La police du livre ne contient ni emoji ni écritures comme le japonais ou l’arabe : avant de créer le PDF, la fenêtre énumère les caractères qui manqueront ; ils restent en ligne et dans les fichiers Word et texte. Si une photo ne peut pas être téléchargée, le livre n’est pas créé et un message explique pourquoi. La quatrième de couverture indique la licence choisie, ou « Tous droits réservés » si vous n’en avez choisi aucune.

« Choisir un enregistrement audio » accepte un message vocal ou un enregistrement fait hors de l’app : les formats les plus courants des téléphones (M4A, MP3, WAV, OGG, AMR et autres), jusqu’à 2 heures et 300 Mo, un seul à la fois. Un long enregistrement est divisé aux pauses, transformé en texte et montré en aperçu avant d’être ajouté à la page. Dans « Raconter », sous chaque question, « Utiliser un enregistrement que j’ai déjà » fait de même et le texte va dans ce sujet. Notre serveur, en Suisse, convertit le fichier et le supprime aussitôt après ; Infomaniak le transforme en texte. Les fonctions d’IA doivent être activées. Si l’importation s’interrompt après la conversion, vous la reprenez depuis la fenêtre d’importation sans choisir à nouveau le fichier.

Fichiers d’une biographie publiée. Le PDF définitif, le fichier texte et le fichier Word sont créés juste après la publication, car c’est seulement alors qu’ils ont une date et une adresse permanente : cela peut prendre quelques minutes. Ils ne s’ouvrent que pour les personnes qui peuvent lire la biographie. Si la biographie devient privée, revient au brouillon ou est supprimée, le lien ne les ouvre plus.

Le nom dans la fiche. La dernière page du livre et les fichiers conservés portent une fiche avec le nom de la personne. Dans une autobiographie, c’est le nom de l’auteur ; dans un mémorial, c’est la personne évoquée. Pour écrire votre nom autrement, ouvrez Outils, Mes données : le titre du livre ne change pas.

## translations
<!-- public-title: Traductions -->

Un auteur peut traduire une biographie publiée dans une autre langue. La traduction est écrite par l'auteur ou une personne de confiance : Biography Library ne traduit pas automatiquement et ne corrige pas le texte traduit. On ne démarre que si l'original est publié, une traduction par langue. Menu Outils → Traduire : la langue commence vide. On peut importer un fichier déjà traduit, partir d'une copie ou d'une page vide. Un texte encore identique à l'original ne peut pas être envoyé. Dans l'éditeur : ni grammaire ni Echo. Visibilité et licence suivent l'original. Couverture et photos sont celles de l'original ; les légendes de la traduction s'écrivent dans Outils → Photos : pour chaque photo de la galerie vous voyez la légende originale et écrivez la traduite ; sans légende traduite, la photo s'affiche sans légende. L'identifiant UM sur les sorties est celui de l'original.

## rights_chapters
<!-- public-title: Droits et chapitres suivants -->

L'auteur conserve le copyright ; la plateforme est gardienne uniquement. Pas d'entraînement IA commercial sur biographies privées ou visibles seulement avec le lien. Chapitres autobiographie : après première publication, nouveau chapitre après 365 jours minimum ; chapitres publiés immuables. Après le décès de l'auteur, autobiographie figée ; la famille peut écrire des biographies séparées liées avec leurs propres comptes. Biographies de décédés : famille directe seulement. Les mémoriaux ont une fenêtre de 30 jours après publication (voir « Les 30 premiers jours pour les mémoriaux ») ; un signalement reste possible pour toujours.

<!-- internal -->
Voir memorial_review_window : 30 jours via provisional_until, pas un statut provisional.
<!-- /internal -->

## faq
<!-- public-title: Foire aux questions -->

FAQ : Un compte = une biographie (autobiographie OU mémorial). Il en faut une autre ? Compte séparé avec un autre e-mail. Les nouveaux comptes sont sur liste d’attente et voient seulement la date d’inscription, jamais le numéro de file. Pas de biographie d’un ami vivant. Notes privées, non exportées. La biographie est une seule page. Echo est dessous ; fermer la bande noire cache la conversation. Pas de chapitres de vie fixes ni de texte libre. Importer du texte ou un audio est toujours visible, juste avant Exporter, et accepte Word ou PDF : les titres deviennent des chapitres. Exporter comprend toute la page. La révision ne bloque que si la page est vide. Après le décès, l’autobiographie est figée. Chaque biographie a un identifiant UM permanent. Les mémoriaux publics dans les 30 premiers jours restent au catalogue. Pas d’entraînement IA commercial sur l’archive.

## offline_manual
<!-- public-title: Utiliser ce manuel hors ligne -->

Vous pouvez télécharger ce manuel depuis Aide dans le pied de page du site ou dans le menu de l'éditeur. Le fichier est un document Markdown que vous pouvez ouvrir sur votre ordinateur ou charger dans n'importe quel assistant IA. Il décrit le fonctionnement de Biography Library. Il ne remplace pas la Politique de confidentialité ni les Conditions d'utilisation.
