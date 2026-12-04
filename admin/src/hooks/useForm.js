import { useCallback, useState, useEffect } from "react";

export const useFieldErrors = () => {
  const [errors, setErrors] = useState({});

  const clear = useCallback(
    (name) => setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev)),
    []
  );
  const reset = useCallback(() => setErrors({}), []);

  const show = useCallback((found) => {
    const onScreen = Object.keys(found || {}).filter(
      (key) => found[key] && document.getElementById(`field-${key}`)
    );
    if (!onScreen.length) return false;
    setErrors((prev) => ({
      ...prev,
      ...Object.fromEntries(onScreen.map((key) => [key, found[key]])),
    }));
    document
      .getElementById(`field-${onScreen[0]}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
    return true;
  }, []);

  const fail = useCallback((found) => {
    setErrors(found);
    const first = Object.keys(found).find((key) => found[key]);
    if (first) {
      document
        .getElementById(`field-${first}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const stop = new Error("Fix the highlighted fields.");
    stop.silent = true;
    throw stop;
  }, []);

  return { errors, clear, reset, fail, show };
};

export const useFormValues = (isOpen, item, toValues) => {
  const [values, setValues] = useState(() => toValues(item));

  useEffect(() => {
    if (isOpen) setValues(toValues(item));
  }, [isOpen, item, toValues]);

  const setValue = useCallback(
    (name, value) => setValues((prev) => ({ ...prev, [name]: value })),
    []
  );

  const handleChange = useCallback(
    (event) => setValue(event.target.name, event.target.value),
    [setValue]
  );

  return { values, setValue, handleChange };
};
