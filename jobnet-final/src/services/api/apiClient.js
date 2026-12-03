import { handleRequest } from "./fakeJobsServer";
import { abortError } from "./ApiError";

const MIN_LATENCY = 250;
const MAX_LATENCY = 900;

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(abortError());
      },
      { once: true }
    );
  });
}

async function request(method, path, { params, signal } = {}) {
  await wait(MIN_LATENCY + Math.random() * (MAX_LATENCY - MIN_LATENCY), signal);
  const result = await handleRequest(method, path, { query: params });
  if (signal?.aborted) throw abortError();
  return structuredClone(result);
}

export const apiClient = {
  get: (path, options) => request("GET", path, options),
  post: (path, options) => request("POST", path, options),
  delete: (path, options) => request("DELETE", path, options),
};
