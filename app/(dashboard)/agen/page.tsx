import { createClient } from "@/lib/supabase/server";
import AgenSearchFilter from "@/components/agen/search-filter";
import AgenTable from "@/components/agen/agen-table";
import type { UserListItem, UserRole } from "@/lib/types/user";
import { ALL_ROLES } from "@/lib/types/user";

const PAGE_SIZE = 10;

export default async function AgenPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const search = typeof params.search === "string" ? params.search : "";
  const roleFilter = typeof params.role === "string" ? params.role : "";

  const supabase = await createClient();

  let query = supabase
    .from("users")
    .select(
      `id, name, email, role, created_at, team_leader_id,
       regions(name),
       areas(name),
       banks(name)`,
      { count: "exact" }
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (search) {
    query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
  }

  if (roleFilter && ALL_ROLES.includes(roleFilter as UserRole)) {
    query = query.eq("role", roleFilter);
  }

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  query = query.range(from, to);

  const { data, count } = await query;

  // Resolve team_leader names via a second query
  const rawUsers = (data ?? []) as unknown as (Omit<UserListItem, "team_leader_id"> & {
    team_leader_id: string | null;
  })[];

  const leaderIds = [
    ...new Set(
      rawUsers.map((u) => u.team_leader_id).filter((id): id is string => !!id)
    ),
  ];

  const leaderMap = new Map<string, string>();
  if (leaderIds.length > 0) {
    const { data: leaders } = await supabase
      .from("users")
      .select("id, name")
      .in("id", leaderIds);
    for (const l of leaders ?? []) {
      if (l.name) leaderMap.set(l.id, l.name);
    }
  }

  const users: UserListItem[] = rawUsers.map((u) => ({
    ...u,
    team_leader_id: u.team_leader_id
      ? { name: leaderMap.get(u.team_leader_id) ?? "-" }
      : null,
  }));

  const totalCount = count ?? 0;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Agen</h1>
        <p className="mt-1 text-sm text-gray-500">
          Daftar semua agen yang terdaftar
        </p>
      </div>

      <div className="mb-4">
        <AgenSearchFilter search={search} role={roleFilter} />
      </div>

      <AgenTable
        users={users}
        totalCount={totalCount}
        page={page}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
