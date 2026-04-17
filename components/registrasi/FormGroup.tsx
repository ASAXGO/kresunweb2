interface FormGroupProps {
  label: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormGroup({ label, required, optional, children, className = "" }: FormGroupProps) {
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
