import React, { useEffect, useState } from 'react';
import { FileDown } from 'lucide-react';
import { PortfolioSettings, PortfolioSettingsFormValues } from '../types/portfolio';
import { validateSettingsInput } from '../utils/portfolio';

interface StudioProfileSettingsTabProps {
  settings: PortfolioSettings;
  onSaveSettings: (payload: PortfolioSettingsFormValues) => Promise<void>;
  onPreviewResume: () => void;
}

export function StudioProfileSettingsTab({
  settings,
  onSaveSettings,
  onPreviewResume,
}: StudioProfileSettingsTabProps) {
  const [values, setValues] = useState<PortfolioSettingsFormValues>({
    resumeUrl: settings.resumeUrl,
    resumeLabel: settings.resumeLabel,
    availabilityText: settings.availabilityText,
    githubUrl: settings.githubUrl,
    linkedinUrl: settings.linkedinUrl,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setValues({
      resumeUrl: settings.resumeUrl,
      resumeLabel: settings.resumeLabel,
      availabilityText: settings.availabilityText,
      githubUrl: settings.githubUrl,
      linkedinUrl: settings.linkedinUrl,
    });
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSaveError(null);

    const check = validateSettingsInput(values);
    if (!check.valid || !check.sanitized) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await onSaveSettings(check.sanitized);
      setNotice('Resume link and profile settings saved.');
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Could not update settings. Please try again.'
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
        className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 sm:p-8"
      >
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Resume / CV & Profile Links
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Configure your downloadable PDF link, availability text, and social profiles.
          </p>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="settings-resume-url"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              External Resume / CV PDF URL (Optional)
            </label>
            <input
              id="settings-resume-url"
              type="url"
              value={values.resumeUrl}
              onChange={(e) => setValues({ ...values, resumeUrl: e.target.value })}
              placeholder="https://drive.google.com/file/d/... (leave blank to use built-in printable CV)"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.resumeUrl && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                {errors.resumeUrl}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-resume-label"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                CV Button Label
              </label>
              <input
                id="settings-resume-label"
                type="text"
                value={values.resumeLabel}
                onChange={(e) => setValues({ ...values, resumeLabel: e.target.value })}
                placeholder="Download CV"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
              />
              {errors.resumeLabel && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                  {errors.resumeLabel}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-availability"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Availability Status
              </label>
              <input
                id="settings-availability"
                type="text"
                value={values.availabilityText}
                onChange={(e) => setValues({ ...values, availabilityText: e.target.value })}
                placeholder="Internships & Projects"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
              />
              {errors.availabilityText && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                  {errors.availabilityText}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-github"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                GitHub URL
              </label>
              <input
                id="settings-github"
                type="url"
                value={values.githubUrl}
                onChange={(e) => setValues({ ...values, githubUrl: e.target.value })}
                placeholder="https://github.com/ZanyClaire"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
              />
              {errors.githubUrl && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                  {errors.githubUrl}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-linkedin"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                LinkedIn URL
              </label>
              <input
                id="settings-linkedin"
                type="url"
                value={values.linkedinUrl}
                onChange={(e) => setValues({ ...values, linkedinUrl: e.target.value })}
                placeholder="https://www.linkedin.com/in/alexander-banton-346314322"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
              />
              {errors.linkedinUrl && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-500">
                  {errors.linkedinUrl}
                </p>
              )}
            </div>
          </div>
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

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onPreviewResume}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[42px]"
          >
            <FileDown className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
            <span>Preview Live CV</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors min-h-[44px]"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6">
        <p className="text-xs font-medium text-blue-400">How Your Resume Button Works</p>
        <h3 className="mt-2 font-display text-lg font-semibold text-slate-950 dark:text-white">
          Always Ready for Recruiters
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Visitors clicking <span className="font-semibold text-white">{values.resumeLabel || 'Download CV'}</span> in
          your Hero or Contact section immediately see an auto-formatted resume built from your
          live published projects, BSIT stack, and credentials—ready to print or save as PDF. If
          you paste a Google Drive or hosted PDF link here, a direct &ldquo;Open PDF File&rdquo;
          button also appears inside the preview.
        </p>
      </div>
    </div>
  );
}
