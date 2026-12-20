import type { Metadata } from "next";
import { LegalArticle, LegalCallout, LegalSection } from "../legal-ui";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment Jaiza traite et protège les données des commerçants et des clients des programmes de fidélité.",
};

export default function PrivacyPage() {
  return (
    <LegalArticle
      title="Politique de confidentialité"
      intro="La confiance entre un commerce et ses clients est la matière première d'un programme de fidélité. Cette page explique quelles données Jaiza traite, pourquoi, combien de temps et avec quelles protections."
    >
      <LegalCallout>
        Cette politique décrit le fonctionnement prévu de Jaiza. Dans le cadre de la démonstration
        portfolio, les données sont stockées dans une base locale SQLite/libSQL et aucune donnée
        n&apos;est transmise à des tiers.
      </LegalCallout>

      <LegalSection heading="1. Responsabilités">
        <ul>
          <li>
            <strong>Le commerçant</strong> (exploitant du commerce) détermine les finalités du
            programme de fidélité, les récompenses et l&apos;usage des données clients. Il agit comme
            responsable de traitement pour son programme.
          </li>
          <li>
            <strong>Jaiza</strong> fournit la plateforme technique et traite les données pour le
            compte du commerçant, dans le cadre de la loi marocaine n° 09-08 et, lorsque la
            réglementation européenne s&apos;applique, du RGPD.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Données traitées">
        <p>Pour le compte commerçant :</p>
        <ul>
          <li>nom, adresse e-mail, mot de passe stocké uniquement sous forme d&apos;empreinte (scrypt) ;</li>
          <li>informations du commerce : nom, catégorie, ville, identité de la carte ;</li>
          <li>sessions et jetons d&apos;appareils caissiers, stockés sous forme d&apos;empreintes SHA-256 ;</li>
          <li>opérations de fidélité : visites, tampons ou points, récompenses remises, ajustements et leur motif.</li>
        </ul>
        <p>Pour les clients du programme :</p>
        <ul>
          <li>code de carte et solde (tampons ou points), nombre de visites, dates d&apos;inscription et de dernière visite ;</li>
          <li>
            e-mail <em>facultatif</em> : conservé sous deux formes uniquement — une empreinte HMAC
            (pour retrouver une carte sans stocker l&apos;adresse) et un chiffré AES-256-GCM. L&apos;adresse
            en clair n&apos;est jamais enregistrée ni affichée dans l&apos;espace commerçant ;
          </li>
          <li>consentements horodatés : version des conditions acceptée, version de la présente politique, choix concernant les offres commerciales.</li>
        </ul>
        <p>
          Jaiza ne collecte ni ne revend de données de navigation à des fins publicitaires et
          n&apos;intègre aucun traceur tiers.
        </p>
      </LegalSection>

      <LegalSection heading="3. Finalités et bases légales">
        <ul>
          <li>
            <strong>Fournir le programme de fidélité</strong> (carte, solde, récompenses) : exécution
            de la relation contractuelle avec le client et le commerçant.
          </li>
          <li>
            <strong>Retrouver une carte perdue ou changer de téléphone</strong> : consentement du
            client, donné en fournissant son e-mail.
          </li>
          <li>
            <strong>Messages commerciaux du commerçant</strong> : consentement spécifique et
            distinct, pouvant être retiré à tout moment. Aucun e-mail réel n&apos;est envoyé dans la
            démonstration.
          </li>
          <li>
            <strong>Sécurité et prévention des abus</strong> : intérêt légitime du commerçant et de
            Jaiza (sessions, jetons d&apos;appareils, référence unique anti-double comptage).
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. Durées de conservation">
        <ul>
          <li>Données du compte commerçant : pendant la durée d&apos;utilisation du service.</li>
          <li>Cartes clients et historique des visites : pendant la durée du programme, puis suppression ou anonymisation sur demande du commerçant.</li>
          <li>Sessions : 30 jours à compter de la connexion. Jetons de réinitialisation de mot de passe : 30 minutes.</li>
          <li>Lien d&apos;activation d&apos;un caissier : 15 minutes, à usage unique. Jetons d&apos;appareil : jusqu&apos;à révocation.</li>
          <li>Données de démonstration : réinitialisées à chaque nouvelle exécution de la commande de remise à zéro.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Destinataires">
        <p>
          Les données clients ne sont accessibles qu&apos;au commerçant (sous forme de code, solde et
          historique, sans e-mail en clair) et aux caissiers qu&apos;il a autorisés, limités aux
          opérations de comptoir. Aucune donnée n&apos;est vendue ni cédée à des tiers.
        </p>
        <p>
          En cas de déploiement réel, l&apos;hébergement de la base (par exemple Turso) et de
          l&apos;application (par exemple Vercel) ferait intervenir des sous-traitants techniques
          encadrés par des garanties contractuelles appropriées.
        </p>
      </LegalSection>

      <LegalSection heading="6. Sécurité">
        <ul>
          <li>Mots de passe hashés avec scrypt et sel aléatoire ; comparaison en temps constant.</li>
          <li>Jetons (session, carte, caissier) stockés uniquement sous forme d&apos;empreinte SHA-256 et délivrés via des cookies <span className="mono">httpOnly</span>, <span className="mono">SameSite=Lax</span>, <span className="mono">Secure</span> en production.</li>
          <li>E-mails clients chiffrés en AES-256-GCM avec clé dédiée, recherche par empreinte HMAC à clé secrète.</li>
          <li>Référence unique par opération : une même visite ne peut pas être comptée deux fois, même en cas de renvoi hors ligne.</li>
          <li>Limitation des tentatives de connexion et expiration des liens de réinitialisation.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="7. Vos droits">
        <p>
          Conformément à la loi n° 09-08, vous disposez d&apos;un droit d&apos;accès, de
          rectification, d&apos;opposition et de suppression de vos données, ainsi que du droit de
          retirer votre consentement à tout moment.
        </p>
        <ul>
          <li>
            <strong>Client d&apos;un commerce</strong> : adressez-vous d&apos;abord au commerçant, qui
            gère votre carte et peut la supprimer ou l&apos;anonymiser.
          </li>
          <li>
            Vous pouvez aussi saisir la Commission Nationale de contrôle de la protection des Données
            à caractère Personnel (CNDP) au Maroc.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="8. Cookies">
        <p>
          Jaiza n&apos;utilise que des cookies strictement nécessaires : un cookie de session pour
          l&apos;espace commerçant et, le cas échéant, un cookie d&apos;appareil pour le terminal
          caissier. Aucun cookie publicitaire n&apos;est déposé et aucun bandeau de consentement
          n&apos;est donc requis.
        </p>
      </LegalSection>

      <LegalSection heading="9. Mineurs">
        <p>
          Le service est destiné à des commerçants majeurs. Les cartes des clients mineurs doivent
          être créées avec l&apos;accord de leur représentant légal.
        </p>
      </LegalSection>

      <LegalSection heading="10. Modifications">
        <p>
          Toute modification substantielle de cette politique fera l&apos;objet d&apos;une nouvelle
          version, dont la date est indiquée en haut de page. La version acceptée par chaque client
          est conservée avec son consentement.
        </p>
      </LegalSection>
    </LegalArticle>
  );
}
