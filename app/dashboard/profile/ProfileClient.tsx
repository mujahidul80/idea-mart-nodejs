"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { User, Lock, Loader2, Save, ChevronLeft, Phone, Mail } from "lucide-react";
import Link from "next/link";

export default function ProfileClient() {
  const { data: session, update, status: sessionStatus } = useSession();
  
  const [infoLoading, setInfoLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", msg: "" });

  const [name, setName] = useState("");

  useEffect(() => {
    if (session?.user?.name) {
      setName(session.user.name);
    }
  }, [session]);

  const handleUpdateInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setInfoLoading(true);
    setStatus({ type: "", msg: "" });

    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      body: JSON.stringify({ name }),
    });

    if (res.ok) {
      setStatus({ type: "success", msg: "Name updated successfully!" });
      await update({ name });
    } else {
      setStatus({ type: "error", msg: "Failed to update name." });
    }
    setInfoLoading(false);
  };

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    
    setPassLoading(true);
    setStatus({ type: "", msg: "" });

    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    if (res.ok) {
      setStatus({ type: "success", msg: "Password changed successfully!" });
      setCurrentPassword("");
      setNewPassword("");
    } else {
      const err = await res.text();
      setStatus({ type: "error", msg: err || "Password update failed." });
    }
    setPassLoading(false);
  };

  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-slate-500 animate-pulse bg-slate-50 pt-32">
        Loading Session...
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20 pt-32 md:pt-40 font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#003e86] transition-colors mb-6">
          <ChevronLeft size={16} /> Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Account Settings</h1>
          <p className="text-slate-500 mt-1">Personalize your identity & security</p>
        </div>

        {status.msg && (
          <div className={`p-4 rounded-xl mb-8 text-sm font-medium border flex items-center gap-3 animate-in fade-in zoom-in ${
            status.type === "error" ? "bg-red-50 border-red-100 text-red-700" : "bg-green-50 border-green-100 text-green-700"
          }`}>
            {status.msg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Personal Info Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 flex flex-col justify-between">
            <form onSubmit={handleUpdateInfo} className="space-y-6">
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-[#003e86]">
                  <User size={24} />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Personal Info</h2>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#003e86]/20 focus:border-[#003e86] transition-all"
                    placeholder="Your Name"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Phone Number</label>
                    <div className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 flex items-center gap-3 cursor-not-allowed">
                      <Phone size={16} className="text-slate-400 shrink-0" /> <span className="truncate">{(session?.user as any)?.phone || "Not Set"}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                    <div className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 flex items-center gap-3 cursor-not-allowed">
                      <Mail size={16} className="text-slate-400 shrink-0" /> <span className="truncate">{session?.user?.email || "Not Set"}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs font-medium text-slate-400 mt-2">Email and Phone cannot be changed for security.</p>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={infoLoading}
                  className="w-full bg-[#003e86] text-white py-3.5 rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-sm active:scale-[0.98] flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {infoLoading ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Save Changes</>}
                </button>
              </div>
            </form>
          </div>

          {/* Security Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 flex flex-col justify-between">
            <form onSubmit={handleUpdatePassword} className="space-y-6">
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
                <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600">
                  <Lock size={24} />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Security</h2>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Current Password</label>
                  <input 
                    type="password" 
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#003e86]/20 focus:border-[#003e86] transition-all"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">New Password</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#003e86]/20 focus:border-[#003e86] transition-all"
                    placeholder="Enter new password"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={passLoading}
                  className="w-full bg-[#003e86] text-white py-3.5 rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-sm active:scale-[0.98] flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {passLoading ? <Loader2 className="animate-spin" size={18} /> : <><Lock size={18} /> Update Password</>}
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
