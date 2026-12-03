import { useState } from "react";

function SkillsInput({ id, value, onChange, suggestions = [], ...aria }) {
  const [text, setText] = useState("");

  function add(raw) {
    const skill = raw.trim().replace(/,$/, "");
    if (!skill) return;
    if (!value.some((item) => item.toLowerCase() === skill.toLowerCase())) onChange([...value, skill]);
    setText("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add(text);
    } else if (event.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  const available = suggestions
    .filter((skill) => !value.includes(skill) && skill.toLowerCase().includes(text.toLowerCase()))
    .slice(0, 8);

  return (
    <div className="skills-input">
      <div className="skills-box">
        {value.map((skill) => (
          <span className="skill skill-removable" key={skill}>
            {skill}
            <button type="button" onClick={() => onChange(value.filter((item) => item !== skill))} aria-label={`Remove ${skill}`}>
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => add(text)}
          placeholder={value.length ? "Add more…" : "Type a skill and press Enter"}
          {...aria}
        />
      </div>
      {available.length > 0 && (
        <div className="skill-suggestions" aria-label="Suggested skills">
          {available.map((skill) => (
            <button type="button" key={skill} className="chip chip-small" onClick={() => add(skill)}>
              + {skill}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default SkillsInput;
