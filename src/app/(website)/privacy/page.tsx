/* eslint-disable react/no-unescaped-entities */
import Link from "next/link";
import {
  Shield,
  Database,
  Lock,
  UserCheck,
  Cookie,
  Share2,
  RefreshCw,
  Mail,
  ChevronRight,
  Eye,
  Trash2,
  Edit,
  Download,
} from "lucide-react";

const sections = [
  {
    id: "introduction",
    icon: Shield,
    title: "1. Présentation et Engagement",
    content: (
      <div className="space-y-3 text-gray-700 leading-relaxed text-sm">
        <p>
          L'École Privée de Formation des Professionnels de Santé de Meiganga
          (<strong>EPFPS</strong>), établissement reconnu par le Ministère de la
          Santé Publique du Cameroun, s'engage à protéger la vie privée et les
          données personnelles de ses étudiants, enseignants, candidats et
          visiteurs.
        </p>
        <p>
          La présente Politique de Confidentialité décrit comment nous
          collectons, utilisons, conservons et protégeons vos données
          personnelles conformément aux législations camerounaises applicables,
          notamment la Loi n°2010/012 du 21 décembre 2010 relative à la
          cybersécurité et à la cybercriminalité.
        </p>
        <p>
          En utilisant notre plateforme <strong>Scholaris</strong> ou nos
          services en ligne, vous acceptez les pratiques décrites dans ce
          document.
        </p>
      </div>
    ),
  },
  {
    id: "donnees-collectees",
    icon: Database,
    title: "2. Données Personnelles Collectées",
    content: (
      <div className="space-y-4 text-gray-700 text-sm">
        <p className="leading-relaxed">
          Selon votre profil et votre utilisation de nos services, nous
          collectons les catégories de données suivantes :
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              category: "Données d'identité",
              items: [
                "Nom et prénom",
                "Date et lieu de naissance",
                "Nationalité",
                "Photo d'identité",
                "Numéro d'identification national",
              ],
            },
            {
              category: "Données de contact",
              items: [
                "Adresse email",
                "Numéro de téléphone",
                "Adresse postale",
                "Contact d'urgence",
              ],
            },
            {
              category: "Données académiques",
              items: [
                "Diplômes et relevés de notes",
                "Programme et filière d'inscription",
                "Résultats d'examens",
                "Absences et présences",
                "Notes et évaluations",
              ],
            },
            {
              category: "Données de connexion",
              items: [
                "Adresse IP",
                "Historique de navigation",
                "Logs d'authentification",
                "Préférences de session",
              ],
            },
          ].map((group) => (
            <div key={group.category} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <h4 className="font-semibold text-[#3b2c6a] mb-2">{group.category}</h4>
              <ul className="space-y-1">
                {group.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff9900] mt-1.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "finalites",
    icon: Eye,
    title: "3. Finalités et Utilisation des Données",
    content: (
      <div className="space-y-3 text-gray-700 text-sm leading-relaxed">
        <p>Vos données sont utilisées exclusivement aux fins suivantes :</p>
        <div className="space-y-2">
          {[
            {
              label: "Gestion des inscriptions et admissions",
              desc: "Traitement des dossiers de candidature, validation des inscriptions annuelles et suivi du parcours étudiant.",
            },
            {
              label: "Suivi pédagogique",
              desc: "Gestion des emplois du temps, enregistrement des présences, saisie et publication des notes et évaluations.",
            },
            {
              label: "Communication institutionnelle",
              desc: "Envoi de notifications liées à la scolarité, convocations aux examens, résultats et actualités de l'établissement.",
            },
            {
              label: "Gestion financière",
              desc: "Traitement des paiements de scolarité, émission de reçus et suivi des échéances.",
            },
            {
              label: "Amélioration des services",
              desc: "Analyse anonymisée de l'utilisation de la plateforme pour améliorer l'expérience utilisateur.",
            },
            {
              label: "Obligations légales et réglementaires",
              desc: "Respect des obligations vis-à-vis du Ministère de la Santé Publique et des autorités compétentes.",
            },
          ].map((item, idx) => (
            <div key={idx} className="flex gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="w-6 h-6 rounded-full bg-[#3b2c6a]/10 text-[#3b2c6a] flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                {idx + 1}
              </div>
              <div>
                <span className="font-semibold text-[#3b2c6a]">{item.label} — </span>
                <span>{item.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "conservation",
    icon: Lock,
    title: "4. Conservation et Protection des Données",
    content: (
      <div className="space-y-4 text-gray-700 text-sm leading-relaxed">
        <div>
          <h4 className="font-semibold text-[#3b2c6a] mb-2">Durée de conservation</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-[#3b2c6a] text-white">
                  <th className="text-left p-3 rounded-tl-lg">Type de données</th>
                  <th className="text-left p-3 rounded-tr-lg">Durée de conservation</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Dossiers étudiants actifs", "Durée de la scolarité + 10 ans"],
                  ["Relevés de notes et diplômes", "Durée indéterminée (archives)"],
                  ["Données de connexion", "12 mois"],
                  ["Candidatures non retenues", "2 ans après la décision"],
                  ["Données financières", "10 ans (obligations comptables)"],
                  ["Cookies de session", "Durée de la session navigateur"],
                ].map(([type, duree], idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                    <td className="p-3 border-b border-gray-100">{type}</td>
                    <td className="p-3 border-b border-gray-100 font-medium text-[#3b2c6a]">{duree}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-[#3b2c6a] mb-2">Mesures de sécurité</h4>
          <p>
            Nous mettons en œuvre des mesures techniques et organisationnelles
            appropriées pour protéger vos données contre tout accès non
            autorisé, perte, destruction ou divulgation :
          </p>
          <ul className="mt-2 space-y-1.5">
            {[
              "Chiffrement des sessions utilisateur via JWT (tokens HTTP-only)",
              "Transmission sécurisée des données via protocole HTTPS",
              "Accès aux données restreint selon les rôles (RBAC)",
              "Journalisation des accès et actions sensibles",
              "Hébergement sécurisé avec sauvegardes régulières",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff9900] mt-1.5 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: "droits",
    icon: UserCheck,
    title: "5. Vos Droits",
    content: (
      <div className="space-y-3 text-gray-700 text-sm">
        <p className="leading-relaxed">
          Conformément à la réglementation applicable, vous disposez des droits
          suivants concernant vos données personnelles. Pour exercer l'un de ces
          droits, contactez notre responsable de la protection des données.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { icon: Eye, label: "Droit d'accès", desc: "Obtenir une copie de vos données personnelles que nous détenons." },
            { icon: Edit, label: "Droit de rectification", desc: "Corriger des données inexactes ou incomplètes vous concernant." },
            { icon: Trash2, label: "Droit à l'effacement", desc: "Demander la suppression de vos données dans les cas prévus par la loi." },
            { icon: Download, label: "Droit à la portabilité", desc: "Recevoir vos données dans un format structuré et lisible par machine." },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex gap-3 p-4 rounded-xl border border-gray-100 bg-gray-50 hover:border-[#3b2c6a]/20 transition-colors">
              <div className="w-9 h-9 rounded-lg bg-[#3b2c6a]/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-[#3b2c6a]" />
              </div>
              <div>
                <p className="font-semibold text-[#3b2c6a] text-sm">{label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg p-3">
          <strong className="text-amber-700">Délai de réponse :</strong> Nous nous engageons à répondre à toute demande dans un délai de <strong>30 jours</strong> à compter de sa réception. Ce délai peut être prolongé de deux mois supplémentaires en cas de complexité de la demande.
        </p>
      </div>
    ),
  },
  {
    id: "cookies",
    icon: Cookie,
    title: "6. Cookies et Traceurs",
    content: (
      <div className="space-y-3 text-gray-700 text-sm leading-relaxed">
        <p>
          Notre plateforme utilise des cookies et technologies similaires pour
          assurer le bon fonctionnement des services et améliorer votre
          expérience.
        </p>
        <div className="space-y-2">
          {[
            {
              type: "Cookies essentiels",
              obligatoire: true,
              desc: "Nécessaires au fonctionnement de la plateforme (session d'authentification, préférences d'interface). Ils ne peuvent pas être désactivés.",
            },
            {
              type: "Cookies de préférences",
              obligatoire: false,
              desc: "Mémorisation de vos choix (thème clair/sombre, langue, année académique sélectionnée) pour personnaliser votre expérience.",
            },
            {
              type: "Cookies analytiques",
              obligatoire: false,
              desc: "Données anonymisées sur l'utilisation de la plateforme pour identifier les améliorations à apporter. Aucune donnée personnelle identifiable n'est transmise.",
            },
          ].map((cookie) => (
            <div key={cookie.type} className="p-4 rounded-xl border border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-[#3b2c6a]">{cookie.type}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cookie.obligatoire ? "bg-[#3b2c6a]/10 text-[#3b2c6a]" : "bg-[#ff9900]/10 text-[#ff9900]"}`}>
                  {cookie.obligatoire ? "Obligatoire" : "Optionnel"}
                </span>
              </div>
              <p className="text-gray-600 text-xs">{cookie.desc}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "partage",
    icon: Share2,
    title: "7. Partage des Données avec des Tiers",
    content: (
      <div className="space-y-3 text-gray-700 text-sm leading-relaxed">
        <p>
          L'EPFPS ne vend, ne loue, ni ne commercialise vos données
          personnelles. Vos données peuvent être partagées uniquement dans les
          cas suivants :
        </p>
        <ul className="space-y-2">
          {[
            "Autorités publiques et ministérielles sur réquisition légale (Ministère de la Santé Publique, autorités judiciaires).",
            "Prestataires techniques assurant l'hébergement et la maintenance de la plateforme, soumis à des obligations de confidentialité strictes.",
            "Établissements partenaires dans le cadre de conventions académiques officielles, avec votre consentement préalable.",
            "Organismes d'accréditation et de certification professionnelle dans la stricte mesure nécessaire à la délivrance des diplômes.",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff9900] mt-1.5 flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>
        <p className="text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded-lg p-3">
          Dans tous les cas, le partage est encadré par des accords garantissant un niveau de protection équivalent à celui appliqué par l'EPFPS.
        </p>
      </div>
    ),
  },
  {
    id: "modifications",
    icon: RefreshCw,
    title: "8. Modifications de la Politique",
    content: (
      <div className="space-y-3 text-gray-700 text-sm leading-relaxed">
        <p>
          L'EPFPS se réserve le droit de modifier la présente politique de
          confidentialité à tout moment, notamment pour se conformer à de
          nouvelles obligations légales ou à l'évolution de nos services.
        </p>
        <p>
          Toute modification substantielle vous sera notifiée par email et/ou
          par un avis visible sur la plateforme avant son entrée en vigueur.
          La date de dernière mise à jour, indiquée en haut de ce document,
          sera systématiquement actualisée.
        </p>
        <p>
          Nous vous encourageons à consulter régulièrement cette page pour
          prendre connaissance des éventuelles mises à jour.
        </p>
      </div>
    ),
  },
  {
    id: "contact",
    icon: Mail,
    title: "9. Contact et Responsable des Données",
    content: (
      <div className="space-y-4 text-gray-700 text-sm">
        <p className="leading-relaxed">
          Pour toute question relative à la présente politique ou pour exercer
          vos droits, vous pouvez contacter notre responsable de la protection
          des données :
        </p>
        <div className="bg-[#3b2c6a]/5 rounded-xl p-5 border border-[#3b2c6a]/10">
          <p className="font-bold text-[#3b2c6a] text-base mb-3">
            École Privée de Formation des Professionnels de Santé
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#ff9900]" />
              <span>contact@epfps-meiganga.cm</span>
            </div>
            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-[#ff9900] mt-0.5" />
              <span>Meiganga, Région de l'Adamaoua, Cameroun</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-500">
          Votre demande sera traitée dans les meilleurs délais. Veuillez
          indiquer dans votre message l'objet précis de votre demande et les
          données personnelles concernées.
        </p>
      </div>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      {/* Fil d'Ariane */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-500 mb-8">
        <Link href="/" className="hover:text-[#3b2c6a] transition-colors">
          Accueil
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-[#3b2c6a] font-medium">
          Politique de Confidentialité
        </span>
      </nav>

      {/* Bannière Hero */}
      <div className="relative rounded-3xl overflow-hidden bg-[#3b2c6a] text-white p-8 md:p-12 mb-10">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-8 right-12 w-48 h-48 bg-[#ff9900] rounded-full blur-3xl" />
          <div className="absolute bottom-4 left-8 w-32 h-32 bg-white rounded-full blur-2xl" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Politique de Confidentialité
            </h1>
            <p className="text-blue-100 text-sm md:text-base max-w-2xl">
              L'EPFPS s'engage à protéger vos données personnelles avec
              transparence et responsabilité.
            </p>
            <p className="mt-3 text-xs text-blue-200">
              Dernière mise à jour :{" "}
              <span className="font-semibold text-[#ff9900]">
                1er avril 2026
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Sommaire */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-10">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
          Sommaire
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#3b2c6a] hover:bg-[#3b2c6a]/5 rounded-lg px-3 py-2 transition-all group"
              >
                <Icon className="w-4 h-4 text-[#ff9900] flex-shrink-0" />
                <span className="group-hover:underline">{section.title}</span>
              </a>
            );
          })}
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-6">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <div
              key={section.id}
              id={section.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden scroll-mt-32"
            >
              <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 bg-gray-50/60">
                <div className="w-9 h-9 rounded-xl bg-[#3b2c6a] flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-base font-bold text-[#3b2c6a]">
                  {section.title}
                </h2>
              </div>
              <div className="p-6">{section.content}</div>
            </div>
          );
        })}
      </div>

      {/* Footer de la page */}
      <div className="mt-10 text-center text-xs text-gray-400 space-y-1">
        <p>
          © {new Date().getFullYear()} École Privée de Formation des
          Professionnels de Santé de Meiganga (EPFPS). Tous droits réservés.
        </p>
        <p>Établissement reconnu par le Ministère de la Santé Publique du Cameroun</p>
      </div>
    </div>
  );
}
