import { api, endpoints } from "./api";

export async function getBatchQR(batchId) {
  return api.get(`${endpoints.qr}/${batchId}`);
}

export async function verifyQR(token) {
  return api.get(`${endpoints.qr}/verify/${encodeURIComponent(token)}`);
}
