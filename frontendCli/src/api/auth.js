import apiClient from "./client";
import axios from "axios";

export async function login(email, motDePasse) {
  const reponse = await apiClient.post("/auth/login", {
    email,
    mot_de_passe: motDePasse,
  });
  return reponse.data;
}

export async function inscription(nom, email, motDePasse) {
  const reponse = await apiClient.post("/auth/inscription", {
    nom,
    email,
    mot_de_passe: motDePasse,
  });
  return reponse.data;
}

export async function getProfilCourant() {
  const reponse = await apiClient.get("/auth/moi");
  return reponse.data;
}

export async function getDomainesActifs() {
  const reponse = await axios.get(`${import.meta.env.VITE_API_SERV_URL}/domaines/actifs/liste`);
  return reponse.data;
}