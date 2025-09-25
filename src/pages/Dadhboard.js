// FILE: src/pages/Dashboard.js
import React, { useEffect, useState, useContext } from "react";
import { Table, Card, Button, Spin, message } from "antd";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { ThemeContext } from "../theme/ThemeContext";
import { useAuth } from "../hook/userAuth";

export default function Dashboard() {
  const [templates, setTemplates] = useState([]);
  const [audits, setAudits] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [loadingAudits, setLoadingAudits] = useState(false);
  const { dark } = useContext(ThemeContext);
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    (async function fetchAll() {
      setLoadingTemplates(true);
      setLoadingAudits(true);
      try {
        const tRes = await api.get("/templates");
        // support either { templates: [...] } or direct array
        const tData = (tRes && (tRes.data.templates || tRes.data)) || [];
        setTemplates(Array.isArray(tData) ? tData : []);

        const aRes = await api.get("/audit/listbyadmin");
        // support either { audits: [...] } or direct array
        const aData = (aRes && (aRes.data.audits || aRes.data)) || [];
        setAudits(Array.isArray(aData) ? aData : []);
      } catch (err) {
        console.error("dashboard fetch error:", err);
        message.error("Failed to load dashboard data");
      } finally {
        setLoadingTemplates(false);
        setLoadingAudits(false);
      }
    })();
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const templatesColumns = [
    { title: "Title", dataIndex: "title", key: "title", render: (t) => t || "-" },
    { title: "Status", dataIndex: "status", key: "status", render: (s) => s || "-" },
    { title: "Category", dataIndex: ["meta", "category"], key: "category", render: (c) => c || "-" },
    {
      title: "Created",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (d) => (d ? new Date(d).toLocaleString() : "-")
    },
    {
      title: "Action",
      key: "action",
      render: (_, r) => <Button onClick={() => navigate(`/template/${r._id || r.id}`)}>View</Button>
    }
  ];

  const auditsColumns = [
    {
      title: "Template",
      dataIndex: ["template", "title"],
      key: "templateTitle",
      render: (t) => t || "-"
    },
    {
      title: "User",
      dataIndex: ["user", "name"],
      key: "userName",
      render: (n, r) => n || (r.user && r.user.email) || "-"
    },
    { title: "Score", dataIndex: "score", key: "score", render: (s) => (typeof s !== "undefined" ? s : "-") },
    {
      title: "Passed",
      dataIndex: "passed",
      key: "passed",
      render: (p) => (typeof p === "boolean" ? (p ? "Yes" : "No") : "-")
    },
    { title: "Status", dataIndex: "status", key: "status" },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (d) => (d ? new Date(d).toLocaleString() : "-")
    },
    {
      title: "Action",
      key: "action",
      render: (_, r) => (
        <Button size="small" onClick={() => navigate(`/audit/${r._id || r.id}`)}>
          Open
        </Button>
      )
    }
  ];

  return (
    <div className={`min-h-screen min-w-screen p-4 ${dark ? "bg-gray-900 text-white" : "bg-gray-50"}`}>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <Button onClick={() => navigate("/wizard")} type="primary">New Template</Button>
          <Button onClick={handleLogout}>Logout</Button>
        </div>
      </div>

      <Card className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Templates</h2>
        {loadingTemplates ? (
          <Spin />
        ) : (
          <Table
            dataSource={templates}
            rowKey={(r) => r._id || r.id}
            columns={templatesColumns}
            pagination={false}
            expandable={{
              expandedRowRender: record => (
                <pre style={{ whiteSpace: "pre-wrap", maxHeight: 300, overflow: "auto" }}>
                  {JSON.stringify(record, null, 2)}
                </pre>
              ),
              rowExpandable: () => true
            }}
          />
        )}
      </Card>

      <Card>
        <h2 className="text-xl font-semibold mb-2">Audits</h2>
        {loadingAudits ? (
          <Spin />
        ) : (
          <Table
            dataSource={audits}
            rowKey={(r) => r._id || r.id}
            columns={auditsColumns}
            pagination={false}
            expandable={{
              expandedRowRender: record => (
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 320 }}>
                    <h4>Audit JSON</h4>
                    <pre style={{ whiteSpace: "pre-wrap", maxHeight: 300, overflow: "auto" }}>
                      {JSON.stringify(record, null, 2)}
                    </pre>
                  </div>
                  <div style={{ flex: 1, minWidth: 320 }}>
                    <h4>Response</h4>
                    <pre style={{ whiteSpace: "pre-wrap", maxHeight: 300, overflow: "auto" }}>
                      {JSON.stringify(record.response || {}, null, 2)}
                    </pre>
                  </div>
                </div>
              ),
              rowExpandable: () => true
            }}
          />
        )}
      </Card>
    </div>
  );
}
