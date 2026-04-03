import { createClient } from "@/lib/supabase/server";
import WilayahSearchFilter from "@/components/wilayah/search-filter";
import RegionTable from "@/components/wilayah/region-table";
import type { Region } from "@/lib/types/region";

export default async function WilayahPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search : "";

  const supabase = await createClient();

  let regions: Region[];

  if (search) {
    // Search both region names and area names, then merge results
    const [regionMatch, areaMatch] = await Promise.all([
      supabase
        .from("regions")
        .select("id, name, created_at, areas(id, name)")
        .ilike("name", `%${search}%`)
        .order("name", { ascending: true }),
      supabase
        .from("areas")
        .select("id, name, regions!inner(id, name, created_at)")
        .ilike("name", `%${search}%`),
    ]);

    // Start with regions matched by name
    const regionMap = new Map<string, Region>();
    for (const r of (regionMatch.data ?? []) as unknown as Region[]) {
      regionMap.set(r.id, r);
    }

    // Add regions matched via area search (with full area list)
    const areaResults = (areaMatch.data ?? []) as unknown as {
      id: string;
      name: string;
      regions: { id: string; name: string; created_at: string };
    }[];
    const missingRegionIds = new Set<string>();
    for (const a of areaResults) {
      if (!regionMap.has(a.regions.id)) {
        missingRegionIds.add(a.regions.id);
      }
    }

    if (missingRegionIds.size > 0) {
      const { data: fullRegions } = await supabase
        .from("regions")
        .select("id, name, created_at, areas(id, name)")
        .in("id", [...missingRegionIds]);
      for (const r of (fullRegions ?? []) as unknown as Region[]) {
        regionMap.set(r.id, r);
      }
    }

    regions = [...regionMap.values()].sort((a, b) =>
      (a.name ?? "").localeCompare(b.name ?? "")
    );
  } else {
    const { data } = await supabase
      .from("regions")
      .select("id, name, created_at, areas(id, name)")
      .order("name", { ascending: true });

    regions = (data as unknown as Region[]) ?? [];
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Wilayah</h1>
        <p className="mt-1 text-sm text-gray-500">
          Daftar semua wilayah dan area yang terdaftar
        </p>
      </div>

      <div className="mb-4">
        <WilayahSearchFilter search={search} />
      </div>

      <RegionTable regions={regions} search={search} />
    </div>
  );
}
