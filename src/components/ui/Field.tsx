import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";

const control =
  "w-full rounded-2xl border-2 border-ink-3 bg-ink-2 px-4 py-3 text-cream placeholder:text-cream-dim/60 " +
  "transition-colors duration-200 hover:border-cream-dim/50 focus:border-mustard focus:outline-none " +
  "aria-invalid:border-orange";

type FieldProps = {
  label: string;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
};

function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: FieldProps & { id: string; required?: boolean; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="font-semibold text-cream">
        {label}
        {required ? <span className="text-mustard"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-orange-hot">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-cream-dim">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ label, hint, error, className, id, ...props }: FieldProps & ComponentProps<"input">) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} required={props.required} className={className}>
      <input
        id={fid}
        className={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fid}-error` : hint ? `${fid}-hint` : undefined}
        {...props}
      />
    </FieldShell>
  );
}

export function Textarea({ label, hint, error, className, id, ...props }: FieldProps & ComponentProps<"textarea">) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} required={props.required} className={className}>
      <textarea
        id={fid}
        rows={5}
        className={cn(control, "resize-y")}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fid}-error` : hint ? `${fid}-hint` : undefined}
        {...props}
      />
    </FieldShell>
  );
}

export function Select({
  label,
  hint,
  error,
  className,
  id,
  children,
  ...props
}: FieldProps & ComponentProps<"select">) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} required={props.required} className={className}>
      <select
        id={fid}
        className={cn(control, "appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%3E%3Cpath%20d=%22M4%206l4%204%204-4%22%20fill=%22none%22%20stroke=%22%23e3a62f%22%20stroke-width=%222%22/%3E%3C/svg%3E')] bg-[length:1.1rem] bg-[right_1rem_center] bg-no-repeat pr-11")}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fid}-error` : hint ? `${fid}-hint` : undefined}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}
