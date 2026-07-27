import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { adminExiste, inscriptionAdmin } from "../api/auth";

export default function Inscription() {
  const [verification, setVerification] = useState(true);
  const [adminDejaCree, setAdminDejaCree] = useState(false);

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);
  const [succes, setSucces] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    async function verifier() {
      try {
        const existe = await adminExiste();
        setAdminDejaCree(existe);
      } catch (err) {
        setAdminDejaCree(false);
      } finally {
        setVerification(false);
      }
    }
    verifier();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur("");

    if (motDePasse !== confirmation) {
      setErreur("Les mots de passe ne correspondent pas");
      return;
    }
    if (motDePasse.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    setChargement(true);
    try {
      await inscriptionAdmin(nom, email, motDePasse);
      setSucces(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setErreur(err.response?.data?.detail || "Une erreur est survenue");
    } finally {
      setChargement(false);
    }
  }

  if (verification) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Chargement...
      </div>
    );
  }

  if (adminDejaCree) {
    return <Navigate to="/login" replace />;
  }

  if (succes) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm text-center">
          <h1 className="text-xl font-bold text-green-600 mb-2">Compte admin créé !</h1>
          <p className="text-slate-600 text-sm">Redirection vers la connexion...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
        <h1 className="text-xl font-bold text-center mb-2 text-slate-800">
          Configuration initiale
        </h1>
        <p className="text-sm text-slate-500 text-center mb-6">
          Créez le compte administrateur de cette messagerie
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Nom complet</label>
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
            <label className="block text-sm font-medium text-slate-600 mb-1">Mot de passe</label>
            <input
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              required
              className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Confirmer le mot de passe
            </label>
            <input
              type="password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              required
              className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {erreur && <p className="text-red-600 text-sm">{erreur}</p>}

          <button
            type="submit"
            disabled={chargement}
            className="w-full bg-blue-600 text-white rounded py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {chargement ? "Création..." : "Créer le compte admin"}
          </button>
        </form>
      </div>
    </div>
  );
}