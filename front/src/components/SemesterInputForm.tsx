import type { FormEvent } from "react";

export default function SemesterInputForm({
  semesterOptions,
  selectedSemester,
  loadingSemesters,
  loadingMetrics,
  onSemesterChange,
  onSubmit,
}: {
  semesterOptions: string[];
  selectedSemester: string;
  loadingSemesters: boolean;
  loadingMetrics: boolean;
  onSemesterChange: (semester: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className="mt-8 space-y-3" onSubmit={onSubmit}>
      <label className="block text-sm font-medium" htmlFor="semester">
        Semestre
      </label>
      <select
        id="semester"
        value={selectedSemester}
        onChange={(event) => onSemesterChange(event.target.value)}
        disabled={loadingSemesters}
        className="w-full rounded border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
      >
        {semesterOptions.map((semester) => (
          <option key={semester} value={semester}>
            {semester}
          </option>
        ))}
      </select>

      <button
        type="submit"
        disabled={loadingSemesters || loadingMetrics}
        className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-blue-300 hover:bg-blue-700 rounded-md"
      >
        {loadingMetrics ? "Consultando…" : "Ver métricas"}
      </button>
    </form>
  );
}
