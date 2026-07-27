import { createContext, useContext, useState, useEffect } from "react";
import { login as loginApi, getProfilCourant } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function verifierSession() {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const profil = await getProfilCourant();
          setUtilisateur(profil);
        } catch (erreur) {
          localStorage.removeItem("token");
        }
      }
      setChargement(false);
    }
    verifierSession();
  }, []);

  async function login(email, motDePasse) {
    const data = await loginApi(email, motDePasse);
    localStorage.setItem("token", data.access_token);
    const profil = await getProfilCourant();
    setUtilisateur(profil);
  }

  function logout() {
    localStorage.removeItem("token");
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