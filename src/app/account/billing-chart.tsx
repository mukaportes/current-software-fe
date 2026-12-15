import { useState } from "react";
import type { Month } from "./billing-utils";
import { money } from "./formatters";

const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const metrics = [
  { key: "cents", label: "New charges", color: "bg-teal-700", format: money },
  { key: "electric", label: "Electricity", color: "bg-amber-500", format: (v: number) => v.toLocaleString("en-US") + " kWh" },
  { key: "water", label: "Water", color: "bg-sky-600", format: (v: number) => v.toLocaleString("en-US") + " gal" },
] as const;

type Metric = (typeof metrics)[number];

function Series({ months, metric }: { months: Month[]; metric: Metric }) {
  const values = months.map((month) => month[metric.key]);
  const total = values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const max = Math.max(1, ...values.map((value) => Math.abs(value ?? 0)));

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-sm font-medium">
        <h3 className="flex items-center gap-2">
          <span className={`size-2.5 rounded-sm ${metric.color}`} />
          {metric.label}
        </h3>
        <span>{metric.format(total)}</span>
      </div>
      <div aria-hidden="true" className="relative mt-3 grid h-24 grid-cols-12 items-end border-b border-zinc-200">
        <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-zinc-200" />
        {values.map((value, index) => (
          <div key={names[index]} className="relative flex h-full flex-col items-center justify-end">
            {value === null ? (
              <span className="text-xs text-zinc-400">–</span>
            ) : (
              <>
                <span className="mb-1 hidden text-[11px] text-zinc-600 lg:block">
                  {metric.key === "cents" ? money(value) : value.toLocaleString("en-US")}
                </span>
                <div
                  className={`w-3/5 max-w-10 rounded-t-sm ${metric.color}`}
                  style={{ height: `${(Math.abs(value) / max) * 76}%` }}
                />
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function BillingChart({ months }: { months: Month[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const visible = metrics.filter(({ key }) => months.some((month) => month[key] !== null));

  return (
    <figure className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-6">
      <figcaption className="sr-only">Monthly charges and usage. Select a month for exact values.</figcaption>
      <div className="relative space-y-5">
        {visible.map((metric) => <Series key={metric.key} metric={metric} months={months} />)}
        <div className="absolute inset-x-0 top-8 bottom-0 grid grid-cols-12">
          {months.map((month, index) => {
            const values = visible.map(({ key, label, format }) => {
              const value = month[key];
              return label + " " + (value === null ? "unavailable" : format(value));
            });
            if (month.estimated) values.push("Estimated reading");
            const name = names[index];
            return (
              <button
                key={name}
                type="button"
                aria-label={[name, ...values].join(", ")}
                onClick={() => setSelected(index)}
                onMouseEnter={() => setSelected(index)}
                onMouseLeave={() => setSelected(null)}
                onFocus={() => setSelected(index)}
                onBlur={() => setSelected(null)}
                onKeyDown={(event) => { if (event.key === "Escape") setSelected(null); }}
                className="relative cursor-pointer rounded focus-visible:outline-teal-800"
              >
                {selected === index && (
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-zinc-950/5">
                    <span className={`absolute top-0 z-10 rounded-lg bg-zinc-900 p-3 text-left text-xs leading-5 whitespace-nowrap text-white shadow-lg ${index < 6 ? "left-0" : "right-0"}`}>
                      <strong>{name}</strong>
                      {values.map((text) => <span key={text} className="block">{text}</span>)}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div aria-hidden="true" className="mt-2 grid grid-cols-12 text-center text-[10px] text-zinc-600 sm:text-xs">
        {months.map(({ month, estimated }) => <span key={month}>{names[month - 1]}{estimated && "*"}</span>)}
      </div>
      {months.some((month) => month.estimated) && (
        <p className="mt-3 text-xs text-zinc-600">* Includes estimated usage</p>
      )}
    </figure>
  );
}
