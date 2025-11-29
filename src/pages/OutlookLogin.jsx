// src/pages/OutlookLogin.jsx
import React from "react";
import { Mail, Shield, ArrowRight } from "lucide-react";

export default function OutlookLogin() {
  const handleLogin = () => {
    window.location.href = "http://localhost:5000/api/outlook/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-10 py-12 text-center text-white">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
              <Mail className="w-12 h-12" />
            </div>
            <h1 className="text-4xl font-bold mb-3">Welcome Back</h1>
            <p className="text-indigo-100 text-lg">Sign in to continue sending emails</p>
          </div>

          {/* Card Body */}
          <div className="px-10 py-12">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">
                Secure Outlook Integration
              </h2>
              <p className="text-gray-600 leading-relaxed">
                Connect your Microsoft 365 or Outlook.com account using OAuth 2.0.
                We never store your password — only secure access tokens.
              </p>
            </div>

            {/* Trust Indicators */}
            <div className="space-y-4 mb-10">
              <div className="flex items-center gap-4 text-sm text-gray-700">
                <Shield className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>End-to-end encrypted connection</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-700">
                <Shield className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>No password storage • Revocable anytime</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-700">
                <Shield className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>Rate-limited sending to protect your account</span>
              </div>
            </div>

            {/* Login Button */}
            <button
              onClick={handleLogin}
              className="w-full group relative bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-lg py-5 px-8 rounded-2xl shadow-lg transform transition-all duration-200 hover:scale-105 hover:shadow-2xl flex items-center justify-center gap-3"
            >
              <svg className="w-7 h-7" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M23 0H1C.4 0 0 .4 0 1v22c0 .6.4 1 1 1h22c.6 0 1-.4 1-1V1c0-.6-.4-1-1-1zM8.5 18.5H5V10h3.5v8.5zm-1.8-10.3c-1.1 0-2-.9-2-2.1 0-1.2.9-2.1 2-2.1 1.1 0 2 .9 2 2.1 0 1.2-.9 2.1-2 2.1zm12.8 10.3h-3.5v-4.6c0-1.1-.9-2-2-2s-2 .9-2 2v4.6h-3.5V10h3.3v1.2c.5-.8 1.5 1.8 1.5 2.7 0 1.8-1.3 2.5-3.2 2.5-4.9V10h3.7v8.5z"
                />
              </svg>
              Continue with Microsoft
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
            </button>

            {/* Footer Note */}
            <p className="text-center text-xs text-gray-500 mt-8 leading-relaxed">
              By signing in, you agree to our{" "}
              <a href="#" className="text-indigo-600 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-indigo-600 hover:underline">
                Privacy Policy
              </a>
              .<br />
              You'll be redirected back here after authentication.
            </p>
          </div>
        </div>
        {/* End of Main Card */}
      </div>

      {/* Decorative Background Orbs */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-700" />
      </div>
    </div>
  );
}