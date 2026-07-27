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

export async function getEmail(id) {
  const reponse = await apiClient.get(`/emails/${id}`);
  return reponse.data;
}

export async function getConversation(id) {
  const reponse = await apiClient.get(`/emails/${id}/conversation`);
  return reponse.data;
}

export async function envoyerEmail(donnees) {
  const reponse = await apiClient.post("/emails", {
    destinataire: donnees.destinataire,
    sujet: donnees.sujet,
    corps: donnees.corps,
    email_parent_id: donnees.email_parent_id || null,
  });
  return reponse.data;
}

export async function supprimerEmail(id) {
  await apiClient.delete(`/emails/${id}`);
}

export async function creerBrouillon(donnees) {
  const reponse = await apiClient.post("/emails/brouillons", {
    destinataire: donnees.destinataire || null,
    sujet: donnees.sujet || null,
    corps: donnees.corps || null,
  });
  return reponse.data;
}

export async function modifierBrouillon(id, donnees) {
  const reponse = await apiClient.put(`/emails/brouillons/${id}`, {
    destinataire: donnees.destinataire || null,
    sujet: donnees.sujet || null,
    corps: donnees.corps || null,
  });
  return reponse.data;
}

export async function envoyerBrouillon(id) {
  const reponse = await apiClient.post(`/emails/brouillons/${id}/envoyer`);
  return reponse.data;
}

export async function restaurerEmail(id) {
  const reponse = await apiClient.post(`/emails/${id}/restaurer`);
  return reponse.data;
}