/**
 * UsageBlockedGate — the one place a blocked request becomes something the
 * user can act on.
 *
 * Mounted once, high in the tree. It listens for the `lumicoria:usage-blocked`
 * event that the axios interceptor dispatches on any 402 or 429, and shows a
 * dialog naming the limit that was hit and the way out.
 *
 * Before this existed there was no paywall, no upgrade modal and no blocking
 * screen anywhere in the product: the only in-app upsell was a toast wired to
 * a single screen, and every other 402 fell through to a generic error.
 */

import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Check, CreditCard, TrendingUp } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const ORG_PLANS = ["team", "business", "enterprise"];

interface BlockedDetail {
  status: number;
  body?: {
    cap?: string;
    current?: number;
    limit?: number;
    plan?: string;
    current_plan?: string;
    upgrade_suggested?: string | null;
    /** What the upgrade buys, computed server-side from PLAN_LIMITS so the
     *  sell can never promise more than the backend actually grants. */
    upgrade?: {
      plan: string;
      display_name: string;
      price_monthly: number | null;
      per_seat: boolean;
      highlights: Array<{
        label: string; from: number; to: number; unit: string; unlimited: boolean;
      }>;
      unlocks: string[];
    } | null;
    message?: string;
    code?: string;
  } | string;
  url?: string;
}

const CAP_LABELS: Record<string, string> = {
  ai_actions_per_month: "AI actions",
  agent_runs_per_month: "AI actions",
  documents_per_month: "document uploads",
  max_file_upload_mb: "file size",
  seats: "seats",
  custom_agents: "custom agents",
};

const title = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const UsageBlockedGate: React.FC = () => {
  const navigate = useNavigate();
  const [detail, setDetail] = useState<BlockedDetail | null>(null);

  const onBlocked = useCallback((event: Event) => {
    const custom = event as CustomEvent<BlockedDetail>;
    if (!custom.detail) return;
    setDetail(custom.detail);
  }, []);

  useEffect(() => {
    window.addEventListener("lumicoria:usage-blocked", onBlocked);
    return () => window.removeEventListener("lumicoria:usage-blocked", onBlocked);
  }, [onBlocked]);

  if (!detail) return null;

  const body = typeof detail.body === "object" && detail.body ? detail.body : {};
  const plan = (body.plan || body.current_plan || "free").toLowerCase();
  const capKey = body.cap || "";
  const capLabel = CAP_LABELS[capKey] || capKey.replace(/_/g, " ") || "plan limit";
  const upgradeTo = body.upgrade_suggested || null;
  const upgrade = body.upgrade || null;

  // Org plans are managed on the workspace admin page, which is gated behind
  // manage_billing; individual plans at /billing. Sending everyone to the admin
  // page drops non-admins on a screen they cannot open.
  const billingPath = ORG_PLANS.includes(plan) ? "/workspace/admin/billing" : "/billing";

  const headline =
    detail.status === 429
      ? "You are going a little fast"
      : `You have reached your ${capLabel} limit`;

  const explanation =
    typeof detail.body === "string"
      ? detail.body
      : body.message ||
        `Your ${plan} plan does not include any more ${capLabel} this month.`;

  const showNumbers =
    typeof body.current === "number" && typeof body.limit === "number" && body.limit > 0;

  const close = () => setDetail(null);

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-amber-50">
            <AlertCircle className="h-5 w-5 text-amber-600" aria-hidden="true" />
          </div>
          <DialogTitle>{headline}</DialogTitle>
          <DialogDescription className="pt-1">{explanation}</DialogDescription>
        </DialogHeader>

        {showNumbers && (
          <div className="rounded-lg bg-slate-50 p-4">
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium text-slate-700">{title(capLabel)} used</span>
              <span className="font-semibold text-slate-900">
                {body.current?.toLocaleString()} of {body.limit?.toLocaleString()}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-amber-500"
                style={{
                  width: `${Math.min(100, ((body.current || 0) / (body.limit || 1)) * 100)}%`,
                }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Your allowance resets at the start of next month.
            </p>
          </div>
        )}

        {upgrade && (upgrade.highlights.length > 0 || upgrade.unlocks.length > 0) && (
          <div className="rounded-lg border border-purple-200 bg-purple-50/60 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-purple-900">
                What {upgrade.display_name} gives you
              </span>
              {upgrade.price_monthly != null && (
                <span className="text-sm font-bold text-purple-900">
                  ${upgrade.price_monthly}
                  <span className="font-medium text-purple-700">
                    {upgrade.per_seat ? " /seat /mo" : " /mo"}
                  </span>
                </span>
              )}
            </div>

            {upgrade.highlights.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {upgrade.highlights.map((h) => (
                  <li key={h.label} className="flex items-center gap-2 text-sm">
                    <TrendingUp className="h-3.5 w-3.5 shrink-0 text-purple-600" aria-hidden="true" />
                    <span className="text-slate-700">{h.label}</span>
                    <span className="ml-auto font-medium text-slate-900">
                      <span className="text-slate-400 line-through">
                        {h.from.toLocaleString()}
                      </span>
                      {" → "}
                      <span className="text-purple-700">
                        {h.unlimited ? "Unlimited" : h.to.toLocaleString()}
                      </span>
                      {h.unit && !h.unit.startsWith("per") && (
                        <span className="ml-1 font-normal text-slate-500">{h.unit}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {upgrade.unlocks.length > 0 && (
              <ul className="mt-3 space-y-1.5 border-t border-purple-200/70 pt-3">
                {upgrade.unlocks.slice(0, 4).map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-slate-700">
                    <Check className="h-3.5 w-3.5 shrink-0 text-purple-600" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
                {upgrade.unlocks.length > 4 && (
                  <li className="pl-5.5 text-xs text-slate-500">
                    and {upgrade.unlocks.length - 4} more
                  </li>
                )}
              </ul>
            )}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={close}>
            Not now
          </Button>
          {detail.status === 402 && (
            <Button
              onClick={() => {
                close();
                navigate(billingPath);
              }}
            >
              <CreditCard className="mr-2 h-4 w-4" aria-hidden="true" />
              {upgradeTo ? `Upgrade to ${title(upgradeTo)}` : "Add payment details"}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UsageBlockedGate;
