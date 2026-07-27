import { useState, useEffect } from "react";
import { Plus, Trash2, Globe, RefreshCw, AlertCircle, Search } from "lucide-react";
import { listeDomaines, creerDomaine, modifierDomaine, supprimerDomaine } from "../api/domaines";

export default function Domaines() {
  const [domaines, setDomaines] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");

  const [nouveauDomaine, setNouveauDomaine] = useState("");
  const [erreurForm, setErreurForm] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  async function charger() {
    setChargement(true);
    setErreur("");
    try {
      const data = await listeDomaines();
      setDomaines(data);
    } catch (err) {
      setErreur("Impossible de charger les domaines");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  async function handleAjouter(e) {
    e.preventDefault();
    setErreurForm("");

    if (!nouveauDomaine.trim()) return;

    setEnvoiEnCours(true);
    try {
      await creerDomaine(nouveauDomaine.trim());
      setNouveauDomaine("");
      await charger();
    } catch (err) {
      setErreurForm(err.response?.data?.detail || "Impossible d'ajouter ce domaine");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  async function handleToggleActif(domaine) {
    try {
      await modifierDomaine(domaine.id, !domaine.actif);
      await charger();
    } catch (err) {
      alert("Impossible de modifier ce domaine");
    }
  }

  async function handleSupprimer(domaine) {
    if (!window.confirm(`Supprimer le domaine "${domaine.nom}" ?`)) return;
    try {
      await supprimerDomaine(domaine.id);
      await charger();
    } catch (err) {
      alert("Impossible de supprimer ce domaine");
    }
  }

  const domainesFiltres = domaines.filter(d => 
    d.nom.toLowerCase().includes(recherche.toLowerCase())
  );

  const domainesActifs = domaines.filter((d) => d.actif);

  if (chargement) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw size={32} className="animate-spin text-blue-500" />
          <span className="text-gray-400 text-sm">Chargement des domaines...</span>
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
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <Globe size={20} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-medium text-gray-800">Domaines</h1>
            <p className="text-sm text-gray-500">
              {domainesActifs.length} domaine{domainesActifs.length > 1 ? "s" : ""} actif{domainesActifs.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <button onClick={charger} className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100">
          <RefreshCw size={20} className={chargement ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="px-6 pt-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
          <p className="font-medium">Restriction des domaines</p>
          <p className="text-blue-600">
            Restreins les domaines email autorisés pour l'inscription au webmail.
            {domainesActifs.length === 0 && domaines.length === 0 && (
              <span className="block mt-1 text-amber-600">
                ⚠️ Aucun domaine configuré : l'inscription est ouverte à tous.
              </span>
            )}
            {domainesActifs.length === 0 && domaines.length > 0 && (
              <span className="block mt-1 text-amber-600">
                ⚠️ Aucun domaine actif : l'inscription est ouverte à tous.
              </span>
            )}
            {domainesActifs.length > 0 && (
              <span className="block mt-1 text-green-600">
                ✅ {domainesActifs.length} domaine{domainesActifs.length > 1 ? "s" : ""} actif{domainesActifs.length > 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="px-6 pt-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <form onSubmit={handleAjouter} className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={nouveauDomaine}
                onChange={(e) => setNouveauDomaine(e.target.value)}
                placeholder="ex: entreprise.com"
                className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {erreurForm && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {erreurForm}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={envoiEnCours || !nouveauDomaine.trim()}
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              <Plus size={16} />
              Ajouter
            </button>
          </form>
        </div>
      </div>

      <div className="px-6 pt-4">
        <div className="flex items-center justify-between bg-white rounded-lg shadow-sm border border-gray-200 px-4 py-2">
          <span className="text-sm text-gray-600 font-medium">
            {domainesFiltres.length} domaine{domainesFiltres.length > 1 ? "s" : ""}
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
          {domainesFiltres.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Globe size={48} className="mb-3 text-gray-300" />
              <p className="text-lg font-medium text-gray-600">
                {recherche ? "Aucun domaine trouvé" : "Aucun domaine ajouté"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {domainesFiltres.map((domaine) => (
                <div key={domaine.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 group">
                  <div className="flex items-center gap-3 flex-1">
                    <Globe size={18} className="text-gray-400" />
                    <span className="font-medium text-gray-800">{domaine.nom}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleToggleActif(domaine)}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        domaine.actif
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      {domaine.actif ? "Actif" : "Inactif"}
                    </button>

                    <button
                      onClick={() => handleSupprimer(domaine)}
                      className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100"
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
    </div>
  );
}