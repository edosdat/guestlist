"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { saveContent } from "@/lib/admin/actions";
import { ResultMessage } from "./ui";

export type ContentField = { key: string; label: string; hint?: string; multiline?: boolean; rows?: number; placeholder?: string };

export function ContentForm({ fields, values }: { fields: ContentField[]; values: Record<string, string> }) {
  const [result, action, pending] = useActionState(saveContent, null);
  return (
    <form action={action} className="flex flex-col gap-5">
      {fields.map((f) =>
        f.multiline ? (
          <Textarea key={f.key} label={f.label} name={`content:${f.key}`} rows={f.rows ?? 4} defaultValue={values[f.key] ?? ""} hint={f.hint} placeholder={f.placeholder} />
        ) : (
          <Input key={f.key} label={f.label} name={`content:${f.key}`} defaultValue={values[f.key] ?? ""} hint={f.hint} placeholder={f.placeholder} />
        ),
      )}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer les textes"}
        </Button>
        <ResultMessage result={result} />
      </div>
    </form>
  );
}
