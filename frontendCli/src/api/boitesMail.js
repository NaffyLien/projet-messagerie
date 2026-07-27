import apiClient from "./client";

export async function getMaBoiteMail() {
  const reponse = await apiClient.get("/boites-mail/ma-boite");
  return reponse.data;
}