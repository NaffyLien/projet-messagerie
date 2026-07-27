import apiClient from "./client";

export async function listeUtilisateurs() {
  try {
    const reponse = await apiClient.get("/utilisateurs");
    return reponse.data;
  } catch (error) {
    console.error("❌ Erreur listeUtilisateurs:", error);
    throw error;
  }
}

export async function creerUtilisateur(donnees) {
  try {
    const reponse = await apiClient.post("/utilisateurs", donnees);
    return reponse.data;
  } catch (error) {
    console.error("❌ Erreur creerUtilisateur:", error);
    throw error;
  }
}

export async function modifierUtilisateur(id, donnees) {
  try {
    const reponse = await apiClient.put(`/utilisateurs/${id}`, donnees);
    return reponse.data;
  } catch (error) {
    console.error("❌ Erreur modifierUtilisateur:", error);
    throw error;
  }
}

export async function supprimerUtilisateur(id) {
  try {
    const reponse = await apiClient.delete(`/utilisateurs/${id}`);
    return reponse.data;
  } catch (error) {
    console.error("❌ Erreur supprimerUtilisateur:", error);
    throw error;
  }
}