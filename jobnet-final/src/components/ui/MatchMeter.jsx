function MatchMeter({ score, size = "md" }) {
  const tone = score >= 75 ? "high" : score >= 50 ? "mid" : "low";
  return (
    <span className={`match-meter match-${tone} match-${size}`} style={{ "--score": `${score}%` }} title={`${score}% match`}>
      <span className="match-value">{score}%</span>
    </span>
  );
}

export default MatchMeter;
