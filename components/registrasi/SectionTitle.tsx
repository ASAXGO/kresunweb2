export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
      {children}
    </div>
  );
}
