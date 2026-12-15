import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Month, Service } from "./billing-utils";
import { money } from "./formatters";

const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const colors = { all: "var(--color-primary)", electric: "var(--color-electric)", water: "var(--color-water)" };

type ChartMonth = Month & { amount: number | null };
type ChartProps = {
  data: ChartMonth[];
  year: number;
  service: Service;
  showPayments: boolean;
};

export function BillingChart({ data, year, service, showPayments }: ChartProps) {
  return (
    <div className="h-52 min-w-0 sm:h-68">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          accessibilityLayer
          aria-label="Monthly amounts and usage. Use left and right arrow keys to explore."
          data={data}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
          barCategoryGap="20%"
        >
          <CartesianGrid vertical={false} stroke="var(--color-border)" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
            tickFormatter={(value) => names[value - 1]}
            minTickGap={4}
          />
          <YAxis
            width={44}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
            tickFormatter={(cents) => "$" + cents / 100}
          />
          <Tooltip
            cursor={{ fill: "var(--color-primary-soft)" }}
            isAnimationActive={false}
            filterNull={false}
            content={({ active, label }) => {
              const month = data[Number(label) - 1];
              if (!active || !month) return null;
              return (
                <div role="status" className="space-y-1 rounded-xl bg-foreground px-3 py-2 text-[13px] text-white shadow-lg">
                  <strong className="text-primary-soft">{names[month.month - 1]} {year}</strong>
                  <p className="flex justify-between gap-4">
                    {showPayments ? "Posted" : "Billed"}
                    <b>{month.amount !== null ? money(month.amount) : showPayments ? "None" : "No bill"}</b>
                  </p>
                  {month.electric !== null && (
                    <p className="flex justify-between gap-4">Electricity <b>{month.electric.toLocaleString("en-US")} kWh</b></p>
                  )}
                  {month.water !== null && (
                    <p className="flex justify-between gap-4">Water <b>{month.water.toLocaleString("en-US")} gal</b></p>
                  )}
                  {month.estimated && <p>Estimated usage</p>}
                </div>
              );
            }}
          />
          <Bar dataKey="amount" fill={colors[service]} radius={[5, 5, 0, 0]} maxBarSize={56} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
