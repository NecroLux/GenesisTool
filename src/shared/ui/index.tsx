import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { X } from "lucide-react";

const control =
  "w-full h-10 px-2 bg-[#3a3a3a] rounded border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-amber-500";

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-sm font-medium mb-1.5 text-gray-300">{label}</span>
      {children}
    </label>
  );
}

export function TextInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" className={`${control} ${className}`} {...props} />;
}

export function TextArea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${control} h-auto py-2 ${className}`} {...props} />;
}

export function Select({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${control} ${props.value === "" ? "text-gray-400" : ""} ${className}`} {...props}>
      {children}
    </select>
  );
}

type Variant = "primary" | "danger" | "discord" | "success" | "ghost" | "add";
const variants: Record<Variant, string> = {
  primary: "bg-amber-600 hover:bg-amber-500 text-white",
  danger: "bg-[#c0392b] hover:bg-[#d24536] text-white",
  discord: "bg-[#5865F2] hover:bg-[#6a76f5] text-white",
  success: "bg-[#27ae60] hover:bg-[#2ec36c] text-white",
  ghost: "bg-gray-700 hover:bg-gray-600 text-white",
  add: "bg-green-700 hover:bg-green-600 text-white text-sm !h-8 !px-3",
};

export function Button({ variant = "ghost", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`h-10 px-4 rounded font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="shrink-0 p-1.5 text-red-400 hover:text-red-300">
      <X size={18} />
    </button>
  );
}

export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-amber-500/90">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg bg-[#2a2a2a] p-6 text-white shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">{title}</h2>
          <RemoveButton label="Close" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}
