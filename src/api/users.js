import { http } from "./http";
import { API } from "./endpoint";

export async function listUsers() {
  return (await http.get(API.usersBase)).data;
}

export async function createUser(payload) {
  // expected: { name, email, password, role }
  return (await http.post(API.usersBase, payload)).data;
}

export async function updateUserRole(id, role) {
  return (await http.patch(API.userRole(id), { role })).data;
}

export async function deleteUser(id) {
  return (await http.delete(API.userDelete(id))).data;
}
