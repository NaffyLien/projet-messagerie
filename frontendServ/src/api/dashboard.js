import apiClient from "./client";

export async function getDashboardComplet() {
  const reponse = await apiClient.get("/dashboard/complet");
  return reponse.data;
}

export async function getJournauxComplet(params = {}) {
  const query = new URLSearchParams();
  if (params.skip !== undefined) query.append("skip", params.skip);
  if (params.limit !== undefined) query.append("limit", params.limit);
  if (params.recherche) query.append("recherche", params.recherche);

  const reponse = await apiClient.get(`/dashboard/journaux-complet?${query.toString()}`);
  return reponse.data;
}