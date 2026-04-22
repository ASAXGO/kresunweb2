// app/(dashboard)/page.tsx
export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900">
        Selamat Datang 👋
      </h1>
      <p className="mt-2 text-sm text-gray-500">
        Selamat datang di Kresun CMS Dashboard.
      </p>
      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">
          Gunakan menu di sebelah kiri untuk mengelola data nasabah, wilayah,
          bank, dan agen.
        </p>
      </div>
    </div>
  );
}
