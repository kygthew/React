import OfflineNotice from "../components/ui/OfflineNotice";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

function OfflinePage() {
  useDocumentTitle("Offline");
  return <OfflineNotice />;
}

export default OfflinePage;
