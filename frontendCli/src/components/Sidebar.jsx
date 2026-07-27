import { NavLink, useNavigate } from "react-router-dom";
import { Inbox, Send, FileText, Trash2, PenSquare, LogOut, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { utilisateur, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const dossierActuel = new URLSearchParams(window.location.search).get("type") || "recu";

  const dossiers = [
    { type: "recu", label: "Boîte de réception", icone: Inbox },
    { type: "envoye", label: "Envoyés", icone: Send },
    { type: "brouillon", label: "Brouillons", icone: FileText },
    { type: "corbeille", label: "Corbeille", icone: Trash2 },
  ];

  return (
    <aside className="w-64 bg-slate-800 text-slate-100 h-screen flex flex-col fixed left-0 top-0">
      <div className="p-4 border-b border-slate-700">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Mail size={22} />
          Messagerie
        </h1>
        {utilisateur && (
          <p className="text-sm text-slate-400 mt-1 truncate">{utilisateur.email}</p>
        )}
      </div>

      <div className="p-4">
        <button
          onClick={() => navigate("/nouveau")}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors"
        >
          <PenSquare size={16} />
          Nouvel email
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {dossiers.map((dossier) => (
          <NavLink
            key={dossier.type}
            to={`/?type=${dossier.type}`}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              dossierActuel === dossier.type
                ? "bg-slate-700 text-white"
                : "text-slate-300 hover:bg-slate-700 hover:text-white"
            }`}
          >
            <dossier.icone size={18} />
            <span>{dossier.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}