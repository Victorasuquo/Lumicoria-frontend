import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import adminApi, { type UnitEconomics } from "@/services/adminApi";
import { Card, Kpi, Loading, PageHeader, StatusPill } from "./adminUi";

const PLAN_COLORS = ["#6C4AB0", "#0EA5E9", "#F97316", "#16A34A", "#334155", "#9B87F5"];
const money = (value: number) => `$${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const pct = (value: number) => `${Math.round(Number(value || 0) * 100)}%`;

const AdminFinance: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [unit, setUnit] = useState<UnitEconomics | null>(null);
  useEffect(() => { adminApi.finance().then(setData); }, []);
  useEffect(() => { adminApi.unitEconomics().then(setUnit).catch(() => setUnit(null)); }, []);
  if (!data) return <><PageHeader title="Finance" /><Loading /></>;

  const byPlan = data.by_plan || Object.entries(data.mrr_by_plan || {}).map(([plan, value]: any) => ({ plan, mrr_usd: Number(value), accounts: 0, arpu_usd: 0 }));
  const seat = data.seat_utilization || {};

  return (
    <div>
      <PageHeader eyebrow="Revenue" title="Finance" subtitle={`MRR, ARR, ARPU, seats, invoices, and plan mix. Computed ${new Date(data.computed_at).toLocaleString()}`} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <Kpi label="MRR" value={money(data.mrr_usd)} hint={`${money(data.arr_usd)} ARR`} />
        <Kpi label="Org MRR" value={money(data.org_mrr_usd)} hint={`${data.paying_orgs || 0} paying orgs`} />
        <Kpi label="Revenue MTD" value={money(data.revenue_mtd_usd)} />
        <Kpi label="ARPU" value={money(data.arpu_usd)} hint={`${data.paying_accounts || 0} paying accounts`} />
        <Kpi label="Paying users" value={data.paying_users || 0} />
        <Kpi label="Comped MRR" value={money(data.comped_mrr_usd)} hint={`${data.comped_count || 0} accounts`} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="text-lg font-black">Revenue trend</h2>
          <p className="mt-1 text-sm text-slate-500">Paid and succeeded invoices grouped by month.</p>
          <div className="mt-5 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenue_by_month || []} margin={{ left: -8, right: 8, top: 8 }}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip formatter={(value: any) => money(Number(value))} />
                <Bar dataKey="revenue_usd" fill="#6C4AB0" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-black">MRR by plan</h2>
          <div className="mt-5 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byPlan} dataKey="mrr_usd" nameKey="plan" innerRadius={54} outerRadius={86} paddingAngle={3}>
                  {byPlan.map((_: any, index: number) => <Cell key={index} fill={PLAN_COLORS[index % PLAN_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(value: any) => money(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {byPlan.map((row: any, index: number) => (
              <div key={row.plan} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-bold capitalize">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: PLAN_COLORS[index % PLAN_COLORS.length] }} />
                  {row.plan}
                </span>
                <span className="text-slate-500">{money(row.mrr_usd)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="text-lg font-black">Seat utilization</h2>
          <div className="mt-4 text-4xl font-black">{pct(seat.rate)}</div>
          <p className="mt-2 text-sm text-slate-500">{seat.used || 0} used of {seat.purchased || 0} purchased seats.</p>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-[#6C4AB0]" style={{ width: `${Math.min(100, Number(seat.rate || 0) * 100)}%` }} />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-black">Invoice status</h2>
          <div className="mt-4 space-y-2">
            {Object.entries(data.invoice_status_counts || {}).map(([status, count]: any) => (
              <div key={status} className="flex items-center justify-between text-sm">
                <span className="font-bold capitalize">{status}</span>
                <StatusPill tone={["paid", "succeeded"].includes(status) ? "ok" : status === "open" ? "warn" : "neutral"}>{count}</StatusPill>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-black">Plan economics</h2>
          <div className="mt-4 space-y-3">
            {byPlan.slice(0, 5).map((row: any) => (
              <div key={row.plan} className="rounded-2xl bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-black capitalize">{row.plan}</span>
                  <span className="text-sm text-slate-500">{row.accounts || 0} accounts</span>
                </div>
                <div className="mt-1 text-xs text-slate-500">{money(row.arpu_usd)} ARPU</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {unit && (
        <Card className="mt-6 overflow-hidden p-0">
          <div className="border-b border-slate-100 p-5">
            <h2 className="text-lg font-black">Unit economics</h2>
            <p className="mt-1 text-sm text-slate-500">
              What one AI action actually costs, measured from recorded token spend,
              and what that does to each plan if a customer uses their whole allowance.
            </p>
          </div>

          <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-4">
            <Kpi
              label="Cost per AI action"
              value={`$${unit.cost_per_action_usd.effective.toFixed(4)}`}
              hint={unit.cost_per_action_usd.is_measured
                ? `Measured over ${unit.cost_per_action_usd.sample_actions.toLocaleString()} actions`
                : `Still the $${unit.cost_per_action_usd.assumed} estimate. Needs ${unit.cost_per_action_usd.sample_needed.toLocaleString()} actions, have ${unit.cost_per_action_usd.sample_actions.toLocaleString()}.`}
            />
            <Kpi
              label="Cost of a free user"
              value={unit.free_tier_cost_at_full_usage_usd === null
                ? "—"
                : money(unit.free_tier_cost_at_full_usage_usd)}
              hint="If they use the whole free allowance"
            />
            <Kpi label="LLM spend" value={money(unit.totals.cost_usd)} hint={`${unit.totals.llm_calls.toLocaleString()} provider calls`} />
            <Kpi
              label="Tokens"
              value={`${(unit.totals.tokens_in + unit.totals.tokens_out).toLocaleString()}`}
              hint={`${unit.totals.tokens_in.toLocaleString()} in / ${unit.totals.tokens_out.toLocaleString()} out`}
            />
          </div>

          {!unit.cost_per_action_usd.is_measured && (
            <div className="mx-5 mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <strong className="font-bold">Not enough traffic yet.</strong>{" "}
              The margins below use the {`$${unit.cost_per_action_usd.assumed}`} estimate the plans were
              sized against, not a measured figure. Treat per-seat plans as provisional
              until this says measured.
            </div>
          )}

          {unit.plans_losing_money.length > 0 && (
            <div className="mx-5 mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <strong className="font-bold">
                {unit.plans_losing_money.length} plan{unit.plans_losing_money.length === 1 ? "" : "s"} lose
                money at full usage:
              </strong>{" "}
              {unit.plans_losing_money.join(", ")}.
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-4">Plan</th><th>Price</th><th>Allowance</th>
                  <th>Cost at full use</th><th>Margin</th><th>Margin %</th><th>Verdict</th>
                </tr>
              </thead>
              <tbody>
                {unit.by_plan.map((row) => (
                  <tr key={row.plan} className="border-t border-slate-100">
                    <td className="p-4 font-bold capitalize">{row.plan}</td>
                    <td>{money(row.price_usd)}{row.per_seat ? " /seat" : ""}</td>
                    <td className="text-slate-500">
                      {row.allowance_actions < 0
                        ? "Unlimited"
                        : `${row.allowance_actions.toLocaleString()}${row.per_seat ? " /seat" : ""}`}
                    </td>
                    <td>{row.cost_at_full_usage_usd === null ? "—" : money(row.cost_at_full_usage_usd)}</td>
                    <td className={row.loses_money_at_full_usage ? "font-bold text-red-600" : ""}>
                      {row.margin_at_full_usage_usd === null ? "—" : money(row.margin_at_full_usage_usd)}
                    </td>
                    <td>{row.margin_at_full_usage_pct === null ? "—" : pct(row.margin_at_full_usage_pct)}</td>
                    <td>
                      {row.margin_at_full_usage_usd === null
                        ? <StatusPill>Unmetered</StatusPill>
                        : row.is_free_tier
                        ? <StatusPill>Acquisition cost</StatusPill>
                        : row.loses_money_at_full_usage
                          ? <StatusPill tone="bad">Loses money</StatusPill>
                          : (row.margin_at_full_usage_pct ?? 0) < 0.5
                            ? <StatusPill tone="warn">Thin</StatusPill>
                            : <StatusPill tone="ok">Healthy</StatusPill>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {unit.by_period.length > 0 && (
            <div className="border-t border-slate-100 p-5">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">Cost per action by month</h3>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={unit.by_period} margin={{ left: -8, right: 8, top: 8 }}>
                    <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                    <Tooltip formatter={(value: any) => `$${Number(value).toFixed(4)}`} />
                    <Bar dataKey="cost_per_action_usd" fill="#0EA5E9" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </Card>
      )}

      <Card className="mt-6 overflow-hidden p-0">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-black">Recent paid invoices</h2>
          <p className="mt-1 text-sm text-slate-500">Latest paid revenue records from the invoice collection.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
              <tr><th className="p-4">Invoice</th><th>Status</th><th>Amount</th><th>Customer</th><th>Paid</th></tr>
            </thead>
            <tbody>
              {(data.recent_invoices || []).map((invoice: any) => (
                <tr key={invoice.id || invoice._id} className="border-t border-slate-100">
                  <td className="p-4 font-bold">{invoice.number || invoice.stripe_invoice_id || invoice.id || invoice._id}</td>
                  <td><StatusPill tone="ok">{invoice.status}</StatusPill></td>
                  <td>{money(Number(invoice.amount_paid ?? invoice.amount ?? 0) / 100)}</td>
                  <td className="text-slate-500">{invoice.customer_email || invoice.user_id || invoice.organization_id || "unknown"}</td>
                  <td className="text-slate-500">{invoice.paid_at || invoice.created_at ? new Date(invoice.paid_at || invoice.created_at).toLocaleString() : "unknown"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default AdminFinance;
