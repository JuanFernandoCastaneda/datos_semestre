import type { MetricsPayload, ProgramMetrics } from "../types/metrics";

export default function MetricsResults({
  metrics,
  perProgram,
}: {
  metrics: MetricsPayload;
  perProgram: ProgramMetrics[];
}) {
  return (
    <section className="mt-10 border-t border-slate-200 pt-6">
      <h2 className="text-xl font-semibold text-slate-900">
        Resultados por programa
      </h2>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 rounded-xl bg-white text-sm shadow-sm">
          <thead className="bg-slate-100 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
            <tr>
              <th scope="col" className="px-4 py-3">
                Programa
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Aplicantes
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Admitidos
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Matriculados
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Conv. admisión
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Conv. matrícula
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {formatRow("Todos los programas", metrics, "overall")}
            {perProgram.map(({ program, metrics: programMetrics }) =>
              formatRow(program.name, programMetrics, String(program.id))
            )}
          </tbody>
        </table>
      </div>
      {!perProgram.length && (
        <p className="mt-4 text-center text-sm text-slate-600">
          No hay datos disponibles para los programas en este semestre.
        </p>
      )}
    </section>
  );
}

const formatPercentage = (value: number) => `${(value * 100).toFixed(2)}%`;

const formatRow = (label: string, metrics: MetricsPayload, key: string) => (
  <tr key={key} className="odd:bg-slate-50">
    <th
      scope="row"
      className="whitespace-nowrap px-4 py-3 text-left text-sm font-semibold text-slate-700"
    >
      {label}
    </th>
    <td className="px-4 py-3 text-right text-sm text-slate-700">
      {metrics.total_applicants}
    </td>
    <td className="px-4 py-3 text-right text-sm text-slate-700">
      {metrics.admitted}
    </td>
    <td className="px-4 py-3 text-right text-sm text-slate-700">
      {metrics.enrolled}
    </td>
    <td className="px-4 py-3 text-right text-sm text-slate-700">
      {formatPercentage(metrics.conversion_admission)}
    </td>
    <td className="px-4 py-3 text-right text-sm text-slate-700">
      {formatPercentage(metrics.conversion_enrollment)}
    </td>
  </tr>
);
