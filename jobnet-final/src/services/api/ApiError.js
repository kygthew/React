export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function isAbortError(error) {
  return error?.name === "AbortError";
}

export function abortError() {
  return new DOMException("The request was aborted", "AbortError");
}
