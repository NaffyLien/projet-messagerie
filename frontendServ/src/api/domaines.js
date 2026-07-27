import apiClient from "./client";

export async function listeDomaines() {
  const reponse = await apiClient.get("/domaines");
  return reponse.data;
}

export async function creerDomaine(nom) {
  const reponse = await apiClient.post("/domaines", { nom });
  return reponse.data;
}

export async function modifierDomaine(id, actif) {
  const reponse = await apiClient.put(`/domaines/${id}`, { actif });
  return reponse.data;
}

export async function supprimerDomaine(id) {
  await apiClient.delete(`/domaines/${id}`);
}