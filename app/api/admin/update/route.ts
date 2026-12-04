import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import AdmZip from "adm-zip";

export async function POST(request: NextRequest) {
  try {
    // ১. সিকিউরিটি চেক: শুধুমাত্র অ্যাডমিনরা আপডেট করতে পারবে
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access! Admin only." }, { status: 401 });
    }

    // ২. আপলোড করা ডাটা রিসিভ করা
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No update file provided." }, { status: 400 });
    }

    if (!file.name.endsWith(".zip")) {
      return NextResponse.json({ error: "Invalid format. Only .zip files are allowed." }, { status: 400 });
    }

    // ৩. ফাইলটিকে বাফারে (Buffer) কনভার্ট করা
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // ৪. জিপ ফাইল আনজিপ করা (adm-zip ব্যবহার করে)
    const zip = new AdmZip(buffer);
    
    // প্রজেক্টের রুট ডিরেক্টরি (যেখানে app, components ফোল্ডার থাকে) বের করা
    const extractPath = process.cwd();
    
    // true = আগের ফাইল ওভাররাইট (overwrite) করবে
    zip.extractAllTo(extractPath, true);

    return NextResponse.json({ 
      message: "System updated successfully! If changes don't reflect, restart your Node/PM2 server." 
    }, { status: 200 });

  } catch (error: any) {
    console.error("System Update Error:", error);
    return NextResponse.json({ error: "Update failed: " + error.message }, { status: 500 });
  }
}
