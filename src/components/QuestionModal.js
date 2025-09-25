import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, Checkbox, InputNumber, Space, Button } from 'antd';

const TYPE_OPTIONS = [
  { value: 'text', label: 'Text' },
  { value: 'numeric', label: 'Numeric' },
  { value: 'single', label: 'Single Choice' },
  { value: 'multi', label: 'Multiple Choice' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'datetime', label: 'Date/Time' },
  { value: 'file', label: 'File Upload' },
  { value: 'barcode', label: 'Barcode' },
];

// chhota: question modal
export default function QuestionModal({ visible, onCancel, onSave, initial, sections = [] }) {
  const [form] = Form.useForm();
  useEffect(() => {
    form.setFieldsValue(initial || { sectionId: sections?.[0]?.id || null, type: 'text', text: '', options: [], required: false, min: undefined, max: undefined });
  }, [initial, form, sections]);

  const OptionsEditor = () => {
    const opts = Form.useWatch('options', form) || [];
    return (
      <div className="space-y-2">
        {opts.map((o, idx) => (
          <Space key={idx}>
            <Input value={o} onChange={(e) => { const nv = [...opts]; nv[idx] = e.target.value; form.setFieldValue('options', nv); }} placeholder={`Option ${idx + 1}`} />
            <Button onClick={() => form.setFieldValue('options', opts.filter((_, i) => i !== idx))}>Del</Button>
          </Space>
        ))}
        <Button onClick={() => form.setFieldValue('options', [...opts, ''])}>Add option</Button>
      </div>
    );
  };

  const handleOk = async () => {
    try {
      const vals = await form.validateFields();
      onSave(vals);
    } catch (e) {}
  };

  return (
    <Modal title={initial ? 'Edit Question' : 'Add Question'} open={visible} onOk={handleOk} onCancel={onCancel} width={720}>
      <Form layout="vertical" form={form}>
        <Form.Item name="sectionId" label="Section" rules={[{ required: true, message: 'Choose section' }]}>
          <Select options={(sections || []).map(s => ({ label: s.title, value: s.id }))} />
        </Form.Item>
        <Form.Item name="type" label="Question Type">
          <Select options={TYPE_OPTIONS} />
        </Form.Item>
        <Form.Item name="text" label="Question Text" rules={[{ required: true, message: 'Text required' }]}>
          <Input />
        </Form.Item>
        <Form.Item noStyle shouldUpdate={(prev, cur) => prev.type !== cur.type}>
          {({ getFieldValue }) => {
            const t = getFieldValue('type');
            if (['single', 'multi', 'dropdown'].includes(t)) return <Form.Item name="options" label="Options"><OptionsEditor /></Form.Item>;
            if (t === 'numeric') return (
              <Space>
                <Form.Item name="min" label="Min"><InputNumber /></Form.Item>
                <Form.Item name="max" label="Max"><InputNumber /></Form.Item>
              </Space>
            );
            return null;
          }}</Form.Item>
        <Form.Item name="required" valuePropName="checked"><Checkbox>Required</Checkbox></Form.Item>
      </Form>
    </Modal>
  );
}
