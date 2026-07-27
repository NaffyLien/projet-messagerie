import { useState, useEffect } from "react";
import { Pencil, Trash2, RefreshCw, AlertCircle, Search, Users } from "lucide-react";
import { listeBoitesMail, modifierQuota, supprimerBoiteMail } from "../api/boitesMail";
import BarreProgression from "../components/BarreProgression";
import Modal from "../components/Modal";

function formaterGo(octets) {
  return (octets / 1_000_000_000).toFixed(2);
}

export default function BoitesMail() {
  const [boites, setBoites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");

  const [modalOuvert, setModalOuvert] = useState(false);
  const [boiteEnEdition, setBoiteEnEdition] = useState(null);
  const [formQuotaGo, setFormQuotaGo] = useState("");
  const [erreurForm, setErreurForm] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  async function charger() {
    setChargement(true);
    setErreur("");
    try {
      const data = await listeBoitesMail();
      setBoites(data);
    } catch (err) {
      setErreur("Impossible de charger les boîtes mail");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  function ouvrirEdition(boite) {
    setBoiteEnEdition(boite);
    setFormQuotaGo(formaterGo(boite.quota_octets));
    setErreurForm("");
    setModalOuvert(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErreurForm("");

    const quotaGo = parseFloat(formQuotaGo);
    if (isNaN(quotaGo) || quotaGo <= 0) {
      setErreurForm("Merci d'entrer un quota valide (en Go)");
      return;
    }

    setEnvoiEnCours(true);
    try {
      const quotaOctets = Math.round(quotaGo * 1_000_000_000);
      await modifierQuota(boiteEnEdition.id, quotaOctets);
      setModalOuvert(false);
      await charger();
    } catch (err) {
      setErreurForm(err.response?.data?.detail || "Une erreur est survenue");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  async function handleSupprimer(boite) {
    const confirmation = window.confirm(
      `Supprimer la boîte mail de "${boite.nom_utilisateur}" ? Cette action est irréversible.`
    );
    if (!confirmation) return;

    try {
      await supprimerBoiteMail(boite.id);
      await charger();
    } catch (err) {
      alert("Impossible de supprimer cette boîte mail");
    }
  }

  const boitesFiltrees = boites.filter(b => 
    b.nom_utilisateur.toLowerCase().includes(recherche.toLowerCase()) ||
    b.email_utilisateur.toLowerCase().includes(recherche.toLowerCase())
  );

  if (chargement) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw size={32} className="animate-spin text-blue-500" />
          <span className="text-gray-400 text-sm">Chargement des boîtes mail...</span>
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

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
            <Users size={20} className="text-purple-600" />
          </div>
          <div>
            <h1 className="text-xl font-medium text-gray-800">Boîtes mail</h1>
            <p className="text-sm text-gray-500">{boites.length} boîte{boites.length > 1 ? "s" : ""}</p>
          </div>
        </div>
        <button onClick={charger} className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100">
          <RefreshCw size={20} className={chargement ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="px-6 pt-4">
        <div className="flex items-center justify-between bg-white rounded-lg shadow-sm border border-gray-200 px-4 py-2">
          <span className="text-sm text-gray-600 font-medium">
            {boitesFiltrees.length} boîte{boitesFiltrees.length > 1 ? "s" : ""}
          </span>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Filtrer..."
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="pl-9 pr-4 py-1.5 border border-gray-300 rounded-full text-sm w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 pt-4 pb-6 overflow-y-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {boitesFiltrees.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Users size={48} className="mb-3 text-gray-300" />
              <p className="text-lg font-medium text-gray-600">
                {recherche ? "Aucune boîte trouvée" : "Aucune boîte mail"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {boitesFiltrees.map((boite) => (
                <div key={boite.id} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 group">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm font-medium">
                    {boite.nom_utilisateur.substring(0, 2).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900">{boite.nom_utilisateur}</p>
                    <p className="text-sm text-gray-500 truncate">{boite.email_utilisateur}</p>
                  </div>

                  <div className="w-48">
                    <BarreProgression utilise={boite.utilise_octets} total={boite.quota_octets} />
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formaterGo(boite.utilise_octets)} / {formaterGo(boite.quota_octets)} GB
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => ouvrirEdition(boite)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleSupprimer(boite)}
                      className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modalOuvert && (
        <Modal titre="Modifier le quota" onClose={() => setModalOuvert(false)}>
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="font-medium text-gray-900">{boiteEnEdition?.nom_utilisateur}</p>
              <p className="text-sm text-gray-500">{boiteEnEdition?.email_utilisateur}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nouveau quota (en GB)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={formQuotaGo}
                  onChange={(e) => setFormQuotaGo(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {erreurForm && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  <AlertCircle size={16} />
                  {erreurForm}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setModalOuvert(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={envoiEnCours}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {envoiEnCours ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}