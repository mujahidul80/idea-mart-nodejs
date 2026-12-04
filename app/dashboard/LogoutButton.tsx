"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button 
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="flex items-center gap-3 w-full p-3 hover:bg-red-50 text-red-600 rounded-xl transition-all font-medium text-sm group"
    >
      <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
      Sign Out
    </button>
  );
}