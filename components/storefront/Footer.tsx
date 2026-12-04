import Link from "next/link";
import { getCachedSettings } from "@/lib/store-data";
import { Mail, Phone, Heart } from "lucide-react";

export default async function Footer() {
  const settings = await getCachedSettings();

  const email = settings?.supportEmail || "support@ideamart.com";
  const phone = settings?.supportPhone || "+880 1234 567890";
  const copyright = settings?.copyrightText || "Idea Mart";
  const text1 = settings?.footerText1 || "Locally Crafted in Bangladesh.";
  const text2 = settings?.footerText2 || "Made with ♥ in Dhaka";
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-[#c2c6d4] pt-16 pb-8 mt-12 font-sans">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
        {/* Brand Info */}
          <div className="space-y-4">
            <h3 className="text-2xl font-black text-[#003e86] tracking-tight uppercase">
              {settings?.storeName || "Idea Mart"}
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              Your premium destination for high-quality products. We are dedicated to providing the best shopping experience for our customers.
            </p>
            <div className="space-y-2 pt-2">
              <a href={`mailto:${email}`} className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-[#003e86] transition-colors w-fit">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-[#003e86]">
                  <Mail size={14} />
                </div>
                {email}
              </a>
              <a href={`tel:${phone}`} className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-[#003e86] transition-colors w-fit">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-[#003e86]">
                  <Phone size={14} />
                </div>
                {phone}
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-base font-bold text-[#191c1d] mb-5 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-3">
              <li><Link href="/products" className="text-sm text-slate-500 hover:text-[#003e86] hover:translate-x-1 transition-all inline-block font-medium">All Products</Link></li>
              <li><Link href="/flash-deals" className="text-sm text-slate-500 hover:text-[#003e86] hover:translate-x-1 transition-all inline-block font-medium">Flash Deals</Link></li>
              <li><Link href="/about" className="text-sm text-slate-500 hover:text-[#003e86] hover:translate-x-1 transition-all inline-block font-medium">About Us</Link></li>
              <li><Link href="/contact" className="text-sm text-slate-500 hover:text-[#003e86] hover:translate-x-1 transition-all inline-block font-medium">Contact Support</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="text-base font-bold text-[#191c1d] mb-5 uppercase tracking-wider">Legal</h4>
            <ul className="space-y-3">
              <li><Link href="/privacy-policy" className="text-sm text-slate-500 hover:text-[#003e86] hover:translate-x-1 transition-all inline-block font-medium">Privacy Policy</Link></li>
              <li><Link href="/terms-of-service" className="text-sm text-slate-500 hover:text-[#003e86] hover:translate-x-1 transition-all inline-block font-medium">Terms of Service</Link></li>
              <li><Link href="/return-policy" className="text-sm text-slate-500 hover:text-[#003e86] hover:translate-x-1 transition-all inline-block font-medium">Return & Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Footer Section */}
        <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <p className="text-sm font-medium text-slate-600">
            &copy; {currentYear} {copyright}. {text1}
          </p>
          <div className="text-sm font-bold text-slate-600 flex items-center justify-center gap-1.5 bg-slate-50 px-5 py-2.5 rounded-full border border-slate-200 shadow-sm">
            {text2.includes("♥") ? (
              <>
                {text2.split("♥")[0]}
                <Heart size={14} className="fill-red-500 text-red-500 animate-pulse" />
                {text2.split("♥")[1]}
              </>
            ) : (
              text2
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}