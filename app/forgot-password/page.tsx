import { KeyRound } from "lucide-react";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import ForgotPasswordForm from "./ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 pt-32 md:pt-20 font-sans">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          
          {/* Header Section */}
          <div className="p-8 text-center bg-slate-50/50 border-b border-slate-100">
            <div className="w-16 h-16 bg-[#003e86] text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md">
              <KeyRound size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Forgot Password?</h1>
            <p className="text-sm text-slate-500 mt-2">
              Enter your email or phone number to receive a reset link or OTP via email.
            </p>
          </div>
  
          <ForgotPasswordForm />
        </div>
      </main>
      <Footer />
    </>
  );
}