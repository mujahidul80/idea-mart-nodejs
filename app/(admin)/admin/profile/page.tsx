import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // আপনার প্রজেক্টের authOptions-এর সঠিক পাথ দিন যদি ভিন্ন হয়
import { PrismaClient } from "@prisma/client";
import { redirect } from "next/navigation";
import ProfileForm from "./ProfileForm";

const prisma = new PrismaClient(); // আপনার যদি lib/prisma.ts থাকে, তবে সেটি ইমপোর্ট করতে পারেন

export default async function AdminProfilePage() {
  const session = await getServerSession(authOptions);

  // সেশন না থাকলে লগইন পেজে পাঠিয়ে দিন
  if (!session || !session.user?.email) {
    redirect("/login");
  }

  // ইমেইল দিয়ে ডাটাবেস থেকে অ্যাডমিনের সম্পূর্ণ তথ্য (id, phone সহ) ফেচ করা
  const adminUser = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!adminUser) {
    return <div className="p-10 text-red-500 font-bold">Admin details not found.</div>;
  }

  // Client Component ফর্মে ডেটা পাস করা হচ্ছে
  return <ProfileForm user={adminUser} />;
}