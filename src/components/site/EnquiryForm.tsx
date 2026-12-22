"use client";
import { useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Magnetic } from "@/components/ui/parts";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FALLBACK_EMAIL = "hello@fableseo.com";
const MAX_MESSAGE = 1200;

type Field = "name" | "email" | "site" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "sending" | "sent" | "error";

const initial = { name: "", email: "", site: "", message: "" };

function validate(v: typeof initial): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "A name helps me say hello.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "That email doesn't look right.";
  if (v.site.trim().length < 3) e.site = "Which site are we talking about?";
  if (v.message.length > MAX_MESSAGE) e.message = `Keep it under ${MAX_MESSAGE} characters.`;
  return e;
}

const fieldBase =
  "w-full rounded-[4px] bg-[var(--paper)] px-3.5 py-2.5 text-[15px] text-[var(--ink)] outline-none shadow-[inset_0_0_0_1px_var(--rule)] transition-shadow placeholder:text-[var(--faint)] focus:shadow-[inset_0_0_0_1px_var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
const labelBase = "text-[10.5px] font-medium uppercase tracking-[0.18em] text-[var(--muted)]";

export default function EnquiryForm({ engagement }: { engagement: string | null }) {
  const uid = useId();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState("");
  const [touched, setTouched] = useState(false);
  const firstField = useRef<Partial<Record<Field, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  const nameRef = useRef<HTMLInputElement>(null);

  const set = (f: Field) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setTouched(true);
    setValues((v) => ({ ...v, [f]: ev.target.value }));
    setErrors((e) => ({ ...e, [f]: undefined }));
    if (status === "error") setStatus("idle");
  };

  const focusFirst = (e: Errors) => {
    const order: Field[] = ["name", "email", "site", "message"];
    const first = order.find((f) => e[f]);
    if (first) firstField.current[first]?.focus();
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setTouched(true);
    const found = validate(values);
    if (Object.keys(found).length) {
      setErrors(found);
      focusFirst(found);
      return;
    }
    setErrors({});
    setFailure("");
    setStatus("sending");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...values, engagement }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        error?: string;
        errors?: Errors;
      };
      if (res.ok && data.ok) {
        setStatus("sent");
        return;
      }
      if (data.code === "invalid" && data.errors) {
        setErrors(data.errors);
        setStatus("idle");
        focusFirst(data.errors);
        return;
      }
      setFailure(data.error ?? "The note didn't get through. Try once more, or write to me directly.");
      setStatus("error");
    } catch {
      setFailure("The connection dropped before the note was sent. Try again, or write to me directly.");
      setStatus("error");
    }
  };

  const summary = encodeURIComponent(
    [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      `Site: ${values.site}`,
      engagement ? `Engagement: ${engagement}` : "",
      "",
      values.message,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  if (status === "sent") {
    return (
      <div className="flex flex-col gap-5 rounded-[6px] bg-[var(--surface)] p-7 shadow-[0_0_0_1px_var(--rule)]">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--accent)] text-[var(--surface)]">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">Note sent</span>
        </div>
        <h3 className="m-0 text-[26px] leading-[1.15] text-[var(--ink)]" role="status">
          Thank you, {values.name.trim().split(" ")[0]}.
        </h3>
        <p className="m-0 text-[15px] leading-[1.6] text-[var(--muted)]">
          Your note about <span className="text-[var(--ink)]">{values.site.trim()}</span> is on its way. I reply to every
          enquiry within two working days, from {FALLBACK_EMAIL}, so a reply in your spam folder is worth a look.
        </p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[14px] text-[var(--muted)]">
          {[
            "I read the site before I reply — no template answers.",
            engagement ? `We'll start from the ${engagement.toLowerCase()} you picked.` : "If you didn't pick an engagement, we'll find the right one together.",
            "The first call is thirty minutes and free.",
          ].map((t) => (
            <li key={t} className="flex gap-2.5 border-t border-[var(--rule-soft)] pt-2">
              <span className="mt-[7px] h-1 w-1 flex-none rounded-full bg-[var(--accent)]" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
        <Magnetic
          onClick={() => {
            setValues(initial);
            setTouched(false);
            setStatus("idle");
            window.setTimeout(() => nameRef.current?.focus(), 60);
          }}
          className="w-fit bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--accent)]"
        >
          Write another note
        </Magnetic>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-busy={sending}
      className="flex flex-col gap-5 rounded-[6px] bg-[var(--surface)] p-6 shadow-[0_0_0_1px_var(--rule)] md:p-7"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className={labelBase}>The note</span>
        <span className="text-[11px] tabular-nums text-[var(--faint)]">Two minutes</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${uid}-name`} className={labelBase}>
            Your name
          </label>
          <input
            ref={(el) => {
              nameRef.current = el;
              firstField.current.name = el;
            }}
            id={`${uid}-name`}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={set("name")}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
            className={fieldBase}
            placeholder="Priya Nair"
          />
          {errors.name && (
            <span id={`${uid}-name-error`} className="text-[12px] text-[var(--accent)]">
              {errors.name}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${uid}-email`} className={labelBase}>
            Email
          </label>
          <input
            ref={(el) => {
              firstField.current.email = el;
            }}
            id={`${uid}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={set("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
            className={fieldBase}
            placeholder="you@brand.com"
          />
          {errors.email && (
            <span id={`${uid}-email-error`} className="text-[12px] text-[var(--accent)]">
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${uid}-site`} className={labelBase}>
          The site
        </label>
        <input
          ref={(el) => {
            firstField.current.site = el;
          }}
          id={`${uid}-site`}
          name="site"
          inputMode="url"
          autoComplete="url"
          value={values.site}
          onChange={set("site")}
          aria-invalid={!!errors.site}
          aria-describedby={errors.site ? `${uid}-site-error` : `${uid}-site-hint`}
          className={fieldBase}
          placeholder="brand.com"
        />
        {errors.site ? (
          <span id={`${uid}-site-error`} className="text-[12px] text-[var(--accent)]">
            {errors.site}
          </span>
        ) : (
          <span id={`${uid}-site-hint`} className="text-[12px] text-[var(--faint)]">
            One domain is enough — I'll find the rest.
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${uid}-message`} className={labelBase}>
          What stopped growing?
        </label>
        <textarea
          ref={(el) => {
            firstField.current.message = el;
          }}
          id={`${uid}-message`}
          name="message"
          rows={4}
          maxLength={MAX_MESSAGE + 100}
          value={values.message}
          onChange={set("message")}
          aria-invalid={!!errors.message}
          aria-describedby={`${uid}-message-hint`}
          className={`${fieldBase} min-h-[112px] resize-y`}
          placeholder="Traffic fell after the replatform, and the category pages stopped ranking for anything but the brand."
        />
        <div className="flex items-baseline justify-between gap-3">
          <span id={`${uid}-message-hint`} className="text-[12px] text-[var(--faint)]">
            {errors.message ?? "Two sentences is plenty. Links welcome."}
          </span>
          {values.message.length > MAX_MESSAGE - 300 && (
            <span className={`text-[12px] tabular-nums ${values.message.length > MAX_MESSAGE ? "text-[var(--accent)]" : "text-[var(--faint)]"}`}>
              {values.message.length}/{MAX_MESSAGE}
            </span>
          )}
        </div>
      </div>

      {engagement ? (
        <p className="m-0 flex items-center gap-2 border-t border-[var(--rule-soft)] pt-4 text-[13px] text-[var(--muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          Starting from <span className="text-[var(--ink)]">{engagement}</span>
        </p>
      ) : (
        <p className="m-0 flex items-center gap-2 border-t border-[var(--rule-soft)] pt-4 text-[13px] text-[var(--faint)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--rule)]" aria-hidden="true" />
          No engagement picked yet — that's fine, we can find the right one together.
        </p>
      )}

      {status === "error" && (
        <div role="alert" className="flex flex-col gap-2 rounded-[4px] bg-[var(--accent-soft)] p-4">
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--accent)]">Didn't send</span>
          <p className="m-0 text-[14px] leading-[1.55] text-[var(--ink-soft)]">{failure}</p>
          <a
            href={`mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent("A note about " + (values.site || "my site"))}&body=${summary}`}
            className="w-fit text-[13.5px] font-medium text-[var(--ink)] underline decoration-[var(--accent)] underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            Open the same note in your mail app
          </a>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <Magnetic
          type="submit"
          disabled={sending}
          className="h-11 bg-[var(--accent)] px-5 text-[var(--surface)] hover:bg-[var(--accent-deep,var(--accent))]"
        >
          {sending ? (
            <>
              <motion.span
                aria-hidden="true"
                className="inline-block h-3 w-3 rounded-full border-[1.5px] border-current border-t-transparent"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              />
              Sending
            </>
          ) : (
            "Send the note"
          )}
        </Magnetic>
        <span aria-live="polite" className="text-[12.5px] text-[var(--faint)]">
          {sending ? "On its way…" : touched && !engagement ? "" : "No newsletter. No chasing."}
        </span>
      </div>
    </form>
  );
}
