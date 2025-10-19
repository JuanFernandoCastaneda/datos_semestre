import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import SemesterInputForm from "./components/SemesterInputForm";
import MetricsResults from "./components/MetricsResults";
import useErrorMessage from "./hooks/useErrorMessage";
import type { MetricsResponse, SemestersResponse } from "./types/metrics";

const API_BASE =
  (import.meta.env.VITE_API_URL || "").replace(/\/$/, "") ||
  "http://localhost:8000";

export default function App() {
  const [semesters, setSemesters] = useState<string[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<string>("2025-1");
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const { error, clearError, handleError } = useErrorMessage();

  useEffect(() => {
    const fetchSemesters = async () => {
      setLoadingSemesters(true);
      try {
        const response = await fetch(`${API_BASE}/api/semesters`);
        if (!response.ok) {
          throw new Error("No se pudieron cargar los semestres disponibles");
        }
        const body: SemestersResponse = await response.json();
        setSemesters(body.semesters);
        if (
          body.semesters.length &&
          !body.semesters.includes(selectedSemester)
        ) {
          setSelectedSemester(body.semesters[0]);
        }
      } catch (err) {
        handleError(err, "Error inesperado cargando semestres");
      } finally {
        setLoadingSemesters(false);
      }
    };

    fetchSemesters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearError();
    setLoadingMetrics(true);
    setMetrics(null);

    try {
      const params = new URLSearchParams({ semester: selectedSemester });
      const response = await fetch(
        `${API_BASE}/api/metrics?${params.toString()}`
      );
      if (!response.ok) {
        throw new Error("No se pudieron cargar las métricas");
      }
      const body: MetricsResponse = await response.json();
      setMetrics(body);
    } catch (err) {
      handleError(err, "Error inesperado consultando métricas");
    } finally {
      setLoadingMetrics(false);
    }
  };

  const showMetrics = useMemo(
    () => Boolean(metrics) && !loadingMetrics,
    [metrics, loadingMetrics]
  );
  const semesterOptions = useMemo(() => {
    const unique = new Set([selectedSemester, ...semesters]);
    return Array.from(unique);
  }, [selectedSemester, semesters]);

  return (
    <div className="min-h-screen bg-slate-100 py-12">
      <main className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-8">
        <h1 className="text-center text-3xl font-semibold text-slate-900">
          Indicadores de Admisiones
        </h1>

        <SemesterInputForm
          semesterOptions={semesterOptions}
          selectedSemester={selectedSemester}
          loadingSemesters={loadingSemesters}
          loadingMetrics={loadingMetrics}
          onSemesterChange={setSelectedSemester}
          onSubmit={handleSubmit}
        />

        {error && (
          <p className="mt-6 text-center text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        {loadingSemesters && (
          <p className="mt-6 text-center text-sm text-slate-600">
            Cargando semestres…
          </p>
        )}

        {showMetrics && metrics && (
          <MetricsResults
            metrics={metrics.metrics}
            perProgram={metrics.per_program ?? []}
          />
        )}
      </main>
    </div>
  );
}
