"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "komentar_file";
const MAX_FILE_MB = 10;

function isPdf(filename: string) {
  return filename.toLowerCase().endsWith(".pdf");
}

export default function KomentarCard({
  customerId,
  userId,
  initialKomentar,
  initialFilePath,
  signedFileUrl,
}: {
  customerId: string;
  userId: string;
  initialKomentar: string | null;
  initialFilePath: string | null;
  signedFileUrl: string | null;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [komentar, setKomentar] = useState(initialKomentar ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (file && file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`Ukuran file maksimal ${MAX_FILE_MB}MB`);
      return;
    }
    setError("");
    setSelectedFile(file);
  }

  async function handleSave() {
    setSaving(true);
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
        setSaving(false);
        return;
      }
      fileUrl = path;
    }

    const { error: dbError } = await supabase
      .from("customers")
      .update({ komentar: komentar.trim() || null, komentar_file_url: fileUrl })
      .eq("id", customerId);

    if (dbError) {
      setError(dbError.message);
      setSaving(false);
      return;
    }

    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setSaving(false);
    router.refresh();
  }

  const existingFileName = initialFilePath?.split("/").pop() ?? null;

  return (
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

        {/* Existing file */}
        {signedFileUrl && existingFileName && !selectedFile && (
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
            {isPdf(existingFileName) ? (
              <svg className="h-8 w-8 shrink-0 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z" />
              </svg>
            ) : (
              <img
                src={signedFileUrl}
                alt="Lampiran"
                className="h-12 w-12 rounded object-cover"
              />
            )}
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

        {/* File picker */}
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
            <span className="truncate text-sm text-gray-500">
              {selectedFile.name}
            </span>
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

        <div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-[#4448D0] disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Komentar"}
          </button>
        </div>
      </div>
    </section>
  );
}
