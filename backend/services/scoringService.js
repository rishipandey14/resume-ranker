export function calculateScore(candidate, job) {
  let score = 0;
  const candSkills = Array.isArray(candidate.skills) ? candidate.skills : [];
  const reqSkills = Array.isArray(job.required_skills) ? job.required_skills : [];
  const prefSkills = Array.isArray(job.preferred_skills) ? job.preferred_skills : [];

  const reqMatch = candSkills.filter((s) => reqSkills.includes(s)).length;
  score += reqSkills.length ? (reqMatch / reqSkills.length) * 50 : 0;

  const prefMatch = candSkills.filter((s) => prefSkills.includes(s)).length;
  score += (prefMatch / (prefSkills.length || 1)) * 20;

  const minExp = job.min_experience || 1;
  const expRatio = Math.min((candidate.experience_years || 0) / minExp, 1);
  score += expRatio * 20;

  if (candidate.education && candidate.education.cgpa && job.min_cgpa) {
    const cgpaRatio = Math.min(candidate.education.cgpa / job.min_cgpa, 1);
    score += cgpaRatio * 10;
  }

  return Math.round(score);
}