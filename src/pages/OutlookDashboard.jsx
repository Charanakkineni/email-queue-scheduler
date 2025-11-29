// src/pages/OutlookDashboard.jsx
import React, { useEffect, useState } from "react";
import { postJSON } from "../api";
import {
  LogOut,
  Send,
  Users,
  Upload,
  AlertCircle,
  CheckCircle2,
  Clock,
  Trash2,
  FileSpreadsheet,
  Mail,
  Loader2,
  ExternalLink
} from "lucide-react";

function RecipientRow({ r, i }) {
  return (
    <div className="flex justify-between items-center px-4 py-2 bg-gray-50 rounded-lg border border-gray-200">
      <span className="text-sm font-medium text-gray-800 truncate max-w-md">{r}</span>
      <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-full">#{i + 1}</span>
    </div>
  );
}

export default function OutlookDashboard() {
  const [email, setEmail] = useState(localStorage.getItem("outlookEmail") || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [recipientsText, setRecipientsText] = useState("");
  const [csvPreview, setCsvPreview] = useState([]);
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [queuedCount, setQueuedCount] = useState(null);

  useEffect(() => {
    const e = localStorage.getItem("outlookEmail");
    if (!e) {
      window.location.href = "/outlook-login";
      return;
    }
    setEmail(e);
  }, []);

  const validateEmail = (s) => /\S+@\S+\.\S+/.test(s);

  const logout = async () => {
    try {
      await fetch(`http://localhost:5000/api/outlook/logout?email=${encodeURIComponent(email)}`);
      localStorage.removeItem("outlookEmail");
      window.location.href = "/outlook-login";
    } catch {
      setError("Logout failed. Please try again.");
    }
  };

  const sendSingle = async () => {
    setError(""); setResults(null);
    const to = prompt("Enter recipient email address:");
    if (!to?.trim()) return;
    if (!validateEmail(to)) return alert("Please enter a valid email address.");

    setSending(true);
    try {
      const body = { to: to.trim(), subject, message, email };
      const res = await postJSON("http://localhost:5000/api/outlook/send", body);
      setResults({ type: "single", data: res });
      alert("Email sent successfully!");
    } catch (err) {
      setError(err.body?.error || "Failed to send email. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const enqueueBulk = async () => {
    setError(""); setResults(null);
    const list = [
      ...recipientsText.split(",").map(s => s.trim()).filter(Boolean),
      ...csvPreview.filter(r => !recipientsText.includes(r))
    ];

    if (list.length === 0) return alert("Please add at least one recipient.");

    const invalid = list.find(r => !validateEmail(r));
    if (invalid) return alert(`Invalid email address: ${invalid}`);

    setSending(true);
    try {
      const body = { recipients: list, subject, message, email };
      const res = await postJSON("http://localhost:5000/api/outlook/enqueue-bulk", body);

      const count = res?.queued ?? list.length;
      setQueuedCount(count);
      setResults({ type: "bulk", data: res });
      alert(`${count} email(s) successfully queued!`);
    } catch (err) {
      setError(err.body?.error || "Failed to queue emails.");
    } finally {
      setSending(false);
    }
  };

  const sendBulkDirect = async () => {
    if (!window.confirm("This sends all emails immediately and may trigger rate limits. Continue?")) return;

    setError(""); setResults(null);
    const list = [
      ...recipientsText.split(",").map(s => s.trim()).filter(Boolean),
      ...csvPreview.filter(r => !recipientsText.includes(r))
    ];

    if (list.length === 0) return alert("No recipients found.");
    const invalid = list.find(r => !validateEmail(r));
    if (invalid) return alert(`Invalid email: ${invalid}`);

    setSending(true);
    try {
      const body = { recipients: list, subject, message, email };
      const res = await postJSON("http://localhost:5000/api/outlook/send-multiple", body);
      setResults({ type: "bulk-direct", data: res });
      alert("Direct bulk send completed.");
    } catch (err) {
      setError(err.body?.error || "Direct send failed.");
    } finally {
      setSending(false);
    }
  };

  const onCsv = (ev) => {
    const file = ev.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const emails = lines.map(line => {
        const cells = line.split(",");
        return cells[0]?.trim();
      }).filter(Boolean).filter(validateEmail);

      setCsvPreview(emails);
      setRecipientsText(emails.join(", "));
      alert(`${emails.length} valid emails loaded from CSV.`);
    };
    reader.readAsText(file);
  };

  const totalRecipients = [
    ...new Set([
      ...recipientsText.split(",").map(s => s.trim()).filter(Boolean),
      ...csvPreview
    ])
  ].filter(validateEmail);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6 text-white">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-3">
                  <Mail className="w-9 h-9" />
                  Outlook Email Sender
                </h1>
                <p className="mt-2 text-indigo-100">Professional email delivery with rate-limit protection</p>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">Connected Account</p>
                <p className="text-lg font-semibold truncate max-w-xs">{email}</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            {/* Top Actions */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex gap-4">
                <button
                  onClick={sendSingle}
                  disabled={sending || !subject || !message}
                  className="flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <Send className="w-5 h-5" />
                  Send Single Email
                </button>

                <button
                  onClick={() => {
                    if (window.confirm("Clear subject and message?")) {
                      setSubject("");
                      setMessage("");
                    }
                  }}
                  className="px-5 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition"
                >
                  Clear Form
                </button>
              </div>

              <div className="flex gap-4 items-center">
                <a
                  href="/outlook-dashboard/queue"
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  <Clock className="w-5 h-5" />
                  View Queue
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 text-red-600 hover:text-red-700 font-medium"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
              {/* Left: Compose */}
              <div className="space-y-6">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <Mail className="w-4 h-4" /> Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter email subject..."
                    className="w-full px-4 py-3 border border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <FileSpreadsheet className="w-4 h-4" />
                    Message Body
                  </label>
                  <textarea
                    rows={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your professional email content here..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
                  />
                </div>
              </div>

              {/* Right: Recipients */}
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                      <Users className="w-6 h-6 text-indigo-600" />
                      Recipients ({totalRecipients.length})
                    </h3>
                    <label className="cursor-pointer">
                      <input type="file" accept=".csv" onChange={onCsv} className="hidden" />
                      <span className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition">
                        <Upload className="w-4 h-4" />
                        Upload CSV
                      </span>
                    </label>
                  </div>

                  <textarea
                    rows={8}
                    value={recipientsText}
                    onChange={(e) => setRecipientsText(e.target.value)}
                    placeholder="john@example.com, jane@company.org, ..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm transition resize-none"
                  />

                  {csvPreview.length > 0 && (
                    <div className="mt-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl">
                      <p className="text-sm font-medium text-emerald-800 mb-2">CSV Preview ({csvPreview.length} loaded)</p>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {csvPreview.slice(0, 20).map((r, i) => (
                          <RecipientRow key={i} r={r} i={i} />
                        ))}
                        {csvPreview.length > 20 && (
                          <p className="text-center text-sm text-gray-600 py-2">
                            ... and {csvPreview.length - 20} more
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bulk Actions */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={enqueueBulk}
                    disabled={sending || totalRecipients.length === 0 || !subject || !message}
                    className="flex-1 min-w-fit flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-lg"
                  >
                    {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    {sending ? "Queuing..." : "Send Bulk (Safe Queue)"}
                  </button>

                  <button
                    onClick={sendBulkDirect}
                    disabled={sending || totalRecipients.length === 0}
                    className="px-6 py-4 border-2 border-orange-500 text-orange-600 font-semibold rounded-xl hover:bg-orange-50 transition"
                  >
                    Send Now (Direct)
                  </button>

                  <button
                    onClick={() => {
                      setRecipientsText("");
                      setCsvPreview([]);
                      setQueuedCount(null);
                      setResults(null);
                    }}
                    className="px-6 py-4 border border-gray-300 rounded-xl hover:bg-gray-50 transition flex items-center gap-2"
                  >
                    <Trash2 className="w-5 h-5" />
                    Clear List
                  </button>
                </div>
              </div>
            </div>

            {/* Status Messages */}
            {error && (
              <div className="mt-8 p-5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-red-800 font-medium">{error}</div>
              </div>
            )}

            {queuedCount !== null && queuedCount > 0 && (
              <div className="mt-6 p-5 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
                <div>
                  <p className="font-semibold text-green-800">
                    {queuedCount} email(s) successfully queued!
                  </p>
                  <p className="text-sm text-green-700 mt-1">
                    Our system will safely send up to 5 emails per day to avoid throttling.
                  </p>
                </div>
              </div>
            )}

            {/* Debug Results (can be hidden in prod) */}
            {results && process.env.NODE_ENV === "development" && (
              <details className="mt-8">
                <summary className="cursor-pointer text-sm font-medium text-gray-600">View raw API response</summary>
                <pre className="mt-3 p-4 p-4 bg-gray-900 text-gray-100 rounded-xl text-xs overflow-auto">
                  {JSON.stringify(results, null, 2)}
                </pre>
              </details>
            )}
          </div>

          {/* Footer Tip */}
          <div className="bg-gray-50 border-t border-gray-200 px-8 py-5">
            <p className="text-sm text-gray-600 text-center">
              For large campaigns, always use <strong>"Send Bulk (Safe Queue)"</strong> — 
              it respects Microsoft’s sending limits and protects your account reputation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}