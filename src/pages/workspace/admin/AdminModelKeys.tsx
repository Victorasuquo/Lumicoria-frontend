/**
 * /workspace/admin/model-keys — bring your own model key (BYOK).
 *
 * Store your own provider key and your inference runs on your account: your
 * rate limits, your data-processing agreement, your bill.
 *
 * Two things the page states plainly, because both surprise people:
 * a key is only "active" once the provider has actually answered a call with
 * it, and a key that stops working fails your requests rather than quietly
 * reverting to Lumicoria's account.
 */

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, CircleSlash, KeyRound, RefreshCw, Trash2 } from "lucide-react";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { enterpriseApi, type ModelKeyRow } from "@/services/workspaceApi";
import { GlassCard, SectionHeader, Button, Input, Skeleton } from "@/components/workspace/primitives";
import { tokens } from "@/components/workspace/tokens";
import { getErrorMessage } from "@/services/api";
import { toast } from "sonner";

const PROVIDER_LABELS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
  mistral: "Mistral",
  perplexity: "Perplexity",
};

const STATUS: Record<string, { label: string; color: string; hint: string }> = {
  active: {
    label: "Active", color: "#16A34A",
    hint: "Verified with the provider. Your traffic runs on this key.",
  },
  pending: {
    label: "Not verified", color: "#D97706",
    hint: "Stored but never confirmed. Verify it before relying on it.",
  },
  invalid: {
    label: "Rejected", color: "#DC2626",
    hint: "The provider refused this key. Requests will fail until it is replaced.",
  },
  disabled: {
    label: "Paused", color: tokens.SLATE_500,
    hint: "Stored but not in use. Your traffic runs on Lumicoria's account.",
  },
};

export const AdminModelKeys: React.FC = () => {
  const { activeOrgId } = useWorkspace();
  const [providers, setProviders] = useState<string[]>([]);
  const [keys, setKeys] = useState<ModelKeyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [provider, setProvider] = useState("openai");
  const [secret, setSecret] = useState("");

  const load = useCallback(() => {
    if (!activeOrgId) return;
    setLoading(true);
    enterpriseApi.listModelKeys(activeOrgId)
      .then((data) => {
        setProviders(data.supported_providers || []);
        setKeys(data.keys || []);
        if (data.supported_providers?.length && !data.supported_providers.includes(provider)) {
          setProvider(data.supported_providers[0]);
        }
      })
      .catch((e) => toast.error(getErrorMessage(e)))
      .finally(() => setLoading(false));
    // `provider` intentionally omitted: reloading must not fight the picker.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOrgId]);

  useEffect(load, [load]);

  const save = async () => {
    if (!activeOrgId || !secret.trim()) return;
    setBusy("save");
    try {
      await enterpriseApi.setModelKey(activeOrgId, { provider, api_key: secret.trim() });
      // Clear immediately: there is no reveal endpoint and no reason to keep
      // the plaintext sitting in a form field after it has been stored.
      setSecret("");
      toast.success(`${PROVIDER_LABELS[provider] || provider} key verified and in use.`);
      load();
    } catch (e) { toast.error(getErrorMessage(e)); }
    finally { setBusy(null); }
  };

  const act = async (key: string, fn: () => Promise<unknown>, done: string) => {
    setBusy(key);
    try { await fn(); toast.success(done); load(); }
    catch (e) { toast.error(getErrorMessage(e)); }
    finally { setBusy(null); }
  };

  if (!activeOrgId) return null;

  const unconfigured = providers.filter((p) => !keys.some((k) => k.provider === p));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionHeader
        eyebrow="Admin"
        title="Model keys"
        subtitle="Run inference on your own provider account. Available on Enterprise."
      />

      <GlassCard padding={18}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <KeyRound size={20} color={tokens.PURPLE} />
          <div style={{ fontSize: 13, color: tokens.SLATE_500, lineHeight: 1.6 }}>
            Keys are encrypted before storage and never shown again — there is no way to read one
            back, including by us. If you lose a key, rotate it at the provider.
            <br />
            If one of your keys stops working, requests using it <strong>fail</strong> rather than
            falling back to Lumicoria's account, so your traffic never silently leaves your
            boundary or lands on our bill.
          </div>
        </div>
      </GlassCard>

      {loading ? <GlassCard padding={20}><Skeleton height={16} /></GlassCard> : (
        <>
          {keys.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {keys.map((row) => {
                const meta = STATUS[row.status] || STATUS.pending;
                const isBusy = busy === row.provider;
                return (
                  <GlassCard key={row.provider} padding={16}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                      {row.status === "active"
                        ? <CheckCircle2 size={20} color={meta.color} />
                        : row.status === "disabled"
                          ? <CircleSlash size={20} color={meta.color} />
                          : <AlertTriangle size={20} color={meta.color} />}
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ fontWeight: 700, color: tokens.INK }}>
                          {PROVIDER_LABELS[row.provider] || row.provider}
                          <span style={{ color: meta.color, fontSize: 12, marginLeft: 10 }}>
                            {meta.label}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: tokens.SLATE_500, marginTop: 2 }}>
                          {meta.hint}
                        </div>
                        <div style={{ fontSize: 11, fontFamily: "monospace", color: tokens.SLATE_500, marginTop: 6 }}>
                          ····{row.last4} · {row.fingerprint}
                          {row.verified_at ? ` · verified ${new Date(row.verified_at).toLocaleDateString()}` : ""}
                        </div>
                        {row.last_error && (
                          <div style={{ fontSize: 11, color: "#DC2626", marginTop: 4 }}>{row.last_error}</div>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Button
                          tone="outline" size="sm" disabled={isBusy}
                          onClick={() => act(row.provider,
                            () => enterpriseApi.verifyModelKey(activeOrgId, row.provider),
                            "Key re-checked.")}
                        >
                          <RefreshCw size={13} /> Verify
                        </Button>
                        <Button
                          tone="outline" size="sm" disabled={isBusy}
                          onClick={() => act(row.provider,
                            () => enterpriseApi.toggleModelKey(
                              activeOrgId, row.provider, row.status === "disabled"),
                            row.status === "disabled"
                              ? "Key resumed — verify it before relying on it."
                              : "Key paused. Traffic moves to Lumicoria's account.")}
                        >
                          {row.status === "disabled" ? "Resume" : "Pause"}
                        </Button>
                        <Button
                          tone="outline" size="sm" disabled={isBusy}
                          onClick={() => act(row.provider,
                            () => enterpriseApi.deleteModelKey(activeOrgId, row.provider),
                            "Key removed.")}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}

          <GlassCard padding={20}>
            <div style={{ fontWeight: 800, color: tokens.INK, marginBottom: 14 }}>
              {keys.length ? "Add or replace a key" : "Add your first key"}
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
              <div style={{ minWidth: 180 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: tokens.SLATE_500, display: "block", marginBottom: 6 }}>
                  Provider
                </label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  style={{
                    width: "100%", padding: "10px 12px", borderRadius: 10,
                    border: "1px solid rgba(0,0,0,0.12)", background: "#fff",
                    color: tokens.INK, fontSize: 14,
                  }}
                >
                  {providers.map((p) => (
                    <option key={p} value={p}>{PROVIDER_LABELS[p] || p}</option>
                  ))}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 260 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: tokens.SLATE_500, display: "block", marginBottom: 6 }}>
                  API key
                </label>
                <Input
                  type="password" autoComplete="off" placeholder="paste the key"
                  value={secret} onChange={(e) => setSecret(e.target.value)}
                />
              </div>
              <Button onClick={save} disabled={busy === "save" || !secret.trim()}>
                {busy === "save" ? "Calling the provider…" : "Save and verify"}
              </Button>
            </div>
            <div style={{ fontSize: 11, color: tokens.SLATE_500, marginTop: 10 }}>
              We make one small call with the key before storing it. A key the provider rejects is
              never saved as working.
            </div>
            {unconfigured.length > 0 && keys.length > 0 && (
              <div style={{ fontSize: 11, color: tokens.SLATE_500, marginTop: 8 }}>
                No key yet for {unconfigured.map((p) => PROVIDER_LABELS[p] || p).join(", ")} — those
                run on Lumicoria's account.
              </div>
            )}
          </GlassCard>
        </>
      )}
    </div>
  );
};

export default AdminModelKeys;
