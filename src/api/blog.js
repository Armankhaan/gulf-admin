import { http } from "./http";
import { API } from "./endpoint"; // change to "./endpoints" if your file is endpoints.js

export async function listBlogPublic() {
  return (await http.get(API.blogPublicList)).data;
}

export async function getBlogBySlug(slug) {
  return (await http.get(API.blogPublicGetBySlug(slug))).data;
}

export async function createBlogAdmin(payload) {
  return (await http.post(API.blogAdminCreate, payload)).data;
}

export async function updateBlogAdmin(id, payload) {
  return (await http.put(API.blogAdminUpdate(id), payload)).data;
}

export async function deleteBlogAdmin(id) {
  return (await http.delete(API.blogAdminDelete(id))).data;
}
