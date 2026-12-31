/**
 * Persistent "X of Y actions left" meter for the workspace sidebar.
 *
 * Usage used to be visible only on /billing, so the first a customer knew
 * about their allowance was the request that got refused. Running out is not
 * a surprise worth preserving: it costs them work in progress and costs us
 * the upgrade conversation happening while they are annoyed rather than while
 * they are productive.
 *
 * Deliberately quiet below 75% — a bar that is always shouting is a bar
 * people stop reading.
 */

import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { billingApi } from "@/services/api";
import { tokens } from "@/components/workspace/tokens";

interface Usage {
  plan: string;
  agent_runs: number;
  agent_runs_limit: number;
  documents_processed: number;
  documents_limit: number;
}

const ORG_PLANS = ["team", "business", "enterprise"];

/** Refresh often enough to feel live, rarely enough not to be chatty. */
const POLL_MS = 120_000;

export const UsageMeter: React.FC = () => {
  const [usage, setUsage] = useState<Usage | null>(null);
  const navigate = useNavigate();

  const load = useCallback(() => {
    billingApi.getUsage()
      .then((data: any) => setUsage(data))
      // Silent: a billing hiccup must not put an error box in the chrome of
      // every page. The paywall still fires on the real 402.
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, POLL_MS);

    // The 402/429 interceptor and the Celery usage-warning both broadcast;
    // refresh immediately rather than waiting out the poll.
    const refresh = () => load();
    window.addEventListener("lumicoria:usage-blocked", refresh);
    window.addEventListener("lumicoria:usage-changed", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("lumicoria:usage-blocked", refresh);
      window.removeEventListener("lumicoria:usage-changed", refresh);
    };
  }, [load]);

  if (!usage) return null;

  const limit = usage.agent_runs_limit ?? 0;
  // Unlimited plans have nothing to meter.
  if (limit < 0) return null;

  const used = usage.agent_runs ?? 0;
  const remaining = Math.max(0, limit - used);
  const ratio = limit > 0 ? Math.min(1, used / limit) : 0;
  const pct = Math.round(ratio * 100);

  const tone =
    ratio >= 1 ? { bar: "#DC2626", text: "#DC2626" }
    : ratio >= 0.9 ? { bar: "#DC2626", text: "#B91C1C" }
    : ratio >= 0.75 ? { bar: "#D97706", text: "#B45309" }
    : { bar: tokens.PURPLE, text: tokens.SLATE_500 };

  const billingPath = ORG_PLANS.includes((usage.plan || "").toLowerCase())
    ? "/workspace/admin/billing"
    : "/billing";

  const prompt =
    ratio >= 1 ? "Allowance used up — upgrade to carry on"
    : ratio >= 0.9 ? "Almost out — upgrade before you are blocked"
    : ratio >= 0.75 ? "Running low"
    : null;

  return (
    <div style={{ marginTop: 18, padding: "0 4px" }}>
      <div style={{
        fontSize: 10, color: tokens.SLATE_500, fontWeight: 800,
        letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8,
      }}>
        This month
      </div>

      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, color: tokens.INK, fontWeight: 600 }}>
          {remaining.toLocaleString()} left
        </span>
        <span style={{ fontSize: 11, color: tokens.SLATE_500 }}>
          {used.toLocaleString()}/{limit.toLocaleString()}
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`AI actions used this month: ${used} of ${limit}`}
        style={{
          marginTop: 6, height: 5, borderRadius: 9999,
          background: "rgba(0,0,0,0.08)", overflow: "hidden",
        }}
      >
        <div style={{
          width: `${pct}%`, height: "100%", borderRadius: 9999,
          background: tone.bar, transition: "width .4s ease",
        }} />
      </div>

      <div style={{ fontSize: 10, color: tokens.SLATE_500, marginTop: 5 }}>
        AI actions · resets on the 1st
      </div>

      {prompt && (
        <button
          type="button"
          onClick={() => navigate(billingPath)}
          style={{
            marginTop: 8, width: "100%", textAlign: "left", cursor: "pointer",
            border: `1px solid ${tone.bar}33`, background: `${tone.bar}11`,
            color: tone.text, borderRadius: 8, padding: "7px 9px",
            fontSize: 11, fontWeight: 600, lineHeight: 1.35,
          }}
        >
          {prompt} →
        </button>
      )}
    </div>
  );
};

export default UsageMeter;
