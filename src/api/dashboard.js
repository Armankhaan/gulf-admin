import { http } from "./http";
import { API } from "./endpoint";

export async function fetchDashboardStats() {
  return (await http.get(API.dashboardStats)).data;
}
