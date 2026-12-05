# Idea Mart — Full-Stack Next.js E-Commerce Platform
### Modern • Scalable • SEO-Optimized • POS Integrated

A premium, production-ready e-commerce solution built with the latest **Next.js 16** (App Router), **Prisma**, and **MySQL**. This platform features a high-performance storefront, a comprehensive admin dashboard, and a professional-grade Point of Sale (POS) system for in-store sales management.

---

## 🚀 Key Features

### 🛒 High-Performance Storefront
* **Dynamic Product Routing:** SEO-optimized pages with dynamic metadata for better search engine ranking.
* **Advanced Variant Selection:** Intuitive UI for selecting product colors and sizes with real-time stock feedback.
* **Persistent Shopping Cart:** Efficient cart management that stays synced across sessions.
* **Seamless Guest Checkout:** Optimized flow for users to complete orders without mandatory registration.

### 💼 Powerful Admin Dashboard
* **Inventory Control:** Complete management for categories, subcategories, and complex product structures.
* **Dual-Level Stock Sync:** Automatic inventory deduction at both the **Product** (master total) and **Variant** (specific size/color) levels to prevent overselling.
* **Order Management:** Real-time tracking of order statuses from `PENDING` to `PROCESSING` and `DELIVERED`.
* **Dynamic Store Settings:** Manage branding, currency symbols, and global SEO tags directly from the UI.

### 🖥️ Professional POS System (Terminal)
* **Lightning-Fast Search:** Quick product lookup via name, slug, or barcode scanning support.
* **In-Store Checkout:** Integrated guest checkout flow for physical store transactions.
* **Thermal Invoice Printing:** Professional receipt generation optimized for 80mm thermal printers with custom CSS.
* **Atomic Transactions:** Powered by Prisma `$transaction` to ensure data integrity during high-speed sales.

---

## 🛠️ Tech Stack

* **Framework:** [Next.js 16](https://nextjs.org/) (App Router & Proxy/Middleware)
* **Language:** TypeScript
* **Database:** MySQL (Relational)
* **ORM:** [Prisma](https://www.prisma.io/)
* **Styling:** Tailwind CSS (Mobile-responsive & Modern)
* **Icons:** Lucide React
* **Deployment:** Vercel Optimized

---

## 📦 Pre-Loaded Demo Data & Credentials

This repository works out-of-the-box in **both** full MySQL mode and database-less Vercel demo mode:
* **100 Real-Image Products** across **15 Categories & Subcategories** (with variants & stock)
* **8 Hero Slider Banners** & **Flash Deals** countdown section
* **3 Published Blog Posts** (`/blog`) & **Payment Methods** (Cash on Delivery, bKash, Nagad)
* **Full MySQL ZIP Package:** Download the standalone MySQL-ready ZIP from [Releases (v1.0.0)](https://github.com/mujahidul80/idea-mart-nodejs/releases/tag/v1.0.0)

### 🔐 Demo Admin Login (`/login` → `/admin/dashboard`)
* **Email:** `admin@gmail.com`
* **Password:** `admin`

---

## 📦 Getting Started

### Prerequisites
* Node.js 18+ 
* MySQL Database (XAMPP, Laragon, or Cloud — *optional for Demo Mode*)

### Installation

1.  **Clone the repository (or download the [v1.0.0 ZIP](https://github.com/mujahidul80/idea-mart-nodejs/releases/tag/v1.0.0)):**
    ```bash
    git clone https://github.com/mujahidul80/idea-mart-nodejs.git
    cd idea-mart-nodejs
    ```

2.  **Install dependencies:**
    ```bash
    npm install --legacy-peer-deps
    ```

3.  **Configure Environment Variables (Optional for Demo Mode):**
    Create a `.env` file in the root directory for full MySQL persistence:
    ```env
    DATABASE_URL="mysql://username:password@localhost:3306/your_db_name"
    NEXTAUTH_SECRET="your_secret_key"
    NEXTAUTH_URL="http://localhost:3000"
    NEXT_PUBLIC_APP_URL="http://localhost:3000"
    ```
    *(If `DATABASE_URL` is omitted, the app automatically runs in JSON Demo Mode using `lib/demo-data.json`.)*

4.  **Sync Database Schema (when using MySQL):**
    ```bash
    npx prisma generate
    npx prisma db push
    ```

5.  **Run the server:**
    ```bash
    npm run dev
    # or for production:
    npm run build
    npm run start
    ```

---

## 📁 Database Architecture

The core logic handles complex relational data (`lib/prisma.ts` automatically switches between **MySQL via Prisma** and **JSON Demo Mode** via `lib/demo-prisma.ts`):
* **Product:** Master record containing global stock, SEO tags, and base pricing.
* **Variant:** Specific SKU records for Color/Size combinations with independent inventory.
* **Order/OrderItem:** Relational tracking of sales linked directly to specific variants.
* **StoreSettings:** Global configuration model for branding, shipping charges, and store-wide rules.

---

## 🚢 Deployment (Vercel)

### Option A: Zero-Database Demo Deploy (Instant)
1. Connect `mujahidul80/idea-mart-nodejs` to **Vercel**.
2. Add `NEXTAUTH_SECRET` (any random string) in Environment Variables.
3. Click **Deploy** — `vercel.json` handles `npm install --legacy-peer-deps` and runs `prisma generate && next build` automatically.

### Option B: Full Production MySQL Deploy
1. Create a cloud MySQL database (TiDB Cloud, Aiven, Railway, or AWS RDS) and run `npx prisma db push`.
2. Add `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `NEXT_PUBLIC_APP_URL` in Vercel Environment Variables.
3. Redeploy to switch automatically to full MySQL persistence.

---

## 📜 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Developed By

**Md Mujahidul Islam** — *Packaging Designer • Graphic Designer • Creative Web & Game Developer*

---

### 🛠️ CONTACT ME:
* 🌐 **Portfolio / Blog:** [mujahidulib.blogspot.com](https://mujahidulib.blogspot.com)
* 🎨 **Behance:** [behance.net/mujahidulib](https://www.behance.net/mujahidulib)
* 📧 **Email:** [mdmujahidul31@gmail.com](mailto:mdmujahidul31@gmail.com)
* 📞 **WhatsApp:** [+8801571432927](https://wa.me/8801571432927)
* ✈️ **Telegram:** [@failuretm](https://t.me/failuretm)

**Note:** This platform was built to bridge the gap between online digital storefronts and physical retail management through a unified real-time database.
