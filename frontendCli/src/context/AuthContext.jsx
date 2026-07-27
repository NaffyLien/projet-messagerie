import { createContext, useContext, useState, useEffect } from "react";
import { login as loginApi, getProfilCourant } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function verifierSession() {
      const token = sessionStorage.getItem("token_cli");
      if (token) {
        try {
          const profil = await getProfilCourant();
          setUtilisateur(profil);
        } catch (erreur) {
          sessionStorage.removeItem("token_cli");
        }
      }
      setChargement(false);
    }
    verifierSession();
  }, []);

  async function login(email, motDePasse) {
    const data = await loginApi(email, motDePasse);
    sessionStorage.setItem("token_cli", data.access_token);
    setUtilisateur(data.utilisateur);
  }

  function logout() {
    sessionStorage.removeItem("token_cli");
    setUtilisateur(null);
  }

  return (
    <AuthContext.Provider value={{ utilisateur, login, logout, chargement }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}