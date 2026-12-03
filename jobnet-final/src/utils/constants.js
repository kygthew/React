export const CATEGORIES = [
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "mobile", label: "Mobile" },
  { value: "data", label: "Data & AI" },
  { value: "devops", label: "DevOps & Cloud" },
  { value: "design", label: "Design" },
  { value: "qa", label: "QA & Testing" },
  { value: "product", label: "Product & Management" },
  { value: "marketing", label: "Marketing" },
];

export const JOB_TYPES = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

export const LEVELS = [
  { value: "intern", label: "Intern" },
  { value: "junior", label: "Junior" },
  { value: "middle", label: "Middle" },
  { value: "senior", label: "Senior" },
];

export const WORK_MODES = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
];

export const POSTED_WITHIN = [
  { value: "1", label: "Last 24 hours" },
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "30", label: "Last 30 days" },
];

export const SORT_FIELDS = [
  { value: "postedAt", label: "Date posted" },
  { value: "salary", label: "Salary" },
  { value: "title", label: "Job title" },
  { value: "company", label: "Company" },
  { value: "applicants", label: "Applicants" },
];

export const PAGE_SIZES = [6, 12, 24, 48];

export const APPLICATION_STATUSES = [
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
];

export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? value;
