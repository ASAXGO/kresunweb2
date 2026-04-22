import type { Region } from "@/lib/types/region";

export default function RegionTable({
  regions,
  search,
}: {
  regions: Region[];
  search: string;
}) {
  if (regions.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
        <p className="text-sm text-gray-500">Tidak ada data wilayah</p>
      </div>
    );
  }

  const searchLower = search.toLowerCase();

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Wilayah
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Jumlah Area
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Area
            </th>
          </tr>
        </thead>
        <tbody>
          {regions.map((region) => (
            <tr key={region.id} className="border-b border-gray-100">
              <td className="px-4 py-3.5 text-sm font-medium text-gray-900">
                {region.name || "-"}
              </td>
              <td className="px-4 py-3.5 text-sm text-gray-500">
                {region.areas.length}
              </td>
              <td className="px-4 py-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {region.areas.length > 0 ? (
                    region.areas.map((area) => {
                      const isMatch =
                        searchLower &&
                        area.name?.toLowerCase().includes(searchLower);
                      return (
                        <span
                          key={area.id}
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs ${
                            isMatch
                              ? "bg-[#EEF0FF] font-medium text-primary"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {area.name}
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-sm text-gray-400">-</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
