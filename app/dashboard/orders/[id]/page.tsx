import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";
import OrderDetailsClient from "./OrderDetailsClient";

export default async function UserOrderDetailsPage({ params }: { params: any }) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    redirect("/login");
  }

  // Next.js 15+ এর জন্য params কে await করে নিতে হবে
  const resolvedParams = await params;
  const shortId = resolvedParams.id.toLowerCase();

  let dbUser = null;
  if (session.user.email) {
    dbUser = await prisma.user.findUnique({ where: { email: session.user.email } });
  }
  let userId = dbUser?.id || (session.user as any).id;

  const order = await prisma.order.findFirst({
    where: { 
      id: { endsWith: shortId },
      userId: userId
    },
    include: {
      items: {
        include: { variant: { include: { product: true } } }
      }
    }
  });

  if (!order) {
    redirect("/dashboard");
  }

  return (
    <>
      <Header />
      <div className="bg-slate-50 min-h-screen pb-20 pt-32 font-sans">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
          <OrderDetailsClient order={order} />
        </div>
      </div>
      <Footer />
    </>
  );
}
