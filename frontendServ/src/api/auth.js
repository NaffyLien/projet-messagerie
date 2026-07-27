import apiClient from "./client";

export async function login(email, motDePasse) {
  const reponse = await apiClient.post("/auth/login", {
    email,
    mot_de_passe: motDePasse,
  });
  return reponse.data;
}

export async function adminExiste() {
  const reponse = await apiClient.get("/auth/admin-existe");
  return reponse.data.existe;
}

export async function inscriptionAdmin(nom, email, motDePasse) {
  const reponse = await apiClient.post("/auth/inscription-admin", {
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

export async function modifierProfil(donnees) {
  const reponse = await apiClient.put("/auth/moi", donnees);
  return reponse.data;
}

export async function supprimerMonCompte() {
  await apiClient.delete("/auth/moi");
}