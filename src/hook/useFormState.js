import { useState } from "react";

// custom form state hook
export default function useFormState(init = {}) {
  const [state, setState] = useState({
    meta: { title: "", desc: "" },
    sections: [],
    questions: [],
    ...init,
  });

  const updateField = (step, key, value) => {
    setState((s) => ({
      ...s,
      [step]: { ...s[step], [key]: value },
    }));
  };

  const addSection = (name) => {
    setState((s) => ({
      ...s,
      sections: [...s.sections, name],
    }));
  };

  const removeSection = (idx) => {
    setState((s) => ({
      ...s,
      sections: s.sections.filter((_, i) => i !== idx),
    }));
  };

  const addQuestion = (q) => {
    setState((s) => ({
      ...s,
      questions: [...s.questions, q],
    }));
  };

  const removeQuestion = (idx) => {
    setState((s) => ({
      ...s,
      questions: s.questions.filter((_, i) => i !== idx),
    }));
  };

  const validate = () => {
    if (!state.meta.title || !state.meta.desc) return false;
    if (state.questions.length === 0) return false;
    return true;
  };

  return {
    state,
    updateField,
    addSection,
    removeSection,
    addQuestion,
    removeQuestion,
    validate,
    setState,
  };
}