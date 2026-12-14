import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Manages temporary toast notification state with automatic dismissal.
 */
export const useToast = (duration = 3500) => {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const clearToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (type, message) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setToast({ type, message });
      timerRef.current = setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, duration);
    },
    [duration]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { toast, showToast, clearToast };
};

export default useToast;
