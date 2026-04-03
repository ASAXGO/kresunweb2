"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const CONFIG = {
  team_leader: {
    approveRpc: "team_leader_approve_closed_proof",
    rejectRpc: "team_leader_reject_closed_proof",
    approveMsg:
      'Apakah Anda yakin ingin menyetujui bukti closing nasabah ini? Status akan berubah menjadi "Menunggu Approval Admin".',
    approveParam: "approver_id",
    rejectParam: "rejector_id",
  },
  admin: {
    approveRpc: "admin_approve_closed_proof",
    rejectRpc: "admin_reject_closed_proof",
    approveMsg:
      'Apakah Anda yakin ingin menyetujui bukti closing nasabah ini? Status akan berubah menjadi "Selesai".',
    approveParam: "approver_id",
    rejectParam: "rejector_id",
  },
} as const;

export default function ClosedProofActions({
  customerId,
  userId,
  mode,
}: {
  customerId: string;
  userId: string;
  mode: "team_leader" | "admin";
}) {
  const router = useRouter();
  const [showApprove, setShowApprove] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cfg = CONFIG[mode];

  async function handleApprove() {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error: rpcError } = await supabase.rpc(cfg.approveRpc, {
      customer_id: customerId,
      [cfg.approveParam]: userId,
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
    const { error: rpcError } = await supabase.rpc(cfg.rejectRpc, {
      customer_id: customerId,
      [cfg.rejectParam]: userId,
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

  return (
    <>
      <div className="flex gap-3">
        <button
          onClick={() => setShowApprove(true)}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
        >
          Approve
        </button>
        <button
          onClick={() => setShowReject(true)}
          className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
        >
          Reject
        </button>
      </div>

      {/* Approve confirmation dialog */}
      {showApprove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">
              Konfirmasi Approval
            </h3>
            <p className="mt-2 text-sm text-gray-500">{cfg.approveMsg}</p>
            {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowApprove(false);
                  setError("");
                }}
                disabled={loading}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleApprove}
                disabled={loading}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:opacity-50"
              >
                {loading ? "Memproses..." : "Ya, Approve"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject confirmation dialog */}
      {showReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">
              Konfirmasi Penolakan
            </h3>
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
                onClick={() => {
                  setShowReject(false);
                  setRejectReason("");
                  setError("");
                }}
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
