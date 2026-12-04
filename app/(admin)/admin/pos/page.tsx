import { getCachedPosProducts } from "@/lib/store-data";
import PosClient from "./PosClient"; // Adjust path if needed

export default async function PosPage() {
  // Fetch products with their variants from the database
  const products = await getCachedPosProducts();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Point of Sale</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Manage in-store purchases and checkout customers.
          </p>
        </div>
      </div>
      
      {/* Pass an empty array as fallback if products is null */}
      <PosClient products={products || []} />
    </div>
  );
}