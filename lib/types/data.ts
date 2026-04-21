export const rolesData: Record<string, { value: string; label: string }[]> = {
  bod: [
    { value: "komisaris_utama", label: "Komisaris Utama" },
    { value: "komisaris", label: "Komisaris" },
    { value: "direktur_utama", label: "Direktur Utama" },
    { value: "direktur", label: "Direktur" },
  ],
  bisnis: [
    { value: "manager_bisnis", label: "Manager Business" },
    { value: "kepala_cabang", label: "Kepala Cabang" },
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

export const kabupatenData: Record<string, string[]> = {
  jabar: [
    "Kota Bandung", "Kota Bekasi", "Kota Bogor", "Kota Cimahi", "Kota Depok",
    "Kota Sukabumi", "Kota Tasikmalaya", "Kab. Bandung", "Kab. Bandung Barat",
    "Kab. Bekasi", "Kab. Bogor", "Kab. Ciamis", "Kab. Cianjur", "Kab. Cirebon",
    "Kab. Garut", "Kab. Indramayu", "Kab. Karawang", "Kab. Kuningan",
    "Kab. Majalengka", "Kab. Pangandaran", "Kab. Purwakarta", "Kab. Subang",
    "Kab. Sukabumi", "Kab. Sumedang", "Kab. Tasikmalaya",
  ],
  jateng: [
    "Kota Semarang", "Kota Solo", "Kota Magelang", "Kota Salatiga", "Kota Pekalongan",
    "Kota Tegal", "Kab. Banyumas", "Kab. Cilacap", "Kab. Demak", "Kab. Grobogan",
    "Kab. Jepara", "Kab. Kebumen", "Kab. Kendal", "Kab. Klaten", "Kab. Kudus",
    "Kab. Magelang", "Kab. Pati", "Kab. Pekalongan", "Kab. Pemalang", "Kab. Purbalingga",
    "Kab. Purworejo", "Kab. Rembang", "Kab. Semarang", "Kab. Sragen", "Kab. Sukoharjo",
    "Kab. Tegal", "Kab. Temanggung", "Kab. Wonogiri", "Kab. Wonosobo",
  ],
  jatim: [
    "Kota Surabaya", "Kota Malang", "Kota Kediri", "Kota Blitar", "Kota Madiun",
    "Kota Mojokerto", "Kota Pasuruan", "Kota Probolinggo", "Kota Batu", "Kab. Banyuwangi",
    "Kab. Blitar", "Kab. Bojonegoro", "Kab. Bondowoso", "Kab. Gresik", "Kab. Jember",
    "Kab. Jombang", "Kab. Kediri", "Kab. Lamongan", "Kab. Lumajang", "Kab. Madiun",
    "Kab. Magetan", "Kab. Malang", "Kab. Mojokerto", "Kab. Nganjuk", "Kab. Ngawi",
    "Kab. Pacitan", "Kab. Pamekasan", "Kab. Pasuruan", "Kab. Ponorogo", "Kab. Probolinggo",
    "Kab. Sampang", "Kab. Sidoarjo", "Kab. Situbondo", "Kab. Sumenep", "Kab. Trenggalek",
    "Kab. Tuban", "Kab. Tulungagung",
  ],
  dki: [
    "Kota Jakarta Pusat", "Kota Jakarta Utara", "Kota Jakarta Barat",
    "Kota Jakarta Selatan", "Kota Jakarta Timur", "Kab. Kepulauan Seribu",
  ],
  banten: [
    "Kota Serang", "Kota Tangerang", "Kota Tangerang Selatan", "Kota Cilegon",
    "Kab. Serang", "Kab. Tangerang", "Kab. Lebak", "Kab. Pandeglang",
  ],
  sumut: [
    "Kota Medan", "Kota Binjai", "Kota Pematangsiantar", "Kota Sibolga",
    "Kota Tanjungbalai", "Kota Tebing Tinggi", "Kota Padangsidimpuan",
    "Kab. Asahan", "Kab. Batubara", "Kab. Dairi", "Kab. Deli Serdang", "Kab. Karo",
    "Kab. Labuhanbatu", "Kab. Langkat", "Kab. Mandailing Natal", "Kab. Nias",
    "Kab. Serdang Bedagai", "Kab. Simalungun", "Kab. Tapanuli Selatan", "Kab. Toba",
  ],
  sumsel: [
    "Kota Palembang", "Kota Lubuklinggau", "Kota Pagar Alam", "Kota Prabumulih",
    "Kab. Banyuasin", "Kab. Empat Lawang", "Kab. Lahat", "Kab. Muara Enim",
    "Kab. Musi Banyuasin", "Kab. Ogan Ilir", "Kab. Ogan Komering Ilir", "Kab. Ogan Komering Ulu",
  ],
  sulsel: [
    "Kota Makassar", "Kota Parepare", "Kota Palopo", "Kab. Bantaeng", "Kab. Barru",
    "Kab. Bone", "Kab. Bulukumba", "Kab. Enrekang", "Kab. Gowa", "Kab. Jeneponto",
    "Kab. Luwu", "Kab. Maros", "Kab. Pangkajene", "Kab. Pinrang", "Kab. Sinjai",
    "Kab. Soppeng", "Kab. Takalar", "Kab. Toraja Utara", "Kab. Wajo",
  ],
  kaltim: [
    "Kota Samarinda", "Kota Balikpapan", "Kota Bontang", "Kab. Berau",
    "Kab. Kutai Barat", "Kab. Kutai Kartanegara", "Kab. Kutai Timur",
    "Kab. Mahakam Ulu", "Kab. Paser", "Kab. Penajam Paser Utara",
  ],
  bali: [
    "Kota Denpasar", "Kab. Badung", "Kab. Bangli", "Kab. Buleleng",
    "Kab. Gianyar", "Kab. Jembrana", "Kab. Karangasem", "Kab. Klungkung", "Kab. Tabanan",
  ],
};

export const provinsiOptions: { value: string; label: string }[] = [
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

export const teamLeaderList = [
  "Andi Wirawan", "Budi Santoso", "Citra Dewi", "Dian Pratama",
  "Eka Rahayu", "Fajar Nugroho", "Gita Permatasari", "Hendra Kusuma",
];

export const salesForceList = [
  "Agus Setiawan", "Bambang Riyadi", "Dewi Lestari", "Eko Purnomo",
  "Fitri Handayani", "Gunawan Susilo", "Hani Safitri", "Irwan Maulana",
  "Juliana Putri", "Kurnia Wati",
];

export const stafOpsList = [
  "Alfian Hidayat (HRD)", "Bella Sari (ADM)", "Cahyo Nugroho (Finance)",
  "Desi Ratnasari (ADM)", "Edwin Saputra (IT)", "Fina Marlina (Legal)",
  "Gilang Ramadan (IT)", "Hesti Wulandari (Finance)",
];

export const managerBisnisList = [
  "Rudi Hermawan", "Siti Nuraini", "Teguh Prasetyo", "Umar Hakim", "Vina Kusumawati",
];

export const managerOpsList = [
  "Prasetyo Hadi", "Qori Ananda", "Rizal Fahmi", "Sari Indah", "Tono Wibowo",
];

export const bankNames: Record<string, string> = {
  bsi: "BSI",
  bni: "BNI",
  bluebca: "Blue BCA",
};
