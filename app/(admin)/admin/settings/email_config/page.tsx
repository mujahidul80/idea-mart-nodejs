"use client";

import { useState, useEffect } from "react";
import { Mail, Save, Loader2, Server, Key, FileText, Info, AtSign, CheckCircle, AlertCircle, X, MessageSquare, Smartphone } from "lucide-react";

export default function EmailSettings() {
  const [settings, setSettings] = useState({
    emailEnabled: false,
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPass: "",
    emailFrom: "",
    orderConfirmationTemplate: "",
    orderPlacedTemplate: "",
    orderShippedTemplate: "",
    orderDeliveredTemplate: "",
    orderCancelledTemplate: "",
    otpEmailTemplate: "",
    smsEnabled: false,
    smsApiUrl: "",
    smsApiKey: "",
    smsSenderId: "",
    orderConfirmationSmsTemplate: "",
    otpSmsTemplate: "",
  });
  const [activeTab, setActiveTab] = useState<"email" | "sms">("email");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{message: string, type: "success" | "error"} | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data) setSettings((prev) => ({ ...prev, ...data }));
      })
      .catch((err) => console.error("Error fetching settings:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setSettings((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify(settings),
      });
      
      const data = await res.json();
      if (res.ok) {
        showToast("Email settings updated successfully!", "success");
      } else {
        showToast(data.error || "Failed to save settings.", "error");
      }
    } catch (error) {
      showToast("An error occurred while saving.", "error");
    } finally { 
      setIsSaving(false); 
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <form onSubmit={handleSave} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 sm:px-8 py-6 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Mail size={22} className="text-blue-600" /> Notifications Configuration
            </h2>
            <p className="text-sm text-slate-500 mt-1">Configure your automated Email and SMS settings.</p>
          </div>
          <button type="submit" disabled={isSaving} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70">
            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} 
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-6 sm:px-8 pt-2 gap-6 bg-slate-50/50">
          <button
            type="button"
            onClick={() => setActiveTab("email")}
            className={`pb-3 font-semibold text-sm transition-colors relative flex items-center gap-2 ${activeTab === "email" ? "text-blue-600" : "text-slate-500 hover:text-slate-700"}`}
          >
            <Mail size={18} /> Email Settings
            {activeTab === "email" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full" />}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("sms")}
            className={`pb-3 font-semibold text-sm transition-colors relative flex items-center gap-2 ${activeTab === "sms" ? "text-blue-600" : "text-slate-500 hover:text-slate-700"}`}
          >
            <MessageSquare size={18} /> SMS Settings
            {activeTab === "sms" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full" />}
          </button>
        </div>

        {activeTab === "email" && (
          <div className="p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in duration-300">
            {/* Left Column: SMTP Settings */}
            <div className="xl:col-span-4 space-y-6">
              <div className="space-y-6 mb-6 pb-6 border-b border-slate-100">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" name="emailEnabled" checked={!!settings.emailEnabled} onChange={handleChange} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  <span className="ml-3 text-sm font-bold text-slate-700">Enable Email Sending</span>
                </label>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <Server size={18} className="text-slate-400" />
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">SMTP Server</h3>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">SMTP Host</label>
                <input type="text" name="smtpHost" value={settings.smtpHost || ""} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" placeholder="smtp.gmail.com" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">SMTP Port</label>
                <input type="text" name="smtpPort" value={settings.smtpPort || ""} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" placeholder="e.g. 465 or 587" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">SMTP Username</label>
                <input type="text" name="smtpUser" value={settings.smtpUser || ""} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" placeholder="your-email@example.com" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">SMTP Password (App Password)</label>
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="password" name="smtpPass" value={settings.smtpPass || ""} onChange={handleChange} className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" placeholder="********" />
                </div>
              </div>
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  <AtSign size={14} /> Sender Identity (From)
                </label>
                <input type="text" name="emailFrom" value={settings.emailFrom || ""} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" placeholder="MyStore <noreply@mystore.com>" />
              </div>
            </div>
  
            {/* Right Column: Templates */}
            <div className="xl:col-span-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-slate-400" />
                  <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Email Templates</h3>
                </div>
                
                {/* Shortcodes Guide */}
                <div className="bg-blue-50 text-blue-700 px-4 py-2.5 rounded-xl text-xs font-medium border border-blue-100 flex items-center gap-2">
                  <Info size={16} className="text-blue-500 flex-shrink-0" />
                  <span>Use variables: <code className="font-bold bg-white px-1.5 py-0.5 rounded text-blue-800">{"{{customer_name}}"}</code> <code className="font-bold bg-white px-1.5 py-0.5 rounded text-blue-800">{"{{order_id}}"}</code> <code className="font-bold bg-white px-1.5 py-0.5 rounded text-blue-800">{"{{total_amount}}"}</code> <code className="font-bold bg-white px-1.5 py-0.5 rounded text-blue-800">{"{{otp_code}}"}</code></span>
                </div>
              </div>
  
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">1. Order Placed</label>
                  <textarea name="orderPlacedTemplate" value={settings.orderPlacedTemplate || settings.orderConfirmationTemplate || ""} onChange={handleChange} rows={5} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none text-sm" placeholder="Hello {{customer_name}}, your order {{order_id}} has been placed..."></textarea>
                </div>
  
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">2. Order Processing/Shipped</label>
                  <textarea name="orderShippedTemplate" value={settings.orderShippedTemplate || ""} onChange={handleChange} rows={5} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none text-sm" placeholder="Good news! Your order {{order_id}} is now being processed/shipped..."></textarea>
                </div>
  
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">3. Order Delivered</label>
                  <textarea name="orderDeliveredTemplate" value={settings.orderDeliveredTemplate || ""} onChange={handleChange} rows={5} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none text-sm" placeholder="Your order {{order_id}} has been successfully delivered!"></textarea>
                </div>
  
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">4. Order Cancelled</label>
                  <textarea name="orderCancelledTemplate" value={settings.orderCancelledTemplate || ""} onChange={handleChange} rows={5} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none text-sm" placeholder="We regret to inform you that your order {{order_id}} was cancelled."></textarea>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">5. OTP Verification (Email)</label>
                  <textarea name="otpEmailTemplate" value={settings.otpEmailTemplate || ""} onChange={handleChange} rows={5} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none text-sm" placeholder="Your OTP code is: {{otp_code}}. It will expire in 5 minutes."></textarea>
                </div>
              </div>
              <p className="text-xs text-slate-400 font-medium text-right mt-2">HTML tags like &lt;br&gt;, &lt;strong&gt;, &lt;b&gt; are allowed in templates.</p>
            </div>
          </div>
        )}

        {activeTab === "sms" && (
          <div className="p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in duration-300">
            {/* Left Column: SMS Settings */}
            <div className="xl:col-span-4 space-y-6">
              <div className="space-y-6 mb-6 pb-6 border-b border-slate-100">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" name="smsEnabled" checked={!!settings.smsEnabled} onChange={handleChange} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  <span className="ml-3 text-sm font-bold text-slate-700">Enable SMS Sending</span>
                </label>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <Smartphone size={18} className="text-slate-400" />
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">SMS Gateway</h3>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">SMS API URL</label>
                <input type="url" name="smsApiUrl" value={settings.smsApiUrl || ""} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" placeholder="https://api.sms-gateway.com/send" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">API Key / Token</label>
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="password" name="smsApiKey" value={settings.smsApiKey || ""} onChange={handleChange} className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" placeholder="********" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sender ID</label>
                <input type="text" name="smsSenderId" value={settings.smsSenderId || ""} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" placeholder="e.g. NEXTECOMMERCE" />
              </div>
            </div>

            {/* Right Column: SMS Templates */}
            <div className="xl:col-span-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-slate-400" />
                  <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">SMS Templates</h3>
                </div>
                
                <div className="bg-blue-50 text-blue-700 px-4 py-2.5 rounded-xl text-xs font-medium border border-blue-100 flex items-center gap-2">
                  <Info size={16} className="text-blue-500 flex-shrink-0" />
                  <span>Variables: <code className="font-bold bg-white px-1.5 py-0.5 rounded text-blue-800">{"{{customer_name}}"}</code> <code className="font-bold bg-white px-1.5 py-0.5 rounded text-blue-800">{"{{order_id}}"}</code> <code className="font-bold bg-white px-1.5 py-0.5 rounded text-blue-800">{"{{total_amount}}"}</code> <code className="font-bold bg-white px-1.5 py-0.5 rounded text-blue-800">{"{{otp_code}}"}</code></span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Order Confirmation SMS</label>
                  <textarea name="orderConfirmationSmsTemplate" value={settings.orderConfirmationSmsTemplate || ""} onChange={handleChange} rows={5} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none text-sm" placeholder="Hello {{customer_name}}, your order {{order_id}} has been confirmed."></textarea>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">OTP Verification SMS</label>
                  <textarea name="otpSmsTemplate" value={settings.otpSmsTemplate || ""} onChange={handleChange} rows={5} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none text-sm" placeholder="Your NextEcommerce OTP is: {{otp_code}}. Do not share it with anyone."></textarea>
                </div>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Toast Notification Popup */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-lg text-white transition-all duration-300 animate-in slide-in-from-bottom-5 fade-in ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
          {toast.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span className="font-medium text-sm">{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-4 hover:opacity-75 transition-opacity" type="button">
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
