import axios from "axios";

export const API_BASE_URL = "https://jsonplaceholder.typicode.com";

/**
 * Shared Axios instance for the JSONPlaceholder API.
 * The base URL and defaults live here so every request is configured once.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: { "Content-Type": "application/json; charset=UTF-8" },
});
