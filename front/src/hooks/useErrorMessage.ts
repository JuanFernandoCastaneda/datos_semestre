import { useCallback, useState } from "react";

export default function useErrorMessage(initialValue = "") {
  const [error, setError] = useState(initialValue);

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const handleError = useCallback((err: unknown, fallbackMessage: string) => {
    console.error(err);
    setError(
      err instanceof Error && err.message ? err.message : fallbackMessage
    );
  }, []);

  return { error, clearError, handleError };
}
