import { prisma } from "@/lib/prisma";
import UserListClient from "./UserListClient";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  const formattedUsers = users.map((user: any) => ({
    id: user.id,
    name: user.name || "Unknown",
    email: user.email || "",
    phone: user.phone || "N/A",
    role: user.role || "Customer",
    status: user.status || "Active",
    displayId: user.id ? user.id.slice(-8).toUpperCase() : "N/A",
    joined: user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-CA") : "N/A",
  }));

  return <UserListClient initialUsers={formattedUsers} />;
}