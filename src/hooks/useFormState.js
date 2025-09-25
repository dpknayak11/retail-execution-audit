import { useState, useCallback } from 'react';

// chhota: central wizard state
export default function useFormState(initial = {}) {
  const [meta, setMeta] = useState({ name: '', description: '', category: 'Merchandising', ...(initial.meta || {}) });
  const [sections, setSections] = useState(initial.sections || []);
  const [questions, setQuestions] = useState(initial.questions || []);
  const [logic, setLogic] = useState(initial.logic || []);
  const [scoring, setScoring] = useState(initial.scoring || { enabled: false, weights: [], threshold: 80 });

  const setMetaField = useCallback((k, v) => setMeta((m) => ({ ...m, [k]: v })), []);

  // sections
  const addSection = useCallback((s) => setSections((arr) => [...arr, { id: Date.now().toString(), ...s }]), []);
  const editSection = useCallback((id, patch) => setSections((arr) => arr.map((it) => it.id === id ? { ...it, ...patch } : it)), []);
  const deleteSection = useCallback((id) => { setSections((arr) => arr.filter((it) => it.id !== id)); setQuestions((q) => q.filter((qq) => qq.sectionId !== id)); setLogic((l) => l.filter((r) => r.sourceQuestionId !== id && r.targetQuestionId !== id)); }, []);
  const reorderSections = useCallback((from, to) => setSections((arr) => {
    const copy = [...arr]; const [item] = copy.splice(from, 1); copy.splice(to, 0, item); return copy;
  }), []);

  // questions
  const addQuestion = useCallback((q) => setQuestions((arr) => [...arr, { id: Date.now().toString(), ...q }]), []);
  const editQuestion = useCallback((id, patch) => setQuestions((arr) => arr.map((it) => it.id === id ? { ...it, ...patch } : it)), []);
  const deleteQuestion = useCallback((id) => { setQuestions((arr) => arr.filter((it) => it.id !== id)); setLogic((l) => l.filter((r) => r.sourceQuestionId !== id && r.targetQuestionId !== id)); }, []);

  // logic
  const addLogicRule = useCallback((r) => setLogic((arr) => [...arr, { id: Date.now().toString(), ...r }]), []);
  const editLogicRule = useCallback((id, patch) => setLogic((arr) => arr.map((it) => it.id === id ? { ...it, ...patch } : it)), []);
  const deleteLogicRule = useCallback((id) => setLogic((arr) => arr.filter((it) => it.id !== id)), []);
  // replace entire logic array
  const setLogicAll = useCallback((arr) => setLogic(Array.isArray(arr) ? arr : []), []);

  // scoring
  const setScoringEnabled = useCallback((v) => setScoring((s) => ({ ...s, enabled: v })), []);
  const setWeight = useCallback((entry) => setScoring((s) => ({ ...s, weights: [...(s.weights || []).filter(w => w.id !== entry.id), entry] })), []);
  const setThreshold = useCallback((v) => setScoring((s) => ({ ...s, threshold: v })), []);

  // validations
  const validateStep1 = useCallback(() => {
    if (!meta.name || meta.name.trim() === '') return { ok: false, msg: 'Template name required' };
    return { ok: true };
  }, [meta]);

  const validateSections = useCallback(() => {
    for (const s of sections) if (!s.title || s.title.trim() === '') return { ok: false, msg: 'Section title required' };
    return { ok: true };
  }, [sections]);

  const validateQuestions = useCallback(() => {
    for (const q of questions) if (!q.text || q.text.trim() === '') return { ok: false, msg: 'Question text required' };
    return { ok: true };
  }, [questions]);

  const validateLogic = useCallback(() => {
    // ensure referenced IDs exist
    const qIds = new Set((questions || []).map(q => q.id));
    for (const r of logic) {
      if (r.sourceQuestionId && !qIds.has(r.sourceQuestionId)) return { ok: false, msg: 'Rule references unknown source' };
      if (r.targetQuestionId && !qIds.has(r.targetQuestionId)) return { ok: false, msg: 'Rule references unknown target' };
      if (r.clauses) for (const c of r.clauses) if (c.questionId && !qIds.has(c.questionId)) return { ok: false, msg: 'Rule clause references unknown question' };
    }
    // detect cycles
    const adj = {};
    for (const q of questions) adj[q.id] = [];
    for (const r of logic) if (r.sourceQuestionId && r.targetQuestionId) adj[r.sourceQuestionId]?.push(r.targetQuestionId);
    const visited = {}, stack = {};
    const hasCycle = (u) => {
      visited[u] = true; stack[u] = true;
      for (const v of (adj[u] || [])) {
        if (!visited[v] && hasCycle(v)) return true;
        if (stack[v]) return true;
      }
      stack[u] = false; return false;
    };
    for (const q of Object.keys(adj)) if (!visited[q] && hasCycle(q)) return { ok: false, msg: 'Circular logic detected' };
    return { ok: true };
  }, [logic, questions]);

  const validateScoring = useCallback(() => {
    if (!scoring.enabled) return { ok: true };
    const sum = (scoring.weights || []).reduce((a, b) => a + Number(b.weight || 0), 0);
    if (Math.round(sum) !== 100) return { ok: false, msg: 'Weights must sum to 100' };
    return { ok: true };
  }, [scoring]);

  const exportTemplate = useCallback(() => ({ meta, sections, questions, logic, scoring, exportedAt: new Date().toISOString() }), [meta, sections, questions, logic, scoring]);

  return {
    meta, setMetaField,
    sections, addSection, editSection, deleteSection, reorderSections,
    questions, addQuestion, editQuestion, deleteQuestion,
    logic, addLogicRule, editLogicRule, deleteLogicRule, setLogicAll,
    scoring, setScoringEnabled, setWeight, setThreshold,
    validateStep1, validateSections, validateQuestions, validateLogic, validateScoring,
    exportTemplate,
  };
}
