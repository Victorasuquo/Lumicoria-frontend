/**
 * /workspace/admin/encryption — the key your data at rest is wrapped under.
 *
 * The page is blunt about one thing on purpose: whether Lumicoria can still
 * decrypt. A customer-managed key is only meaningful if revoking it locks us
 * out, so the status line says which of the two is true rather than showing a
 * green tick for "encryption on".
 */

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, Lock, ShieldAlert, ShieldCheck } from "lucide-react";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import {
  enterpriseApi,
  type EncryptionKeyConfig,
  type EncryptionKeyPayload,
} from "@/services/workspaceApi";
import { GlassCard, SectionHeader, Button, Input, Skeleton } from "@/components/workspace/primitives";
import { tokens } from "@/components/workspace/tokens";
import { getErrorMessage } from "@/services/api";
import { toast } from "sonner";

type Provider = "platform" | "aws_kms" | "gcp_kms";

const PROVIDERS: { id: Provider; label: string; description: string }[] = [
  {
    id: "platform",
    label: "Lumicoria-managed",
    description:
      "We hold the key. Your data is encrypted at rest, but we can decrypt it. This is the default.",
  },
  {
    id: "aws_kms",
    label: "Your AWS KMS key",
    description:
      "The key stays in your AWS account. Revoke the role and we can no longer read your data.",
  },
  {
    id: "gcp_kms",
    label: "Your Google Cloud KMS key",
    description:
      "The key stays in your GCP project. Remove our permission and we can no longer read your data.",
  },
];

const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: tokens.SLATE_500, marginBottom: 6, display: "block",
};

export const AdminEncryption: React.FC = () => {
  const { activeOrgId } = useWorkspace();
  const [config, setConfig] = useState<EncryptionKeyConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [provider, setProvider] = useState<Provider>("platform");
  const [form, setForm] = useState<Record<string, string>>({});

  const load = useCallback(() => {
    if (!activeOrgId) return;
    setLoading(true);
    enterpriseApi.getEncryptionKey(activeOrgId)
      .then((data) => { setConfig(data); setProvider((data?.provider as Provider) || "platform"); })
      .catch((e) => toast.error(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [activeOrgId]);

  useEffect(load, [load]);

  const field = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    if (!activeOrgId) return;
    const payload: EncryptionKeyPayload = { provider, enabled: provider !== "platform" };
    if (provider === "aws_kms") {
      Object.assign(payload, {
        key_arn: form.key_arn?.trim(),
        region: form.region?.trim(),
        role_arn: form.role_arn?.trim(),
        external_id: form.external_id?.trim() || undefined,
      });
    } else if (provider === "gcp_kms") {
      Object.assign(payload, {
        key_name: form.key_name?.trim(),
        service_account_json: form.service_account_json?.trim() || undefined,
      });
    }
    setSaving(true);
    try {
      const updated = await enterpriseApi.setEncryptionKey(activeOrgId, payload);
      setConfig(updated);
      toast.success(
        updated.customer_managed
          ? "Your key is active. Lumicoria can no longer decrypt without it."
          : "Encryption key updated.",
      );
    } catch (e) {
      // The backend verifies against the live key before accepting it, so a
      // failure here is the real reason the key will not work in production.
      toast.error(getErrorMessage(e));
      load();
    } finally {
      setSaving(false);
    }
  };

  const test = async () => {
    if (!activeOrgId) return;
    setTesting(true);
    try {
      const health = await enterpriseApi.testEncryptionKey(activeOrgId);
      toast.success(
        health.ok
          ? `Key responded. ${health.customer_managed ? "Customer-managed." : "Lumicoria-managed."}`
          : "The key did not round-trip a test value.",
      );
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setTesting(false);
    }
  };

  const revert = async () => {
    if (!activeOrgId) return;
    try {
      const updated = await enterpriseApi.disableEncryptionKey(activeOrgId);
      setConfig(updated);
      toast.warning(
        "New data now uses Lumicoria-managed keys. Keep your old key available — data already sealed with it needs it.",
        { duration: 10000 },
      );
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (!activeOrgId) return null;

  const customerManaged = !!config?.customer_managed;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionHeader
        eyebrow="Admin"
        title="Encryption keys"
        subtitle="Choose which key your data at rest is encrypted under. Available on Enterprise."
      />

      {loading ? <GlassCard padding={20}><Skeleton height={16} /></GlassCard> : (
        <>
          {/* The honest status line. Not "encryption: on". */}
          <GlassCard padding={18} style={{ borderColor: customerManaged ? tokens.PURPLE : undefined }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
              {customerManaged
                ? <ShieldCheck size={22} color={tokens.PURPLE} />
                : <Lock size={22} color={tokens.SLATE_500} />}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: tokens.INK }}>
                  {customerManaged
                    ? "Encrypted with your key — Lumicoria cannot decrypt without it"
                    : "Encrypted with a Lumicoria-managed key — Lumicoria can decrypt"}
                </div>
                <div style={{ fontSize: 13, color: tokens.SLATE_500, marginTop: 4 }}>
                  {customerManaged
                    ? "Revoke our access at your cloud provider and your data becomes unreadable to us immediately."
                    : "Your data is encrypted at rest. Switch to your own KMS key below if you need us locked out."}
                </div>
                {config?.active_key_ref && (
                  <div style={{ fontSize: 11, fontFamily: "monospace", color: tokens.SLATE_500, marginTop: 8 }}>
                    {config.active_key_ref}
                  </div>
                )}
                {config?.verified_at && (
                  <div style={{ fontSize: 11, color: tokens.SLATE_500, marginTop: 4 }}>
                    Last verified {new Date(config.verified_at).toLocaleString()}
                  </div>
                )}
              </div>
              <Button tone="outline" size="sm" onClick={test} disabled={testing}>
                {testing ? "Testing…" : "Test key"}
              </Button>
            </div>
          </GlassCard>

          {config?.status === "error" && config?.last_error && (
            <GlassCard padding={16} style={{ borderColor: "#DC2626" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <ShieldAlert size={18} color="#DC2626" />
                <div>
                  <div style={{ fontWeight: 700, color: "#DC2626" }}>The last key did not work</div>
                  <div style={{ fontSize: 12, color: tokens.SLATE_500, marginTop: 4 }}>{config.last_error}</div>
                  <div style={{ fontSize: 12, color: tokens.SLATE_500, marginTop: 6 }}>
                    We switched back to a Lumicoria-managed key so writes keep working.
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          <GlassCard padding={20}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {PROVIDERS.map((p) => (
                <label key={p.id} style={{
                  display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer",
                  padding: 12, borderRadius: 12,
                  border: `1px solid ${provider === p.id ? tokens.PURPLE : "rgba(0,0,0,0.08)"}`,
                }}>
                  <input
                    type="radio" name="kms-provider" checked={provider === p.id}
                    onChange={() => setProvider(p.id)} style={{ marginTop: 3 }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, color: tokens.INK }}>{p.label}</div>
                    <div style={{ fontSize: 12, color: tokens.SLATE_500 }}>{p.description}</div>
                  </div>
                </label>
              ))}
            </div>

            {provider === "aws_kms" && (
              <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={labelStyle}>KMS key ARN</label>
                  <Input placeholder="arn:aws:kms:eu-west-1:111122223333:key/…"
                         value={form.key_arn || ""} onChange={(e) => field("key_arn", e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Region</label>
                  <Input placeholder="eu-west-1" value={form.region || ""}
                         onChange={(e) => field("region", e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Role ARN we assume (required)</label>
                  <Input placeholder="arn:aws:iam::111122223333:role/lumicoria-kms"
                         value={form.role_arn || ""} onChange={(e) => field("role_arn", e.target.value)} />
                  <div style={{ fontSize: 11, color: tokens.SLATE_500, marginTop: 5 }}>
                    This is what makes the key yours to revoke. Without it the key would sit in
                    Lumicoria's account and you could not take it away.
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>External ID (recommended)</label>
                  <Input placeholder="a secret string in your role's trust policy"
                         value={form.external_id || ""} onChange={(e) => field("external_id", e.target.value)} />
                </div>
              </div>
            )}

            {provider === "gcp_kms" && (
              <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={labelStyle}>Crypto key name</label>
                  <Input placeholder="projects/p/locations/l/keyRings/r/cryptoKeys/k"
                         value={form.key_name || ""} onChange={(e) => field("key_name", e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Service account JSON (optional)</label>
                  <Input placeholder="paste the JSON, or leave blank to use workload identity"
                         value={form.service_account_json || ""}
                         onChange={(e) => field("service_account_json", e.target.value)} />
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <Button onClick={save} disabled={saving}>
                {saving ? "Verifying with your key…" : "Save and verify"}
              </Button>
              {customerManaged && (
                <Button tone="outline" onClick={revert}>Revert to Lumicoria-managed</Button>
              )}
            </div>
            <div style={{ fontSize: 11, color: tokens.SLATE_500, marginTop: 10 }}>
              We call your key before saving. If it does not answer, nothing changes.
            </div>
          </GlassCard>

          {(config?.key_history?.length || 0) > 1 && (
            <GlassCard padding={18}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                <KeyRound size={16} color={tokens.SLATE_500} />
                <div style={{ fontWeight: 700, color: tokens.INK }}>Keys still needed</div>
              </div>
              <div style={{ fontSize: 12, color: tokens.SLATE_500, marginBottom: 10 }}>
                Rotating does not re-encrypt what is already stored — each object remembers the key
                that sealed it. Keep every key below reachable, or the data sealed under it becomes
                permanently unreadable.
              </div>
              {config!.key_history.map((ref) => (
                <div key={ref} style={{
                  fontFamily: "monospace", fontSize: 11, color: tokens.INK,
                  padding: "6px 0", borderTop: "1px solid rgba(0,0,0,0.06)",
                }}>
                  {ref}{ref === config?.active_key_ref ? "  ← current" : ""}
                </div>
              ))}
            </GlassCard>
          )}
        </>
      )}
    </div>
  );
};

export default AdminEncryption;
