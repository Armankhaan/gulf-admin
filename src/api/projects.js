import { http } from "./http";
import { API } from "./endpoint"; // if your file name is endpoint.js then keep "./endpoint"

export async function fetchProjectsPublic() {
  return (await http.get(API.projectsPublicList)).data;
}

export async function fetchProjectsAdmin() {
  // admin list may not exist; fallback to public list
  try {
    return (await http.get(API.projectsAdminList)).data;
  } catch {
    return (await http.get(API.projectsPublicList)).data;
  }
}

export async function fetchProjectAdmin(id) {
  // admin get is not in your routes; fallback to public get
  try {
    return (await http.get(API.projectsAdminGet(id))).data;
  } catch {
    return (await http.get(API.projectsPublicGet(id))).data;
  }
}

export async function createProjectAdmin(payload) {
  // POST /api/projects/admin/projects  (multipart images[])
  const fd = new FormData();
  fd.append("title", payload.title);

  if (payload.client) fd.append("client", payload.client);
  if (payload.valueSar != null) fd.append("valueSar", String(payload.valueSar));
  if (payload.status) fd.append("status", payload.status);

  fd.append("categories", JSON.stringify(payload.categories || []));

  // backend expects upload.array("images", 20)
  (payload.images || []).forEach((f) => fd.append("images", f));

  return (
    await http.post(API.projectsAdminCreate, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  ).data;
}

export async function updateProjectAdmin(id, patch) {
  // PUT /api/projects/admin/projects/:id
  return (await http.put(API.projectsAdminUpdate(id), patch)).data;
}

export async function addProjectMedia(id, files) {
  // PUT /api/projects/admin/projects/:id/media (multipart images[])
  const fd = new FormData();
  (files || []).forEach((f) => fd.append("images", f));

  return (
    await http.put(API.projectsAddMedia(id), fd, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  ).data;
}

export async function reorderProjectMedia(id, orderedImageIds) {
  // PATCH /api/projects/admin/projects/:id/media/reorder
  return (await http.patch(API.projectsReorderMedia(id), { orderedImageIds })).data;
}

export async function setFeaturedProjectMedia(id, imageIdOrUrl) {
  // PATCH /api/projects/admin/projects/:id/featured
  const body = typeof imageIdOrUrl === "number" ? { imageId: imageIdOrUrl } : { imageUrl: imageIdOrUrl };
  return (await http.patch(API.projectsSetFeatured(id), body)).data;
}

export async function deleteProject(id) {
  // DELETE /api/projects/admin/projects/:id
  return (await http.delete(API.projectsDelete(id))).data;
}

export async function deleteProjectImage(id, imageId) {
  // DELETE /api/projects/admin/projects/:id/media/:imageId
  return (await http.delete(API.projectsDeleteMedia(id, imageId))).data;
}
