"use client";

import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Divisi = "bod" | "bisnis" | "operasional" | "";
type RoleBod = "komisaris_utama" | "komisaris" | "direktur_utama" | "direktur" | "";
type RoleBisnis = "manager_bisnis" | "team_leader" | "sales_force" | "silent_force" | "";
type RoleOperasional = "manager_operasional" | "hrd" | "adm" | "finance" | "it" | "legal" | "";
type Role = RoleBod | RoleBisnis | RoleOperasional;
type Penempatan = "ho" | "site" | "";
type Bank = "bsi" | "bni" | "bluebca" | "";

// ─── Static Data ────────────────────────────────────────────────────────────

const rolesData: Record<string, { value: string; label: string }[]> = {
  bod: [
    { value: "komisaris_utama", label: "Komisaris Utama" },
    { value: "komisaris", label: "Komisaris" },
    { value: "direktur_utama", label: "Direktur Utama" },
    { value: "direktur", label: "Direktur" },
  ],
  bisnis: [
    { value: "manager_bisnis", label: "Manager Business" },
    { value: "team_leader", label: "Team Leader" },
    { value: "sales_force", label: "Sales Force" },
    { value: "silent_force", label: "Silent Force" },
  ],
  operasional: [
    { value: "manager_operasional", label: "Manager Operasional" },
    { value: "hrd", label: "HRD" },
    { value: "adm", label: "ADM" },
    { value: "finance", label: "Finance" },
    { value: "it", label: "IT" },
    { value: "legal", label: "Legal" },
  ],
};

const kabupatenData: Record<string, string[]> = {
  jabar: [
    "Kota Bandung","Kota Bekasi","Kota Bogor","Kota Cimahi","Kota Depok",
    "Kota Sukabumi","Kota Tasikmalaya","Kab. Bandung","Kab. Bandung Barat",
    "Kab. Bekasi","Kab. Bogor","Kab. Ciamis","Kab. Cianjur","Kab. Cirebon",
    "Kab. Garut","Kab. Indramayu","Kab. Karawang","Kab. Kuningan",
    "Kab. Majalengka","Kab. Pangandaran","Kab. Purwakarta","Kab. Subang",
    "Kab. Sukabumi","Kab. Sumedang","Kab. Tasikmalaya",
  ],
  jateng: [
    "Kota Semarang","Kota Solo","Kota Magelang","Kota Salatiga","Kota Pekalongan",
    "Kota Tegal","Kab. Banyumas","Kab. Cilacap","Kab. Demak","Kab. Grobogan",
    "Kab. Jepara","Kab. Kebumen","Kab. Kendal","Kab. Klaten","Kab. Kudus",
    "Kab. Magelang","Kab. Pati","Kab. Pekalongan","Kab. Pemalang","Kab. Purbalingga",
    "Kab. Purworejo","Kab. Rembang","Kab. Semarang","Kab. Sragen","Kab. Sukoharjo",
    "Kab. Tegal","Kab. Temanggung","Kab. Wonogiri","Kab. Wonosobo",
  ],
  jatim: [
    "Kota Surabaya","Kota Malang","Kota Kediri","Kota Blitar","Kota Madiun",
    "Kota Mojokerto","Kota Pasuruan","Kota Probolinggo","Kota Batu","Kab. Banyuwangi",
    "Kab. Blitar","Kab. Bojonegoro","Kab. Bondowoso","Kab. Gresik","Kab. Jember",
    "Kab. Jombang","Kab. Kediri","Kab. Lamongan","Kab. Lumajang","Kab. Madiun",
    "Kab. Magetan","Kab. Malang","Kab. Mojokerto","Kab. Nganjuk","Kab. Ngawi",
    "Kab. Pacitan","Kab. Pamekasan","Kab. Pasuruan","Kab. Ponorogo","Kab. Probolinggo",
    "Kab. Sampang","Kab. Sidoarjo","Kab. Situbondo","Kab. Sumenep","Kab. Trenggalek",
    "Kab. Tuban","Kab. Tulungagung",
  ],
  dki: [
    "Kota Jakarta Pusat","Kota Jakarta Utara","Kota Jakarta Barat",
    "Kota Jakarta Selatan","Kota Jakarta Timur","Kab. Kepulauan Seribu",
  ],
  banten: [
    "Kota Serang","Kota Tangerang","Kota Tangerang Selatan","Kota Cilegon",
    "Kab. Serang","Kab. Tangerang","Kab. Lebak","Kab. Pandeglang",
  ],
  sumut: [
    "Kota Medan","Kota Binjai","Kota Pematangsiantar","Kota Sibolga",
    "Kota Tanjungbalai","Kota Tebing Tinggi","Kota Padangsidimpuan",
    "Kab. Asahan","Kab. Batubara","Kab. Dairi","Kab. Deli Serdang","Kab. Karo",
    "Kab. Labuhanbatu","Kab. Langkat","Kab. Mandailing Natal","Kab. Nias",
    "Kab. Serdang Bedagai","Kab. Simalungun","Kab. Tapanuli Selatan","Kab. Toba",
  ],
  sumsel: [
    "Kota Palembang","Kota Lubuklinggau","Kota Pagar Alam","Kota Prabumulih",
    "Kab. Banyuasin","Kab. Empat Lawang","Kab. Lahat","Kab. Muara Enim",
    "Kab. Musi Banyuasin","Kab. Ogan Ilir","Kab. Ogan Komering Ilir","Kab. Ogan Komering Ulu",
  ],
  sulsel: [
    "Kota Makassar","Kota Parepare","Kota Palopo","Kab. Bantaeng","Kab. Barru",
    "Kab. Bone","Kab. Bulukumba","Kab. Enrekang","Kab. Gowa","Kab. Jeneponto",
    "Kab. Luwu","Kab. Maros","Kab. Pangkajene","Kab. Pinrang","Kab. Sinjai",
    "Kab. Soppeng","Kab. Takalar","Kab. Toraja Utara","Kab. Wajo",
  ],
  kaltim: [
    "Kota Samarinda","Kota Balikpapan","Kota Bontang","Kab. Berau",
    "Kab. Kutai Barat","Kab. Kutai Kartanegara","Kab. Kutai Timur",
    "Kab. Mahakam Ulu","Kab. Paser","Kab. Penajam Paser Utara",
  ],
  bali: [
    "Kota Denpasar","Kab. Badung","Kab. Bangli","Kab. Buleleng",
    "Kab. Gianyar","Kab. Jembrana","Kab. Karangasem","Kab. Klungkung","Kab. Tabanan",
  ],
};

const provinsiOptions: { value: string; label: string }[] = [
  { value: "jabar", label: "Jawa Barat" },
  { value: "jateng", label: "Jawa Tengah" },
  { value: "jatim", label: "Jawa Timur" },
  { value: "dki", label: "DKI Jakarta" },
  { value: "banten", label: "Banten" },
  { value: "sumut", label: "Sumatera Utara" },
  { value: "sumsel", label: "Sumatera Selatan" },
  { value: "sulsel", label: "Sulawesi Selatan" },
  { value: "kaltim", label: "Kalimantan Timur" },
  { value: "bali", label: "Bali" },
];

const teamLeaderList = [
  "Andi Wirawan","Budi Santoso","Citra Dewi","Dian Pratama",
  "Eka Rahayu","Fajar Nugroho","Gita Permatasari","Hendra Kusuma",
];
const salesForceList = [
  "Agus Setiawan","Bambang Riyadi","Dewi Lestari","Eko Purnomo",
  "Fitri Handayani","Gunawan Susilo","Hani Safitri","Irwan Maulana",
  "Juliana Putri","Kurnia Wati",
];
const stafOpsList = [
  "Alfian Hidayat (HRD)","Bella Sari (ADM)","Cahyo Nugroho (Finance)",
  "Desi Ratnasari (ADM)","Edwin Saputra (IT)","Fina Marlina (Legal)",
  "Gilang Ramadan (IT)","Hesti Wulandari (Finance)",
];
const managerBisnisList = ["Rudi Hermawan","Siti Nuraini","Teguh Prasetyo","Umar Hakim","Vina Kusumawati"];
const managerOpsList = ["Prasetyo Hadi","Qori Ananda","Rizal Fahmi","Sari Indah","Tono Wibowo"];
const bankNames: Record<string, string> = { bsi: "BSI", bni: "BNI", bluebca: "Blue BCA" };

// ─── Sub-components ───────────────────────────────────────────────────────────

interface FormGroupProps {
  label: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}

function FormGroup({ label, required, optional, children, className = "" }: FormGroupProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className="text-xs font-medium text-gray-500">
        {label}
        {required && <span className="text-orange-500 ml-0.5">*</span>}
        {optional && <span className="text-gray-400 font-normal ml-1">(opsional)</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "text-sm border border-gray-200 rounded-lg px-3 py-2 w-full outline-none " +
  "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 bg-white text-gray-800 transition";
const selectCls = inputCls;

interface MultiCheckListProps {
  list: string[];
  checked: string[];
  onChange: (val: string[]) => void;
  placeholder: string;
}

function MultiCheckList({ list, checked, onChange, placeholder }: MultiCheckListProps) {
  const [search, setSearch] = useState("");
  const filtered = list.filter((n) => n.toLowerCase().includes(search.toLowerCase()));

  const toggle = (name: string) => {
    onChange(checked.includes(name) ? checked.filter((c) => c !== name) : [...checked, name]);
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="px-2 py-1.5 border-b border-gray-100">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
          className="w-full text-sm border-none outline-none bg-transparent text-gray-800 placeholder-gray-400"
        />
      </div>
      <div className="max-h-32 overflow-y-auto py-1">
        {filtered.map((name) => (
          <label
            key={name}
            className="flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-gray-50 text-sm text-gray-800"
          >
            <input
              type="checkbox"
              checked={checked.includes(name)}
              onChange={() => toggle(name)}
              className="accent-indigo-500"
            />
            {name}
          </label>
        ))}
        {filtered.length === 0 && (
          <p className="px-3 py-2 text-xs text-gray-400">Tidak ditemukan</p>
        )}
      </div>
    </div>
  );
}

function RoleTag({ label, color }: { label: string; color: "amber" | "indigo" | "teal" }) {
  const colors = {
    amber: "bg-amber-50 text-amber-700",
    indigo: "bg-indigo-50 text-indigo-600",
    teal: "bg-teal-50 text-teal-700",
  };
  return (
    <span className={`inline-block text-xs font-medium px-3 py-1 rounded-full mb-3 ${colors[color]}`}>
      {label}
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
      {children}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RegistrasiKaryawan() {
  // Data Diri
  const [ktp, setKtp] = useState("");
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Jabatan
  const [divisi, setDivisi] = useState<Divisi>("");
  const [role, setRole] = useState<Role>("");
  const [nik, setNik] = useState("");

  // Bisnis dynamic fields
  const [selectedTL, setSelectedTL] = useState<string[]>([]);
  const [selectedSF, setSelectedSF] = useState<string[]>([]);
  const [mgrAtasan, setMgrAtasan] = useState("");
  const [tlAtasan, setTlAtasan] = useState("");

  // Operasional dynamic fields
  const [selectedStaf, setSelectedStaf] = useState<string[]>([]);
  const [mgrOpsAtasan, setMgrOpsAtasan] = useState("");

  // Penempatan
  const [penempatan, setPenempatan] = useState<Penempatan>("");
  const [provinsi, setProvinsi] = useState("");
  const [kabupaten, setKabupaten] = useState("");
  const [bank, setBank] = useState<Bank>("");
  const [bankArea, setBankArea] = useState("");
  const [bankCabang, setBankCabang] = useState("");
  const [noKK, setNoKK] = useState("");

  // Gaji
  const [gaji, setGaji] = useState("");
  const [transport, setTransport] = useState("");
  const [fee, setFee] = useState("");

  // Referral
  const [namaReferral, setNamaReferral] = useState("");
  const [idReferral, setIdReferral] = useState("");

  // Status
  const [statusKepegawaian, setStatusKepegawaian] = useState("");
  const [namaPT, setNamaPT] = useState("");
  const [tanggalBergabung, setTanggalBergabung] = useState("");

  // Computed flags
  const showReferral = role === "sales_force" || role === "silent_force";
  const showSiteFields = penempatan === "site";
  const showNoKK = penempatan !== "";

  const handleDivisi = (val: Divisi) => {
    setDivisi(val);
    setRole("");
    setNik("");
    setSelectedTL([]);
    setSelectedSF([]);
    setMgrAtasan("");
    setTlAtasan("");
    setSelectedStaf([]);
    setMgrOpsAtasan("");
  };

  const handleRole = (val: Role) => {
    setRole(val);
    setSelectedTL([]);
    setSelectedSF([]);
    setMgrAtasan("");
    setTlAtasan("");
    setSelectedStaf([]);
    setMgrOpsAtasan("");
  };

  const handlePenempatan = (val: Penempatan) => {
    setPenempatan(val);
    setProvinsi("");
    setKabupaten("");
    setBank("");
    setBankArea("");
    setBankCabang("");
    setNoKK("");
  };

  const handleProvinsi = (val: string) => {
    setProvinsi(val);
    setKabupaten("");
  };

  const handleBank = (val: Bank) => {
    setBank(val);
    setBankArea("");
    setBankCabang("");
  };

  const handleReset = () => {
    setKtp(""); setNama(""); setAlamat(""); setEmail(""); setPassword("");
    setDivisi(""); setRole(""); setNik("");
    setSelectedTL([]); setSelectedSF([]); setMgrAtasan(""); setTlAtasan("");
    setSelectedStaf([]); setMgrOpsAtasan("");
    setPenempatan(""); setProvinsi(""); setKabupaten("");
    setBank(""); setBankArea(""); setBankCabang(""); setNoKK("");
    setGaji(""); setTransport(""); setFee("");
    setNamaReferral(""); setIdReferral("");
    setStatusKepegawaian(""); setNamaPT(""); setTanggalBergabung("");
  };

  const handleSubmit = () => {
    alert("Data karyawan berhasil disimpan!");
  };

  return (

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
              <FormGroup label="Password Login" required>
                <div className="relative">
                  <input
                    className={inputCls + " pr-24"}
                    type={showPassword ? "text" : "password"}
                    placeholder="Buat password login"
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
                  {divisi &&
                    rolesData[divisi]?.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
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
                        list={teamLeaderList}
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
                          {managerBisnisList.map((m) => (
                            <option key={m}>{m}</option>
                          ))}
                        </select>
                      </FormGroup>
                      <FormGroup label="Sales Force yang Dipimpin" className="col-span-2">
                        <MultiCheckList
                          list={salesForceList}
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

                  {(role === "sales_force" || role === "silent_force") && (
                    <FormGroup label="Team Leader Atasan">
                      <select
                        className={selectCls}
                        value={tlAtasan}
                        onChange={(e) => setTlAtasan(e.target.value)}
                      >
                        <option value="">— Pilih team leader —</option>
                        {teamLeaderList.map((tl) => (
                          <option key={tl}>{tl}</option>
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
                        list={stafOpsList}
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
                        {managerOpsList.map((m) => (
                          <option key={m}>{m}</option>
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

            {showSiteFields && (
              <>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <FormGroup label="Provinsi" required>
                    <select
                      className={selectCls}
                      value={provinsi}
                      onChange={(e) => handleProvinsi(e.target.value)}
                    >
                      <option value="">— Pilih provinsi —</option>
                      {provinsiOptions.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </FormGroup>
                  <FormGroup label="Kabupaten / Kota" required>
                    <select
                      className={selectCls}
                      value={kabupaten}
                      onChange={(e) => setKabupaten(e.target.value)}
                      disabled={!provinsi}
                    >
                      <option value="">
                        {provinsi ? "— Pilih kabupaten/kota —" : "— Pilih provinsi dulu —"}
                      </option>
                      {provinsi &&
                        kabupatenData[provinsi]?.map((k) => (
                          <option key={k}>{k}</option>
                        ))}
                    </select>
                  </FormGroup>
                </div>

                <FormGroup label="Bank" required className="mb-4">
                  <select
                    className={selectCls}
                    value={bank}
                    onChange={(e) => handleBank(e.target.value as Bank)}
                  >
                    <option value="">— Pilih bank —</option>
                    <option value="bsi">BSI</option>
                    <option value="bni">BNI</option>
                    <option value="bluebca">Blue BCA</option>
                  </select>
                </FormGroup>

                {bank && (
                  <div className="bg-gray-50 border border-gray-100 rounded-lg p-4 mb-4">
                    <p className="text-xs font-medium text-gray-500 mb-3">
                      Detail {bankNames[bank]}
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <FormGroup label={`Area ${bankNames[bank]}`}>
                        <input
                          className={inputCls}
                          type="text"
                          placeholder={`Area ${bankNames[bank]}`}
                          value={bankArea}
                          onChange={(e) => setBankArea(e.target.value)}
                        />
                      </FormGroup>
                      <FormGroup label={`Cabang ${bankNames[bank]}`}>
                        <input
                          className={inputCls}
                          type="text"
                          placeholder={`Cabang ${bankNames[bank]}`}
                          value={bankCabang}
                          onChange={(e) => setBankCabang(e.target.value)}
                        />
                      </FormGroup>
                    </div>
                  </div>
                )}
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
                  <FormGroup label="Nama Referral">
                    <input
                      className={inputCls}
                      type="text"
                      placeholder="Nama pemberi referral"
                      value={namaReferral}
                      onChange={(e) => setNamaReferral(e.target.value)}
                    />
                  </FormGroup>
                  <FormGroup label="ID Referral">
                    <input
                      className={inputCls}
                      type="text"
                      placeholder="ID referral"
                      value={idReferral}
                      onChange={(e) => setIdReferral(e.target.value)}
                    />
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
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2 text-sm font-medium text-white bg-indigo-500 rounded-lg hover:bg-indigo-600 transition"
              >
                Simpan Data
              </button>
            </div>

          </div>
        </main>
      </div>
  );
}