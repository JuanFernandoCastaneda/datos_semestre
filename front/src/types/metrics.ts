export type MetricsPayload = {
  total_applicants: number;
  admitted: number;
  enrolled: number;
  conversion_admission: number;
  conversion_enrollment: number;
};

export type ProgramSummary = {
  id: number;
  name: string;
};

export type ProgramMetrics = {
  program: ProgramSummary;
  metrics: MetricsPayload;
};

export type MetricsResponse = {
  semester: string;
  metrics: MetricsPayload;
  program?: ProgramSummary;
  per_program?: ProgramMetrics[];
};

export type SemestersResponse = {
  semesters: string[];
};

export type ProgramsResponse = {
  programs: ProgramSummary[];
};
