import { isAxiosError } from "axios";

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

/** Turns any thrown value into a message that is safe to show to users. */
export function getErrorMessage(error: unknown, fallback = FALLBACK_MESSAGE): string {
  if (isAxiosError<{ message?: string }>(error)) {
    const serverMessage = error.response?.data?.message;
    if (typeof serverMessage === "string" && serverMessage.length > 0) return serverMessage;
    if (error.code === "ECONNABORTED") return "The request timed out. Please try again.";
    if (!error.response) return "Network error. Check your connection and try again.";

    const { status } = error.response;
    if (status === 404) return "We couldn't find what you were looking for.";
    if (status >= 500) return "The server ran into a problem. Please try again shortly.";
    return `Request failed with status ${status}.`;
  }

  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/** True for 4xx responses, which won't succeed if retried. */
export function isClientError(error: unknown): boolean {
  if (!isAxiosError(error) || !error.response) return false;
  return error.response.status >= 400 && error.response.status < 500;
}
