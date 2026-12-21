import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { X } from "lucide-react";

const control =
  "w-full h-10 px-2.5 bg-deck rounded-md border border-rigging text-foam placeholder-haze transition-colors hover:border-rigging-hi focus:outline-none focus:border-ember focus:ring-1 focus:ring-ember/40";

/** A raised surface — the "deck" every editor section sits on. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-rigging/70 bg-hull/85 p-4 shadow-lg shadow-black/30 backdrop-blur-sm sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium tracking-wide text-mist">{label}</span>
      {children}
    </label>
  );
}

export function TextInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" className={`${control} ${className}`} {...props} />;
}

export function TextArea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${control} h-auto py-2 leading-relaxed ${className}`} {...props} />;
}

export function Select({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${control} ${props.value === "" ? "text-haze" : ""} ${className}`} {...props}>
      {children}
    </select>
  );
}

type Variant = "primary" | "secondary" | "danger" | "discord" | "export" | "add" | "ghost";
const variants: Record<Variant, string> = {
  primary: "bg-ember text-[#1b1207] hover:bg-[#ea9550] font-semibold",
  secondary: "border border-rigging-hi bg-deck text-foam hover:border-dusk hover:bg-dusk-deep/30",
  danger: "border border-coral/50 bg-coral/15 text-[#e7a4aa] hover:bg-coral/30",
  discord: "bg-dusk text-white hover:bg-[#8a77bd]",
  export: "border border-ember/50 bg-ember/10 text-[#f0b483] hover:bg-ember/20",
  add: "!h-8 !px-3 text-xs border border-ember/40 text-[#f0b483] hover:bg-ember/15",
  ghost: "text-mist hover:text-foam hover:bg-deck",
};

export function Button({ variant = "secondary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function IconButton({ label, onClick, children, tone = "default" }: { label: string; onClick: () => void; children: ReactNode; tone?: "default" | "ember" | "danger" }) {
  const tones = { default: "text-mist hover:text-foam", ember: "text-ember hover:text-[#f0a868]", danger: "text-haze hover:text-[#e7a4aa]" };
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={`shrink-0 rounded p-1.5 transition-colors hover:bg-deck ${tones[tone]}`}>
      {children}
    </button>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <IconButton label={label} onClick={onClick} tone="danger"><X size={17} /></IconButton>;
}

/** Section with a small-caps title, a compass-star marker and a rope rule. */
export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-3">
        <svg width="10" height="10" viewBox="-5 -5 10 10" className="shrink-0" aria-hidden="true">
          <path d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z" fill="var(--color-ember)" />
        </svg>
        <h3 className="label-caps text-[13px] font-semibold text-foam">{title}</h3>
        <div className="rule-rope flex-1" />
        {action}
      </div>
      {children}
    </section>
  );
}

export function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07050b]/80 p-4 backdrop-blur-sm" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-rigging bg-hull p-6 text-foam shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl tracking-wide">{title}</h2>
          <RemoveButton label="Close" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}
