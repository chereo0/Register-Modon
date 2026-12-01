"use client";

import { AnimatePresence, motion } from "motion/react";
import { AlertCircle } from "lucide-react";
import type { FieldError, UseFormRegister } from "react-hook-form";
import { UI, type Lang } from "@/config/i18n";
import type { FieldConfig, RegistrationValues } from "@/types";

interface Props {
  field: FieldConfig;
  register: UseFormRegister<RegistrationValues>;
  error?: FieldError;
  lang?: Lang;
}

export function FormField({ field, register, error, lang = "ar" }: Props) {
  const t = UI[lang];
  const id = `field-${field.name}`;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, field.hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  const common = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-required": field.required || undefined,
    "aria-describedby": describedBy,
    className: "input",
    ...register(field.name),
  };

  return (
    <div className="field">
      <label htmlFor={id}>
        {field.label}
        {field.required ? <span className="req" aria-hidden="true"> *</span> : <span className="opt">{t.optional}</span>}
      </label>

      {field.type === "select" ? (
        <select {...common} defaultValue="">
          <option value="" disabled>
            {t.choose}
          </option>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea {...common} rows={3} placeholder={field.placeholder} maxLength={field.maxLength} />
      ) : (
        <input
          {...common}
          type={field.type}
          inputMode={field.type === "tel" ? "tel" : field.type === "email" ? "email" : "text"}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          maxLength={field.maxLength}
          dir={field.type === "email" || field.type === "tel" ? "ltr" : undefined}
        />
      )}

      {field.hint && !error && (
        <p id={hintId} className="hint">
          {field.hint}
        </p>
      )}

      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            className="error"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <AlertCircle size={15} aria-hidden="true" /> {error.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
