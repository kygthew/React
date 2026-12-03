import { APPLICATION_STATUSES, labelOf } from "../../utils/constants";

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status}`}>{labelOf(APPLICATION_STATUSES, status)}</span>;
}

export default StatusBadge;
