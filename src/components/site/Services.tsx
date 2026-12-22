"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, Stagger, card } from "@/components/ui/parts";
import { ArrowRight, ArrowUpRight } from "@/components/ui/arrows";
import { GROUPS, SERVICES, type Service } from "@/components/site/serviceData";

function Chevron({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="relative mt-1.5 block h-[11px] w-[11px] flex-none text-[var(--accent)]"
    >
      <span className="absolute left-0 top-[5px] h-[1.5px] w-full bg-current" />
      <span
        className="absolute left-[5px] top-0 h-full w-[1.5px] bg-current transition-transform duration-200 ease-out"
        style={{ transform: open ? "scaleY(0)" : "scaleY(1)" }}
      />
    </span>
  );
}

function ServiceCard({
  service,
  open,
  onToggle,
  onPick,
}: {
  service: Service;
  open: boolean;
  onToggle: () => void;
  onPick: (name: string) => void;
}) {
  const panelId = `service-panel-${service.no}`;
  return (
    <article className={`${card} flex flex-col`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-start gap-4 rounded-[6px] px-5 pb-5 pt-5 text-left outline-none transition-colors hover:bg-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
      >
        <span className="mt-0.5 w-7 flex-none text-[11px] tabular-nums tracking-[0.1em] text-[var(--faint)]">
          {service.no}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="font-serif text-[23px] leading-[1.1] tracking-[-0.015em] text-[var(--ink)]">
            {service.name}
          </span>
          <span className="text-[14.5px] leading-[1.5] text-[var(--ink-soft)]">{service.win}</span>
          <span className="mt-0.5 text-[12.5px] leading-[1.5] text-[var(--faint)]">
            {open ? "Hide the detail" : service.line}
          </span>
        </span>
        <Chevron open={open} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mx-5 border-t border-[var(--rule)] pb-5 pt-4">
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {service.detail.map((d) => (
                  <li key={d} className="flex gap-3 text-[14px] leading-[1.55] text-[var(--muted)]">
                    <span
                      className="mt-[7px] h-[5px] w-[5px] flex-none rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                    {d}
                  </li>
                ))}
              </ul>

              {service.proof && (
                <p className="m-0 mt-4 flex flex-col gap-0.5 border-l-2 border-[var(--accent)] pl-3 text-[12.5px] leading-[1.5] text-[var(--faint)]">
                  <span className="text-[15px] font-medium tabular-nums text-[var(--ink)]">
                    {service.proof.figure}
                  </span>
                  <span>
                    {service.proof.label}{" "}
                    <a
                      href={service.proof.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-[var(--rule)] underline-offset-2 transition-colors hover:text-[var(--accent)]"
                    >
                      source
                    </a>
                  </span>
                </p>
              )}

              {service.link && (
                <a
                  href={service.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-[3px] text-[13px] font-medium text-[var(--accent)] underline decoration-[var(--rule)] underline-offset-4 transition-colors hover:text-[var(--accent-deep)]"
                >
                  {service.link.label}
                  <ArrowUpRight />
                </a>
              )}

              <button
                type="button"
                onClick={() => onPick(service.name)}
                className="mt-4 flex cursor-pointer items-center gap-1.5 rounded-[3px] text-[13px] text-[var(--ink)] outline-none transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Talk about {service.name.toLowerCase()}
                <ArrowRight />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

export default function Services({ onPick }: { onPick: (name: string) => void }) {
  const [open, setOpen] = useState<string | null>("01");

  return (
    <section
      id="services"
      className="scroll-mt-20 border-t border-[var(--rule)] bg-[var(--paper-deep)] px-5 py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <div className="flex flex-col gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--accent)]">
              The eleven services
            </span>
            <h2 className="m-0 max-w-[760px] text-[clamp(32px,4.8vw,56px)] leading-[1.03] tracking-[-0.02em] text-[var(--ink)]">
              Every part of search, in the order it pays.
            </h2>
            <p className="m-0 max-w-[620px] text-[16.5px] leading-[1.58] text-[var(--muted)]">
              Each service says what the work involves and what changes for your business. Most engagements start with
              an audit, then move through the four groups below in order.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 flex flex-col gap-14">
          {GROUPS.map((group, gi) => (
            <section key={group.title} aria-labelledby={`group-${gi}`}>
              <Reveal>
                <div className="flex flex-col gap-2 border-b border-[var(--rule)] pb-4 md:flex-row md:items-baseline md:justify-between md:gap-10">
                  <div className="flex items-baseline gap-3">
                    <span className="font-serif text-[15px] italic text-[var(--accent)]">{group.no}.</span>
                    <h3
                      id={`group-${gi}`}
                      className="m-0 text-[clamp(24px,2.6vw,31px)] leading-[1.1] text-[var(--ink)]"
                    >
                      {group.title}
                    </h3>
                  </div>
                  <p className="m-0 max-w-[440px] text-[13.5px] leading-[1.5] text-[var(--muted)]">{group.note}</p>
                </div>
              </Reveal>
              <Stagger className="mt-6 grid items-start gap-4 md:grid-cols-2">
                {SERVICES.filter((s) => s.group === gi).map((s) => (
                  <ServiceCard
                    key={s.no}
                    service={s}
                    open={open === s.no}
                    onToggle={() => setOpen((cur) => (cur === s.no ? null : s.no))}
                    onPick={onPick}
                  />
                ))}
              </Stagger>
            </section>
          ))}
        </div>

        <Reveal delay={0.05}>
          <p className="mt-12 max-w-[640px] text-[13px] leading-[1.6] text-[var(--faint)]">
            Not sure which one you need? That is what the audit is for. The figures quoted are published studies, linked
            at each source — they describe what is possible, not a promise for your site.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
