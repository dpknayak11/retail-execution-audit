import React, { useEffect, useState } from 'react';
import { Card, Select, Button, Space, Input, Row, Col, Typography } from 'antd';

// LogicBuilder: keeps its own rules list in state, syncs with incoming rules prop,
// emits changes via onChange and provides a onNext callback to pass the full payload
export default function LogicBuilder({
  questions = [],
  sections = [],
  rules = [],
  onAdd,
  onDelete,
  onTest,
  onChange,
  onNext,
}) {
  // initialize local rules state from prop
  const [rulesState, setRulesState] = useState(Array.isArray(rules) ? rules : []);

  // builder form state (uses new schema)
  const [whenQuestionId, setWhenQuestionId] = useState(null);
  const [operator, setOperator] = useState('equals');
  const [value, setValue] = useState('');
  const [actionType, setActionType] = useState('show');
  const [targetSections, setTargetSections] = useState([]);
  const [targetQuestions, setTargetQuestions] = useState([]);

  // sync incoming prop changes -> local state
  useEffect(() => { setRulesState(Array.isArray(rules) ? rules : []); }, [rules]);

  // helper to notify parent when rulesState changes
  const emitChange = (newRules) => { if (onChange) onChange(newRules); };

  const resetForm = () => {
    setWhenQuestionId(null); setOperator('equals'); setValue(''); setActionType('show'); setTargetSections([]); setTargetQuestions([]);
  };

  const buildRule = () => {
    if (!whenQuestionId) return;
    const rule = {
      id: Date.now().toString(),
      whenQuestionId,
      operator,
      value,
      action: {
        type: actionType,
        targetSections: Array.isArray(targetSections) ? targetSections : [],
        targetQuestions: Array.isArray(targetQuestions) ? targetQuestions : [],
      },
    };
    const newRules = [...rulesState, rule];
    setRulesState(newRules);
    emitChange(newRules);
    if (onAdd) onAdd(rule);
    resetForm();
  };

  const handleDelete = (id) => {
    const newRules = rulesState.filter(r => r.id !== id);
    setRulesState(newRules);
    emitChange(newRules);
    if (onDelete) onDelete(id);
  };

  const handleNext = () => {
    // canonical payload: { logic: [ ... ] } per your schema requirement
    const payload = { logic: rulesState };
    if (onNext) onNext(payload);
    return payload;
  };

  const copyPayload = async () => {
    const payload = JSON.stringify({ logic: rulesState }, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(payload);
    } else {
      const ta = document.createElement('textarea');
      ta.value = payload;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  };

  const questionOptions = questions.map(q => ({ label: q.text || q.title || q.name || q.id, value: q.id || q._id }));
  const sectionOptions = sections.map(s => ({ label: s.title || s.name || s.id, value: s.id }));

  return (
    <Card className="card-section" title="Logic Builder">
      <Space direction="vertical" style={{ width: '100%' }}>
        <Row gutter={12}>
          <Col span={8}>
            <Select placeholder="When question" value={whenQuestionId} onChange={setWhenQuestionId} options={questionOptions} allowClear />
          </Col>
          <Col span={8}>
            <Select value={operator} onChange={setOperator} options={[{ label: 'equals', value: 'equals' }, { label: 'not equals', value: 'not_equals' }, { label: 'contains', value: 'contains' }]} />
          </Col>
          <Col span={8}>
            <Input placeholder="Value" value={value} onChange={(e) => setValue(e.target.value)} />
          </Col>
        </Row>

        <Row gutter={12} className="mt-2">
          <Col span={8}>
            <Select value={actionType} onChange={setActionType} options={[{ label: 'Show', value: 'show' }, { label: 'Hide', value: 'hide' }, { label: 'Skip', value: 'skip' }]} />
          </Col>
          <Col span={8}>
            <Select mode="multiple" placeholder="Target sections" value={targetSections} onChange={setTargetSections} options={sectionOptions} allowClear />
          </Col>
          <Col span={8}>
            <Select mode="multiple" placeholder="Target questions" value={targetQuestions} onChange={setTargetQuestions} options={questionOptions} allowClear />
          </Col>
        </Row>

        <Space className="mt-3">
          <Button type="primary" onClick={buildRule}>Add Condition</Button>
          <Button onClick={() => onTest && onTest()}>Test Logic</Button>
          <Button onClick={() => { const payload = handleNext(); /* parent receives payload */ }}>Next</Button>
        </Space>

        <div>
          {rulesState.map(r => (
            <div key={r.id} className="flex items-center justify-between p-2 border rounded mb-2">
              <div>
                <div><strong>When</strong>: {(questions.find(q => (q.id || q._id) === r.whenQuestionId) || { text: '?' }).text || (questions.find(q => (q.id || q._id) === r.whenQuestionId) || { title: '?' }).title} <em>{r.operator} {String(r.value)}</em></div>
                <div><strong>Action</strong>: {r.action?.type} → Sections: { (r.action?.targetSections || []).join(', ') } Questions: { (r.action?.targetQuestions || []).join(', ') }</div>
              </div>
              <div>
                <Button danger onClick={() => handleDelete(r.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <Typography.Text strong>Payload preview</Typography.Text>
          <pre style={{ maxHeight: 240, overflow: 'auto', background: '#f7f7f7', padding: 8 }}>{JSON.stringify({ logic: rulesState }, null, 2)}</pre>
          <Space>
            <Button onClick={copyPayload}>Copy Payload</Button>
          </Space>
        </div>
      </Space>
    </Card>
  );
}
