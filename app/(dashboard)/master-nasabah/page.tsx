import { createClient } from "@/lib/supabase/server";
import MasterSearchFilter from "@/components/master-nasabah/search-filter";
import MasterCustomerTable from "@/components/master-nasabah/master-customer-table";
import type {
  MasterCustomer,
  MasterCustomerStatus,
} from "@/lib/types/master-customer";
import { ALL_MASTER_STATUSES } from "@/lib/types/master-customer";

const PAGE_SIZE = 10;

export default async function MasterNasabahPage({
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
    .from("master_customers")
    .select(
      "id, name, phone_number, bank_name, master_customer_status, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,phone_number.ilike.%${search}%`
    );
  }

  if (
    statusFilter &&
    ALL_MASTER_STATUSES.includes(statusFilter as MasterCustomerStatus)
  ) {
    query = query.eq("master_customer_status", statusFilter);
  }

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  query = query.range(from, to);

  const { data, count } = await query;

  const customers: MasterCustomer[] =
    (data as unknown as MasterCustomer[]) ?? [];
  const totalCount = count ?? 0;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Master Nasabah</h1>
        <p className="mt-1 text-sm text-gray-500">
          Daftar semua master nasabah yang terdaftar
        </p>
      </div>

      <div className="mb-4">
        <MasterSearchFilter search={search} status={statusFilter} />
      </div>

      <MasterCustomerTable
        customers={customers}
        totalCount={totalCount}
        page={page}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
