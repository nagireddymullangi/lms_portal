export const BUSINESS_VERTICALS = [
  {
    key: 'IT_COMPANIES',
    name: 'IT Companies',
    learnerLabel: 'Employee',
    learnerLabelPlural: 'Employees',
    workflowFocus: 'Technical upskilling, engineering bootcamps, sprint-aligned certifications, and internal skill-gap tracking.',
  },
  {
    key: 'COLLEGES_UNIVERSITIES',
    name: 'Colleges & Universities',
    learnerLabel: 'Student',
    learnerLabelPlural: 'Students',
    workflowFocus: 'Semester-based coursework, live lectures, internal exams, automated transcripts/certificates, and campus placement drives.',
  },
  {
    key: 'TRAINING_INSTITUTES',
    name: 'Training Institutes',
    learnerLabel: 'Student / Trainee',
    learnerLabelPlural: 'Students / Trainees',
    workflowFocus: 'Batch scheduling, instructor-led live classes, recorded video libraries, mock assessments, and job readiness tracking.',
  },
  {
    key: 'CORPORATE_HR',
    name: 'Corporate HR Teams',
    learnerLabel: 'Employee',
    learnerLabelPlural: 'Employees',
    workflowFocus: 'New-hire onboarding, statutory compliance training, leadership programs, and department-wise ROI reporting.',
  },
  {
    key: 'RECRUITMENT_AGENCIES',
    name: 'Recruitment Agencies',
    learnerLabel: 'Candidate',
    learnerLabelPlural: 'Candidates',
    workflowFocus: 'Pre-hiring technical screening, targeted skill remediation via AI recommendations, and client-ready candidate shortlisting.',
  },
];

export function getVerticalConfig(key) {
  return BUSINESS_VERTICALS.find((v) => v.key === key) || BUSINESS_VERTICALS[0];
}
