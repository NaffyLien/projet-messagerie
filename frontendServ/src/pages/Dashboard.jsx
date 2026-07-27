import { useState, useEffect } from "react";
import { Mail, Inbox, Send, RefreshCw, AlertCircle } from "lucide-react";
import { getDashboardComplet } from "../api/dashboard";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import StorageDonut from "../components/StorageDonut";
import EmailsChart from "../components/EmailsChart";
import JournalList from "../components/JournalList";

function getSalutation() {
  const heure = new Date().getHours();
  if (heure < 12) return "Bonjour";
  if (heure < 18) return "Bon après-midi";
  return "Bonsoir";
}

export default function Dashboard() {
  const { utilisateur } = useAuth();
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  async function charger() {
    setChargement(true);
    setErreur("");
    try {
      const data = await getDashboardComplet();
      setDonnees(data);
    } catch (err) {
      setErreur("Impossible de charger le tableau de bord");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  if (chargement) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw size={32} className="animate-spin text-blue-500" />
          <span className="text-gray-400 text-sm">Chargement du tableau de bord...</span>
        </div>
      </div>
    );
  }

  if (erreur) {
    return (
      <div className="m-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-sm">
        <AlertCircle size={18} />
        {erreur}
      </div>
    );
  }

  const dateAujourdhui = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <div>
          <h1 className="text-2xl font-medium text-gray-800">
            {getSalutation()}{utilisateur?.nom ? `, ${utilisateur.nom}` : ""} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-0.5 capitalize">{dateAujourdhui}</p>
        </div>
        <button onClick={charger} className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100">
          <RefreshCw size={20} className={chargement ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
        <StatCard
          icone={Mail}
          label="Boîtes mail"
          valeur={donnees.stats.total_boites_mail}
          couleur="bg-purple-500"
        />
        <StatCard
          icone={Inbox}
          label="E-mails stockés"
          valeur={donnees.stats.total_emails_stockes}
          couleur="bg-orange-500"
        />
        <StatCard
          icone={Send}
          label="E-mails envoyés"
          valeur={donnees.stats.total_emails_envoyes}
          couleur="bg-pink-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 pb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Utilisation du stockage</h3>
          <StorageDonut
            utilise={donnees.stockage.utilise_octets}
            quotaTotal={donnees.stockage.quota_total_octets}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Activité des 30 derniers jours</h3>
          <EmailsChart donnees={donnees.emails_30_jours} />
        </div>
      </div>

      <div className="px-6 pb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="text-sm font-medium text-gray-700">Activité récente</h3>
          </div>
          <div className="p-4">
            <JournalList journaux={donnees.derniers_journaux} />
          </div>
        </div>
      </div>
    </div>
  );
}