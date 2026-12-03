const LEVEL_ORDER = ["intern", "junior", "middle", "senior"];

const WEIGHTS = { skills: 50, level: 20, category: 15, workMode: 10, salary: 5 };

export function computeMatch(job, resume) {
  const jobSkills = job.skills.map((skill) => skill.toLowerCase());
  const resumeSkills = new Set(resume.skills.map((skill) => skill.toLowerCase()));
  const matchedSkills = job.skills.filter((skill) => resumeSkills.has(skill.toLowerCase()));
  const missingSkills = job.skills.filter((skill) => !resumeSkills.has(skill.toLowerCase()));

  const levelGap = Math.abs(LEVEL_ORDER.indexOf(job.level) - LEVEL_ORDER.indexOf(resume.level));
  const expected = Number(resume.expectedSalary) || 0;

  const parts = {
    skills: jobSkills.length ? matchedSkills.length / jobSkills.length : 0,
    level: levelGap === 0 ? 1 : levelGap === 1 ? 0.5 : 0,
    category: job.category === resume.category ? 1 : 0,
    workMode: resume.workMode === "any" || resume.workMode === job.workMode ? 1 : job.workMode === "hybrid" ? 0.5 : 0,
    salary: !expected || expected <= job.salaryMax ? 1 : expected <= job.salaryMax * 1.2 ? 0.5 : 0,
  };

  const breakdown = Object.fromEntries(
    Object.entries(parts).map(([key, ratio]) => [key, Math.round(ratio * WEIGHTS[key])])
  );
  const score = Object.values(breakdown).reduce((sum, value) => sum + value, 0);

  return { score, breakdown, matchedSkills, missingSkills, verdict: matchVerdict(score) };
}

export function matchVerdict(score) {
  if (score >= 75) return "Strong match";
  if (score >= 50) return "Good match";
  if (score >= 30) return "Partial match";
  return "Weak match";
}

export const MATCH_WEIGHTS = WEIGHTS;

export function pickBestResume(job, resumes) {
  return resumes
    .map((resume) => ({ resume, match: computeMatch(job, resume) }))
    .sort((a, b) => b.match.score - a.match.score)[0] ?? null;
}

export function canProgress(status) {
  return status === "applied" || status === "interview";
}

export function simulateEmployerDecision(application, random = Math.random) {
  const chance = application.matchScore / 100;

  if (application.status === "applied") {
    const passed = random() < 0.15 + chance * 0.8;
    return {
      status: passed ? "interview" : "rejected",
      note: passed
        ? `${application.job.company} invited you to an interview.`
        : `${application.job.company} decided to continue with other candidates.`,
    };
  }

  if (application.status === "interview") {
    const passed = random() < 0.1 + chance * 0.7;
    return {
      status: passed ? "offer" : "rejected",
      note: passed
        ? `Congratulations! ${application.job.company} made you an offer.`
        : `${application.job.company} declined after the interview.`,
    };
  }

  throw new Error("This application is already closed.");
}
