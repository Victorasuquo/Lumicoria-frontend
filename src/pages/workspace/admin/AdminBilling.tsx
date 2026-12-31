/**
 * /workspace/admin/billing — full extended billing surface.
 *
 * Wires every endpoint on orgBillingApi (plan + cadence change,
 * cancel/uncancel, trial extend, credits topup + ledger, promo codes,
 * payment methods, upcoming invoice, billing alerts + dismiss,
 * billing-email + tax-id + PO, forecast usage + cost).
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CreditCard, Receipt, AlertTriangle, X, ExternalLink, Coins, BadgePercent,
} from "lucide-react";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { orgBillingApi, type OrgSubscription } from "@/services/workspaceApi";
import { billingApi } from "@/services/api";
import {
  GlassCard, SectionHeader, Button, Input, Skeleton, OrbEmptyState,
  KpiTile, CardGrid, BrandPill, PlanBadge, SeatCounter, TabBar,
} from "@/components/workspace/primitives";
import { tokens, STAGGER_FAST } from "@/components/workspace/tokens";
import { toast } from "sonner";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "invoices", label: "Invoices" },
  { id: "credits", label: "Credits" },
  { id: "promo", label: "Promo codes" },
  { id: "details", label: "Details" },
  { id: "forecast", label: "Forecast" },
  { id: "alerts", label: "Alerts" },
] as const;

type Tab = typeof TABS[number]["id"];

const fmtMoney = (n?: number, cur = "USD") =>
  n === undefined || n === null ? "—" : `${cur === "USD" ? "$" : ""}${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export const AdminBilling: React.FC = () => {
  const { activeOrgId } = useWorkspace();
  const [tab, setTab] = useState<Tab>("overview");
  const [sub, setSub] = useState<OrgSubscription | null>(null);
  const [usage, setUsage] = useState<any | null>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [credits, setCredits] = useState<any | null>(null);
  const [ledger, setLedger] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [methods, setMethods] = useState<any[]>([]);
  const [upcoming, setUpcoming] = useState<any | null>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [forecastU, setForecastU] = useState<any | null>(null);
  const [forecastC, setForecastC] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // form state
  const [promoCode, setPromoCode] = useState("");
  const [topupAmount, setTopupAmount] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [taxId, setTaxId] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [newPlan, setNewPlan] = useState<"team" | "business">("team");
  const [newCycle, setNewCycle] = useState<"monthly" | "yearly">("monthly");
  const [newSeats, setNewSeats] = useState(3);
  const [billingCountry, setBillingCountry] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const load = async () => {
    if (!activeOrgId) return;
    setLoading(true);
    try {
      const [s, u, inv, cr, led, pr, pm, up, al, fu, fc] = await Promise.all([
        orgBillingApi.subscription(activeOrgId).catch(() => null),
        orgBillingApi.usage(activeOrgId).catch(() => null),
        orgBillingApi.invoices(activeOrgId).catch(() => []),
        orgBillingApi.credits(activeOrgId).catch(() => null),
        orgBillingApi.creditsLedger(activeOrgId, 50).catch(() => []),
        orgBillingApi.promos(activeOrgId).catch(() => []),
        orgBillingApi.paymentMethods(activeOrgId).catch(() => []),
        orgBillingApi.upcomingInvoice(activeOrgId).catch(() => null),
        orgBillingApi.alerts(activeOrgId).catch(() => []),
        orgBillingApi.forecastUsage(activeOrgId).catch(() => null),
        orgBillingApi.forecastCost(activeOrgId).catch(() => null),
      ]);
      setSub(s as any); setUsage(u); setInvoices(inv as any);
      setCredits(cr); setLedger(Array.isArray(led) ? led as any : []);
      setPromos(Array.isArray(pr) ? pr as any : []); setMethods(Array.isArray(pm) ? pm as any : []);
      setUpcoming(up); setAlerts(Array.isArray(al) ? al as any : []);
      setForecastU(fu); setForecastC(fc);
    } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [activeOrgId]); // eslint-disable-line

  useEffect(() => {
    const url = new URL(window.location.href);
    const result = url.searchParams.get("billing");
    if (!result) return;
    url.searchParams.delete("billing");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    if (result === "canceled") {
      sessionStorage.removeItem("lumicoria.org_billing.checkout_id");
      toast.info("Checkout canceled. No changes were made.");
      return;
    }
    if (result !== "success") return;
    toast.info("Payment is processing. Your workspace plan will update after confirmation.");
    const checkoutId = sessionStorage.getItem("lumicoria.org_billing.checkout_id");
    if (!checkoutId) return;
    let attempts = 0;
    const timer = window.setInterval(async () => {
      attempts += 1;
      try {
        const checkout = await billingApi.getCheckoutStatus(checkoutId);
        if (checkout.status === "paid") {
          window.clearInterval(timer);
          sessionStorage.removeItem("lumicoria.org_billing.checkout_id");
          toast.success("Workspace payment confirmed.");
          await load();
        } else if (["failed", "canceled", "past_due"].includes(checkout.status)) {
          window.clearInterval(timer);
          toast.error("Workspace payment was not confirmed.");
        }
      } catch {
        if (attempts >= 15) window.clearInterval(timer);
      }
      if (attempts >= 15) window.clearInterval(timer);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [activeOrgId]); // eslint-disable-line

  const startCheckout = async () => {
    if (!activeOrgId || !/^[A-Z]{2}$/.test(billingCountry.toUpperCase()) || billingCountry.toUpperCase() === "XX") {
      toast.error("Enter your two-letter billing country code.");
      return;
    }
    setCheckoutLoading(true);
    try {
      const checkout = await billingApi.createCheckout({
        plan_key: newPlan,
        billing_cycle: newCycle,
        billing_country: billingCountry.toUpperCase(),
        scope: "organization",
        organization_id: activeOrgId,
        seats: newSeats,
      });
      sessionStorage.setItem("lumicoria.org_billing.checkout_id", checkout.checkout_id || checkout.session_id);
      window.location.href = checkout.checkout_url;
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Could not start workspace checkout.");
      setCheckoutLoading(false);
    }
  };

  const openPortal = async () => {
    if (!activeOrgId) return;
    try { const r = await orgBillingApi.portal(activeOrgId, window.location.href);
      if (r?.portal_url) window.location.href = r.portal_url; }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Portal failed."); }
  };

  const changePlan = async (plan: string) => {
    if (!activeOrgId) return;
    try { await orgBillingApi.changePlan(activeOrgId, { plan });
      toast.success(`Plan changed to ${plan}.`); await load(); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Plan change failed."); }
  };

  const changeCadence = async (cad: string) => {
    if (!activeOrgId) return;
    try { await orgBillingApi.changeCadence(activeOrgId, { cadence: cad });
      toast.success(`Cadence updated to ${cad}.`); await load(); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Cadence change failed."); }
  };

  const cancel = async () => {
    if (!activeOrgId || !confirm("Cancel subscription at period end?")) return;
    try { await orgBillingApi.cancel(activeOrgId); toast.success("Cancellation scheduled."); await load(); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Failed."); }
  };
  const uncancel = async () => {
    if (!activeOrgId) return;
    try { await orgBillingApi.uncancel(activeOrgId); toast.success("Cancellation reversed."); await load(); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Failed."); }
  };

  const applyPromo = async () => {
    if (!activeOrgId || !promoCode.trim()) return;
    try { await orgBillingApi.applyPromo(activeOrgId, { code: promoCode.trim() });
      toast.success("Promo applied."); setPromoCode(""); await load(); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Apply failed."); }
  };
  const removePromo = async (code: string) => {
    if (!activeOrgId) return;
    try { await orgBillingApi.removePromo(activeOrgId, code); await load(); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Remove failed."); }
  };

  const topup = async () => {
    const n = Number(topupAmount); if (!n || !activeOrgId) return;
    try { await orgBillingApi.topupCredits(activeOrgId, { amount: n });
      toast.success(`Top-up of ${n} credits queued.`); setTopupAmount(""); await load(); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Failed."); }
  };

  const saveDetails = async () => {
    if (!activeOrgId) return;
    try {
      if (billingEmail.trim()) await orgBillingApi.setBillingEmail(activeOrgId, { email: billingEmail.trim() });
      if (taxId.trim()) await orgBillingApi.setTaxId(activeOrgId, { tax_id: taxId.trim() });
      if (poNumber.trim()) await orgBillingApi.setPoNumber(activeOrgId, { po_number: poNumber.trim() });
      toast.success("Details saved.");
      setBillingEmail(""); setTaxId(""); setPoNumber("");
      await load();
    } catch (e: any) { toast.error(e?.response?.data?.detail || "Save failed."); }
  };

  const dismissAlert = async (id: string) => {
    if (!activeOrgId) return;
    try { await orgBillingApi.dismissAlert(activeOrgId, id);
      setAlerts(prev => prev.filter(a => a.id !== id)); }
    catch (e: any) { toast.error(e?.response?.data?.detail || "Failed."); }
  };

  if (!activeOrgId) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionHeader
        eyebrow="Admin"
        title="Billing & seats"
        subtitle="Plan, cadence, seats, invoices, credits, promo codes, and account details."
        right={sub?.provider === "stripe" || sub?.provider === "dodo" ? <Button tone="outline" onClick={openPortal}><ExternalLink size={14} /> Billing portal</Button> : undefined}
      />

      {(!sub || !["active", "trialing", "past_due"].includes(sub.status)) && (
        <GlassCard padding={20}>
          <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}>Start workspace billing</h3>
          <p style={{ color: tokens.SLATE_600, fontSize: 13 }}>Team and Business subscriptions use USD per-seat pricing. Your provider is selected by Lumicoria.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <select value={newPlan} onChange={event => {
              const plan = event.target.value as "team" | "business";
              setNewPlan(plan);
              setNewSeats(current => Math.max(plan === "business" ? 5 : 3, current));
            }}><option value="team">Team</option><option value="business">Business</option></select>
            <select value={newCycle} onChange={event => setNewCycle(event.target.value as "monthly" | "yearly")}><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select>
            <Input type="number" min={newPlan === "business" ? 5 : 3} max={newPlan === "business" ? 200 : 25} value={newSeats} onChange={event => setNewSeats(Math.min(newPlan === "business" ? 200 : 25, Math.max(newPlan === "business" ? 5 : 3, Number(event.target.value) || (newPlan === "business" ? 5 : 3))))} style={{ maxWidth: 90 }} />
            <Input maxLength={2} value={billingCountry} onChange={event => setBillingCountry(event.target.value.toUpperCase().slice(0, 2))} placeholder="Country (NG, US…)" style={{ maxWidth: 160 }} />
            <Button onClick={startCheckout} disabled={checkoutLoading}>{checkoutLoading ? "Opening checkout…" : "Continue to checkout"}</Button>
          </div>
        </GlassCard>
      )}

      {alerts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {alerts.map(a => (
            <GlassCard key={a.id} padding={14} style={{ borderLeft: `3px solid ${tokens.AMBER}` }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <AlertTriangle size={16} color={tokens.AMBER} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: tokens.INK, fontSize: 13 }}>{a.title || a.kind}</div>
                  {a.body && <div style={{ fontSize: 12, color: tokens.SLATE_600, marginTop: 3 }}>{a.body}</div>}
                </div>
                <button onClick={() => dismissAlert(a.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: tokens.SLATE_400 }}><X size={14} /></button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <TabBar tabs={TABS as any} active={tab} onChange={t => setTab(t as Tab)} />

      {tab === "overview" && (
        loading ? <GlassCard padding={20}><Skeleton height={20} /></GlassCard> :
        <>
          <CardGrid minCol={220} gap={14}>
            <KpiTile label="Plan" value={sub?.plan ? sub.plan[0].toUpperCase() + sub.plan.slice(1) : "Free"} sub={sub?.status || "—"} tone="accent" />
            <KpiTile label="Seats" value={`${sub?.seats_used ?? 0} / ${sub?.seats_purchased ?? 0}`} sub="active" />
            <KpiTile label="Credits" value={credits?.credits ?? 0} sub="available" />
            <KpiTile label="Next renewal" value={(sub as any)?.current_period_end ? new Date((sub as any).current_period_end).toLocaleDateString() : "—"} sub={(sub as any)?.cadence || "—"} />
          </CardGrid>

          <CardGrid minCol={300} gap={16}>
            <GlassCard padding={20}>
              <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}>Plan</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                <PlanBadge plan={sub?.plan || "free"} />
                <span style={{ fontSize: 12, color: tokens.SLATE_500 }}>{sub?.status}</span>
              </div>
              <SeatCounter used={sub?.seats_used ?? 0} purchased={sub?.seats_purchased ?? 0} style={{ marginTop: 12 }} />
              {sub?.provider === "stripe" && <div style={{ display: "flex", gap: 6, marginTop: 14, flexWrap: "wrap" }}>
                {["team", "business", "enterprise"].filter(p => p !== sub?.plan).map(p => (
                  <Button key={p} tone="outline" size="sm" onClick={() => changePlan(p)}>Switch to {p}</Button>
                ))}
              </div>}
              {sub?.provider === "stripe" && <div style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 11, color: tokens.SLATE_500, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>Cadence</span>
                {["monthly", "annual"].map(c => (
                  <button key={c} onClick={() => changeCadence(c)} style={{
                    padding: "5px 11px", borderRadius: 999, fontSize: 12, fontWeight: 600,
                    border: `1px solid ${(sub as any)?.cadence === c ? tokens.PURPLE : tokens.SLATE_200}`,
                    background: (sub as any)?.cadence === c ? `${tokens.PURPLE}10` : "white",
                    color: (sub as any)?.cadence === c ? tokens.PURPLE_DEEP : tokens.SLATE_700,
                    cursor: "pointer",
                  }}>{c}</button>
                ))}
              </div>}
              {sub?.provider === "stripe" && <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
                {(sub as any)?.cancel_at_period_end ? (
                  <Button tone="ghost" onClick={uncancel}>Resume subscription</Button>
                ) : (
                  <Button tone="ghost" onClick={cancel} style={{ color: tokens.RED }}>Cancel at period end</Button>
                )}
              </div>}
            </GlassCard>

            <GlassCard padding={20}>
              <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}>Usage this period</h3>
              {usage ? (
                <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 14 }}>
                  {/* Pooled across the whole org, which is how per-seat
                      allowances are sold -- one member can use more than
                      "their" share as long as the org total holds. */}
                  {([
                    { key: "ai_actions", label: "AI actions" },
                    { key: "documents", label: "Documents" },
                  ] as const).map(({ key, label }) => {
                    const meter: any = (usage as any)[key];
                    if (!meter || typeof meter.used !== "number") return null;
                    const unlimited = meter.unlimited || meter.limit < 0;
                    const ratio = unlimited || !meter.limit
                      ? 0
                      : Math.min(1, meter.used / meter.limit);
                    const bar = ratio >= 0.9 ? tokens.RED
                      : ratio >= 0.75 ? "#D97706" : tokens.PURPLE;
                    return (
                      <div key={key}>
                        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: tokens.INK }}>{label}</span>
                          <span style={{ fontSize: 13, color: tokens.SLATE_700 }}>
                            {unlimited
                              ? `${meter.used.toLocaleString()} used · unlimited`
                              : `${meter.used.toLocaleString()} of ${meter.limit.toLocaleString()}`}
                          </span>
                        </div>
                        {!unlimited && (
                          <>
                            <div style={{ marginTop: 6, height: 6, borderRadius: 9999, background: "rgba(0,0,0,0.08)", overflow: "hidden" }}>
                              <div style={{ width: `${Math.round(ratio * 100)}%`, height: "100%", borderRadius: 9999, background: bar, transition: "width .4s ease" }} />
                            </div>
                            <div style={{ fontSize: 11, color: tokens.SLATE_500, marginTop: 4 }}>
                              {Math.max(0, meter.remaining ?? (meter.limit - meter.used)).toLocaleString()} left this month · pooled across {usage.seats_purchased || 1} seat{(usage.seats_purchased || 1) === 1 ? "" : "s"}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}

                  <div style={{ display: "flex", gap: 18, flexWrap: "wrap", borderTop: "1px solid rgba(0,0,0,0.06)", paddingTop: 12 }}>
                    {([
                      ["Seats in use", `${usage.seats_used ?? 0} of ${usage.seats_purchased ?? 0}`],
                      ["Model calls", (usage as any).llm_calls?.toLocaleString?.() ?? "0"],
                      ["Tokens", (((usage as any).tokens_in || 0) + ((usage as any).tokens_out || 0)).toLocaleString()],
                    ] as const).map(([label, value]) => (
                      <div key={label}>
                        <div style={{ fontSize: 10, color: tokens.SLATE_500, fontWeight: 800, letterSpacing: 1.2, textTransform: "uppercase" }}>{label}</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: tokens.INK, marginTop: 2 }}>{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <span style={{ color: tokens.SLATE_500, fontSize: 13 }}>No usage data yet.</span>}
            </GlassCard>

            <GlassCard padding={20}>
              <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}>Payment methods</h3>
              {methods.length === 0 ? (
                <span style={{ color: tokens.SLATE_500, fontSize: 13, display: "block", marginTop: 8 }}>No payment methods on file.</span>
              ) : (
                <div style={{ marginTop: 10 }}>
                  {methods.map((m, i) => (
                    <div key={m.id || i} style={{
                      display: "flex", alignItems: "center", gap: 10, padding: "8px 0",
                      borderBottom: i < methods.length - 1 ? `1px solid ${tokens.SLATE_100}` : "none",
                    }}>
                      <CreditCard size={16} color={tokens.SLATE_500} />
                      <span style={{ fontSize: 13, color: tokens.INK }}>•••• {m.last4 || m.last_4 || "—"}</span>
                      <span style={{ fontSize: 11, color: tokens.SLATE_500, marginLeft: "auto" }}>{m.brand || ""} · exp {m.exp_month}/{m.exp_year}</span>
                      {m.is_default && <BrandPill tone="ghost" style={{ fontSize: 10 }}>Default</BrandPill>}
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            <GlassCard padding={20}>
              <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}>Upcoming invoice</h3>
              {upcoming ? (
                <>
                  <div style={{ fontFamily: tokens.DISPLAY_STACK, fontSize: 30, fontWeight: 700, marginTop: 8 }}>{fmtMoney(upcoming.amount, upcoming.currency)}</div>
                  <div style={{ fontSize: 12, color: tokens.SLATE_500 }}>Due {upcoming.due_date ? new Date(upcoming.due_date).toLocaleDateString() : "—"}</div>
                </>
              ) : <span style={{ color: tokens.SLATE_500, fontSize: 13, display: "block", marginTop: 8 }}>Nothing scheduled.</span>}
            </GlassCard>
          </CardGrid>
        </>
      )}

      {tab === "invoices" && (
        loading ? <GlassCard padding={20}><Skeleton height={20} /></GlassCard> :
        invoices.length === 0 ? <OrbEmptyState title="No invoices yet" body="Your first invoice lands when the period closes." /> :
        <GlassCard padding={6}>
          {invoices.map((inv, i) => (
            <motion.div key={inv.id || i} {...STAGGER_FAST(i)} style={{
              display: "grid", gridTemplateColumns: "auto 1fr auto auto auto", gap: 12, alignItems: "center",
              padding: "12px 16px", borderBottom: i < invoices.length - 1 ? `1px solid ${tokens.SLATE_100}` : "none",
            }}>
              <Receipt size={16} color={tokens.PURPLE} />
              <div>
                <div style={{ fontWeight: 600, color: tokens.INK, fontSize: 13 }}>{inv.number || inv.id?.slice(0, 12) || "—"}</div>
                <div style={{ fontSize: 11, color: tokens.SLATE_500 }}>{inv.period_start ? new Date(inv.period_start).toLocaleDateString() : ""} → {inv.period_end ? new Date(inv.period_end).toLocaleDateString() : ""}</div>
              </div>
              <BrandPill tone="ghost" style={{ fontSize: 11 }}>{inv.status || "open"}</BrandPill>
              <span style={{ fontFamily: tokens.DISPLAY_STACK, fontWeight: 700 }}>{fmtMoney(inv.amount || inv.total, inv.currency)}</span>
              {inv.invoice_pdf_url && <a href={inv.invoice_pdf_url} target="_blank" rel="noreferrer" style={{ color: tokens.PURPLE, fontSize: 12, fontWeight: 600, textDecoration: "none" }}>PDF</a>}
            </motion.div>
          ))}
        </GlassCard>
      )}

      {tab === "credits" && (
        <>
          <CardGrid minCol={220} gap={14}>
            <KpiTile label="Balance" value={credits?.credits ?? 0} sub="available" tone="accent" />
            <KpiTile label="USD value" value={`$${credits?.usd_value ?? 0}`} sub="estimated" />
            <KpiTile label="Ledger entries" value={ledger.length} sub="recent" />
          </CardGrid>
          <GlassCard padding={20}>
            <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}><Coins size={14} style={{ verticalAlign: "middle" }} /> Top up</h3>
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <Input type="number" min={1} value={topupAmount} onChange={e => setTopupAmount(e.target.value)} placeholder="Credits to purchase" />
              <Button tone="primary" onClick={topup} disabled={!topupAmount}>Continue</Button>
            </div>
          </GlassCard>
          <GlassCard padding={6}>
            {ledger.length === 0 ? <div style={{ padding: 18, color: tokens.SLATE_500 }}>No credit activity yet.</div> :
              ledger.map((e, i) => (
                <div key={e.id || i} style={{
                  display: "grid", gridTemplateColumns: "1fr auto auto", gap: 12, alignItems: "center",
                  padding: "10px 14px", borderBottom: i < ledger.length - 1 ? `1px solid ${tokens.SLATE_100}` : "none",
                  fontSize: 13,
                }}>
                  <span>{e.description || e.type}</span>
                  <span style={{ fontFamily: tokens.DISPLAY_STACK, fontWeight: 700, color: e.amount > 0 ? tokens.GREEN : tokens.RED }}>
                    {e.amount > 0 ? "+" : ""}{e.amount}
                  </span>
                  <span style={{ fontSize: 11, color: tokens.SLATE_500 }}>{new Date(e.created_at).toLocaleDateString()}</span>
                </div>
              ))}
          </GlassCard>
        </>
      )}

      {tab === "promo" && (
        <>
          <GlassCard padding={20}>
            <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}><BadgePercent size={14} style={{ verticalAlign: "middle" }} /> Apply a promo code</h3>
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <Input value={promoCode} onChange={e => setPromoCode(e.target.value)} placeholder="PROMO-CODE" />
              <Button tone="primary" onClick={applyPromo} disabled={!promoCode.trim()}>Apply</Button>
            </div>
          </GlassCard>
          {promos.length === 0 ? <OrbEmptyState title="No active promos" body="Codes you apply show up here." /> :
            <GlassCard padding={6}>
              {promos.map((p, i) => (
                <div key={p.code || i} style={{
                  display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 12, padding: "12px 16px", alignItems: "center",
                  borderBottom: i < promos.length - 1 ? `1px solid ${tokens.SLATE_100}` : "none",
                }}>
                  <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontWeight: 700 }}>{p.code}</span>
                  <span style={{ fontSize: 13, color: tokens.SLATE_600 }}>{p.description || "—"}</span>
                  <Button tone="ghost" size="sm" onClick={() => removePromo(p.code)} style={{ color: tokens.RED }}>Remove</Button>
                </div>
              ))}
            </GlassCard>}
        </>
      )}

      {tab === "details" && (
        <GlassCard padding={20}>
          <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}>Billing details</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 14 }}>
            <label>
              <div style={{ fontSize: 12, color: tokens.SLATE_500, marginBottom: 6, fontWeight: 600 }}>Billing email</div>
              <Input value={billingEmail} onChange={e => setBillingEmail(e.target.value)} placeholder={(sub as any)?.billing_email || "ar@yourcompany.com"} />
            </label>
            <label>
              <div style={{ fontSize: 12, color: tokens.SLATE_500, marginBottom: 6, fontWeight: 600 }}>Tax ID</div>
              <Input value={taxId} onChange={e => setTaxId(e.target.value)} placeholder={(sub as any)?.tax_id || "VAT / EIN / GSTIN"} />
            </label>
            <label>
              <div style={{ fontSize: 12, color: tokens.SLATE_500, marginBottom: 6, fontWeight: 600 }}>PO number</div>
              <Input value={poNumber} onChange={e => setPoNumber(e.target.value)} placeholder={(sub as any)?.po_number || "PO-12345"} />
            </label>
          </div>
          <div style={{ marginTop: 14 }}>
            <Button tone="primary" onClick={saveDetails}>Save details</Button>
          </div>
        </GlassCard>
      )}

      {tab === "forecast" && (
        <CardGrid minCol={340} gap={16}>
          <GlassCard padding={20}>
            <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}>Usage forecast</h3>
            <pre style={{ fontSize: 12, color: tokens.SLATE_700, background: tokens.SLATE_50, padding: 14, borderRadius: 10, marginTop: 10, whiteSpace: "pre-wrap", maxHeight: 280, overflow: "auto" }}>{forecastU ? JSON.stringify(forecastU, null, 2) : "—"}</pre>
          </GlassCard>
          <GlassCard padding={20}>
            <h3 style={{ margin: 0, fontFamily: tokens.DISPLAY_STACK, fontSize: 16 }}>Cost forecast</h3>
            <pre style={{ fontSize: 12, color: tokens.SLATE_700, background: tokens.SLATE_50, padding: 14, borderRadius: 10, marginTop: 10, whiteSpace: "pre-wrap", maxHeight: 280, overflow: "auto" }}>{forecastC ? JSON.stringify(forecastC, null, 2) : "—"}</pre>
          </GlassCard>
        </CardGrid>
      )}

      {tab === "alerts" && (
        alerts.length === 0 ? <OrbEmptyState title="No billing alerts" body="We'll flag overages, expiring cards, and trial deadlines here." /> :
        <GlassCard padding={6}>
          {alerts.map((a, i) => (
            <div key={a.id || i} style={{ display: "flex", gap: 12, padding: "12px 16px", alignItems: "center", borderBottom: i < alerts.length - 1 ? `1px solid ${tokens.SLATE_100}` : "none" }}>
              <AlertTriangle size={16} color={tokens.AMBER} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: tokens.INK, fontSize: 13 }}>{a.title || a.kind}</div>
                {a.body && <div style={{ fontSize: 12, color: tokens.SLATE_600 }}>{a.body}</div>}
              </div>
              <button onClick={() => dismissAlert(a.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: tokens.SLATE_400 }}><X size={14} /></button>
            </div>
          ))}
        </GlassCard>
      )}
    </div>
  );
};

export default AdminBilling;
