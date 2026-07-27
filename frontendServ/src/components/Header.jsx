import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, ChevronDown, Pencil, Trash2, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { modifierProfil, supprimerMonCompte } from "../api/auth";
import Modal from "./Modal";

export default function Header() {
  const { utilisateur, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOuvert, setMenuOuvert] = useState(false);
  const menuRef = useRef(null);

  const [modalEdition, setModalEdition] = useState(false);
  const [modalSuppression, setModalSuppression] = useState(false);

  const [nom, setNom] = useState(utilisateur?.nom || "");
  const [email, setEmail] = useState(utilisateur?.email || "");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    function handleClicExterieur(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOuvert(false);
      }
    }
    document.addEventListener("mousedown", handleClicExterieur);
    return () => document.removeEventListener("mousedown", handleClicExterieur);
  }, []);

  function ouvrirEdition() {
    setNom(utilisateur.nom);
    setEmail(utilisateur.email);
    setMotDePasse("");
    setErreur("");
    setModalEdition(true);
    setMenuOuvert(false);
  }

  async function handleSubmitEdition(e) {
    e.preventDefault();
    setErreur("");
    setChargement(true);

    try {
      const donnees = { nom, email };
      if (motDePasse) donnees.mot_de_passe = motDePasse;
      await modifierProfil(donnees);
      setModalEdition(false);
      window.location.reload();
    } catch (err) {
      setErreur(err.response?.data?.detail || "Une erreur est survenue");
    } finally {
      setChargement(false);
    }
  }

  async function handleSupprimerCompte() {
    try {
      await supprimerMonCompte();
      logout();
      navigate("/login");
    } catch (err) {
      alert("Impossible de supprimer le compte");
    }
  }

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-end px-6">
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOuvert(!menuOuvert)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
              <User size={16} />
            </div>
            <span className="text-sm font-medium text-slate-700">{utilisateur?.nom}</span>
            <ChevronDown size={16} className="text-slate-400" />
          </button>

          {menuOuvert && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-sm font-medium text-slate-800">{utilisateur?.nom}</p>
                <p className="text-xs text-slate-500 truncate">{utilisateur?.email}</p>
              </div>

              <button
                onClick={ouvrirEdition}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <Pencil size={14} />
                Modifier mon profil
              </button>

              <button
                onClick={() => {
                  setModalSuppression(true);
                  setMenuOuvert(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} />
                Supprimer mon compte
              </button>

              <div className="border-t border-slate-100 mt-1 pt-1">
                <button
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <LogOut size={14} />
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {modalEdition && (
        <Modal titre="Modifier mon profil" onClose={() => setModalEdition(false)}>
          <form onSubmit={handleSubmitEdition} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Nom</label>
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
                className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                Nouveau mot de passe (laisser vide pour ne pas changer)
              </label>
              <input
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {erreur && <p className="text-red-600 text-sm">{erreur}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalEdition(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={chargement}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {chargement ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modalSuppression && (
        <Modal titre="Supprimer mon compte" onClose={() => setModalSuppression(false)}>
          <p className="text-sm text-slate-600 mb-4">
            Es-tu sûr de vouloir supprimer ton compte admin ? Cette action est irréversible et
            déconnectera immédiatement la session. Il faudra recréer un compte admin pour ré-accéder
            à cette interface.
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setModalSuppression(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded"
            >
              Annuler
            </button>
            <button
              onClick={handleSupprimerCompte}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
            >
              Supprimer définitivement
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}