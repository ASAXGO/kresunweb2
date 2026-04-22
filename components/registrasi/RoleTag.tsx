const colors = {
  amber: "bg-amber-50 text-amber-700",
  indigo: "bg-indigo-50 text-indigo-600",
  teal: "bg-teal-50 text-teal-700",
};

interface RoleTagProps {
  label: string;
  color: keyof typeof colors;
}

export function RoleTag({ label, color }: RoleTagProps) {
  return (
    <span className={`inline-block text-xs font-medium px-3 py-1 rounded-full mb-3 ${colors[color]}`}>
      {label}
    </span>
  );
}
