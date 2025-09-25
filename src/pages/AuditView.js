// FILE: src/pages/AuditView.js
import React, { useEffect, useState } from 'react';
import { Card, Spin, message, Button, Tag, List, Divider } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

function renderOption(opt) {
  if (opt == null) return String(opt);
  if (typeof opt === 'string') return opt;
  if (typeof opt === 'object') {
    if ('value' in opt) return opt.value;
    if ('label' in opt) return opt.label;
    return JSON.stringify(opt);
  }
  return String(opt);
}

/**
 * Tries to find the response value for a question.
 * Strategy:
 * 1) direct key by question.id
 * 2) direct key by question.questionId
 * 3) find any response key that includes the question.id (loose match)
 * 4) fall back to undefined
 */
function findResponseForQuestion(responseObj = {}, question = {}) {
  if (!responseObj) return undefined;
  const qid = String(question.id || question.questionId || '');
  if (qid && Object.prototype.hasOwnProperty.call(responseObj, qid)) return responseObj[qid];

  // direct numeric/string match attempts
  for (const key of Object.keys(responseObj)) {
    if (key === qid) return responseObj[key];
  }

  // loose include match (useful if response keys are like q-s1-1 while question ids are q-ex-01)
  if (qid) {
    for (const key of Object.keys(responseObj)) {
      if (key.includes(qid) || qid.includes(key)) return responseObj[key];
    }
  }

  return undefined;
}

export default function AuditView() {
  const { id } = useParams();
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    (async function fetchAudit() {
      setLoading(true);
      try {
        const res = await api.get(`/audit/${id}`);
        const data = (res && (res.data.audit || res.data)) || null;
        setAudit(data);
      } catch (err) {
        console.error('fetch audit error', err);
        message.error('Failed to load audit');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <div style={{ padding: 40 }}><Spin /></div>;
  if (!audit) return <div style={{ padding: 40 }}><Card><p>No audit found</p><Button onClick={() => navigate(-1)}>Back</Button></Card></div>;

  const { template = {}, user = {}, response = {}, score, passed, status, createdAt } = audit;
  const sections = template.sections || [];
  const questions = template.questions || [];

  // build questions grouped by sectionId for display
  const questionsBySection = {};
  for (const s of sections) questionsBySection[s.id] = [];
  for (const q of questions) {
    const sid = q.sectionId || q.section || '';
    if (!questionsBySection[sid]) questionsBySection[sid] = [];
    questionsBySection[sid].push(q);
  }

  return (
    <div className="p-4">
      <Button onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>Back</Button>
      <h1 className="text-2xl font-bold mb-4">Audit Details</h1>

      <Card className="mb-4">
        <h3>Summary</h3>
        {/* <p><strong>Audit ID:</strong> {audit._id || audit.id}</p> */}
        <p><strong>Template:</strong> {template.title || template.meta?.name || '-'}</p>
        <p><strong>Inspector:</strong> {user.name || user.email || '-'}</p>
        <p><strong>Score:</strong> {typeof score !== 'undefined' ? score : '-'}</p>
        <p><strong>Passed:</strong> {typeof passed === 'boolean' ? (passed ? 'Yes' : 'No') : '-'}</p>
        <p><strong>Status:</strong> {status || '-'}</p>
        <p><strong>Date:</strong> {createdAt ? new Date(createdAt).toLocaleString() : '-'}</p>
      </Card>

      <Card className="mb-4">
        <h3>Template Meta</h3>
        <p><strong>Name:</strong> {template.meta?.name || '-'}</p>
        <p><strong>Description:</strong> {template.meta?.description || '-'}</p>
        <p><strong>Category:</strong> {template.meta?.category || '-'}</p>
      </Card>

      <Card className="mb-4">
        <h3>Scoring</h3>
        <p><strong>Enabled:</strong> {template.scoring?.enabled ? 'Yes' : 'No'}</p>
        <p><strong>Threshold:</strong> {typeof template.scoring?.threshold !== 'undefined' ? template.scoring.threshold : '-'}</p>

        {template.scoring?.weights && template.scoring.weights.length > 0 && (
          <>
            <Divider />
            <h4>Weights</h4>
            <List
              size="small"
              dataSource={template.scoring.weights}
              renderItem={(w) => (
                <List.Item>
                  <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <strong>{w.type}</strong> — id: <code>{w.id}</code>
                    </div>
                    <div>
                      <strong>{w.weight}</strong>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </>
        )}
      </Card>

      <Card className="mb-4">
        <h3>Critical Questions</h3>
        {template.criticalQuestions && template.criticalQuestions.length > 0 ? (
          <List
            size="small"
            dataSource={template.criticalQuestions}
            renderItem={(cq) => (
              <List.Item>
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <code>{cq}</code>
                    </div>
                    <div>
                      {/* flag if this critical id is in responses */}
                      {Object.prototype.hasOwnProperty.call(response, cq) ? <Tag color="green">Answered</Tag> : <Tag color="red">Missing</Tag>}
                    </div>
                  </div>
                </div>
              </List.Item>
            )}
          />
        ) : <p>No critical questions.</p>}
      </Card>

      <Divider />

      {/* Sections with questions and responses */}
      <h2 className="text-xl font-semibold mb-2">Sections</h2>
      {sections.length === 0 ? <p>No sections defined in template.</p> : sections.map((sec) => (
        <Card key={sec.id} type="inner" title={sec.title} className="mb-3">
          <p style={{ marginBottom: 12 }}>{sec.description || '-'}</p>

          {(questionsBySection[sec.id] || []).length === 0 ? (
            <p>No questions for this section.</p>
          ) : (
            <List
              itemLayout="vertical"
              dataSource={questionsBySection[sec.id]}
              renderItem={(q, idx) => {
                const answer = findResponseForQuestion(response, q);
                const displayAnswer = (() => {
                  if (typeof answer === 'boolean') return answer ? 'Yes' : 'No';
                  if (answer === null || typeof answer === 'undefined') return <Tag color="orange">No answer</Tag>;
                  if (Array.isArray(answer)) return answer.map((a, i) => <Tag key={i}>{String(a)}</Tag>);
                  return renderOption(answer);
                })();

                const isCritical = (template.criticalQuestions || []).includes(q.id);

                return (
                  <List.Item key={q.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <strong>{idx + 1}. {q.text}</strong>
                          {q.required && <Tag>Required</Tag>}
                          {isCritical && <Tag color="red">Critical</Tag>}
                          {q.type && <Tag>{q.type}</Tag>}
                        </div>
                        {q.meta && <div style={{ marginTop: 6 }}><small>Meta: {JSON.stringify(q.meta)}</small></div>}
                        {q.options && q.options.length > 0 && (
                          <div style={{ marginTop: 6 }}>
                            <small>Options: </small>
                            {q.options.map((opt, i) => <Tag key={i} style={{ marginLeft: 6 }}>{renderOption(opt)}</Tag>)}
                          </div>
                        )}
                      </div>

                      <div style={{ minWidth: 160, textAlign: 'right' }}>
                        <div><small>Answer:</small></div>
                        <div style={{ marginTop: 6 }}>{displayAnswer}</div>
                      </div>
                    </div>
                  </List.Item>
                );
              }}
            />
          )}
        </Card>
      ))}

      <Divider />

      <Card className="mb-4">
        <h3>Full Response (raw)</h3>
        <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(response || {}, null, 2)}</pre>
      </Card>

      <Card className="mb-4">
        <h3>Template (summary)</h3>
        <p><strong>Title:</strong> {template.title || '-'}</p>
        {/* <p><strong>Created By:</strong> {template.createdBy || '-'}</p> */}
        <p><strong>Exported At:</strong> {template.exportedAt ? new Date(template.exportedAt).toLocaleString() : '-'}</p>
      </Card>

    </div>
  );
}
