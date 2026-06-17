import { http } from "./http";
import { API } from "./endpoint";

export async function listLeadsAdmin() {
  return (await http.get(API.leadsAdminList)).data;
}

// CSV download: open in new tab with token OR use axios blob
export async function downloadLeadsCsv() {
  const res = await http.get(API.leadsAdminExport, { responseType: "blob" });
  return res.data;
}

export async function deleteLeadAdmin(id) {
  return (await http.delete(API.leadsAdminDelete(id))).data;
}
