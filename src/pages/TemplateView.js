// FILE: src/pages/TemplateView.js
import React, { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Button, message, List, Typography, Divider, Tag, Space } from 'antd';
import api from '../api';

const { Title, Paragraph, Text } = Typography;

function renderOption(opt) {
  // handle string or object options gracefully
  if (opt == null) return String(opt);
  if (typeof opt === 'string') return opt;
  if (typeof opt === 'object') {
    // prefer value field, else stringify
    if ('value' in opt) return opt.value;
    if ('label' in opt) return opt.label;
    return JSON.stringify(opt);
  }
  return String(opt);
}

const TemplateView = () => {
  const { id } = useParams();
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.post(`/templates/${id}/publish`)
      .then(res => {
        // support both { temp } wrapper or direct template object
        const t = (res && res.data && (res.data.temp || res.data)) || null;
        setTemplate(t);
      })
      .catch(err => {
        console.error('fetch template error', err);
        message.error('Failed to load template');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handlePublish = () => {
    setPublishing(true);
    api.post(`/templates/${id}/publish`)
      .then(res => {
        message.success((res && res.data && res.data.msg) || 'Published');
        const t = (res && res.data && (res.data.temp || res.data)) || null;
        if (t) setTemplate(t);
      })
      .catch(err => {
        console.error('publish error', err);
        const errMsg = err && err.response && err.response.data && err.response.data.msg;
        message.error(errMsg || 'Publish failed');
      })
      .finally(() => setPublishing(false));
  };

  // unify shapes: prefer normalized fields, fallback to body.*
  const unified = useMemo(() => {
    const meta = (template && (template.meta || (template.body && template.body.meta))) || { name: template?.title || '' };
    const sections = (template && (template.sections || (template.body && template.body.sections))) || [];
    const questions = (template && (template.questions || (template.body && template.body.questions))) || [];
    const scoring = (template && (template.scoring || (template.body && template.body.scoring))) || { enabled: false, weights: [], threshold: 80 };
    const logic = (template && (template.logic || (template.body && template.body.logic))) || [];
    const criticalQuestions = (template && (template.criticalQuestions || (template.body && template.body.criticalQuestions))) || [];
    const exportedAt = (template && (template.exportedAt || (template.body && template.body.exportedAt))) || null;
    return { meta, sections, questions, scoring, logic, criticalQuestions, exportedAt };
  }, [template]);

  const questionsBySection = useMemo(() => {
    const map = {};
    for (const s of unified.sections || []) map[String(s.id)] = [];
    for (const q of unified.questions || []) {
      const sid = String(q.sectionId || q.section || '');
      if (!map[sid]) map[sid] = [];
      map[sid].push(q);
    }
    return map;
  }, [unified.sections, unified.questions]);

  const questionIdSet = useMemo(() => new Set((unified.questions || []).map(q => String(q.id))), [unified.questions]);

  if (loading) return <div style={{ padding: 24 }}>Loading...</div>;
  if (!template) return <div style={{ padding: 24 }}>Template not found.</div>;

  const { meta, sections, scoring, logic, criticalQuestions, exportedAt } = unified;

  return (
    <Card title={meta?.name || template.title || 'Template'} className="m-5 card-section" style={{ margin: 20 }}>
      {/* Header / basic info */}
      <Paragraph>
    
        <b>Message (last action):</b> {template.msg || '-'}
        <br />
        <b>Status:</b> <Tag color={template.status === 'published' ? 'green' : 'default'}>{template.status}</Tag>
        <br />
        <b>Category:</b> {meta.category || '-'}
        <br />
        <b>Description:</b> {meta.description || '-'}
        <br />
        <b>Created At:</b> {template.createdAt ? new Date(template.createdAt).toLocaleString() : '-'}
        <br />
        {/* <b>Updated At:</b> {template.updatedAt ? new Date(template.updatedAt).toLocaleString() : '-'}
        <br />
        <b>Exported At:</b> {exportedAt ? new Date(exportedAt).toLocaleString() : '-'}
        <br /> */}
        {/* <b>__v:</b> {String(template.__v ?? '-')} */}
      </Paragraph>

      <Divider />

      {/* Scoring */}
      <Title level={5}>Scoring</Title>
      <Paragraph>
        <Space direction="vertical">
          <div><b>Enabled:</b> {scoring.enabled ? 'Yes' : 'No'}</div>
          <div><b>Threshold:</b> {typeof scoring.threshold !== 'undefined' ? `${scoring.threshold}` : '-'}</div>
          <div>
            <b>Weights:</b>
            {(!scoring.weights || scoring.weights.length === 0) ? (
              <Text type="secondary"> No weights defined</Text>
            ) : (
              <List
                size="small"
                dataSource={scoring.weights}
                renderItem={(w) => (
                  <List.Item>
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <Text>
                          {w.type === 'section' ? 'Section' : 'Question'} id: <b>{w.id}</b> — {w.weight} pts
                        </Text>
                      </div>
                      <div>
                        {/* flagging unknown ids */}
                        {w.type === 'question' && !questionIdSet.has(String(w.id)) && (
                          <Tag color="warning" style={{ marginLeft: 8 }}>Unknown question id</Tag>
                        )}
                        {w.type === 'section' && !(unified.sections || []).some(s => String(s.id) === String(w.id)) && (
                          <Tag color="warning" style={{ marginLeft: 8 }}>Unknown section id</Tag>
                        )}
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            )}
          </div>
        </Space>
      </Paragraph>

      <Divider />

      {/* Sections and Questions */}
      <Title level={4}>Sections</Title>
      {(!sections || sections.length === 0) ? (
        <Paragraph type="secondary">No sections defined.</Paragraph>
      ) : (
        sections.map((section, idx) => (
          <Card key={section.id} className="mb-3" type="inner" title={`${idx + 1}. ${section.title}`}>
            <Paragraph>{section.description || '-'}</Paragraph>

            <Title level={5}>Questions</Title>
            { ((questionsBySection[String(section.id)] || []).length === 0) ? (
              <Paragraph type="secondary">No questions for this section.</Paragraph>
            ) : (
              <List
                size="small"
                dataSource={questionsBySection[String(section.id)]}
                renderItem={(q, i) => (
                  <List.Item>
                    <div style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                        <div style={{ flex: 1 }}>
                          <Text strong>{i + 1}. {q.text}</Text>
                          <div style={{ marginTop: 6 }}>
                            <Text type="secondary">Type: {q.type}</Text>
                            {q.required && <Tag style={{ marginLeft: 8 }}>Required</Tag>}
                            {q.points !== undefined && <Tag style={{ marginLeft: 8 }}>Points: {q.points}</Tag>}
                            {q.match && <Tag color="success" style={{ marginLeft: 8 }}>Match</Tag>}
                          </div>

                          {/* show full question object fields like meta */}
                          {q.meta && (
                            <div style={{ marginTop: 8 }}>
                              <Text type="secondary">Meta: {JSON.stringify(q.meta)}</Text>
                            </div>
                          )}
                        </div>

                        <div style={{ minWidth: 160, textAlign: 'right' }}>
                          {q.options && q.options.length > 0 && (
                            <>
                              <div style={{ marginBottom: 6 }}><Text>Options:</Text></div>
                              <div>
                                {(q.options || []).map((opt, j) => (
                                  <Tag key={j} style={{ marginBottom: 4 }}>{renderOption(opt)}</Tag>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Card>
        ))
      )}

      <Divider />

      {/* Logic */}
      <Title level={5}>Logic</Title>
      {logic && logic.length > 0 ? (
        <List
          size="small"
          dataSource={logic}
          renderItem={(l, i) => (
            <List.Item>
              <div style={{ width: '100%' }}>
                <Text strong>Rule {i + 1}:</Text>
                <div><Text type="secondary">{JSON.stringify(l, null, 2)}</Text></div>
              </div>
            </List.Item>
          )}
        />
      ) : (
        <Paragraph type="secondary">No logic rules.</Paragraph>
      )}

      <Divider />

      {/* Critical Questions */}
      <Title level={5}>Critical Questions</Title>
      {criticalQuestions && criticalQuestions.length > 0 ? (
        <List
          size="small"
          dataSource={criticalQuestions}
          renderItem={(cq, i) => (
            <List.Item>
              <div style={{ width: '100%' }}>
                <Text>{i + 1}. {cq}</Text>
                {!questionIdSet.has(String(cq)) && <Tag color="warning" style={{ marginLeft: 8 }}>Unknown question id</Tag>}
              </div>
            </List.Item>
          )}
        />
      ) : (
        <Paragraph type="secondary">No critical questions.</Paragraph>
      )}

      <Divider />

      {/* Raw body (backup) */}
      <Title level={5}>Raw / Backup JSON</Title>
      <Paragraph>
        <Text code style={{ whiteSpace: 'pre-wrap', display: 'block' }}>
          {JSON.stringify(template.body || template, null, 2)}
        </Text>
      </Paragraph>

      {/* Publish Button */}
      {template.status !== 'published' && (
        <div style={{ marginTop: 12 }}>
          <Button type="primary" onClick={handlePublish} loading={publishing}>
            Publish
          </Button>
        </div>
      )}
    </Card>
  );
};

export default TemplateView;
