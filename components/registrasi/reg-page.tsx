"use client";

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Toast } from "@/components/ui/toast"
import { FormGroup } from "./FormGroup";
import { MultiCheckList } from "./MultiCheckList";
import { RoleTag } from "./RoleTag";
import { SectionTitle } from "./SectionTitle";
import { rolesData } from "@/lib/types/data";
import { inputCls, selectCls } from "./styles";
import { registerEmployee, updateEmployee } from "@/lib/types/regactions";
import type { Divisi, Role, Penempatan } from "@/lib/types/types";
import type { EmployeeInitialData } from "@/lib/types/regactions";


type UserRow = { id: string; name: string | null; role: string | null };

interface Props {
  regions: { id: string; name: string }[];
  areas: { id: string; name: string; region_id: string }[];
  banks: { id: string; name: string | null; code: string | null }[];
  teamLeaders: UserRow[];
  managerBisnis: UserRow[];
  sales: UserRow[];
  stafOps: UserRow[];
  managerOps: UserRow[];
  initialData: EmployeeInitialData | null;
  initialLedTeamLeaderIds?: string[];
  initialLedSalesIds?: string[];
  initialLedStafIds?: string[];
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RegistrasiKaryawan({
  regions,
  areas,
  banks,
  teamLeaders,
  managerBisnis,
  sales,
  stafOps,
  managerOps,
  initialData,
  initialLedTeamLeaderIds = [],
  initialLedSalesIds = [],
  initialLedStafIds = [],
}: Props) {
  const router = useRouter();

  // Data Diri
  const [ktp, setKtp] = useState(initialData?.ktp ?? "");
  const [nama, setNama] = useState(initialData?.name ?? "");
  const [alamat, setAlamat] = useState(initialData?.alamat ?? "");
  const [email, setEmail] = useState(initialData?.email ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Jabatan
  const [divisi, setDivisi] = useState<Divisi>((initialData?.divisi as Divisi) ?? "");
  const [role, setRole] = useState<Role>((initialData?.role as Role) ?? "");
  const [nik, setNik] = useState(initialData?.nik ?? "");

  // Bisnis dynamic fields
  const [selectedTL, setSelectedTL] = useState<string[]>(
    initialData?.role === "manager_bisnis" ? initialLedTeamLeaderIds : []
  );
  const [selectedSF, setSelectedSF] = useState<string[]>(
    initialData?.role === "team_leader" ? initialLedSalesIds : []
  );
  const [mgrAtasan, setMgrAtasan] = useState(
    initialData?.role === "team_leader" ? (initialData?.team_leader_id ?? "") : ""
  );
  const [tlAtasan, setTlAtasan] = useState(
    initialData?.role === "sales" || initialData?.role === "silent_force"
      ? (initialData?.team_leader_id ?? "")
      : ""
  );

  // Operasional dynamic fields
  const [selectedStaf, setSelectedStaf] = useState<string[]>(
    initialData?.role === "manager_operasional" ? initialLedStafIds : []
  );
  const [mgrOpsAtasan, setMgrOpsAtasan] = useState(
    ["hrd", "adm", "finance", "it", "legal"].includes(initialData?.role ?? "")
      ? (initialData?.team_leader_id ?? "")
      : ""
  );

  // Penempatan
  const [penempatan, setPenempatan] = useState<Penempatan>((initialData?.penempatan as Penempatan) ?? "");
  const [regionId, setRegionId] = useState(initialData?.region_id ?? "");
  const [areaId, setAreaId] = useState(initialData?.area_id ?? "");
  const [bank, setBank] = useState(initialData?.bank_id ?? "");
  const [bankArea, setBankArea] = useState(initialData?.bank_area ?? "");
  const [bankCabang, setBankCabang] = useState(initialData?.bank_cabang ?? "");
  const [noKK, setNoKK] = useState(initialData?.no_kk ?? "");

  // Branch banks (loaded dynamically based on areaId)
  const [branchBanks, setBranchBanks] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    if (!areaId) { setBranchBanks([]); return; }
    const supabase = createClient();
    supabase
      .from("branch_banks")
      .select("id, name, area_id")
      .eq("area_id", areaId)
      .order("name")
      .then(({ data, error }) => {
        console.log("[branch_banks] areaId:", areaId);
        console.log("[branch_banks] data:", data);
        console.log("[branch_banks] error:", error);
        setBranchBanks(data ?? []);
      });
  }, [areaId]);

  // Gaji
  const [gaji, setGaji] = useState(initialData?.gaji?.toString() ?? "");
  const [transport, setTransport] = useState(initialData?.transport?.toString() ?? "");
  const [fee, setFee] = useState(initialData?.fee?.toString() ?? "");

  // Referral
  const [namaReferral, setNamaReferral] = useState(initialData?.nama_referral ?? "");
  const [idReferral, setIdReferral] = useState(initialData?.id_referral ?? "");

  // Status
  const [statusKepegawaian, setStatusKepegawaian] = useState(initialData?.status_kepegawaian ?? "");
  const [namaPT, setNamaPT] = useState(initialData?.nama_pt ?? "");
  const [tanggalBergabung, setTanggalBergabung] = useState(initialData?.tanggal_bergabung ?? "");

  // Submit state
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Computed
  const showReferral = role === "sales" || role === "silent_force";
  const showSiteFields = penempatan === "site";
  const showNoKK = penempatan !== "";
  const filteredAreas = areas.filter((a) => a.region_id === regionId);

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleDivisi = (val: Divisi) => {
    setDivisi(val);
    setRole(""); setNik("");
    setSelectedTL([]); setSelectedSF([]);
    setMgrAtasan(""); setTlAtasan("");
    setSelectedStaf([]); setMgrOpsAtasan("");
  };

  const handleRole = (val: Role) => {
    setRole(val);
    setSelectedTL([]); setSelectedSF([]);
    setMgrAtasan(""); setTlAtasan("");
    setSelectedStaf([]); setMgrOpsAtasan("");
  };

  const handlePenempatan = (val: Penempatan) => {
    setPenempatan(val);
    setRegionId(""); setAreaId("");
    setBank(""); setBankArea(""); setBankCabang(""); setNoKK("");
  };

  const handleRegion = (val: string) => {
    setRegionId(val);
    setAreaId("");
  };

  const handleArea = (val: string) => {
    setAreaId(val);
    setBankCabang("");
  };

  const handleBankCabang = (val: string) => {
    setBankCabang(val);
  };

  const handleBank = (val: string) => {
    setBank(val);
    setBankCabang("");
  };

  const handleReset = () => {
    setKtp(""); setNama(""); setAlamat(""); setEmail(""); setPassword("");
    setDivisi(""); setRole(""); setNik("");
    setSelectedTL([]); setSelectedSF([]); setMgrAtasan(""); setTlAtasan("");
    setSelectedStaf([]); setMgrOpsAtasan("");
    setPenempatan(""); setRegionId(""); setAreaId("");
    setBank(""); setBankArea(""); setBankCabang(""); setNoKK("");
    setGaji(""); setTransport(""); setFee("");
    setNamaReferral(""); setIdReferral("");
    setStatusKepegawaian(""); setNamaPT(""); setTanggalBergabung("");
  };

  const handleSubmit = async () => {
    setLoading(true);
    setToast(null);

    let resolvedTeamLeaderId: string | null = null;
    if (role === "team_leader") resolvedTeamLeaderId = mgrAtasan || null;
    else if (role === "sales" || role === "silent_force") resolvedTeamLeaderId = tlAtasan || null;
    else if (["hrd", "adm", "finance", "it", "legal"].includes(role)) resolvedTeamLeaderId = mgrOpsAtasan || null;

    let subordinateIds: string[] = [];
    if (role === "manager_bisnis") subordinateIds = selectedTL;
    else if (role === "team_leader") subordinateIds = selectedSF;
    else if (role === "manager_operasional") subordinateIds = selectedStaf;

    const commonPayload = {
      ktp: ktp || null,
      nama,
      alamat: alamat || null,
      divisi: divisi || null,
      role,
      nik: nik || null,
      team_leader_id: resolvedTeamLeaderId,
      subordinate_ids: subordinateIds,
      penempatan: penempatan || null,
      region_id: regionId || null,
      area_id: areaId || null,
      bank_id: bank || null,
      bank_area: bankArea || null,
      bank_cabang: bankCabang || null,
      no_kk: noKK || null,
      gaji: gaji ? Number(gaji) : null,
      transport: transport ? Number(transport) : null,
      fee: fee ? Number(fee) : null,
      nama_referral: namaReferral || null,
      id_referral: idReferral || null,
      status_kepegawaian: statusKepegawaian || null,
      nama_pt: namaPT || null,
      tanggal_bergabung: tanggalBergabung || null,
    };

    const result = initialData
      ? await updateEmployee(initialData.id, { ...commonPayload, password: password || undefined })
      : await registerEmployee({ ...commonPayload, email, password });

    setLoading(false);

    if ("error" in result) {
      setToast({ message: result.error, type: "error" });
    } else {
      setToast({
        message: initialData ? "Data karyawan berhasil diperbarui!" : "Karyawan berhasil didaftarkan!",
        type: "success",
      });
      setTimeout(() => router.push("/agen"), 2000);
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
    {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    <div className="flex-1 flex flex-col overflow-auto">
      <header className="bg-white border-b border-gray-100 px-6 py-5">
        <h1 className="text-xl font-medium text-gray-800">Registrasi Karyawan Baru 👤</h1>
        <p className="text-sm text-gray-400 mt-0.5">Lengkapi data karyawan baru di bawah ini.</p>
      </header>

      <main className="p-6 flex-1">
        <div className="bg-white border border-gray-100 rounded-xl p-6">

          {/* ── DATA DIRI ── */}
          <SectionTitle>Data Diri</SectionTitle>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <FormGroup label="No KTP" required>
              <input
                className={inputCls}
                type="text"
                maxLength={16}
                placeholder="16 digit nomor KTP"
                value={ktp}
                onChange={(e) => setKtp(e.target.value)}
              />
            </FormGroup>
            <FormGroup label="Nama Lengkap" required>
              <input
                className={inputCls}
                type="text"
                placeholder="Nama sesuai KTP"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </FormGroup>
            <FormGroup label="Alamat" required className="col-span-2">
              <textarea
                className={inputCls}
                rows={2}
                placeholder="Alamat lengkap sesuai KTP"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
              />
            </FormGroup>
            <FormGroup label="Email" required>
              <input
                className={inputCls}
                type="email"
                placeholder="email@contoh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormGroup>
            <FormGroup label="Password Login" required={!initialData}>
              <div className="relative">
                <input
                  className={inputCls + " pr-24"}
                  type={showPassword ? "text" : "password"}
                  placeholder={initialData ? "Kosongkan jika tidak ingin mengubah" : "Buat password login"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? "Sembunyikan" : "Tampilkan"}
                </button>
              </div>
            </FormGroup>
          </div>

          {/* ── JABATAN ── */}
          <SectionTitle>Jabatan & Role</SectionTitle>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <FormGroup label="Divisi Jabatan" required>
              <select
                className={selectCls}
                value={divisi}
                onChange={(e) => handleDivisi(e.target.value as Divisi)}
              >
                <option value="">— Pilih divisi —</option>
                <option value="bod">BOD</option>
                <option value="bisnis">Business</option>
                <option value="operasional">Operasional</option>
              </select>
            </FormGroup>
            <FormGroup label="Role / Jabatan" required>
              <select
                className={selectCls}
                value={role}
                onChange={(e) => handleRole(e.target.value as Role)}
                disabled={!divisi}
              >
                <option value="">{divisi ? "— Pilih role —" : "— Pilih divisi dulu —"}</option>
                {divisi && rolesData[divisi]?.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </FormGroup>
          </div>

          {/* BOD */}
          {divisi === "bod" && (
            <div className="mb-5">
              <RoleTag label="BOD" color="amber" />
              <div className="grid grid-cols-2 gap-4">
                <FormGroup label="ID / NIK" optional>
                  <input
                    className={inputCls}
                    type="text"
                    placeholder="ID atau NIK karyawan"
                    value={nik}
                    onChange={(e) => setNik(e.target.value)}
                  />
                </FormGroup>
              </div>
            </div>
          )}

          {/* Business */}
          {divisi === "bisnis" && (
            <div className="mb-5">
              <RoleTag label="Business" color="indigo" />
              <div className="grid grid-cols-2 gap-4">
                <FormGroup label="ID / NIK" optional>
                  <input
                    className={inputCls}
                    type="text"
                    placeholder="ID atau NIK karyawan"
                    value={nik}
                    onChange={(e) => setNik(e.target.value)}
                  />
                </FormGroup>

                {role === "manager_bisnis" && (
                  <FormGroup label="Team Leader yang Dipimpin" required className="col-span-2">
                    <MultiCheckList
                      list={teamLeaders.map((tl) => ({ value: tl.id, label: tl.name ?? "" }))}
                      checked={selectedTL}
                      onChange={setSelectedTL}
                      placeholder="Cari nama team leader..."
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Centang semua team leader yang berada di bawah manager ini.
                    </p>
                  </FormGroup>
                )}

                {role === "team_leader" && (
                  <>
                    <FormGroup label="Manager Business Atasan">
                      <select
                        className={selectCls}
                        value={mgrAtasan}
                        onChange={(e) => setMgrAtasan(e.target.value)}
                      >
                        <option value="">— Pilih manager —</option>
                        {managerBisnis.map((m) => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    </FormGroup>
                    <FormGroup label="Sales Force yang Dipimpin" className="col-span-2">
                      <MultiCheckList
                        list={sales.map((sf) => ({ value: sf.id, label: sf.name ?? "" }))}
                        checked={selectedSF}
                        onChange={setSelectedSF}
                        placeholder="Cari nama sales force..."
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Centang semua sales force di bawah team leader ini.
                      </p>
                    </FormGroup>
                  </>
                )}

                {(role === "sales" || role === "silent_force") && (
                  <FormGroup label="Team Leader Atasan">
                    <select
                      className={selectCls}
                      value={tlAtasan}
                      onChange={(e) => setTlAtasan(e.target.value)}
                    >
                      <option value="">— Pilih team leader —</option>
                      {teamLeaders.map((tl) => (
                        <option key={tl.id} value={tl.id}>{tl.name}</option>
                      ))}
                    </select>
                  </FormGroup>
                )}
              </div>
            </div>
          )}

          {/* Operasional */}
          {divisi === "operasional" && (
            <div className="mb-5">
              <RoleTag label="Operasional" color="teal" />
              <div className="grid grid-cols-2 gap-4">
                <FormGroup label="ID / NIK" optional>
                  <input
                    className={inputCls}
                    type="text"
                    placeholder="ID atau NIK karyawan"
                    value={nik}
                    onChange={(e) => setNik(e.target.value)}
                  />
                </FormGroup>

                {role === "manager_operasional" && (
                  <FormGroup label="Staf Operasional yang Dipimpin" className="col-span-2">
                    <MultiCheckList
                      list={stafOps.map((s) => ({ value: s.id, label: s.name ?? "" }))}
                      checked={selectedStaf}
                      onChange={setSelectedStaf}
                      placeholder="Cari nama staf..."
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Centang semua staf di bawah manager operasional ini.
                    </p>
                  </FormGroup>
                )}

                {["hrd", "adm", "finance", "it", "legal"].includes(role) && (
                  <FormGroup label="Manager Operasional Atasan">
                    <select
                      className={selectCls}
                      value={mgrOpsAtasan}
                      onChange={(e) => setMgrOpsAtasan(e.target.value)}
                    >
                      <option value="">— Pilih manager —</option>
                      {managerOps.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </FormGroup>
                )}
              </div>
            </div>
          )}

          {/* ── PENEMPATAN ── */}
          <SectionTitle>Penempatan</SectionTitle>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <FormGroup label="Jenis Penempatan" required>
              <select
                className={selectCls}
                value={penempatan}
                onChange={(e) => handlePenempatan(e.target.value as Penempatan)}
              >
                <option value="">— Pilih penempatan —</option>
                <option value="ho">HO (Kantor Pusat)</option>
                <option value="site">Site</option>
              </select>
            </FormGroup>
            {showNoKK && (
              <FormGroup label="No KK">
                <input
                  className={inputCls}
                  type="text"
                  maxLength={16}
                  placeholder="Nomor Kartu Keluarga"
                  value={noKK}
                  onChange={(e) => setNoKK(e.target.value)}
                />
              </FormGroup>
            )}
          </div>

          {penempatan === "ho" && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <FormGroup label="Bank" required>
                <select
                  className={selectCls}
                  value={bank}
                  onChange={(e) => handleBank(e.target.value)}
                >
                  <option value="">— Pilih bank —</option>
                  {banks.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </FormGroup>
            </div>
          )}

          {showSiteFields && (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <FormGroup label="Provinsi / Region" required>
                  <select
                    className={selectCls}
                    value={regionId}
                    onChange={(e) => handleRegion(e.target.value)}
                  >
                    <option value="">— Pilih provinsi —</option>
                    {regions.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </FormGroup>
                <FormGroup label="Kabupaten / Kota" required>
                  <select
                    className={selectCls}
                    value={areaId}
                    onChange={(e) => handleArea(e.target.value)}
                    disabled={!regionId}
                  >
                    <option value="">
                      {regionId ? "— Pilih kabupaten/kota —" : "— Pilih provinsi dulu —"}
                    </option>
                    {filteredAreas.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </FormGroup>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <FormGroup label="Bank" required>
                  <select
                    className={selectCls}
                    value={bank}
                    onChange={(e) => handleBank(e.target.value)}
                  >
                    <option value="">— Pilih bank —</option>
                    {banks.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </FormGroup>
                <FormGroup label="Cabang Bank" required>
                  <select
                    className={selectCls}
                    value={bankCabang}
                    onChange={(e) => handleBankCabang(e.target.value)}
                    disabled={!areaId}
                  >
                    <option value="">
                      {areaId ? "— Pilih cabang —" : "— Pilih kabupaten dulu —"}
                    </option>
                    {branchBanks.map((k) => (
                      <option key={k.id} value={k.id}>{k.name}</option>
                    ))}
                  </select>
                </FormGroup>
              </div>
            </>
          )}

          {/* ── GAJI ── */}
          <SectionTitle>Gaji & Transport</SectionTitle>
          <div className="grid grid-cols-3 gap-4 mb-5">
            <FormGroup label="Gaji">
              <input
                className={inputCls}
                type="number"
                placeholder="Nominal gaji (Rp)"
                value={gaji}
                onChange={(e) => setGaji(e.target.value)}
              />
            </FormGroup>
            <FormGroup label="Transport">
              <input
                className={inputCls}
                type="number"
                placeholder="Nominal transport (Rp)"
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
              />
            </FormGroup>
            <FormGroup label="Fee">
              <input
                className={inputCls}
                type="number"
                placeholder="Nominal fee (Rp)"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
              />
            </FormGroup>
          </div>

          {/* ── REFERRAL ── */}
          {showReferral && (
            <>
              <SectionTitle>Referral</SectionTitle>
              <div className="grid grid-cols-2 gap-4 mb-5">
                <FormGroup label="ID Referral">
                  <select
                    className={selectCls}
                    value={idReferral}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      const selected = sales.find((s) => s.id === selectedId);
                      setIdReferral(selectedId);
                      setNamaReferral(selected?.name ?? "");
                    }}
                  >
                    <option value="">— Pilih sales —</option>
                    {sales.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </FormGroup>
              </div>
            </>
          )}

          {/* ── DATA STATUS ── */}
          <SectionTitle>Data Status & Perusahaan</SectionTitle>
          <div className="grid grid-cols-2 gap-4 mb-2">
            <FormGroup label="Status Kepegawaian" required>
              <select
                className={selectCls}
                value={statusKepegawaian}
                onChange={(e) => setStatusKepegawaian(e.target.value)}
              >
                <option value="">— Pilih status —</option>
                <option>PKWT</option>
                <option>Kontrak Mitra</option>
              </select>
            </FormGroup>
            <FormGroup label="Nama PT" required>
              <select
                className={selectCls}
                value={namaPT}
                onChange={(e) => setNamaPT(e.target.value)}
              >
                <option value="">— Pilih PT —</option>
                <option>SIL</option>
                <option>GCS</option>
                <option>MSI</option>
                <option>JOSO</option>
              </select>
            </FormGroup>
            <FormGroup label="Tanggal Bergabung" required>
              <input
                className={inputCls}
                type="date"
                value={tanggalBergabung}
                onChange={(e) => setTanggalBergabung(e.target.value)}
              />
            </FormGroup>
          </div>

          {/* ── ACTIONS ── */}
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="px-5 py-2 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-5 py-2 text-sm font-medium text-white bg-indigo-500 rounded-lg hover:bg-indigo-600 transition disabled:opacity-60"
            >
              {loading ? "Menyimpan..." : "Simpan Data"}
            </button>
          </div>

        </div>
      </main>
    </div>
    </>
  );
}
