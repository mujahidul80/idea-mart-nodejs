"use client";

import { useState } from "react";
import { ArrowLeft, Send, Loader2, User } from "lucide-react";
import Link from "next/link";

export default function ForgotPasswordForm() {
  const [identifier, setIdentifier] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      // TODO: Replace with your actual API call
      // Example:
      // const response = await fetch("/api/forgot-password", {
      //   method: "POST",
      //   body: JSON.stringify({ identifier }) // send email or phone
      // });
      
      setTimeout(() => setStatus("success"), 1500);
    } catch (err) {
      setStatus("error");
      setErrorMsg("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="p-8">
      {status === "error" && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100 mb-6 text-center">
          {errorMsg}
        </div>
      )}

      {status === "success" ? (
        <div className="bg-slate-50 p-8 rounded-2xl text-center border border-slate-100 animate-in fade-in zoom-in">
          <div className="bg-green-100 text-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Send size={28} />
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-2">Reset Link Sent!</h2>
          <p className="text-sm text-slate-500 font-medium">
            We've sent an OTP/Reset link to your registered email address. Please check your inbox.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Email or Phone Number
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <User size={18} />
              </div>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#003e86]/20 focus:border-[#003e86] transition-all"
                placeholder="Enter email or phone number"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-[#003e86] text-white py-3.5 rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-sm active:scale-[0.98] flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
          >
            {status === "loading" ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Sending...
              </>
            ) : (
              <>
                <Send size={18} /> Send Reset Link
              </>
            )}
          </button>
        </form>
      )}

      <div className="mt-8 text-center">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm text-slate-500 font-medium hover:text-[#003e86] transition-colors">
          <ArrowLeft size={16} /> Back to Login
        </Link>
      </div>
    </div>
  );
}
