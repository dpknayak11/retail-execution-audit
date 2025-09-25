import React from "react";
import { Input, Select, Radio, Upload } from "antd";

// controlled input wrapper
export default function ControlledInput({ type, value, onChange, options, ...rest }) {
  if (type === "select") {
    return (
      <Select
        value={value}
        onChange={onChange}
        className="w-full"
        {...rest}
      >
        {options.map((o) => (
          <Select.Option key={o} value={o}>{o}</Select.Option>
        ))}
      </Select>
    );
  }
  if (type === "radio") {
    return (
      <Radio.Group value={value} onChange={e => onChange(e.target.value)} {...rest}>
        {options.map((o) => (
          <Radio key={o} value={o}>{o}</Radio>
        ))}
      </Radio.Group>
    );
  }
  if (type === "upload") {
    return (
      <Upload {...rest} />
    );
  }
  // default input
  return (
    <Input
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full"
      {...rest}
    />
  );
}