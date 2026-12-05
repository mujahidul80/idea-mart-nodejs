import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";
import { 
  Plus, Edit, Trash2, FileText, Eye, 
  Calendar, Tag, Layers, ArrowUpRight, Search
} from "lucide-react";

export default async function AdminBlogs() {
  const blogs = await prisma.blog.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="max-w-7xl mx-auto pb-24 px-4 sm:px-6">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-16 py-12 border-b border-slate-100">
        <div className="text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
             <div className="bg-slate-900 p-2 rounded-xl text-white">
                <Layers size={20} />
             </div>
             <span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">Content Studio</span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter uppercase italic text-slate-900">
            Journal
          </h1>
          <p className="text-sm font-bold text-slate-400 mt-2">
            Currently managing <span className="text-slate-900">{blogs.length}</span> publications & drafts
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Link 
            href="/admin/blogs/new" 
            className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-bold text-sm uppercase tracking-widest flex items-center gap-3 hover:bg-black transition-all shadow-2xl shadow-slate-200 active:scale-95"
          >
            <Plus size={20} /> Write New Post
          </Link>
        </div>
      </div>

      {/* Stats Quick View (Optional) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Posts</p>
             <p className="text-2xl font-black italic">{blogs.length}</p>
          </div>
          <div className="bg-green-50 p-6 rounded-[2rem] border border-green-100">
             <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1">Published</p>
             <p className="text-2xl font-black italic text-green-700">{blogs.filter(b => b.status === "PUBLISHED").length}</p>
          </div>
      </div>

      {/* Blogs List */}
      <div className="grid grid-cols-1 gap-6">
        {blogs.length === 0 ? (
          <div className="py-32 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
            <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
               <FileText size={32} className="text-slate-200" />
            </div>
            <p className="text-sm font-black uppercase text-slate-400 tracking-[0.2em]">Your journal is empty</p>
            <Link href="/admin/blogs/new" className="bg-slate-900 text-white px-6 py-3 rounded-xl text-xs font-bold mt-6 inline-block hover:bg-black transition-all">Start your first post</Link>
          </div>
        ) : (
          blogs.map((blog) => {
            const formattedDate = new Intl.DateTimeFormat('en-US', {
              month: 'short', day: 'numeric', year: 'numeric'
            }).format(new Date(blog.createdAt));

            return (
              <div 
                key={blog.id} 
                className="group bg-white border border-slate-100 p-6 rounded-[2.5rem] hover:shadow-2xl hover:shadow-slate-100 transition-all duration-500 flex flex-col lg:flex-row items-center gap-8"
              >
                {/* Thumbnail with Overlay */}
                <div className="relative w-full lg:w-48 h-32 bg-slate-100 rounded-[1.5rem] overflow-hidden flex-shrink-0 group-hover:rotate-1 transition-transform">
                  {blog.imageUrl ? (
                    <img src={blog.imageUrl} className="w-full h-full object-cover" alt={blog.title} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ImageIcon size={32}/>
                    </div>
                  )}
                  <div className={`absolute top-3 left-3 px-3 py-1 text-[8px] font-black uppercase tracking-widest rounded-full shadow-sm ${
                    blog.status === "PUBLISHED" ? "bg-white text-green-600" : "bg-white text-orange-600"
                  }`}>
                    {blog.status}
                  </div>
                </div>

                {/* Content Area */}
                <div className="flex-grow text-center lg:text-left space-y-3">
                  <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-2">
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-lg">
                      <Tag size={12} /> {blog.category?.name || "Uncategorized"}
                    </span>
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <Calendar size={12} /> {formattedDate}
                    </span>
                  </div>
                  
                  <h3 className="text-2xl font-black uppercase tracking-tighter leading-tight group-hover:text-blue-600 transition-colors">
                    {blog.title}
                  </h3>
                </div>

                {/* Action Hub */}
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-3xl">
                  <Link 
                    href={`/admin/blogs/${blog.id}/edit`} 
                    className="w-12 h-12 flex items-center justify-center bg-white text-slate-400 rounded-2xl hover:bg-slate-900 hover:text-white transition-all shadow-sm active:scale-90"
                    title="Edit Post"
                  >
                    <Edit size={18} />
                  </Link>
                  <Link 
                    href={`/blog/${blog.slug}`} 
                    target="_blank"
                    className="w-12 h-12 flex items-center justify-center bg-white text-slate-400 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-90"
                    title="View Post"
                  >
                    <Eye size={18} />
                  </Link>
                  <button 
                    className="w-12 h-12 flex items-center justify-center bg-white text-slate-400 rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm active:scale-90"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// Helper icon to match user code
function ImageIcon({ size }: { size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
  );
}