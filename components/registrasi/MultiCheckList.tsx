"use client";

import { useState } from "react";

export interface CheckOption {
  value: string;
  label: string;
}

interface MultiCheckListProps {
  list: CheckOption[];
  checked: string[];   // array of `value` (ID)
  onChange: (val: string[]) => void;
  placeholder: string;
}

export function MultiCheckList({ list, checked, onChange, placeholder }: MultiCheckListProps) {
  const [search, setSearch] = useState("");
  const filtered = list.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (value: string) => {
    onChange(
      checked.includes(value)
        ? checked.filter((c) => c !== value)
        : [...checked, value]
    );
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
        {filtered.map((opt) => (
          <label
            key={opt.value}
            className="flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-gray-50 text-sm text-gray-800"
          >
            <input
              type="checkbox"
              checked={checked.includes(opt.value)}
              onChange={() => toggle(opt.value)}
              className="accent-indigo-500"
            />
            {opt.label}
          </label>
        ))}
        {filtered.length === 0 && (
          <p className="px-3 py-2 text-xs text-gray-400">Tidak ditemukan</p>
        )}
      </div>
    </div>
  );
}
