import { useState, useEffect } from "react";
import { Search, FileText, RefreshCw, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { getJournauxComplet } from "../api/dashboard";

export default function Journaux() {
  const [journaux, setJournaux] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(0);
  const LIMITE = 20;

  async function charger() {
    setChargement(true);
    setErreur("");
    try {
      const data = await getJournauxComplet({
        skip: page * LIMITE,
        limit: LIMITE,
        recherche: recherche || undefined,
      });
      setJournaux(data);
    } catch (err) {
      setErreur("Impossible de charger les journaux");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, [page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(0);
      charger();
    }, 400);
    return () => clearTimeout(timer);
  }, [recherche]);

  function formaterDateHeure(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
            <FileText size={20} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-medium text-gray-800">Journaux d'activité</h1>
            <p className="text-sm text-gray-500">{journaux.length} événement{journaux.length > 1 ? "s" : ""}</p>
          </div>
        </div>
        <button onClick={charger} className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100">
          <RefreshCw size={20} className={chargement ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="px-6 pt-4">
        <div className="flex items-center gap-3 bg-white rounded-lg shadow-sm border border-gray-200 px-4 py-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Rechercher une action..."
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {erreur && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-sm">
          <AlertCircle size={18} />
          {erreur}
        </div>
      )}

      <div className="flex-1 px-6 pt-4 pb-6 overflow-y-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {chargement ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-3">
                <RefreshCw size={28} className="animate-spin text-blue-500" />
                <span className="text-gray-400 text-sm">Chargement...</span>
              </div>
            </div>
          ) : journaux.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <FileText size={48} className="mb-3 text-gray-300" />
              <p className="text-lg font-medium text-gray-600">
                {recherche ? "Aucun journal trouvé" : "Aucune activité"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {journaux.map((j, index) => (
                <div key={index} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800">{j.action}</p>
                    <p className="text-xs text-gray-400">{formaterDateHeure(j.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {journaux.length > 0 && (
          <div className="mt-4 flex items-center justify-between bg-white rounded-lg shadow-sm border border-gray-200 px-4 py-2">
            <span className="text-sm text-gray-500">Page {page + 1}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Précédent
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={journaux.length < LIMITE}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md disabled:opacity-40"
              >
                Suivant
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}