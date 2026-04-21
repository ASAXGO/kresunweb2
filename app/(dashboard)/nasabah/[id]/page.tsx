import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import StatusBadge from "@/components/nasabah/status-badge";
import ClosedProofActions from "@/components/nasabah/closed-proof-actions";
import AdminClosingActions from "@/components/nasabah/admin-closing-actions";
import type { CustomerDetail } from "@/lib/types/customer";
import type { SupabaseClient } from "@supabase/supabase-js";

const SIGNED_URL_EXPIRY = 3600; // 1 hour

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function getSignedUrl(
  supabase: SupabaseClient,
  bucket: string,
  path: string | null
): Promise<string | null> {
  if (!path) return null;
  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, SIGNED_URL_EXPIRY);
  return data?.signedUrl ?? null;
}

function isPdf(path: string | null): boolean {
  return !!path && path.toLowerCase().endsWith(".pdf");
}

function DocumentPreview({
  url,
  path,
  label,
}: {
  url: string | null;
  path: string | null;
  label: string;
}) {
  if (!url) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50">
        <span className="text-xs text-gray-400">Belum diunggah</span>
      </div>
    );
  }

  if (isPdf(path)) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-40 flex-col items-center justify-center gap-2 rounded-lg border border-gray-200 bg-gray-50 transition hover:border-primary hover:bg-[#EEF0FF]"
      >
        <svg
          className="h-10 w-10 text-red-500"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z" />
          <path d="M8 12h1.5c.83 0 1.5.67 1.5 1.5S10.33 15 9.5 15H9v1.5H8V12zm1 2h.5a.5.5 0 000-1H9v1zm3-2h1.5c.83 0 1.5.67 1.5 1.5v1c0 .83-.67 1.5-1.5 1.5H12V12zm1 3h.5a.5.5 0 00.5-.5v-1a.5.5 0 00-.5-.5H13v2zm3-3h2v1h-1.5v.5H17v1h-1V12z" />
        </svg>
        <span className="text-xs font-medium text-gray-600">{label}</span>
        <span className="text-[10px] text-gray-400">Klik untuk membuka PDF</span>
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block overflow-hidden rounded-lg border border-gray-200 transition hover:border-primary"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={label}
        className="h-40 w-full object-cover transition group-hover:scale-105"
      />
    </a>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:gap-0">
      <dt className="w-full text-sm font-medium text-gray-500 sm:w-48 sm:shrink-0">
        {label}
      </dt>
      <dd className="text-sm text-gray-900">{value || "-"}</dd>
    </div>
  );
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  // Get logged-in user first
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  let userRole: string | undefined;
  let userId: string | undefined;
  if (authUser) {
    const { data: profile } = await supabase
      .from("users")
      .select("id, role")
      .eq("id", authUser.id)
      .single();
    userRole = profile?.role ?? undefined;
    userId = profile?.id ?? undefined;
  }

  const { data, error } = await supabase
    .from("customers")
    .select(
      `id, name, phone_number, submit_status, created_at,
       ktp_url, kk_url, sk_url, akte_url,
       simulation_url, simulation_info, review_info,
       additional_document_url,
       closed_proof_url, closed_proof_info, closed_proof_rejected_reason,
       total_goals, komentar, komentar_file_url,
       banks(name),
       master_customers(name),
       created_by_user:users!customers_created_by_fkey(name),
       closed_proof_team_leader:users!customers_closed_proof_team_leader_id_fkey(name),
       closed_proof_admin:users!customers_closed_proof_admin_id_fkey(name)`
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  const customer = data as unknown as CustomerDetail;
  const showTeamLeaderActions =
    userRole === "team_leader" &&
    customer.submit_status === "closed_proof_pending";
  const showAdminActions =
    userRole === "admin" &&
    customer.submit_status === "admin_final_proof_pending";



  // Generate signed URLs for all documents in parallel
  const [
    ktpSignedUrl,
    kkSignedUrl,
    skSignedUrl,
    akteSignedUrl,
    additionalDocSignedUrl,
    simulationSignedUrl,
    closedProofSignedUrl,
    komentarFileSignedUrl,
  ] = await Promise.all([
    getSignedUrl(supabase, "ktp", customer.ktp_url),
    getSignedUrl(supabase, "kk", customer.kk_url),
    getSignedUrl(supabase, "sk", customer.sk_url),
    getSignedUrl(supabase, "akte", customer.akte_url),
    getSignedUrl(supabase, "additional_document", customer.additional_document_url),
    getSignedUrl(supabase, "simulation", customer.simulation_url),
    getSignedUrl(supabase, "closed_proof", customer.closed_proof_url),
    getSignedUrl(supabase, "komentar_file", customer.komentar_file_url),
  ]);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/nasabah"
          className="mb-3 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Kembali ke daftar
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900">
            {customer.name || "Tanpa Nama"}
          </h1>
          <StatusBadge status={customer.submit_status} />
        </div>
      </div>

      <div className="grid gap-6">
        {/* Informasi Umum */}
        <section className="rounded-xl border border-black bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Informasi Umum
          </h2>
          <dl className="grid gap-3">
            <InfoRow label="Nama" value={customer.name} />
            <InfoRow label="No. Telepon" value={customer.phone_number} />
            <InfoRow label="Bank" value={customer.banks?.name} />
            <InfoRow
              label="Master Nasabah"
              value={customer.master_customers?.name}
            />
            <InfoRow
              label="Dibuat oleh"
              value={customer.created_by_user?.name}
            />
            <InfoRow
              label="Tanggal Dibuat"
              value={formatDate(customer.created_at)}
            />
          </dl>
        </section>

        {/* Dokumen */}
        <section className="rounded-xl border border-black bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Dokumen
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <div>
              <p className="mb-1.5 text-xs font-medium text-gray-500">KTP</p>
              <DocumentPreview url={ktpSignedUrl} path={customer.ktp_url} label="KTP" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-gray-500">Kartu Keluarga</p>
              <DocumentPreview url={kkSignedUrl} path={customer.kk_url} label="KK" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-gray-500">SK</p>
              <DocumentPreview url={skSignedUrl} path={customer.sk_url} label="SK" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-gray-500">Akte</p>
              <DocumentPreview url={akteSignedUrl} path={customer.akte_url} label="Akte" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-gray-500">Dokumen Tambahan</p>
              <DocumentPreview url={additionalDocSignedUrl} path={customer.additional_document_url} label="Dokumen Tambahan" />
            </div>
          </div>
        </section>

        {/* Simulasi & Review */}
        <section className="rounded-xl border border-black bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Simulasi & Review
          </h2>
          <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <p className="mb-1.5 text-xs font-medium text-gray-500">Simulasi</p>
              <DocumentPreview url={simulationSignedUrl} path={customer.simulation_url} label="Simulasi" />
            </div>
          </div>
          <dl className="grid gap-3">
            <InfoRow label="Info Simulasi" value={customer.simulation_info} />
            <InfoRow label="Info Review" value={customer.review_info} />
          </dl>
        </section>

        {/* Total Goals + Komentar + Approve/Reject (admin only) */}
        {userRole === "admin" && (
          <AdminClosingActions
            customerId={customer.id}
            userId={userId!}
            initialTotalGoals={customer.total_goals}
            initialKomentar={customer.komentar}
            initialFilePath={customer.komentar_file_url}
            signedFileUrl={komentarFileSignedUrl}
            canApprove={showAdminActions}
          />
        )}

        {/* Bukti Closing */}
        {(customer.closed_proof_url ||
          customer.closed_proof_info ||
          customer.closed_proof_rejected_reason ||
          customer.closed_proof_team_leader?.name ||
          customer.closed_proof_admin?.name ||
          showTeamLeaderActions) && (
          <section className="rounded-xl border border-black bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Bukti Closing
              </h2>
              {showTeamLeaderActions && (
                <ClosedProofActions
                  customerId={customer.id}
                  userId={userId!}
                  mode="team_leader"
                />
              )}
            </div>
            <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="mb-1.5 text-xs font-medium text-gray-500">Bukti</p>
                <DocumentPreview url={closedProofSignedUrl} path={customer.closed_proof_url} label="Bukti Closing" />
              </div>
            </div>
            <dl className="grid gap-3">
              <InfoRow label="Info" value={customer.closed_proof_info} />
              {customer.closed_proof_rejected_reason && (
                <InfoRow
                  label="Alasan Ditolak"
                  value={
                    <span className="text-red-500">
                      {customer.closed_proof_rejected_reason}
                    </span>
                  }
                />
              )}
              <InfoRow
                label="Team Leader"
                value={customer.closed_proof_team_leader?.name}
              />
              <InfoRow
                label="Admin"
                value={customer.closed_proof_admin?.name}
              />
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
