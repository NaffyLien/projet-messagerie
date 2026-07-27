import { useState, useEffect } from "react";
import { Search, Trash2, Inbox, Send, RefreshCw, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { listeEmails, supprimerEmail } from "../api/emails";

function formaterTaille(octets) {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(1)} Ko`;
  return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
}

export default function Emails() {
  const [emails, setEmails] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const [typeFiltre, setTypeFiltre] = useState("");
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(0);
  const LIMITE = 20;

  async function charger() {
    setChargement(true);
    setErreur("");
    try {
      const data = await listeEmails({
        type_email: typeFiltre || undefined,
        recherche: recherche || undefined,
        skip: page * LIMITE,
        limit: LIMITE,
      });
      setEmails(data);
    } catch (err) {
      setErreur("Impossible de charger les emails");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, [typeFiltre, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(0);
      charger();
    }, 400);
    return () => clearTimeout(timer);
  }, [recherche]);

  async function handleSupprimer(email) {
    const confirmation = window.confirm(
      `Supprimer l'email "${email.sujet || "(sans sujet)"}" ? Cette action est irréversible.`
    );
    if (!confirmation) return;

    try {
      await supprimerEmail(email.id);
      await charger();
    } catch (err) {
      alert("Impossible de supprimer cet email");
    }
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <Inbox size={20} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-medium text-gray-800">E-mails</h1>
            <p className="text-sm text-gray-500">{emails.length} e-mail{emails.length > 1 ? "s" : ""}</p>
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
              placeholder="Rechercher..."
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={typeFiltre}
            onChange={(e) => {
              setTypeFiltre(e.target.value);
              setPage(0);
            }}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Tous</option>
            <option value="recu">Reçus</option>
            <option value="envoye">Envoyés</option>
          </select>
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
          ) : emails.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Inbox size={48} className="mb-3 text-gray-300" />
              <p className="text-lg font-medium text-gray-600">
                {recherche ? "Aucun email trouvé" : "Aucun email"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {emails.map((email) => (
                <div key={email.id} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 group">
                  <div className="flex-shrink-0 w-24">
                    {email.type_email === "recu" ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
                        <Inbox size={12} />
                        Reçu
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full">
                        <Send size={12} />
                        Envoyé
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 truncate">{email.expediteur}</p>
                      <span className="text-gray-400">→</span>
                      <p className="text-sm text-gray-600 truncate">{email.destinataire}</p>
                    </div>
                    <p className="text-gray-800 truncate">
                      {email.sujet || <span className="text-gray-400 italic">(sans sujet)</span>}
                    </p>
                    <p className="text-xs text-gray-400">{email.email_proprietaire}</p>
                  </div>

                  <div className="flex-shrink-0 flex items-center gap-3">
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {new Date(email.date_envoi).toLocaleDateString("fr-FR")}
                    </span>
                    <span className="text-xs text-gray-400">{formaterTaille(email.taille_octets)}</span>
                    <button
                      onClick={() => handleSupprimer(email)}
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

        {emails.length > 0 && (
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
                disabled={emails.length < LIMITE}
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