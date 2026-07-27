import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X, Send, Save, AlertCircle } from "lucide-react";
import { envoyerEmail, creerBrouillon, modifierBrouillon, envoyerBrouillon } from "../api/emails";

export default function NouvelEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const donnees = location.state || {};

  const [destinataire, setDestinataire] = useState(donnees.replyTo || "");
  const [sujet, setSujet] = useState(donnees.subject || "");
  const [corps, setCorps] = useState(donnees.corpsInitial || "");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const [brouillonId, setBrouillonId] = useState(donnees.brouillonId || null);

  // Sauvegarde automatique en brouillon toutes les quelques secondes si l'utilisateur tape
  useEffect(() => {
    if (!destinataire && !sujet && !corps) return;

    const timer = setTimeout(async () => {
      try {
        if (brouillonId) {
          await modifierBrouillon(brouillonId, { destinataire, sujet, corps });
        } else {
          const nouveauBrouillon = await creerBrouillon({ destinataire, sujet, corps });
          setBrouillonId(nouveauBrouillon.id);
        }
      } catch (err) {
        // on ignore silencieusement les erreurs d'auto-sauvegarde
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [destinataire, sujet, corps]);

  async function handleEnvoyer(e) {
    e.preventDefault();
    setErreur("");
    setChargement(true);

    try {
      if (brouillonId) {
        // Le brouillon existe déjà en base : on le met à jour puis on l'envoie
        await modifierBrouillon(brouillonId, { destinataire, sujet, corps });
        await envoyerBrouillon(brouillonId);
      } else {
        await envoyerEmail({
          destinataire,
          sujet,
          corps,
          email_parent_id: donnees.parentId || null,
        });
      }
      navigate("/?type=envoye");
    } catch (err) {
      setErreur(err.response?.data?.detail || "Impossible d'envoyer l'email");
    } finally {
      setChargement(false);
    }
  }

  function handleFermer() {
    navigate(-1);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-slate-800">
          {donnees.replyTo && !donnees.brouillonId ? "Répondre" : "Nouvel email"}
        </h1>
        <div className="flex items-center gap-3">
          {brouillonId && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Save size={14} />
              Brouillon sauvegardé automatiquement
            </span>
          )}
          <button onClick={handleFermer} className="p-2 text-slate-500 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        {erreur && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-600 text-sm">
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            {erreur}
          </div>
        )}

        <form onSubmit={handleEnvoyer} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Destinataire</label>
            <input
              type="email"
              value={destinataire}
              onChange={(e) => setDestinataire(e.target.value)}
              placeholder="destinataire@exemple.com"
              disabled={chargement}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Sujet</label>
            <input
              type="text"
              value={sujet}
              onChange={(e) => setSujet(e.target.value)}
              placeholder="Sujet de l'email"
              disabled={chargement}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
            <textarea
              rows={12}
              value={corps}
              onChange={(e) => setCorps(e.target.value)}
              placeholder="Écrivez votre message ici..."
              disabled={chargement}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleFermer}
              disabled={chargement}
              className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Fermer
            </button>
            <button
              type="submit"
              disabled={chargement || !destinataire || !corps}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Send size={16} />
              {chargement ? "Envoi..." : "Envoyer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}