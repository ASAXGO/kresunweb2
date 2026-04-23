"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "komentar_file";
const MAX_FILE_MB = 10;

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
}

export default function AdminClosingActions({
  customerId,
  userId,
  initialTotalGoals,
  initialKomentar,
  initialFilePath,
  signedFileUrl,
  canApprove,
}: {
  customerId: string;
  userId: string;
  initialTotalGoals: number | null;
  initialKomentar: string | null;
  initialFilePath: string | null;
  signedFileUrl: string | null;
  canApprove: boolean;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [goalsRaw, setGoalsRaw] = useState(
    initialTotalGoals != null ? String(initialTotalGoals) : ""
  );
  const [komentar, setKomentar] = useState(initialKomentar ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [showApprove, setShowApprove] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const goalsNumber = Number(goalsRaw) || 0;

  function handleGoalsInput(e: React.ChangeEvent<HTMLInputElement>) {
    setGoalsRaw(e.target.value.replace(/\D/g, ""));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (file && file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`Ukuran file maksimal ${MAX_FILE_MB}MB`);
      return;
    }
    setError("");
    setSelectedFile(file);
  }

  async function saveInputsAndApprove() {
    setLoading(true);
    setError("");
    const supabase = createClient();

    let fileUrl: string | null = initialFilePath;
    if (selectedFile) {
      const ext = selectedFile.name.split(".").pop();
      const path = `${userId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, selectedFile, { upsert: false });
      if (uploadError) {
        setError(uploadError.message);
        setLoading(false);
        return;
      }
      fileUrl = path;
    }

    const { error: dbError } = await supabase.rpc("save_customer_admin_notes", {
      p_customer_id: customerId,
      p_total_goals: goalsNumber || null,
      p_komentar: komentar.trim() || null,
      p_komentar_file_url: fileUrl,
    });

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
      return;
    }

    const { error: rpcError } = await supabase.rpc("admin_approve_closed_proof", {
      customer_id: customerId,
      approver_id: userId,
    });
    if (rpcError) {
      setError(rpcError.message);
      setLoading(false);
      return;
    }

    setShowApprove(false);
    router.refresh();
  }

  async function handleReject() {
    if (!rejectReason.trim()) {
      setError("Alasan penolakan wajib diisi");
      return;
    }
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error: rpcError } = await supabase.rpc("admin_reject_closed_proof", {
      customer_id: customerId,
      rejector_id: userId,
      reason: rejectReason.trim(),
    });
    if (rpcError) {
      setError(rpcError.message);
      setLoading(false);
      return;
    }
    setShowReject(false);
    router.refresh();
  }

  const existingFileName = initialFilePath?.split("/").pop() ?? null;

  return (
    <>
      {/* Total Goals Card */}
      <section className="rounded-xl border border-black bg-white p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Total Goals
        </h2>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-500">Rp</span>
            <input
              type="text"
              inputMode="numeric"
              value={goalsRaw ? Number(goalsRaw).toLocaleString("id-ID") : ""}
              onChange={handleGoalsInput}
              placeholder="0"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          {goalsNumber > 0 && (
            <p className="text-2xl font-bold text-gray-900">
              {formatRupiah(goalsNumber)}
            </p>
          )}
        </div>
      </section>

      {/* Komentar Card */}
      <section className="rounded-xl border border-black bg-white p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Komentar
        </h2>
        <div className="flex flex-col gap-4">
          <textarea
            value={komentar}
            onChange={(e) => setKomentar(e.target.value)}
            placeholder="Tulis komentar..."
            rows={4}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />

          {signedFileUrl && existingFileName && !selectedFile && (
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-700">
                  {existingFileName}
                </p>
                <a
                  href={signedFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline"
                >
                  Buka file
                </a>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              {selectedFile ? "Ganti File" : "Lampirkan File"}
            </button>
            {selectedFile && (
              <span className="truncate text-sm text-gray-500">{selectedFile.name}</span>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
      </section>

      {/* Approve / Reject buttons */}
      {canApprove && (
        <div className="flex justify-end gap-3">
          <button
            onClick={() => { setError(""); setShowReject(true); }}
            className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
          >
            Reject
          </button>
          <button
            onClick={() => { setError(""); setShowApprove(true); }}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
          >
            Approve
          </button>
        </div>
      )}

      {/* Approve dialog */}
      {showApprove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">Konfirmasi Approval</h3>
            <p className="mt-2 text-sm text-gray-500">
              Total Goals dan Komentar akan disimpan bersamaan dengan approval ini. Status akan berubah menjadi &ldquo;Selesai&rdquo;.
            </p>
            {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => { setShowApprove(false); setError(""); }}
                disabled={loading}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={saveInputsAndApprove}
                disabled={loading}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:opacity-50"
              >
                {loading ? "Memproses..." : "Ya, Approve"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject dialog */}
      {showReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">Konfirmasi Penolakan</h3>
            <p className="mt-2 text-sm text-gray-500">
              Masukkan alasan penolakan bukti closing nasabah ini.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Alasan penolakan..."
              rows={3}
              className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
            {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => { setShowReject(false); setRejectReason(""); setError(""); }}
                disabled={loading}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleReject}
                disabled={loading}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {loading ? "Memproses..." : "Ya, Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
