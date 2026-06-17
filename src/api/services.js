import { http } from "./http";
import { API } from "./endpoint";

export async function listServices() {
  return (await http.get(API.servicesAdminList)).data;
}

export async function getService(id) {
  return (await http.get(API.servicesAdminGet(id))).data;
}

export async function createService(payload) {
  // If you support banner image upload, use multipart; else send JSON.
  if (payload.bannerFile) {
    const fd = new FormData();
    fd.append("key", payload.key);
    fd.append("name", payload.name);
    if (payload.icon) fd.append("icon", payload.icon);
    if (payload.shortDesc) fd.append("shortDesc", payload.shortDesc);
    if (payload.capabilityHtml) fd.append("capabilityHtml", payload.capabilityHtml);
    fd.append("banner", payload.bannerFile);

    return (
      await http.post(API.servicesAdminCreate, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data;
  }

  return (await http.post(API.servicesAdminCreate, {
    key: payload.key,
    name: payload.name,
    icon: payload.icon || null,
    shortDesc: payload.shortDesc || null,
    capabilityHtml: payload.capabilityHtml || null,
  })).data;
}

export async function updateService(id, patch) {
  // same: multipart if bannerFile exists
  if (patch.bannerFile) {
    const fd = new FormData();
    if (patch.key != null) fd.append("key", patch.key);
    if (patch.name != null) fd.append("name", patch.name);
    if (patch.icon != null) fd.append("icon", patch.icon);
    if (patch.shortDesc != null) fd.append("shortDesc", patch.shortDesc);
    if (patch.capabilityHtml != null) fd.append("capabilityHtml", patch.capabilityHtml);
    fd.append("banner", patch.bannerFile);

    return (
      await http.patch(API.servicesAdminUpdate(id), fd, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data;
  }

  return (await http.patch(API.servicesAdminUpdate(id), patch)).data;
}

export async function deleteService(id) {
  return (await http.delete(API.servicesAdminDelete(id))).data;
}
