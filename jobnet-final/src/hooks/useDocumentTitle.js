import { useEffect } from "react";

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · JobNet` : "JobNet — find your next chapter";
  }, [title]);
}
