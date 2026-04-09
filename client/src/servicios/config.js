import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

const apiClient = axios.create({
  baseURL: BASE_URL + "/api/",
});

const { get, post, put, delete: destroy } = apiClient;

/** Readable message from axios error (Express JSON body, etc.) */
export function getApiErrorMessage(error, fallback = "Ocurrió un error") {
  const data = error?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data?.error != null) {
    if (typeof data.error === "string") return data.error;
    if (typeof data.error?.message === "string") return data.error.message;
  }
  if (data?.message != null) {
    if (typeof data.message === "string") return data.message;
    if (Array.isArray(data.message)) return data.message.join(", ");
  }
  if (typeof error?.message === "string" && !error.message.startsWith("Request failed"))
    return error.message;
  return fallback;
}

export { get, post, put, destroy, BASE_URL };
