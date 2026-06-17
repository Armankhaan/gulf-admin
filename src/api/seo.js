import { http } from "./http";
import { API } from "./endpoint";

export async function getSeo(entityType, entityKey) {
  return (await http.get(API.seoGet, { params: { entityType, entityKey } })).data;
}

export async function upsertSeo(payload) {
  // payload: { entityType, entityKey, metaTitle, metaDesc, canonicalUrl, ogImageUrl, robots }
  return (await http.post(API.seoUpsert, payload)).data;
}
