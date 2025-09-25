import React, { useEffect } from 'react';
import { Modal, Form, Input } from 'antd';

// chhota: section modal
export default function SectionModal({ visible, onCancel, onSave, initial }) {
  const [form] = Form.useForm();
  useEffect(() => {
    form.setFieldsValue(initial || { title: '', description: '' });
  }, [initial, form]);
  const handleOk = async () => {
    try {
      const vals = await form.validateFields();
      onSave(vals);
    } catch (e) {}
  };
  return (
    <Modal title={initial ? 'Edit Section' : 'Add Section'} open={visible} onOk={handleOk} onCancel={onCancel}>
      <Form layout="vertical" form={form}>
        <Form.Item name="title" label="Section Title" rules={[{ required: true, message: 'Title required' }]}>
          <Input placeholder="Section title" />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={3} placeholder="Optional description" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
