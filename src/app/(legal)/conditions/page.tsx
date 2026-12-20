import type { Metadata } from "next";
import { LegalArticle, LegalCallout, LegalSection } from "../legal-ui";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Les conditions d'utilisation de Jaiza, plateforme de cartes de fidélité pour commerces de proximité.",
};

export default function TermsPage() {
  return (
    <LegalArticle
      title="Conditions d'utilisation"
      intro="Ces conditions encadrent l'utilisation de Jaiza, un service permettant aux commerces de proximité de créer et d'animer un programme de fidélité sur le téléphone de leurs clients. En créant un compte, vous les acceptez."
    >
      <LegalCallout>
        Jaiza est un projet portfolio en démonstration. Les paiements, e-mails et notifications sont
        simulés ou désactivés ; aucune somme réelle n&apos;est prélevée. Les présentes conditions
        décrivent le fonctionnement prévu du service.
      </LegalCallout>

      <LegalSection heading="1. Objet du service">
        <p>
          Jaiza fournit au commerçant un espace lui permettant de configurer un programme de fidélité
          (tampons ou points), de publier une page d&apos;inscription accessible par QR code, de
          consulter les cartes de ses clients et d&apos;enregistrer les visites et les récompenses.
        </p>
        <p>
          Le client final obtient une carte dématérialisée, accessible depuis un navigateur, sans
          installation d&apos;application.
        </p>
      </LegalSection>

      <LegalSection heading="2. Compte commerçant">
        <ul>
          <li>Vous devez fournir des informations exactes lors de la création de votre compte.</li>
          <li>
            Vos identifiants sont personnels. Toute action effectuée depuis votre compte ou depuis un
            appareil caissier activé avec votre accord vous est attribuée.
          </li>
          <li>
            Vous pouvez révoquer à tout instant l&apos;accès d&apos;un caissier depuis votre espace.
          </li>
          <li>Vous devez avoir au moins 18 ans et agir pour le compte d&apos;un commerce.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Programme de fidélité et relation avec vos clients">
        <p>
          Le programme de fidélité est exploité par vous, en votre nom. Vous êtes responsable de son
          contenu (récompenses, conditions d&apos;obtention, disponibilité), de son caractère licite et
          de la délivrance effective des récompenses annoncées.
        </p>
        <p>
          Vous vous engagez à ne pas utiliser Jaiza pour un programme trompeur, une loterie non
          autorisée ou une activité illicite. Les récompenses ne peuvent pas constituer un moyen de
          paiement.
        </p>
      </LegalSection>

      <LegalSection heading="4. Offres et tarifs">
        <ul>
          <li>
            <strong>Offre Gratuite</strong> : 0 MAD, jusqu&apos;à 30 clients actifs par point de vente,
            l&apos;ensemble des fonctionnalités essentielles (carte, QR, récompenses, scanner,
            caissiers, tableau de bord, export sans données personnelles).
          </li>
          <li>
            <strong>Jaiza Pro</strong> : 249 MAD par mois ou 2 490 MAD par an (deux mois offerts),
            clients illimités et caissiers illimités. Dans la démonstration, la souscription est
            simulée et aucun paiement réel n&apos;est demandé.
          </li>
          <li>
            Les tarifs peuvent évoluer ; les abonnements en cours conservent leur prix jusqu&apos;à la
            fin de la période payée.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Limites et disponibilité">
        <p>
          Le service est fourni « en l&apos;état ». Nous faisons nos meilleurs efforts pour assurer
          sa disponibilité, sans garantie d&apos;absence d&apos;interruption. Dans la version de
          démonstration, les données peuvent être réinitialisées à tout moment.
        </p>
        <p>
          Si vous atteignez la limite de 30 clients de l&apos;offre gratuite, la création de nouvelles
          cartes est suspendue jusqu&apos;à la souscription à Jaiza Pro ou la suppression de cartes.
          Les cartes existantes continuent de fonctionner.
        </p>
      </LegalSection>

      <LegalSection heading="6. Données personnelles">
        <p>
          Le traitement des données (commerçant, clients et consentements) est décrit dans la{" "}
          <a href="/confidentialite">politique de confidentialité</a>, qui fait partie intégrante des
          présentes conditions.
        </p>
      </LegalSection>

      <LegalSection heading="7. Résiliation">
        <ul>
          <li>Vous pouvez cesser d&apos;utiliser le service à tout moment.</li>
          <li>
            En cas de manquement grave ou d&apos;usage frauduleux, l&apos;accès au compte peut être
            suspendu.
          </li>
          <li>
            Vous restez responsable des récompenses déjà annoncées à vos clients et valables au
            moment de la résiliation.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="8. Responsabilité">
        <p>
          Jaiza ne peut être tenue responsable des dommages indirects, ni des pertes de données
          résultant d&apos;une utilisation contraire aux présentes conditions ou d&apos;une
          réinitialisation dans le cadre de la démonstration.
        </p>
      </LegalSection>

      <LegalSection heading="9. Droit applicable">
        <p>
          Les présentes conditions sont soumises au droit marocain, notamment à la loi n° 09-08
          relative à la protection des personnes physiques à l&apos;égard du traitement des données à
          caractère personnel. En cas de litige, les tribunaux compétents de Casablanca seront
          saisis.
        </p>
      </LegalSection>
    </LegalArticle>
  );
}
