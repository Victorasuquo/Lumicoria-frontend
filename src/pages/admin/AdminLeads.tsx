import React, { useCallback, useEffect, useState } from "react";
import { Mail, RefreshCw } from "lucide-react";
import adminApi, { type EnterpriseInquiry } from "@/services/adminApi";
import { getErrorMessage } from "@/services/api";
import { Card, Kpi, Loading, PageHeader, StatusPill } from "./adminUi";

const STATUSES = ["new", "contacted", "qualified", "won", "lost"] as const;
type LeadStatus = (typeof STATUSES)[number];

const TONE: Record<LeadStatus, "ok" | "warn" | "bad" | "neutral"> = {
  new: "warn",
  contacted: "neutral",
  qualified: "ok",
  won: "ok",
  lost: "bad",
};

const when = (value?: string) => (value ? new Date(value).toLocaleString() : "—");

const AdminLeads: React.FC = () => {
  const [rows, setRows] = useState<EnterpriseInquiry[] | null>(null);
  const [byStatus, setByStatus] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState<LeadStatus | "">("");
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await adminApi.enterpriseInquiries({ status: filter || undefined });
      setRows(data.inquiries);
      setByStatus(data.by_status || {});
      setTotal(data.total);
    } catch (err) {
      setRows([]);
      setError(getErrorMessage(err, "Could not load leads."));
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = async (id: string, status: LeadStatus) => {
    setSavingId(id);
    try {
      const updated = await adminApi.updateEnterpriseInquiry(id, { status });
      setRows((current) =>
        (current || []).map((row) => (row._id === id ? { ...row, ...updated } : row)),
      );
      setByStatus((current) => ({ ...current })); // counts refresh on next load
    } catch (err) {
      setError(getErrorMessage(err, "Could not update that lead."));
    } finally {
      setSavingId(null);
    }
  };

  if (rows === null) {
    return (
      <>
        <PageHeader title="Enterprise leads" />
        <Loading />
      </>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Pipeline"
        title="Enterprise leads"
        subtitle="Enquiries from the public /enterprise page. Enterprise is the only tier with custom pricing, so these are worth answering first."
        action={
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Total" value={total} />
        {STATUSES.map((status) => (
          <Kpi key={status} label={status[0].toUpperCase() + status.slice(1)} value={byStatus[status] || 0} />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["", ...STATUSES] as const).map((status) => (
          <button
            key={status || "all"}
            type="button"
            onClick={() => setFilter(status as LeadStatus | "")}
            className={`rounded-full px-4 py-2 text-xs font-bold ${
              filter === status ? "bg-[#6C4AB0] text-white" : "bg-white text-slate-600 border border-black/10"
            }`}
          >
            {status ? status[0].toUpperCase() + status.slice(1) : "All"}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}

      {rows.length === 0 ? (
        <Card className="mt-6 p-8 text-sm text-slate-500">
          No leads{filter ? ` with status “${filter}”` : ""} yet.
        </Card>
      ) : (
        <div className="mt-6 space-y-4">
          {rows.map((lead) => (
            <Card key={lead._id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-base font-bold text-slate-900">
                      {lead.company || lead.name}
                    </h3>
                    <StatusPill tone={TONE[(lead.status as LeadStatus) || "new"]}>
                      {lead.status || "new"}
                    </StatusPill>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {lead.name} ·{" "}
                    <a href={`mailto:${lead.email}`} className="font-semibold text-[#6C4AB0] underline">
                      {lead.email}
                    </a>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {lead.seats} seats · billed {lead.cadence} · {when(lead.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={lead.status || "new"}
                    disabled={savingId === lead._id}
                    onChange={(event) => void setStatus(lead._id, event.target.value as LeadStatus)}
                    className="rounded-full border border-black/10 bg-white px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-50"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <a
                    href={`mailto:${lead.email}?subject=${encodeURIComponent(
                      "Lumicoria Enterprise",
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#6C4AB0] px-4 py-2 text-xs font-bold text-white hover:bg-[#5b3d99]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    Reply
                  </a>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                {lead.request}
              </p>

              {lead.notes && (
                <p className="mt-3 text-xs text-slate-500">
                  <span className="font-bold">Notes:</span> {lead.notes}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminLeads;
