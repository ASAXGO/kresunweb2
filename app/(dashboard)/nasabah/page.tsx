import { createClient } from "@/lib/supabase/server";
import SearchFilter from "@/components/nasabah/search-filter";
import CustomerTable from "@/components/nasabah/customer-table";
import type { Customer, SubmitStatus } from "@/lib/types/customer";
import { ALL_STATUSES } from "@/lib/types/customer";

const PAGE_SIZE = 10;

export default async function NasabahPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const search = typeof params.search === "string" ? params.search : "";
  const statusFilter = typeof params.status === "string" ? params.status : "";

  const supabase = await createClient();

  let query = supabase
    .from("customers")
    .select("id, name, phone_number, submit_status, created_at, banks(name)", {
      count: "exact",
    })
    .order("created_at", { ascending: false });

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,phone_number.ilike.%${search}%`
    );
  }

  if (statusFilter && ALL_STATUSES.includes(statusFilter as SubmitStatus)) {
    query = query.eq("submit_status", statusFilter);
  }

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  query = query.range(from, to);

  const { data, count } = await query;

  const customers: Customer[] = (data as unknown as Customer[]) ?? [];
  const totalCount = count ?? 0;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Nasabah</h1>
        <p className="mt-1 text-sm text-gray-500">
          Daftar semua nasabah yang terdaftar
        </p>
      </div>

      <div className="mb-4">
        <SearchFilter search={search} status={statusFilter} />
      </div>

      <CustomerTable
        customers={customers}
        totalCount={totalCount}
        page={page}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
