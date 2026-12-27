/**
 * Legal pages (shell, article wrapper and the three documents).
 * Inline rich text supports **bold**, _italic_, `code` and [label](href).
 */
export type LegalBlock = { p: string } | { ul: string[] };

export type LegalDoc = {
  meta: { title: string; description: string };
  title: string;
  intro: string;
  callout?: string;
  sections: { heading: string; blocks: LegalBlock[] }[];
};

export type LegalMessages = {
  shell: {
    home: string;
    footer: string;
    navLabel: string;
    conditions: string;
    privacy: string;
    notice: string;
  };
  article: {
    updated: (date: string) => string;
    updatedDate: string;
  };
  conditions: LegalDoc;
  privacy: LegalDoc;
  notice: LegalDoc;
};

export const legal: LegalMessages = {
  shell: {
    home: "Accueil",
    footer: "© 2026 Jaiza — projet portfolio, démonstration.",
    navLabel: "Documents légaux",
    conditions: "Conditions d'utilisation",
    privacy: "Confidentialité",
    notice: "Mentions légales",
  },
  article: {
    updated: (date: string) => `Dernière mise à jour : ${date}`,
    updatedDate: "20 décembre 2026",
  },
  conditions: {
    meta: {
      title: "Conditions d'utilisation",
      description:
        "Les conditions d'utilisation de Jaiza, plateforme de cartes de fidélité pour commerces de proximité.",
    },
    title: "Conditions d'utilisation",
    intro:
      "Ces conditions encadrent l'utilisation de Jaiza, un service permettant aux commerces de proximité de créer et d'animer un programme de fidélité sur le téléphone de leurs clients. En créant un compte, vous les acceptez.",
    callout:
      "Jaiza est un projet portfolio en démonstration. Les paiements, e-mails et notifications sont simulés ou désactivés ; aucune somme réelle n'est prélevée. Les présentes conditions décrivent le fonctionnement prévu du service.",
    sections: [
      {
        heading: "1. Objet du service",
        blocks: [
          {
            p: "Jaiza fournit au commerçant un espace lui permettant de configurer un programme de fidélité (tampons ou points), de publier une page d'inscription accessible par QR code, de consulter les cartes de ses clients et d'enregistrer les visites et les récompenses.",
          },
          {
            p: "Le client final obtient une carte dématérialisée, accessible depuis un navigateur, sans installation d'application.",
          },
        ],
      },
      {
        heading: "2. Compte commerçant",
        blocks: [
          {
            ul: [
              "Vous devez fournir des informations exactes lors de la création de votre compte.",
              "Vos identifiants sont personnels. Toute action effectuée depuis votre compte ou depuis un appareil caissier activé avec votre accord vous est attribuée.",
              "Vous pouvez révoquer à tout instant l'accès d'un caissier depuis votre espace.",
              "Vous devez avoir au moins 18 ans et agir pour le compte d'un commerce.",
            ],
          },
        ],
      },
      {
        heading: "3. Programme de fidélité et relation avec vos clients",
        blocks: [
          {
            p: "Le programme de fidélité est exploité par vous, en votre nom. Vous êtes responsable de son contenu (récompenses, conditions d'obtention, disponibilité), de son caractère licite et de la délivrance effective des récompenses annoncées.",
          },
          {
            p: "Vous vous engagez à ne pas utiliser Jaiza pour un programme trompeur, une loterie non autorisée ou une activité illicite. Les récompenses ne peuvent pas constituer un moyen de paiement.",
          },
        ],
      },
      {
        heading: "4. Offres et tarifs",
        blocks: [
          {
            ul: [
              "**Offre Gratuite** : 0 MAD, jusqu'à 30 clients actifs par point de vente, l'ensemble des fonctionnalités essentielles (carte, QR, récompenses, scanner, caissiers, tableau de bord, export sans données personnelles).",
              "**Jaiza Pro** : 249 MAD par mois ou 2 490 MAD par an (deux mois offerts), clients illimités et caissiers illimités. Dans la démonstration, la souscription est simulée et aucun paiement réel n'est demandé.",
              "Les tarifs peuvent évoluer ; les abonnements en cours conservent leur prix jusqu'à la fin de la période payée.",
            ],
          },
        ],
      },
      {
        heading: "5. Limites et disponibilité",
        blocks: [
          {
            p: "Le service est fourni « en l'état ». Nous faisons nos meilleurs efforts pour assurer sa disponibilité, sans garantie d'absence d'interruption. Dans la version de démonstration, les données peuvent être réinitialisées à tout moment.",
          },
          {
            p: "Si vous atteignez la limite de 30 clients de l'offre gratuite, la création de nouvelles cartes est suspendue jusqu'à la souscription à Jaiza Pro ou la suppression de cartes. Les cartes existantes continuent de fonctionner.",
          },
        ],
      },
      {
        heading: "6. Données personnelles",
        blocks: [
          {
            p: "Le traitement des données (commerçant, clients et consentements) est décrit dans la [politique de confidentialité](/confidentialite), qui fait partie intégrante des présentes conditions.",
          },
        ],
      },
      {
        heading: "7. Résiliation",
        blocks: [
          {
            ul: [
              "Vous pouvez cesser d'utiliser le service à tout moment.",
              "En cas de manquement grave ou d'usage frauduleux, l'accès au compte peut être suspendu.",
              "Vous restez responsable des récompenses déjà annoncées à vos clients et valables au moment de la résiliation.",
            ],
          },
        ],
      },
      {
        heading: "8. Responsabilité",
        blocks: [
          {
            p: "Jaiza ne peut être tenue responsable des dommages indirects, ni des pertes de données résultant d'une utilisation contraire aux présentes conditions ou d'une réinitialisation dans le cadre de la démonstration.",
          },
        ],
      },
      {
        heading: "9. Droit applicable",
        blocks: [
          {
            p: "Les présentes conditions sont soumises au droit marocain, notamment à la loi n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel. En cas de litige, les tribunaux compétents de Casablanca seront saisis.",
          },
        ],
      },
    ],
  },
  privacy: {
    meta: {
      title: "Politique de confidentialité",
      description:
        "Comment Jaiza traite et protège les données des commerçants et des clients des programmes de fidélité.",
    },
    title: "Politique de confidentialité",
    intro:
      "La confiance entre un commerce et ses clients est la matière première d'un programme de fidélité. Cette page explique quelles données Jaiza traite, pourquoi, combien de temps et avec quelles protections.",
    callout:
      "Cette politique décrit le fonctionnement prévu de Jaiza. Dans le cadre de la démonstration portfolio, les données sont stockées dans une base locale SQLite/libSQL et aucune donnée n'est transmise à des tiers.",
    sections: [
      {
        heading: "1. Responsabilités",
        blocks: [
          {
            ul: [
              "**Le commerçant** (exploitant du commerce) détermine les finalités du programme de fidélité, les récompenses et l'usage des données clients. Il agit comme responsable de traitement pour son programme.",
              "**Jaiza** fournit la plateforme technique et traite les données pour le compte du commerçant, dans le cadre de la loi marocaine n° 09-08 et, lorsque la réglementation européenne s'applique, du RGPD.",
            ],
          },
        ],
      },
      {
        heading: "2. Données traitées",
        blocks: [
          { p: "Pour le compte commerçant :" },
          {
            ul: [
              "nom, adresse e-mail, mot de passe stocké uniquement sous forme d'empreinte (scrypt) ;",
              "informations du commerce : nom, catégorie, ville, identité de la carte ;",
              "sessions et jetons d'appareils caissiers, stockés sous forme d'empreintes SHA-256 ;",
              "opérations de fidélité : visites, tampons ou points, récompenses remises, ajustements et leur motif.",
            ],
          },
          { p: "Pour les clients du programme :" },
          {
            ul: [
              "code de carte et solde (tampons ou points), nombre de visites, dates d'inscription et de dernière visite ;",
              "e-mail _facultatif_ : conservé sous deux formes uniquement — une empreinte HMAC (pour retrouver une carte sans stocker l'adresse) et un chiffré AES-256-GCM. L'adresse en clair n'est jamais enregistrée ni affichée dans l'espace commerçant ;",
              "consentements horodatés : version des conditions acceptée, version de la présente politique, choix concernant les offres commerciales.",
            ],
          },
          {
            p: "Jaiza ne collecte ni ne revend de données de navigation à des fins publicitaires et n'intègre aucun traceur tiers.",
          },
        ],
      },
      {
        heading: "3. Finalités et bases légales",
        blocks: [
          {
            ul: [
              "**Fournir le programme de fidélité** (carte, solde, récompenses) : exécution de la relation contractuelle avec le client et le commerçant.",
              "**Retrouver une carte perdue ou changer de téléphone** : consentement du client, donné en fournissant son e-mail.",
              "**Messages commerciaux du commerçant** : consentement spécifique et distinct, pouvant être retiré à tout moment. Aucun e-mail réel n'est envoyé dans la démonstration.",
              "**Sécurité et prévention des abus** : intérêt légitime du commerçant et de Jaiza (sessions, jetons d'appareils, référence unique anti-double comptage).",
            ],
          },
        ],
      },
      {
        heading: "4. Durées de conservation",
        blocks: [
          {
            ul: [
              "Données du compte commerçant : pendant la durée d'utilisation du service.",
              "Cartes clients et historique des visites : pendant la durée du programme, puis suppression ou anonymisation sur demande du commerçant.",
              "Sessions : 30 jours à compter de la connexion. Jetons de réinitialisation de mot de passe : 30 minutes.",
              "Lien d'activation d'un caissier : 15 minutes, à usage unique. Jetons d'appareil : jusqu'à révocation.",
              "Données de démonstration : réinitialisées à chaque nouvelle exécution de la commande de remise à zéro.",
            ],
          },
        ],
      },
      {
        heading: "5. Destinataires",
        blocks: [
          {
            p: "Les données clients ne sont accessibles qu'au commerçant (sous forme de code, solde et historique, sans e-mail en clair) et aux caissiers qu'il a autorisés, limités aux opérations de comptoir. Aucune donnée n'est vendue ni cédée à des tiers.",
          },
          {
            p: "En cas de déploiement réel, l'hébergement de la base (par exemple Turso) et de l'application (par exemple Vercel) ferait intervenir des sous-traitants techniques encadrés par des garanties contractuelles appropriées.",
          },
        ],
      },
      {
        heading: "6. Sécurité",
        blocks: [
          {
            ul: [
              "Mots de passe hashés avec scrypt et sel aléatoire ; comparaison en temps constant.",
              "Jetons (session, carte, caissier) stockés uniquement sous forme d'empreinte SHA-256 et délivrés via des cookies `httpOnly`, `SameSite=Lax`, `Secure` en production.",
              "E-mails clients chiffrés en AES-256-GCM avec clé dédiée, recherche par empreinte HMAC à clé secrète.",
              "Référence unique par opération : une même visite ne peut pas être comptée deux fois, même en cas de renvoi hors ligne.",
              "Limitation des tentatives de connexion et expiration des liens de réinitialisation.",
            ],
          },
        ],
      },
      {
        heading: "7. Vos droits",
        blocks: [
          {
            p: "Conformément à la loi n° 09-08, vous disposez d'un droit d'accès, de rectification, d'opposition et de suppression de vos données, ainsi que du droit de retirer votre consentement à tout moment.",
          },
          {
            ul: [
              "**Client d'un commerce** : adressez-vous d'abord au commerçant, qui gère votre carte et peut la supprimer ou l'anonymiser.",
              "Vous pouvez aussi saisir la Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) au Maroc.",
            ],
          },
        ],
      },
      {
        heading: "8. Cookies",
        blocks: [
          {
            p: "Jaiza n'utilise que des cookies strictement nécessaires : un cookie de session pour l'espace commerçant et, le cas échéant, un cookie d'appareil pour le terminal caissier. Aucun cookie publicitaire n'est déposé et aucun bandeau de consentement n'est donc requis.",
          },
        ],
      },
      {
        heading: "9. Mineurs",
        blocks: [
          {
            p: "Le service est destiné à des commerçants majeurs. Les cartes des clients mineurs doivent être créées avec l'accord de leur représentant légal.",
          },
        ],
      },
      {
        heading: "10. Modifications",
        blocks: [
          {
            p: "Toute modification substantielle de cette politique fera l'objet d'une nouvelle version, dont la date est indiquée en haut de page. La version acceptée par chaque client est conservée avec son consentement.",
          },
        ],
      },
    ],
  },
  notice: {
    meta: {
      title: "Mentions légales",
      description: "Éditeur, hébergement et propriété intellectuelle du service Jaiza.",
    },
    title: "Mentions légales",
    intro:
      "Informations relatives à l'éditeur du site Jaiza, à son hébergement et aux droits applicables à ses contenus.",
    sections: [
      {
        heading: "Éditeur",
        blocks: [
          {
            p: "Jaiza est un projet portfolio à but démonstratif, conçu et développé par un étudiant en génie logiciel (données et intelligence artificielle). Il ne constitue pas une société commerciale et ne propose aucun service payant.",
          },
          {
            ul: [
              "Contact : via les questions et tickets du dépôt public du projet.",
              "Directeur de la publication : l'auteur du projet.",
            ],
          },
        ],
      },
      {
        heading: "Hébergement",
        blocks: [
          {
            p: "La version de démonstration peut être hébergée sur une plateforme d'hébergement cloud gratuite (par exemple Vercel) avec une base de données hébergée (par exemple Turso). La version locale fonctionne sans aucun service externe.",
          },
        ],
      },
      {
        heading: "Propriété intellectuelle",
        blocks: [
          {
            p: "La marque, le nom « Jaiza », le logo, les textes, les visuels et le code de ce site sont la propriété de leur auteur. Toute reproduction à des fins commerciales sans autorisation est interdite. Les bibliothèques open source utilisées restent soumises à leurs licences respectives.",
          },
        ],
      },
      {
        heading: "Données de démonstration",
        blocks: [
          {
            p: "Les commerces, clients, historiques et récompenses présentés dans la démonstration sont fictifs et générés automatiquement. Toute ressemblance avec des commerces ou des personnes réelles serait fortuite. Les paiements, e-mails et notifications sont simulés ou désactivés.",
          },
        ],
      },
      {
        heading: "Liens et services tiers",
        blocks: [
          {
            p: "La démonstration n'intègre aucun service tiers de suivi publicitaire, aucun générateur de QR code externe et aucune police hébergée chez un tiers. Les polices utilisées sont chargées via le composant d'optimisation de polices du cadre applicatif.",
          },
        ],
      },
      {
        heading: "Droit applicable",
        blocks: [
          {
            p: "Le présent site est soumis au droit marocain. En cas de difficulté, une solution amiable sera recherchée avant toute action judiciaire.",
          },
        ],
      },
    ],
  },
};
