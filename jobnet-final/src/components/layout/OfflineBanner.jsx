import { useEffect, useRef, useState } from "react";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";

function OfflineBanner() {
  const online = useOnlineStatus();
  const wasOffline = useRef(false);
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      return undefined;
    }
    if (!wasOffline.current) return undefined;
    wasOffline.current = false;
    setShowBack(true);
    const timer = setTimeout(() => setShowBack(false), 3000);
    return () => clearTimeout(timer);
  }, [online]);

  if (online && !showBack) return null;

  return (
    <div className={`connection-banner ${online ? "is-online" : "is-offline"}`} role="status">
      {online
        ? "✓ You're back online. Changes made offline are being synced."
        : "⌁ You're offline. Showing saved data — new changes will sync when you reconnect."}
    </div>
  );
}

export default OfflineBanner;
