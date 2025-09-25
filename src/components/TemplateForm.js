// FILE: src/components/TemplateForm.js
import React from 'react';
import { Form, Input, Select } from 'antd';

const TemplateForm = ({ fields, value, onChange }) => {
  return (
    <Form layout="vertical">
      {fields.map(f => (
        <Form.Item key={f.name} label={f.label} required={f.required}>
          {f.type === 'select' ? (
            <Select value={value[f.name]} onChange={v => onChange({ ...value, [f.name]: v })}>
              {f.options.map(o => <Select.Option key={o} value={o}>{o}</Select.Option>)}
            </Select>
          ) : (
            <Input value={value[f.name]} onChange={e => onChange({ ...value, [f.name]: e.target.value })} />
          )}
        </Form.Item>
      ))}
    </Form>
  );
};
export default TemplateForm;
// short: reusable form
