import {
  BarChart3,
  FileText,
  Globe,
  LayoutDashboard,
  Mail,
  MailOpen,
  Settings,
  Shield
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const menuItems = [
  { label: "Tableau de bord", icon: LayoutDashboard, path: "/" },
  { label: "Domaines", icon: Globe, path: "/domaines" },
  { label: "Boîtes mail", icon: Mail, path: "/boites-mail" },
  { label: "E-mails", icon: MailOpen, path: "/emails" },
  { label: "Paramètres", icon: Settings, path: "/parametres" },
  { label: "Journaux", icon: FileText, path: "/journaux" },
  { label: "Statistiques", icon: BarChart3, path: "/statistiques" },
  { label: "Sécurité", icon: Shield, path: "/securite" },
];

export default function Sidebar() {
  const { logout } = useAuth();

  return (
    <aside className="w-60 bg-slate-900 text-slate-300 min-h-screen flex flex-col">
      <div className="p-4 text-white font-semibold text-sm border-b border-slate-700">
        INTERFACE D'ADMINISTRATION (SERVEUR)
      </div>

      <nav className="flex-1 py-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-800 transition-colors ${
                isActive ? "bg-slate-800 text-white border-l-4 border-blue-500" : ""
              }`
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

    </aside>
  );
}