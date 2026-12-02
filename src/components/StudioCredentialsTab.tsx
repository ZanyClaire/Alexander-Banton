import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import {
  MILESTONE_KINDS,
  Milestone,
  MilestoneFormValues,
  MilestoneKind,
} from '../types/portfolio';
import { SanitizedMilestonePayload, validateMilestoneInput } from '../utils/portfolio';

interface StudioCredentialsTabProps {
  milestones: Milestone[];
  onSaveMilestone: (payload: SanitizedMilestonePayload, editingId?: string) => Promise<void>;
  onToggleMilestonePublish: (milestone: Milestone) => Promise<void>;
  onDeleteMilestone: (milestone: Milestone) => Promise<void>;
}

function buildInitial(item: Milestone | null): MilestoneFormValues {
  if (!item) {
    return {
      title: '',
      organization: '',
      period: '2026',
      kind: 'Certification',
      description: '',
      credentialUrl: '',
      sortOrder: 50,
      published: true,
    };
  }
  return {
    title: item.title,
    organization: item.organization,
    period: item.period,
    kind: item.kind,
    description: item.description,
    credentialUrl: item.credentialUrl,
    sortOrder: item.sortOrder,
    published: item.published,
  };
}

export function StudioCredentialsTab({
  milestones,
  onSaveMilestone,
  onToggleMilestonePublish,
  onDeleteMilestone,
}: StudioCredentialsTabProps) {
  const [editing, setEditing] = useState<Milestone | null>(null);
  const [values, setValues] = useState<MilestoneFormValues>(() => buildInitial(null));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setValues(buildInitial(editing));
    setErrors({});
    setSaveError(null);
    setNotice(null);
  }, [editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setNotice(null);

    const check = validateMilestoneInput(values);
    if (!check.valid || !check.sanitized) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await onSaveMilestone(check.sanitized, editing?.id);
      if (editing) {
        setEditing(null);
        setNotice('Credential milestone updated.');
      } else {
        setValues(buildInitial(null));
        setNotice('New milestone added to your portfolio timeline.');
      }
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Unable to save milestone. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {editing ? `Edit “${editing.title}”` : 'Add Credential or Milestone'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Showcase BSIT education, tech certificates, hackathons, and academic honors.
            </p>
          </div>
          {editing && (
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="ms-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Title
            </label>
            <input
              id="ms-title"
              type="text"
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
              placeholder="e.g., Cisco Introduction to Networks"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="ms-org"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                School / Issuing Organization
              </label>
              <input
                id="ms-org"
                type="text"
                value={values.organization}
                onChange={(e) => setValues({ ...values, organization: e.target.value })}
                placeholder="e.g., Cisco Networking Academy"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
              />
              {errors.organization && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                  {errors.organization}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ms-kind"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Type
              </label>
              <select
                id="ms-kind"
                value={values.kind}
                onChange={(e) =>
                  setValues({ ...values, kind: e.target.value as MilestoneKind })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
              >
                {MILESTONE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="ms-period"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Date / Period
              </label>
              <input
                id="ms-period"
                type="text"
                value={values.period}
                onChange={(e) => setValues({ ...values, period: e.target.value })}
                placeholder="2026 or Present"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100"
              />
              {errors.period && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                  {errors.period}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ms-order"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Priority Order (Higher = Top)
              </label>
              <input
                id="ms-order"
                type="number"
                min={0}
                max={1000}
                value={values.sortOrder}
                onChange={(e) => setValues({ ...values, sortOrder: Number(e.target.value) })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ms-desc"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <textarea
              id="ms-desc"
              rows={3}
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
              placeholder="Summarize key skills covered, award criteria, or capstone highlight..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                {errors.description}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ms-url"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Credential Verification URL (Optional)
            </label>
            <input
              id="ms-url"
              type="url"
              value={values.credentialUrl}
              onChange={(e) => setValues({ ...values, credentialUrl: e.target.value })}
              placeholder="https://www.credly.com/badges/..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.credentialUrl && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                {errors.credentialUrl}
              </p>
            )}
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={values.published}
              onChange={(e) => setValues({ ...values, published: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
            />
            <span>Show on public portfolio & CV</span>
          </label>
        </div>

        {saveError && (
          <p role="alert" className="mt-4 text-xs font-medium text-red-400">
            {saveError}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-4 text-xs font-medium text-blue-400">
            {notice}
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors min-h-[44px]"
          >
            {saving ? 'Saving...' : editing ? 'Save Milestone' : 'Add Milestone'}
          </button>
        </div>
      </form>

      {/* Managed Timeline List */}
      <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
            Timeline Entries ({milestones.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Synced automatically to both the public portfolio and printable CV.
          </p>
        </div>

        {milestones.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">No milestones yet.</p>
        ) : (
          <ul
            data-testid="studio-milestone-list"
            className="mt-4 divide-y divide-slate-200 dark:divide-slate-800"
          >
            {milestones.map((item) => (
              <li key={item.id} className="py-4 first:pt-1 last:pb-1">
                <p className="text-sm font-semibold text-slate-950 dark:text-white">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="text-blue-400 font-medium">{item.kind}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.organization}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono">{item.period}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.published ? 'Published' : 'Hidden'}</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    aria-label={`Edit ${item.title}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleMilestonePublish(item)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    {item.published ? (
                      <>
                        <EyeOff className="h-3 w-3" aria-hidden="true" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMilestone(item)}
                    aria-label={`Delete ${item.title}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
