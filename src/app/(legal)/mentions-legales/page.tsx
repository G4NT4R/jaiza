import type { Metadata } from "next";
import { LegalArticle, LegalSection } from "../legal-ui";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur, hébergement et propriété intellectuelle du service Jaiza.",
};

export default function LegalNoticePage() {
  return (
    <LegalArticle
      title="Mentions légales"
      intro="Informations relatives à l'éditeur du site Jaiza, à son hébergement et aux droits applicables à ses contenus."
    >
      <LegalSection heading="Éditeur">
        <p>
          Jaiza est un projet portfolio à but démonstratif, conçu et développé par un étudiant en
          génie logiciel (données et intelligence artificielle). Il ne constitue pas une société
          commerciale et ne propose aucun service payant.
        </p>
        <ul>
          <li>Contact : via les questions et tickets du dépôt public du projet.</li>
          <li>Directeur de la publication : l&apos;auteur du projet.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="Hébergement">
        <p>
          La version de démonstration peut être hébergée sur une plateforme d&apos;hébergement
          cloud gratuite (par exemple Vercel) avec une base de données hébergée (par exemple Turso).
          La version locale fonctionne sans aucun service externe.
        </p>
      </LegalSection>

      <LegalSection heading="Propriété intellectuelle">
        <p>
          La marque, le nom « Jaiza », le logo, les textes, les visuels et le code de ce site sont
          la propriété de leur auteur. Toute reproduction à des fins commerciales sans autorisation
          est interdite. Les bibliothèques open source utilisées restent soumises à leurs licences
          respectives.
        </p>
      </LegalSection>

      <LegalSection heading="Données de démonstration">
        <p>
          Les commerces, clients, historiques et récompenses présentés dans la démonstration sont
          fictifs et générés automatiquement. Toute ressemblance avec des commerces ou des
          personnes réelles serait fortuite. Les paiements, e-mails et notifications sont simulés
          ou désactivés.
        </p>
      </LegalSection>

      <LegalSection heading="Liens et services tiers">
        <p>
          La démonstration n&apos;intègre aucun service tiers de suivi publicitaire, aucun
          générateur de QR code externe et aucune police hébergée chez un tiers. Les polices
          utilisées sont chargées via le composant d&apos;optimisation de polices du cadre
          applicatif.
        </p>
      </LegalSection>

      <LegalSection heading="Droit applicable">
        <p>
          Le présent site est soumis au droit marocain. En cas de difficulté, une solution amiable
          sera recherchée avant toute action judiciaire.
        </p>
      </LegalSection>
    </LegalArticle>
  );
}
