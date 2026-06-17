import { http } from "./http";
import { API } from "./endpoint";

export async function listJobsPublic() {
  return (await http.get(API.careersJobsPublic)).data;
}

// Admin Jobs
export async function createJob(payload) {
  // expected payload: { title, location, department, descriptionHtml, status? }
  return (await http.post(API.careersAdminCreateJob, payload)).data;
}

export async function updateJob(id, payload) {
  return (await http.put(API.careersAdminUpdateJob(id), payload)).data;
}

export async function deleteJob(id) {
  return (await http.delete(API.careersAdminDeleteJob(id))).data;
}

export async function listApplications() {
  return (await http.get(API.careersAdminApplications)).data;
}

export async function deleteApplication(id) {
  return (await http.delete(API.careersAdminDeleteApplication(id))).data;
}
