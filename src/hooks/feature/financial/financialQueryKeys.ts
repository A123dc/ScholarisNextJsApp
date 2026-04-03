export const financialKeys = {
  all: ["financial"] as const,
  curriculumSummary: (curriculumCode: string, academicYearCode: string) =>
    [...financialKeys.all, "curriculum-summary", curriculumCode, academicYearCode] as const,
  plans: () => [...financialKeys.all, "plans"] as const,
  feeTypes: () => [...financialKeys.all, "fee-types"] as const,
};
