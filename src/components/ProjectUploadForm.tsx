import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ImagePlus, Plus, Trash2, UploadCloud, X } from 'lucide-react';
import { COVER_PRESETS } from '../data/seedProjects';
import {
  PROJECT_CATEGORIES,
  Project,
  ProjectCategory,
  ProjectFormValues,
} from '../types/portfolio';
import { compressImageFile } from '../utils/imageCompressor';
import {
  BLUEPRINT_LIMITS,
  SanitizedProjectPayload,
  isValidImageSource,
  resolveAssetUrl,
  validateCategoryName,
  validateProjectInput,
} from '../utils/portfolio';

const ADD_NEW_CATEGORY_VALUE = '__add_new_category__';

interface ProjectUploadFormProps {
  editingProject: Project | null;
  availableCategories?: readonly string[];
  onAddCategory?: (category: string) => Promise<void> | void;
  onSave: (payload: SanitizedProjectPayload, editingId?: string) => Promise<void>;
  onCancelEdit: () => void;
}

function buildInitialValues(project: Project | null): ProjectFormValues {
  if (!project) {
    return {
      title: '',
      summary: '',
      description: '',
      problem: '',
      solution: '',
      impact: '',
      category: 'Development',
      year: '2026',
      role: 'Software Developer',
      liveUrl: '',
      repoUrl: '',
      imageUrl: COVER_PRESETS[0].url,
      galleryImages: [],
      techStackText: 'React, TypeScript, Tailwind CSS',
      highlightsText: '',
      featured: false,
      published: true,
    };
  }
  return {
    title: project.title,
    summary: project.summary,
    description: project.description,
    problem: project.problem ?? '',
    solution: project.solution ?? '',
    impact: project.impact ?? '',
    category: project.category,
    year: project.year,
    role: project.role,
    liveUrl: project.liveUrl,
    repoUrl: project.repoUrl,
    imageUrl: project.imageUrl,
    galleryImages: Array.isArray(project.galleryImages) ? [...project.galleryImages] : [],
    techStackText: project.techStack.join(', '),
    highlightsText: project.highlights.join('\n'),
    featured: project.featured,
    published: project.published,
  };
}

export function ProjectUploadForm({
  editingProject,
  availableCategories = PROJECT_CATEGORIES,
  onAddCategory,
  onSave,
  onCancelEdit,
}: ProjectUploadFormProps) {
  const [values, setValues] = useState<ProjectFormValues>(() =>
    buildInitialValues(editingProject)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [galleryUrlDraft, setGalleryUrlDraft] = useState('');

  // Inline custom category creator state
  const [localCategories, setLocalCategories] = useState<string[]>([]);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryDraft, setNewCategoryDraft] = useState('');
  const [newCategoryError, setNewCategoryError] = useState<string | null>(null);
  const [categoryNotice, setCategoryNotice] = useState<string | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const newCategoryInputRef = useRef<HTMLInputElement | null>(null);

  const categoryOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const append = (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      list.push(trimmed);
    };
    for (const c of PROJECT_CATEGORIES) append(c);
    for (const c of availableCategories) append(c);
    for (const c of localCategories) append(c);
    if (values.category) append(values.category);
    return list;
  }, [availableCategories, localCategories, values.category]);

  useEffect(() => {
    setValues(buildInitialValues(editingProject));
    setErrors({});
    setSaveError(null);
    setSavedNotice(null);
    setUploadError(null);
    setGalleryUrlDraft('');
    setAddingCategory(false);
    setNewCategoryDraft('');
    setNewCategoryError(null);
    setCategoryNotice(null);
  }, [editingProject]);

  useEffect(() => {
    if (addingCategory) {
      newCategoryInputRef.current?.focus();
    }
  }, [addingCategory]);

  const handleOpenNewCategory = () => {
    setAddingCategory(true);
    setNewCategoryError(null);
    setCategoryNotice(null);
  };

  const handleCancelNewCategory = () => {
    setAddingCategory(false);
    setNewCategoryDraft('');
    setNewCategoryError(null);
  };

  const handleConfirmNewCategory = async () => {
    setNewCategoryError(null);
    setCategoryNotice(null);

    const check = validateCategoryName(newCategoryDraft);
    if (!check.valid || !check.normalized) {
      setNewCategoryError(check.error ?? 'Enter a valid category name.');
      return;
    }

    const normalized = check.normalized;
    const existingMatch = categoryOptions.find(
      (cat) => cat.toLowerCase() === normalized.toLowerCase()
    );

    if (existingMatch) {
      setValues((prev) => ({ ...prev, category: existingMatch }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.category;
        return next;
      });
      setAddingCategory(false);
      setNewCategoryDraft('');
      setCategoryNotice(`Selected existing category “${existingMatch}”.`);
      return;
    }

    setLocalCategories((prev) => [...prev, normalized]);
    setValues((prev) => ({ ...prev, category: normalized }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.category;
      return next;
    });
    setAddingCategory(false);
    setNewCategoryDraft('');
    setCategoryNotice(`Added and selected “${normalized}”.`);

    if (onAddCategory) {
      setSavingCategory(true);
      try {
        await onAddCategory(normalized);
      } catch {
        // Category still remains selected for this project submission even if settings sync is offline
      } finally {
        setSavingCategory(false);
      }
    }
  };

  const handleImageFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    setUploadingImage(true);
    try {
      const files = Array.from(fileList);
      let nextCover = values.imageUrl;
      const nextGallery = [...values.galleryImages];

      for (const file of files) {
        const compressed = await compressImageFile(file);
        const isDefaultPreset = COVER_PRESETS.some((p) => p.url === nextCover);
        if (!nextCover || isDefaultPreset) {
          nextCover = compressed;
        } else if (nextGallery.length < BLUEPRINT_LIMITS.maxGalleryImages) {
          nextGallery.push(compressed);
        }
      }

      setValues((prev) => ({
        ...prev,
        imageUrl: nextCover,
        galleryImages: nextGallery.slice(0, BLUEPRINT_LIMITS.maxGalleryImages),
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to process dropped image file.'
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlDraft.trim();
    if (!trimmed) return;
    if (!isValidImageSource(trimmed)) {
      setUploadError('Gallery URL must start with https:// or http://.');
      return;
    }
    if (values.galleryImages.length >= BLUEPRINT_LIMITS.maxGalleryImages) {
      setUploadError(`You can attach up to ${BLUEPRINT_LIMITS.maxGalleryImages} extra screenshots.`);
      return;
    }
    setUploadError(null);
    setValues((prev) => ({
      ...prev,
      galleryImages: [...prev.galleryImages, trimmed],
    }));
    setGalleryUrlDraft('');
  };

  const handleRemoveGalleryIndex = (idx: number) => {
    setValues((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
    }));
  };

  const handlePromoteToCover = (idx: number) => {
    const chosen = values.galleryImages[idx];
    if (!chosen) return;
    const prevCover = values.imageUrl;
    const remaining = values.galleryImages.filter((_, i) => i !== idx);
    if (prevCover && !COVER_PRESETS.some((p) => p.url === prevCover)) {
      remaining.push(prevCover);
    }
    setValues((prev) => ({
      ...prev,
      imageUrl: chosen,
      galleryImages: remaining.slice(0, BLUEPRINT_LIMITS.maxGalleryImages),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSavedNotice(null);

    const result = validateProjectInput(values);
    if (!result.valid || !result.sanitized) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await onSave(result.sanitized, editingProject?.id);
      if (!editingProject) {
        setValues(buildInitialValues(null));
        setSavedNotice('Project published and synced to your portfolio.');
      } else {
        setSavedNotice('Project changes saved.');
      }
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Unable to save project. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
            {editingProject ? `Edit “${editingProject.title}”` : 'Upload New Project'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Drop real screenshots, add live links, and structure your Problem → Solution → Impact story.
          </p>
        </div>

        {editingProject && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[40px]"
          >
            Cancel Editing
          </button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label
            htmlFor="proj-title"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Project Title
          </label>
          <input
            id="proj-title"
            type="text"
            value={values.title}
            onChange={(e) => setValues({ ...values, title: e.target.value })}
            placeholder="e.g., CampusSync Student Scheduler"
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {errors.title && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="proj-category"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Category
            </label>
            <button
              type="button"
              onClick={() => (addingCategory ? handleCancelNewCategory() : handleOpenNewCategory())}
              aria-expanded={addingCategory}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 transition-colors"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>{addingCategory ? 'Close' : 'New Category'}</span>
            </button>
          </div>
          <select
            id="proj-category"
            value={values.category}
            onChange={(e) => {
              if (e.target.value === ADD_NEW_CATEGORY_VALUE) {
                handleOpenNewCategory();
                return;
              }
              setCategoryNotice(null);
              setValues({ ...values, category: e.target.value as ProjectCategory });
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
            <option value={ADD_NEW_CATEGORY_VALUE}>+ Add new category...</option>
          </select>

          {addingCategory && (
            <div className="mt-2 rounded-lg border border-blue-500/35 bg-[#0B0E14] p-2.5">
              <label htmlFor="proj-new-category" className="sr-only">
                New category name
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  ref={newCategoryInputRef}
                  id="proj-new-category"
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.categoryMax}
                  value={newCategoryDraft}
                  onChange={(e) => {
                    setNewCategoryDraft(e.target.value);
                    if (newCategoryError) setNewCategoryError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleConfirmNewCategory();
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      handleCancelNewCategory();
                    }
                  }}
                  placeholder="e.g., AI & ML, Desktop, Game Dev"
                  className="min-w-0 flex-1 rounded-md border border-slate-700 bg-[#111622] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleConfirmNewCategory()}
                  disabled={savingCategory}
                  className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors shrink-0"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
                <button
                  type="button"
                  onClick={handleCancelNewCategory}
                  aria-label="Cancel adding category"
                  className="inline-flex items-center justify-center rounded-md border border-slate-700 p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              {newCategoryError && (
                <p role="alert" className="mt-1.5 text-[11px] font-medium text-red-400">
                  {newCategoryError}
                </p>
              )}
            </div>
          )}

          {categoryNotice && !addingCategory && (
            <p role="status" className="mt-1.5 text-[11px] font-medium text-blue-400">
              {categoryNotice}
            </p>
          )}
          {errors.category && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.category}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="proj-year"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Year
            </label>
            <input
              id="proj-year"
              type="text"
              value={values.year}
              onChange={(e) => setValues({ ...values, year: e.target.value })}
              placeholder="2026"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.year && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                {errors.year}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="proj-role"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Your Role
            </label>
            <input
              id="proj-role"
              type="text"
              value={values.role}
              onChange={(e) => setValues({ ...values, role: e.target.value })}
              placeholder="Lead Developer"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            />
            {errors.role && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                {errors.role}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="proj-live-url"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Live Project URL
          </label>
          <input
            id="proj-live-url"
            type="url"
            value={values.liveUrl}
            onChange={(e) => setValues({ ...values, liveUrl: e.target.value })}
            placeholder="https://your-project-demo.vercel.app"
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {errors.liveUrl && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.liveUrl}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="proj-repo-url"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Repository / GitHub URL
          </label>
          <input
            id="proj-repo-url"
            type="url"
            value={values.repoUrl}
            onChange={(e) => setValues({ ...values, repoUrl: e.target.value })}
            placeholder="https://github.com/ZanyClaire/repo"
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {errors.repoUrl && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.repoUrl}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="proj-summary"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Short Card Summary (1–2 sentences)
          </label>
          <input
            id="proj-summary"
            type="text"
            value={values.summary}
            onChange={(e) => setValues({ ...values, summary: e.target.value })}
            placeholder="Concise summary displayed on the portfolio grid card."
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {errors.summary && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.summary}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="proj-description"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Full Case Study Overview
          </label>
          <textarea
            id="proj-description"
            rows={3}
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
            placeholder="Describe the context, design architecture, and engineering workflow..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {errors.description && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.description}
            </p>
          )}
        </div>

        {/* Structured Problem -> Solution -> Impact Breakdown */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B0E14]/80 p-4">
          <div className="sm:col-span-3">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Structured Case Study Breakdown (Optional)
            </p>
          </div>

          <div>
            <label
              htmlFor="proj-problem"
              className="block text-[11px] font-semibold text-blue-400"
            >
              01 · Problem
            </label>
            <textarea
              id="proj-problem"
              rows={2}
              value={values.problem}
              onChange={(e) => setValues({ ...values, problem: e.target.value })}
              placeholder="What challenge did users face?"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="proj-solution"
              className="block text-[11px] font-semibold text-blue-400"
            >
              02 · Solution
            </label>
            <textarea
              id="proj-solution"
              rows={2}
              value={values.solution}
              onChange={(e) => setValues({ ...values, solution: e.target.value })}
              placeholder="How did you design & build it?"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="proj-impact"
              className="block text-[11px] font-semibold text-blue-400"
            >
              03 · Impact
            </label>
            <textarea
              id="proj-impact"
              rows={2}
              value={values.impact}
              onChange={(e) => setValues({ ...values, impact: e.target.value })}
              placeholder="What measurable result followed?"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Drag-and-Drop Screenshots & Gallery Manager */}
        <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B0E14]/80 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Cover & Multi-Screenshot Gallery (Up to {BLUEPRINT_LIMITS.maxGalleryImages + 1} slides)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Drag and drop screenshots from your phone or laptop — automatically optimized for fast loading.
              </p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors min-h-[36px]"
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uploadingImage ? 'Optimizing...' : 'Choose Screenshots'}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              aria-label="Upload project screenshots"
              onChange={(e) => void handleImageFiles(e.target.files)}
              className="sr-only"
            />
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              void handleImageFiles(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
              dragActive
                ? 'border-[#3B82F6] bg-blue-500/10'
                : 'border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-[#111622]/70'
            }`}
          >
            <UploadCloud className="h-6 w-6 text-blue-400" aria-hidden="true" />
            <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              Drag & drop PNG, JPG, or WebP screenshots here
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              First upload becomes the cover; additional files fill the case study slider.
            </p>
          </div>

          {uploadError && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {uploadError}
            </p>
          )}

          {/* Cover Preview & Preset / URL Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="proj-cover-preset"
                className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
              >
                Or Pick Editorial Mockup Preset
              </label>
              <select
                id="proj-cover-preset"
                value={
                  COVER_PRESETS.some((p) => p.url === values.imageUrl)
                    ? values.imageUrl
                    : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    setValues({ ...values, imageUrl: e.target.value });
                  }
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                {COVER_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
                <option value="__custom__">Uploaded File / Custom URL</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="proj-image-url"
                className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
              >
                Cover Image URL
              </label>
              <input
                id="proj-image-url"
                type="text"
                value={values.imageUrl.startsWith('data:image/') ? '' : values.imageUrl}
                onChange={(e) => setValues({ ...values, imageUrl: e.target.value })}
                placeholder={
                  values.imageUrl.startsWith('data:image/')
                    ? 'Uploaded screenshot active (paste URL to replace)'
                    : 'https://... or leave blank for typographic cover'
                }
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500"
              />
              {errors.imageUrl && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {errors.imageUrl}
                </p>
              )}
            </div>
          </div>

          {/* Thumbnail Strip for Cover + Gallery */}
          {(values.imageUrl || values.galleryImages.length > 0) && (
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {values.imageUrl && (
                  <div className="relative overflow-hidden rounded-lg border border-[#3B82F6] bg-[#050811]">
                    <img
                      src={resolveAssetUrl(values.imageUrl)}
                      alt="Primary project cover"
                      className="h-20 w-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 rounded bg-[#050811]/85 px-1.5 py-0.5 font-mono text-[10px] text-blue-300">
                      Cover
                    </span>
                  </div>
                )}

                {values.galleryImages.map((src, idx) => (
                  <div
                    key={`${src.slice(0, 24)}-${idx}`}
                    className="group relative overflow-hidden rounded-lg border border-slate-700 bg-[#050811]"
                  >
                    <img
                      src={resolveAssetUrl(src)}
                      alt={`Gallery screenshot ${idx + 1}`}
                      className="h-20 w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-[#050811]/85 px-1.5 py-1">
                      <button
                        type="button"
                        onClick={() => handlePromoteToCover(idx)}
                        className="text-[10px] font-semibold text-blue-300 hover:underline"
                      >
                        Set Cover
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryIndex(idx)}
                        aria-label={`Remove screenshot ${idx + 1}`}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Paste Extra Gallery Image URL */}
          <div className="flex items-center gap-2">
            <label htmlFor="proj-gallery-url" className="sr-only">
              Add extra screenshot URL
            </label>
            <input
              id="proj-gallery-url"
              type="url"
              value={galleryUrlDraft}
              onChange={(e) => setGalleryUrlDraft(e.target.value)}
              placeholder="Optional: paste an extra screenshot URL (https://...)"
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={handleAddGalleryUrl}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Slide</span>
            </button>
          </div>
          {errors.galleryImages && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {errors.galleryImages}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="proj-stack"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Tech Stack (comma-separated, max 8)
          </label>
          <input
            id="proj-stack"
            type="text"
            value={values.techStackText}
            onChange={(e) => setValues({ ...values, techStackText: e.target.value })}
            placeholder="React, TypeScript, Firebase, Tailwind CSS"
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {errors.techStackText && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.techStackText}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="proj-highlights"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Key Highlights (one per line, max 6)
          </label>
          <textarea
            id="proj-highlights"
            rows={2}
            value={values.highlightsText}
            onChange={(e) => setValues({ ...values, highlightsText: e.target.value })}
            placeholder={'Built responsive dashboard\nImplemented role-based authentication'}
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {errors.highlightsText && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.highlightsText}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-slate-200 dark:border-slate-800 pt-5">
        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={values.published}
            onChange={(e) => setValues({ ...values, published: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
          />
          <span>Published on public portfolio</span>
        </label>

        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={values.featured}
            onChange={(e) => setValues({ ...values, featured: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
          />
          <span>Featured wide Bento placement</span>
        </label>
      </div>

      {saveError && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
        >
          {saveError}
        </p>
      )}

      {savedNotice && (
        <p
          role="status"
          className="mt-4 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-xs font-medium text-blue-800 dark:text-blue-200"
        >
          {savedNotice}
        </p>
      )}

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={saving || uploadingImage}
          className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors min-h-[44px]"
        >
          {saving
            ? 'Saving...'
            : editingProject
              ? 'Save Project Changes'
              : 'Upload Project'}
        </button>
      </div>
    </form>
  );
}
