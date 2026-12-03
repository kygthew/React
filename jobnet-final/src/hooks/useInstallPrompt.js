import { useCallback, useEffect, useState } from "react";
import { subscribeToInstallPrompt } from "../services/pwaService";

export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null);

  useEffect(() => subscribeToInstallPrompt(setPromptEvent), []);

  const install = useCallback(async () => {
    if (!promptEvent) return false;
    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    setPromptEvent(null);
    return outcome === "accepted";
  }, [promptEvent]);

  return { canInstall: Boolean(promptEvent), install };
}
