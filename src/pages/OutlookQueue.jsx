// src/pages/OutlookQueue.jsx
import React, { useEffect, useState } from "react";
import { getJSON } from "../api";
import {
  Mail,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  ArrowLeft,
  Loader2,
} from "lucide-react";

export default function OutlookQueue() {
  const [email, setEmail] = useState(localStorage.getItem("outlookEmail") || "");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQueue = async () => {
    // if (ing) return;
    setRefreshing(true);
    try {
      const json = await getJSON(
        `http://localhost:5000/api/outlook/queue?email=${encodeURIComponent(email)}`
      );
      setItems(json.data || []);
    } catch (err) {
      console.error("Failed to fetch queue:", err);
      alert("Could not load queue. Please try again.");
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!email) {
      window.location.href = "/outlook-login";
    } else {
      fetchQueue();
    }
  }, [email]);

  const getStatusIconAndColor = (status) => {
    switch (status) {
      case "SENT":
        return { icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50", border: "border-green-200" };
      case "FAILED":
        return { icon: XCircle, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" };
      case "PENDING":
      default:
        return { icon: Clock, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" };
    }
  };

  const stats = {
    total: items.length,
    pending: items.filter((i) => i.status === "PENDING").length,
    sent: items.filter((i) => i.status === "SENT").length,
    failed: items.filter((i) => i.status === "FAILED").length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-8 text-white">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <Mail className="w-9 h-9" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">Email Queue Status</h1>
                  <p className="text-indigo-100 mt-1">Monitor your scheduled and sent emails</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">Account</p>
                <p className="text-xl font-semibold truncate max-w-xs">{email}</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
                <p className="text-sm text-gray-600">Total Emails</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.total}</p>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-xl border border-amber-200">
                <p className="text-sm text-amber-700">Pending</p>
                <p className="text-3xl font-bold text-amber-800 mt-2">{stats.pending}</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-6 rounded-xl border border-green-200">
                <p className="text-sm text-green-700">Sent</p>
                <p className="text-3xl font-bold text-green-800 mt-2">{stats.sent}</p>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-pink-100 p-6 rounded-xl border border-red-200">
                <p className="text-sm text-red-700">Failed</p>
                <p className="text-3xl font-bold text-red-800 mt-2">{stats.failed}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center mb-6">
              <button
                onClick={() => (window.location.href = "/outlook-dashboard")}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Dashboard
              </button>

              <button
                onClick={fetchQueue}
                disabled={refreshing}
                className="flex items-center gap-3 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-70 transition shadow-lg"
              >
                {refreshing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <RefreshCw className="w-5 h-5" />
                )}
                {refreshing ? "Refreshing..." : "Refresh Queue"}
              </button>
            </div>

            {/* Queue Table */}
            {loading ? (
              <div className="text-center py-20">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-600">Loading your email queue...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
                <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-xl font-medium text-gray-700">Your queue is empty</p>
                <p className="text-gray-500 mt-2">
                  Emails you queue from the dashboard will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Recipient
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Retries
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Next Attempt
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Created
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {items.map((row, i) => {
                      const { icon: StatusIcon, color, bg, border } = getStatusIconAndColor(row.status);
                      return (
                        <tr key={i} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-5 text-sm font-medium text-gray-900">
                            {row.recipient}
                          </td>
                          <td className="px-6 py-5 text-sm text-gray-700 max-w-xs truncate">
                            {row.subject || "(No subject)"}
                          </td>
                          <td className="px-6 py-5 text-center">
                            <span
                              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${bg} ${border} ${color}`}
                            >
                              <StatusIcon className="w-4 h-4" />
                              {row.status}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-center text-sm text-gray-600">
                            {row.retry_count || 0}
                          </td>
                          <td className="px-6 py-5 text-sm text-gray-600">
                            {row.next_retry_at ? (
                              <span className="text-indigo-600 font-medium">
                                {new Date(row.next_retry_at).toLocaleString()}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-6 py-5 text-sm text-gray-500">
                            {new Date(row.created_at).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer Tip */}
            <div className="mt-10 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
              <p className="text-sm text-center text-blue-800 font-medium">
                The system automatically sends up to <strong>5 emails per day</strong> to protect your Microsoft account from being flagged.
                <br />
                Failed emails are retried with exponential backoff.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}