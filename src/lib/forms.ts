// Validation partagée des formulaires publics (mêmes limites que la base, migration 0002).

export type FieldErrors = Partial<Record<string, string>>;

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: FieldErrors;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function readForm(formData: FormData, fields: string[]) {
  const values: Record<string, string> = {};
  for (const f of fields) values[f] = String(formData.get(f) ?? "").trim();
  return values;
}

type Rule = { required?: boolean; max: number; email?: boolean; url?: boolean; date?: boolean; label: string };

export function validate(values: Record<string, string>, rules: Record<string, Rule>): FieldErrors {
  const errors: FieldErrors = {};
  for (const [name, rule] of Object.entries(rules)) {
    const v = values[name] ?? "";
    if (!v) {
      if (rule.required) errors[name] = `Indiquez ${rule.label}.`;
      continue;
    }
    if (v.length > rule.max) errors[name] = `${rule.max} caractères maximum.`;
    else if (rule.email && (!EMAIL.test(v) || v.length > 254)) errors[name] = "Il manque quelque chose à cette adresse email. Souvent, c'est l'arobase.";
    else if (rule.url && !/^https?:\/\/\S+\.\S+/.test(v)) errors[name] = "Collez un lien complet, qui commence par https://";
    else if (rule.date && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)))) errors[name] = "Cette date n'est pas valide.";
  }
  return errors;
}

/** Champ piège invisible : rempli uniquement par les robots. */
export const HONEYPOT = "site_web";
