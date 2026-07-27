import apiClient from "./client";

export async function listeBoitesMail() {
  const reponse = await apiClient.get("/boites-mail");
  return reponse.data;
}

export async function modifierQuota(id, quotaOctets) {
  const reponse = await apiClient.put(`/boites-mail/${id}`, {
    quota_octets: quotaOctets,
  });
  return reponse.data;
}

export async function supprimerBoiteMail(id) {
  await apiClient.delete(`/boites-mail/${id}`);
}