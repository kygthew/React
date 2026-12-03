import MatchMeter from "../ui/MatchMeter";
import { MATCH_WEIGHTS } from "../../utils/matching";

const LABELS = { skills: "Skills", level: "Level", category: "Field", workMode: "Work mode", salary: "Salary" };

function MatchDetails({ match }) {
  return (
    <div className="match-details">
      <div className="match-summary">
        <MatchMeter score={match.score} size="lg" />
        <div>
          <strong>{match.verdict}</strong>
          <p className="muted">Calculated from your resume and the job requirements.</p>
        </div>
      </div>

      <dl className="match-breakdown">
        {Object.entries(match.breakdown).map(([key, value]) => (
          <div key={key}>
            <dt>{LABELS[key]}</dt>
            <dd>
              <span className="mini-bar"><span style={{ width: `${(value / MATCH_WEIGHTS[key]) * 100}%` }} /></span>
              {value}/{MATCH_WEIGHTS[key]}
            </dd>
          </div>
        ))}
      </dl>

      {match.matchedSkills.length > 0 && (
        <p className="skill-line"><span>You have:</span> {match.matchedSkills.join(", ")}</p>
      )}
      {match.missingSkills.length > 0 && (
        <p className="skill-line skill-missing"><span>To learn:</span> {match.missingSkills.join(", ")}</p>
      )}
    </div>
  );
}

export default MatchDetails;
