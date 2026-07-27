import apiClient from "./client";

export async function listeEmails(filtres = {}) {
  const params = new URLSearchParams();

  if (filtres.type_email) params.append("type_email", filtres.type_email);
  if (filtres.recherche) params.append("recherche", filtres.recherche);
  if (filtres.skip !== undefined) params.append("skip", filtres.skip);
  if (filtres.limit !== undefined) params.append("limit", filtres.limit);

  const url = `/emails${params.toString() ? "?" + params.toString() : ""}`;
  const reponse = await apiClient.get(url);
  return reponse.data;
}

export async function supprimerEmail(id) {
  await apiClient.delete(`/emails/${id}`);
}