import { api, endpoints, login as loginRequest } from "./api";

export async function login(username, password) {
  const data = await loginRequest(username, password);
  if (data.access_token) {
    localStorage.setItem("seatrace_token", data.access_token);
  }
  return data;
}

export async function register(payload) {
  return api.post(endpoints.auth.register, payload);
}

export async function currentUser() {
  return api.get(endpoints.auth.me);
}

export function logout() {
  localStorage.removeItem("seatrace_token");
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem("seatrace_token"));
}
