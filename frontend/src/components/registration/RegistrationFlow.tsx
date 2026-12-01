"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Languages, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { categories } from "@/config/categories";
import { emptyValues, buildRegistrationSchema } from "@/lib/validation/registration";
import { submitRegistration } from "@/lib/services/registration-service";
import type { CategoryId, Registration, RegistrationValues } from "@/types";
import { FEATURES, securityNoteFor } from "@/config/features";
import { localizeField, UI } from "@/config/i18n";
import { flip, setLang, useLang } from "@/lib/lang";
import { FormField } from "./FormField";
import { Mascot, type Mood } from "./Mascot";
import { SuccessView } from "./SuccessView";

const LAST = FEATURES.detailsStep ? 2 : 1;

export function RegistrationFlow({ categoryId, hideSwitch = false }: { categoryId: CategoryId; hideSwitch?: boolean }) {
  const category = categories[categoryId];
  const reduce = useReducedMotion();
  const lang = useLang();
  const t = UI[lang];
  const flipRef = useRef<HTMLDivElement>(null);
  const STEPS: readonly string[] = FEATURES.detailsStep ? [t.steps[0], "تفاصيل التسجيل", t.steps[1]] : t.steps;
  const schema = useMemo(() => buildRegistrationSchema(category, { detailsStep: FEATURES.detailsStep }, lang), [category, lang]);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  // Mascot state
  const [focused, setFocused] = useState<string | null>(null);
  const [lookX, setLookX] = useState(0);
  const [hoverSubmit, setHoverSubmit] = useState(false);
  const [errorFlash, setErrorFlash] = useState(false);
  const [sleepy, setSleepy] = useState(false);
  const [calm, setCalm] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    register,
    trigger,
    getValues,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(schema) as unknown as Resolver<RegistrationValues>,
    defaultValues: emptyValues(category),
    mode: "onTouched",
  });

  /** Any interaction wakes the mascot and restarts the idle timer. */
  function wake() {
    setSleepy(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setSleepy(true), 9000);
  }

  useEffect(() => {
    idleTimer.current = setTimeout(() => setSleepy(true), 9000);
    return () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, []);

  function flashError() {
    setErrorFlash(true);
    setTimeout(() => setErrorFlash(false), 1600);
  }

  // Step 0 = personal data; step 1 = details (only when enabled); the last step is the review.
  const fields = category.fields.map((f) => localizeField(f, lang));
  const stepFields = (n: number) => (n >= LAST ? [] : fields.filter((f) => f.step === n + 1));

  const switchLang = () => flip(flipRef.current, () => setLang(lang === "en" ? "ar" : "en"));

  // messages already on screen follow the new language
  useEffect(() => {
    if (Object.keys(errors).length) void trigger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  // Move focus to the step heading for keyboard / screen-reader users.
  const moved = useRef(false);
  useEffect(() => {
    // Inside the embedded form, leave focus on the surrounding page until the visitor changes step.
    if (step !== 0 || registration) moved.current = true;
    if (!moved.current && window.self !== window.top) return;
    rootRef.current?.querySelector<HTMLElement>("[data-step-title]")?.focus({ preventScroll: true });
  }, [step, registration]);

  async function next() {
    const ok = await trigger(stepFields(step).map((f) => f.name));
    if (!ok) {
      flashError();
      return;
    }
    setDirection(1);
    setStep((s) => s + 1);
  }

  function back() {
    setDirection(-1);
    setStep((s) => Math.max(0, s - 1));
  }

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);

    try {
      setRegistration(await submitRegistration(categoryId, values));
      setCalm(false);
      setTimeout(() => setCalm(true), 2800);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : t.unexpected);
      flashError();
    }
  });

  function startOver() {
    reset(emptyValues(category));
    setRegistration(null);
    setCalm(false);
    setStep(0);
    setDirection(1);
  }

  const slide = reduce
    ? { initial: false as const, animate: {}, exit: {} }
    : {
        // RTL: "forward" enters from the left side.
        initial: { opacity: 0, x: direction * -28 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: direction * 28 },
      };

  const focusedField = fields.find((f) => f.name === focused);
  const mood: Mood = registration
    ? calm
      ? "content"
      : "love"
    : isSubmitting
      ? "checking"
      : errorFlash
        ? "worried"
        : focusedField?.sensitive
          ? "privacy"
          : hoverSubmit
            ? "star"
            : sleepy
              ? "sleepy"
              : focused
                ? "watch"
                : "idle";

  if (registration) {
    return (
      <div ref={rootRef}>
        <Mascot mood={mood} />
        <SuccessView registration={registration} onReset={startOver} />
      </div>
    );
  }

  const values = getValues();

  return (
    <div ref={rootRef} className="flow">
      <Mascot mood={mood} lookX={lookX} />
      {!hideSwitch && (
        <button type="button" className="btn btn--ghost lang-switch" onClick={() => void switchLang()} disabled={isSubmitting}>
          <Languages size={16} aria-hidden="true" /> {t.switchTo}
        </button>
      )}
      <div style={{ perspective: 1200 }}>
      <div ref={flipRef} dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <ol className="stepper" aria-label={t.stepsLabel} style={{ "--steps": STEPS.length } as React.CSSProperties}>
        {STEPS.map((label, i) => (
          <li key={label} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>
            <span className="dot">{i < step ? <Check size={14} aria-hidden="true" /> : i + 1}</span>
            <span className="step-label">{label}</span>
          </li>
        ))}
        <span className="stepper-track" aria-hidden="true">
          <motion.span
            className="stepper-fill"
            animate={{ scaleX: step / LAST }}
            transition={{ duration: reduce ? 0 : 0.4 }}
          />
        </span>
      </ol>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          // Enter key or stray submit before the review step just advances.
          if (step < LAST) void next();
          else if (honeypot.current?.value) {
            // Honeypot: real users never see or fill this field; simple bots do.
            setSubmitError(t.failed);
          } else void onSubmit();
        }}
        noValidate
        onFocusCapture={(e) => {
          wake();
          const id = (e.target as HTMLElement).id;
          if (id.startsWith("field-")) setFocused(id.slice(6));
        }}
        onBlurCapture={() => setFocused(null)}
        onInputCapture={(e) => {
          wake();
          // Eyes follow the caret: start side depends on the field's text direction.
          const el = e.target as HTMLInputElement;
          const ratio = Math.min(1, (el.selectionStart ?? el.value.length) / 28);
          const rtl = getComputedStyle(el).direction === "rtl";
          setLookX(rtl ? 1 - 2 * ratio : -1 + 2 * ratio);
        }}
        onPointerMove={wake}
      >
        <input
          ref={honeypot}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hp"
          defaultValue=""
        />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} {...slide} transition={{ duration: 0.25 }}>
            <h3 tabIndex={-1} data-step-title className="step-title">
              {STEPS[step]}
            </h3>

            {step < LAST && (
              <div className="fields">
                {stepFields(step).map((f) => (
                  <FormField key={f.name} field={f} register={register} error={errors[f.name]} lang={lang} />
                ))}
              </div>
            )}

            {step === LAST && (
              <p className="security-note">
                <ShieldCheck size={18} aria-hidden="true" /> {securityNoteFor(category)}
              </p>
            )}

            {step === LAST && (
              <dl className="review">
                {fields.map((f) => {
                  const raw = values[f.name];
                  if (!raw) return null;
                  const shown = f.options?.find((o) => o.value === raw)?.label ?? raw;
                  return (
                    <div key={f.name}>
                      <dt>{f.label}</dt>
                      <dd>{shown}</dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </motion.div>
        </AnimatePresence>

        {submitError && (
          <p role="alert" className="error error--block">
            {submitError}
          </p>
        )}

        <div className="actions">
          {step > 0 && (
            <button type="button" className="btn btn--ghost" onClick={back} disabled={isSubmitting}>
              {lang === "ar" ? <ArrowRight size={18} aria-hidden="true" /> : <ArrowLeft size={18} aria-hidden="true" />} {t.back}
            </button>
          )}
          {step < LAST ? (
            <button key="next" type="button" className="btn btn--primary" onClick={next}>
              {t.next} {lang === "ar" ? <ArrowLeft size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
            </button>
          ) : (
            <button
              key="submit"
              type="submit"
              className="btn btn--primary"
              disabled={isSubmitting}
              onPointerEnter={() => setHoverSubmit(true)}
              onPointerLeave={() => setHoverSubmit(false)}
              onFocus={() => setHoverSubmit(true)}
              onBlur={() => setHoverSubmit(false)}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="spin" aria-hidden="true" /> {t.sending}
                </>
              ) : (
                <>
                  <Check size={18} aria-hidden="true" /> {t.submit}
                </>
              )}
            </button>
          )}
        </div>
      </form>
      </div>
      </div>
    </div>
  );
}
