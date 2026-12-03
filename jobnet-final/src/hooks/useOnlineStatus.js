import { useSyncExternalStore } from "react";
import { getOnline, subscribeToOnline } from "../services/pwaService";

export function useOnlineStatus() {
  return useSyncExternalStore(subscribeToOnline, getOnline, () => true);
}
