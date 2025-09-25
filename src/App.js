// FILE: src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dadhboard';
import TemplateWizard from './pages/TemplateWizard';
import TemplateView from './pages/TemplateView';
import AuditView from './pages/AuditView';
import PrivateRoute from './components/PrivateRoute';
import { Layout } from 'antd';

function App() {
  return (
    <BrowserRouter>
      <Layout className="min-h-screen">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/wizard" element={<PrivateRoute><TemplateWizard /></PrivateRoute>} />
          <Route path="/template/:id" element={<PrivateRoute><TemplateView /></PrivateRoute>} />
          <Route path="/audit/:id" element={<PrivateRoute><AuditView /></PrivateRoute>} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
export default App;
// short: main app with routes
