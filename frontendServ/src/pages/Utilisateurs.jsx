import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  listeUtilisateurs,
  creerUtilisateur,
  modifierUtilisateur,
  supprimerUtilisateur,
} from "../api/utilisateurs";
import Modal from "../components/Modal";

export default function Utilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const [modalOuvert, setModalOuvert] = useState(false);
  const [utilisateurEnEdition, setUtilisateurEnEdition] = useState(null);
  const [formNom, setFormNom] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formMotDePasse, setFormMotDePasse] = useState("");
  const [erreurForm, setErreurForm] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  async function charger() {
    try {
      const data = await listeUtilisateurs();
      setUtilisateurs(data);
    } catch (err) {
      setErreur("Impossible de charger les utilisateurs");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  function ouvrirCreation() {
    setUtilisateurEnEdition(null);
    setFormNom("");
    setFormEmail("");
    setFormMotDePasse("");
    setErreurForm("");
    setModalOuvert(true);
  }

  function ouvrirEdition(utilisateur) {
    setUtilisateurEnEdition(utilisateur);
    setFormNom(utilisateur.nom);
    setFormEmail(utilisateur.email);
    setFormMotDePasse("");
    setErreurForm("");
    setModalOuvert(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErreurForm("");
    setEnvoiEnCours(true);

    try {
      if (utilisateurEnEdition) {
        await modifierUtilisateur(utilisateurEnEdition.id, {
          nom: formNom,
          email: formEmail,
        });
      } else {
        await creerUtilisateur({
          nom: formNom,
          email: formEmail,
          mot_de_passe: formMotDePasse,
        });
      }
      setModalOuvert(false);
      await charger();
    } catch (err) {
      setErreurForm(
        err.response?.data?.detail || "Une erreur est survenue"
      );
    } finally {
      setEnvoiEnCours(false);
    }
  }

  async function handleSupprimer(utilisateur) {
    const confirmation = window.confirm(
      `Supprimer l'utilisateur "${utilisateur.nom}" ? Cette action est irréversible.`
    );
    if (!confirmation) return;

    try {
      await supprimerUtilisateur(utilisateur.id);
      await charger();
    } catch (err) {
      alert("Impossible de supprimer cet utilisateur");
    }
  }

  async function handleToggleActif(utilisateur) {
    try {
      await modifierUtilisateur(utilisateur.id, {
        est_actif: !utilisateur.est_actif,
      });
      await charger();
    } catch (err) {
      alert("Impossible de modifier le statut");
    }
  }

  if (chargement) return <div className="text-slate-500">Chargement...</div>;
  if (erreur) return <div className="text-red-600">{erreur}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-slate-800">Utilisateurs</h1>
        <button
          onClick={ouvrirCreation}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
        >
          <Plus size={16} />
          Nouvel utilisateur
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Nom</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Créé le</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {utilisateurs.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-4 py-3 text-slate-800">{u.nom}</td>
                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggleActif(u)}
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      u.est_actif
                        ? "bg-green-100 text-green-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {u.est_actif ? "Actif" : "Inactif"}
                  </button>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(u.date_creation).toLocaleDateString("fr-FR")}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => ouvrirEdition(u)}
                      className="text-slate-500 hover:text-blue-600"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleSupprimer(u)}
                      className="text-slate-500 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOuvert && (
        <Modal
          titre={utilisateurEnEdition ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
          onClose={() => setModalOuvert(false)}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Nom</label>
              <input
                type="text"
                value={formNom}
                onChange={(e) => setFormNom(e.target.value)}
                required
                className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Email</label>
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                required
                className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {!utilisateurEnEdition && (
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={formMotDePasse}
                  onChange={(e) => setFormMotDePasse(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {erreurForm && <p className="text-red-600 text-sm">{erreurForm}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOuvert(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={envoiEnCours}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {envoiEnCours ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}