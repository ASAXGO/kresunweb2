import { createClient } from "@/lib/supabase/server";
import BankSearchFilter from "@/components/bank/search-filter";
import BankTable from "@/components/bank/bank-table";
import type { Bank } from "@/lib/types/bank";

const PAGE_SIZE = 10;

export default async function BankPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const search = typeof params.search === "string" ? params.search : "";

  const supabase = await createClient();

  let query = supabase
    .from("banks")
    .select("id, name, code, created_at", { count: "exact" })
    .order("name", { ascending: true });

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,code.ilike.%${search}%`
    );
  }

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  query = query.range(from, to);

  const { data, count } = await query;

  const banks: Bank[] = (data as unknown as Bank[]) ?? [];
  const totalCount = count ?? 0;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Bank</h1>
        <p className="mt-1 text-sm text-gray-500">
          Daftar semua bank yang terdaftar
        </p>
      </div>

      <div className="mb-4">
        <BankSearchFilter search={search} />
      </div>

      <BankTable
        banks={banks}
        totalCount={totalCount}
        page={page}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
