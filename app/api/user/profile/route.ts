import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs"; // Switched to bcryptjs for Turbopack compatibility

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { name, currentPassword, newPassword } = body;
    const userId = session.user.id;

    // If no fields are provided
    if (!name && !currentPassword && !newPassword) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const updateData: any = {};
    if (name) updateData.name = name;

    // Updating Password
    if (currentPassword && newPassword) {
      const user = await prisma.user.findUnique({ 
        where: { id: userId } 
      });

      if (!user || !user.password) {
        return new NextResponse("User record or password not found", { status: 404 });
      }

      // Verify the existing password
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return new NextResponse("Current password is incorrect", { status: 400 });
      }

      // Hash the new password (bcryptjs usage is identical to bcrypt)
      const salt = await bcrypt.genSalt(10);
      const hashedNewPassword = await bcrypt.hash(newPassword, salt);

      updateData.password = hashedNewPassword;
    } else if (currentPassword || newPassword) {
      return new NextResponse("Both current password and new password are required", { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return NextResponse.json({
      message: "Profile updated successfully",
      user: { name: updatedUser.name }
    });

  } catch (error: any) {
    console.error("PROFILE_PATCH_ERROR:", error);
    return new NextResponse(error.message || "Internal Server Error", { status: 500 });
  }
}