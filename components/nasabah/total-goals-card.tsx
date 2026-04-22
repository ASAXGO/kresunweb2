"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
}

function parseRupiah(raw: string): number {
  return Number(raw.replace(/\D/g, "")) || 0;
}

export default function TotalGoalsCard({
  customerId,
  initialValue,
  canEdit,
}: {
  customerId: string;
  initialValue: number | null;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [inputRaw, setInputRaw] = useState(
    initialValue != null ? String(initialValue) : ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const displayValue =
    initialValue != null ? formatRupiah(initialValue) : "-";

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, "");
    setInputRaw(digits);
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    const supabase = createClient();
    const numericValue = parseRupiah(inputRaw);
    const { error: dbError } = await supabase
      .from("customers")
      .update({ total_goals: numericValue })
      .eq("id", customerId);
    if (dbError) {
      setError(dbError.message);
      setSaving(false);
      return;
    }
    setEditing(false);
    setSaving(false);
    router.refresh();
  }

  function handleCancel() {
    setInputRaw(initialValue != null ? String(initialValue) : "");
    setEditing(false);
    setError("");
  }

  return (
    <section className="rounded-xl border border-black bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Total Goals
        </h2>
        {canEdit && !editing && (
          <button
            onClick={() => setEditing(true)}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Edit
          </button>
        )}
      </div>

      {editing ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-500">Rp</span>
            <input
              type="text"
              inputMode="numeric"
              value={
                inputRaw
                  ? Number(inputRaw).toLocaleString("id-ID")
                  : ""
              }
              onChange={handleInputChange}
              placeholder="0"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-[#4448D0] disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
            <button
              onClick={handleCancel}
              disabled={saving}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Batal
            </button>
          </div>
        </div>
      ) : (
        <p className="text-2xl font-bold text-gray-900">{displayValue}</p>
      )}
    </section>
  );
}
