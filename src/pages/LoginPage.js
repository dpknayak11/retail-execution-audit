// FILE: src/pages/LoginPage.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Card, message, Typography } from "antd";
import api from "../api";
import { useAuth } from "../hook/userAuth";

const { Text } = Typography;

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", values);
      login(res.data.token);
      message.success("Login success");
      navigate("/");
    } catch (err) {
      console.error("login error", err);
      message.error(err?.response?.data?.msg || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card
        className="w-full max-w-xs"   // 👈 smaller width (left & right centered)
        bodyStyle={{ padding: "1.25rem" }}
        style={{
          borderRadius: 12,
          boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
        }}
      >
        <div className="text-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Login</h2>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Enter your credentials
          </Text>
        </div>

        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            label={<span className="text-sm font-medium">Email</span>}
            name="email"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input size="middle" placeholder="you@example.com" />
          </Form.Item>

          <Form.Item
            label={<span className="text-sm font-medium">Password</span>}
            name="password"
            rules={[{ required: true, message: "Please enter your password" }]}
          >
            <Input.Password size="middle" placeholder="••••••••" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            size="middle"
            style={{ borderRadius: 6 }}
          >
            Login
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
