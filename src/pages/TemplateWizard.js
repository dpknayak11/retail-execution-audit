// FILE: src/pages/TemplateWizard.js
import React, { useState, useRef } from "react";
import {
  Steps,
  Button,
  Card,
  Input,
  Select,
  Space,
  List,
  Row,
  Col,
  message,
  Switch,
  Table,
  Checkbox,
  InputNumber,
  Modal,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import SectionModal from "../components/SectionModal";
import QuestionModal from "../components/QuestionModal";
import LogicBuilder from "../components/LogicBuilder";
import useFormState from "../hooks/useFormState";
import api from "../api";
import { useContext } from "react";
import { ThemeContext } from "../theme/ThemeContext";

const { Step } = Steps;

export default function TemplateWizard() {
  const { dark, toggleTheme } = useContext(ThemeContext);
  const fs = useFormState();
  const [step, setStep] = useState(0);
  const [messageApi, contextHolder] = message.useMessage();
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [previewQuestion, setPreviewQuestion] = useState(null);
  const dragIdx = useRef(null);

  const next = async () => {
    if (step === 0) {
      const ok = fs.validateStep1();
      if (!ok.ok) return messageApi.error(ok.msg);
    }
    if (step === 1) {
      const ok = fs.validateSections();
      if (!ok.ok) return messageApi.error(ok.msg);
    }
    if (step === 2) {
      const ok = fs.validateQuestions();
      if (!ok.ok) return messageApi.error(ok.msg);
    }
    if (step === 3) {
      const ok = fs.validateLogic();
      if (!ok.ok) return messageApi.error(ok.msg);
    }
    if (step === 4) {
      const ok = fs.validateScoring();
      if (!ok.ok) return messageApi.error(ok.msg);
    }
    setStep((s) => Math.min(4, s + 1));
  };
  const prev = () => setStep((s) => Math.max(0, s - 1));
  const cancel = () => {
    if (window.confirm("Exit wizard? Unsaved changes lost"))
      window.history.back();
  };

  const onDragStart = (e, idx) => {
    dragIdx.current = idx;
    e.dataTransfer.effectAllowed = "move";
  };
  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const onDrop = (e, idx) => {
    e.preventDefault();
    const from = dragIdx.current;
    const to = idx;
    if (from === null || from === to) return;
    fs.reorderSections(from, to);
    dragIdx.current = null;
  };

  const columns = [
    { title: "Item", dataIndex: "label", key: "label" },
    { title: "Type", dataIndex: "type", key: "type" },
    {
      title: "Weight",
      dataIndex: "weight",
      key: "weight",
      render: (_, rec) => (
        <InputNumber
          min={0}
          max={100}
          value={rec.weight}
          onChange={(v) =>
            fs.setWeight({ id: rec.id, type: rec.type, weight: Number(v || 0) })
          }
        />
      ),
    },
  ];

  const buildWeightRows = () => {
    const rows = [];
    fs.sections.forEach((s) =>
      rows.push({
        id: s.id,
        label: s.title,
        type: "section",
        weight:
          (fs.scoring.weights.find((w) => w.id === s.id) || { weight: 0 })
            .weight || 0,
      })
    );
    fs.questions.forEach((q) =>
      rows.push({
        id: q.id,
        label: q.text,
        type: "question",
        weight:
          (fs.scoring.weights.find((w) => w.id === q.id) || { weight: 0 })
            .weight || 0,
      })
    );
    return rows;
  };

  const saveDraft = async () => {
    const payload = fs.exportTemplate();
    try {
      await api.post("/templates/draft", payload);
      message.success("Draft saved");
    } catch (e) {
      message.error("Save failed");
    }
  };
  const publish = async () => {
    const payload = fs.exportTemplate();
    try {
      const res = await api.post("/templates", payload);
      // or, if saving draft:
      // const res = await api.post(`/templates/${id}/save-draft`, payload);

      message.success(res?.data?.msg || "Published");
    } catch (err) {
      console.error("publish error", err);
      const errMsg = err?.response?.data?.msg || "Publish failed";
      message.error(errMsg);
    }
  };

  const exportJSON = () => {
    const data = fs.exportTemplate();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(fs.meta.name || "template").replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 page">
      {contextHolder}
      <Card className="container card-section">
        <Row justify="space-between" align="middle">
          <Col>
            <h2 className="h1">Template Wizard</h2>
          </Col>
          <Col>
            {/* <Space>
              <span className="muted">Theme</span>
              <Switch checked={dark} onChange={toggleTheme} />
            </Space> */}
          </Col>
        </Row>
        <Steps current={step} className="my-4">
          <Step title="Setup" />
          <Step title="Sections" />
          <Step title="Questions" />
          <Step title="Logic" />
          <Step title="Scoring" />
        </Steps>

        <div className="mt-4">
          {step === 0 && (
            <div>
              <label className="h2">Template Name</label>
              <Input
                value={fs.meta.name}
                onChange={(e) => fs.setMetaField("name", e.target.value)}
                placeholder="Template name"
              />
              <label className="h2 mt-3">Description</label>
              <Input.TextArea
                value={fs.meta.description}
                onChange={(e) => fs.setMetaField("description", e.target.value)}
                rows={3}
              />
              <label className="h2 mt-3">Category</label>
              <Select
                value={fs.meta.category}
                onChange={(v) => fs.setMetaField("category", v)}
                options={[
                  { label: "Merchandising", value: "Merchandising" },
                  { label: "Stock", value: "Stock" },
                  { label: "Quality", value: "Quality" },
                ]}
              />
            </div>
          )}

          {step === 1 && (
            <div>
              <Row justify="space-between" align="middle">
                <Col>
                  <h3 className="h2">Sections</h3>
                </Col>
                <Col>
                  <Button
                    icon={<PlusOutlined />}
                    onClick={() => {
                      setEditingSection(null);
                      setShowSectionModal(true);
                    }}
                  >
                    Add Section
                  </Button>
                </Col>
              </Row>
              <List
                bordered
                className="mt-3"
                dataSource={fs.sections}
                renderItem={(item, idx) => (
                  <List.Item
                    key={item.id}
                    draggable
                    onDragStart={(e) => onDragStart(e, idx)}
                    onDragOver={onDragOver}
                    onDrop={(e) => onDrop(e, idx)}
                    actions={[
                      <Button
                        icon={<EditOutlined />}
                        onClick={() => {
                          setEditingSection(item);
                          setShowSectionModal(true);
                        }}
                      />,
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => fs.deleteSection(item.id)}
                      />,
                    ]}
                  >
                    <div className="w-full flex justify-between items-center">
                      <div>
                        <b>{item.title}</b>
                        <div className="muted">{item.description}</div>
                      </div>
                      <div className="muted">Drag to reorder</div>
                    </div>
                  </List.Item>
                )}
              />
            </div>
          )}

          {step === 2 && (
            <div>
              <Row justify="space-between" align="middle">
                <Col>
                  <h3 className="h2">Questions</h3>
                </Col>
                <Col>
                  <Button
                    icon={<PlusOutlined />}
                    onClick={() => {
                      setEditingQuestion(null);
                      setShowQuestionModal(true);
                    }}
                  >
                    Add Question
                  </Button>
                </Col>
              </Row>
              <div className="mt-3">
                <List
                  bordered
                  dataSource={fs.questions}
                  renderItem={(q) => (
                    <List.Item
                      actions={[
                        <Button
                          icon={<EditOutlined />}
                          onClick={() => {
                            setEditingQuestion(q);
                            setShowQuestionModal(true);
                          }}
                        />,
                        <Button
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => fs.deleteQuestion(q.id)}
                        />,
                      ]}
                    >
                      <div>
                        <b>{q.text}</b>{" "}
                        <span className="muted">({q.type})</span>
                        <div className="muted">
                          Section:{" "}
                          {
                            (
                              fs.sections.find((s) => s.id === q.sectionId) || {
                                title: "-",
                              }
                            ).title
                          }
                        </div>
                        <div className="mt-2">
                          <Button onClick={() => setPreviewQuestion(q)}>
                            Preview Question
                          </Button>
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <LogicBuilder
                questions={fs.questions}
                sections={fs.sections}
                rules={fs.logic}
                onAdd={(r) => fs.addLogicRule(r)}
                onDelete={(id) => fs.deleteLogicRule(id)}
                onTest={() => messageApi.info("Logic test (demo)")}
                onChange={(newRules) => fs.setLogicAll(newRules)}
                onNext={(payload) => fs.setLogicAll(payload.logic)}
              />
            </div>
          )}

          {step === 4 && (
            <div>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Card className="card-section">
                    <Space direction="vertical" style={{ width: "100%" }}>
                      <div className="flex items-center justify-between">
                        <b>Enable Scoring</b>
                        <Switch
                          checked={fs.scoring.enabled}
                          onChange={(v) => fs.setScoringEnabled(v)}
                        />
                      </div>
                      {fs.scoring.enabled && (
                        <>
                          <Table
                            columns={columns}
                            dataSource={buildWeightRows()}
                            rowKey="id"
                            pagination={false}
                          />
                          <div className="mt-3">
                            <b>Compliance Threshold</b>
                            <InputNumber
                              value={fs.scoring.threshold}
                              onChange={(v) => fs.setThreshold(Number(v || 0))}
                            />
                          </div>
                        </>
                      )}
                      <div className="mt-3">
                        <Checkbox>Mark critical questions later</Checkbox>
                      </div>
                    </Space>
                  </Card>
                </Col>
                <Col xs={24} md={12}>
                  <Card className="card-section">
                    <b>Preview</b>
                    <div className="mt-2 muted">Quick view of template</div>
                    <div className="mt-3">
                      <pre style={{ maxHeight: 300, overflow: "auto" }}>
                        {JSON.stringify(fs.exportTemplate(), null, 2)}
                      </pre>
                    </div>
                  </Card>
                </Col>
              </Row>
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end space-x-2">
          {step > 0 && <Button onClick={prev}>Previous</Button>}
          <Button onClick={cancel}>Cancel</Button>
          {step < 4 && (
            <Button type="primary" onClick={next}>
              Next
            </Button>
          )}
          {/* {step === 4 && <Button onClick={saveDraft}>Save Draft</Button>} */}
          {step === 4 && (
            <Button type="primary" onClick={publish}>
              Publish Template
            </Button>
          )}
          {step === 4 && <Button onClick={exportJSON}>Export JSON</Button>}
        </div>
      </Card>

      <SectionModal
        visible={showSectionModal}
        onCancel={() => setShowSectionModal(false)}
        initial={editingSection}
        onSave={(vals) => {
          if (editingSection) fs.editSection(editingSection.id, vals);
          else fs.addSection(vals);
          setShowSectionModal(false);
        }}
      />
      <QuestionModal
        visible={showQuestionModal}
        onCancel={() => setShowQuestionModal(false)}
        initial={editingQuestion}
        sections={fs.sections}
        onSave={(vals) => {
          if (editingQuestion) fs.editQuestion(editingQuestion.id, vals);
          else fs.addQuestion(vals);
          setShowQuestionModal(false);
        }}
      />

      <Modal
        title="Question Preview"
        open={!!previewQuestion}
        onCancel={() => setPreviewQuestion(null)}
        footer={null}
      >
        {previewQuestion && (
          <div>
            <b>{previewQuestion.text}</b>
            <div className="muted">Type: {previewQuestion.type}</div>
            {previewQuestion.options && (
              <ul className="list-disc ml-6 mt-2">
                {previewQuestion.options.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            )}
            {previewQuestion.min !== undefined && (
              <div className="mt-2">Min: {previewQuestion.min}</div>
            )}
            {previewQuestion.max !== undefined && (
              <div>Max: {previewQuestion.max}</div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
