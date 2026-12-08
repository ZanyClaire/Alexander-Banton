import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from '../lib/firebase';
import {
  AnalyticsSummary,
  Inquiry,
  InquiryFormValues,
  Milestone,
  MilestoneKind,
  PortfolioSettings,
  PortfolioSettingsFormValues,
  Project,
  ProjectCategory,
  ViewEvent,
  ViewEventType,
} from '../types/portfolio';
import {
  SanitizedMilestonePayload,
  SanitizedProjectPayload,
  createSlugId,
  resolveAssetUrl,
  sanitizeCustomCategories,
  toStorageAssetUrl,
} from '../utils/portfolio';
import { SEED_MILESTONES, SEED_PROJECTS } from '../data/seedProjects';

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (typeof val === 'number') return val;
  return Date.now();
}

function mapProjectDoc(id: string, data: Record<string, unknown>): Project {
  const title = String(data.title ?? '');
  const seedMatch = SEED_PROJECTS.find(
    (s) => s.id === id || s.title.toLowerCase() === title.toLowerCase()
  );

  return {
    id,
    title,
    summary: String(data.summary ?? ''),
    description: String(data.description ?? ''),
    problem: typeof data.problem === 'string' ? data.problem : (seedMatch?.problem ?? ''),
    solution: typeof data.solution === 'string' ? data.solution : (seedMatch?.solution ?? ''),
    impact: typeof data.impact === 'string' ? data.impact : (seedMatch?.impact ?? ''),
    category: (data.category as ProjectCategory) ?? 'Development',
    year: String(data.year ?? '2026'),
    role: String(data.role ?? 'Software Developer'),
    liveUrl: /^https?:\/\/[^/]*\.example\.com(\/|$)/i.test(String(data.liveUrl ?? ''))
      ? ''
      : String(data.liveUrl ?? ''),
    repoUrl: String(data.repoUrl ?? '').replace(
      'https://github.com/alexanderbanton/',
      'https://github.com/ZanyClaire/'
    ),
    imageUrl: resolveAssetUrl(String(data.imageUrl ?? '')),
    galleryImages: Array.isArray(data.galleryImages)
      ? data.galleryImages.map((img) => resolveAssetUrl(String(img)))
      : (seedMatch?.galleryImages ?? []),
    techStack: Array.isArray(data.techStack) ? data.techStack.map(String) : [],
    highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
    featured: Boolean(data.featured),
    published: Boolean(data.published),
    views: typeof data.views === 'number' ? data.views : 0,
    demoClicks: typeof data.demoClicks === 'number' ? data.demoClicks : 0,
    repoClicks: typeof data.repoClicks === 'number' ? data.repoClicks : 0,
    ownerId: String(data.ownerId ?? ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

function mapMilestoneDoc(id: string, data: Record<string, unknown>): Milestone {
  const kindRaw = String(data.kind ?? 'Education');
  const kind: MilestoneKind =
    kindRaw === 'Certification' || kindRaw === 'Achievement' ? kindRaw : 'Education';
  return {
    id,
    title: String(data.title ?? ''),
    organization: String(data.organization ?? ''),
    period: String(data.period ?? ''),
    kind,
    description: String(data.description ?? ''),
    credentialUrl: String(data.credentialUrl ?? ''),
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
    published: Boolean(data.published),
    ownerId: String(data.ownerId ?? ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

export function subscribeProjects(
  isOwner: boolean,
  onData: (projects: Project[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'projects';
  const projectsRef = collection(db, path);
  const q = isOwner ? query(projectsRef) : query(projectsRef, where('published', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        mapProjectDoc(d.id, d.data() as Record<string, unknown>)
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeMilestones(
  isOwner: boolean,
  onData: (milestones: Milestone[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'milestones';
  const ref = collection(db, path);
  const q = isOwner ? query(ref) : query(ref, where('published', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapMilestoneDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.sortOrder - a.sortOrder || b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribePortfolioSettings(
  onData: (settings: PortfolioSettings | null) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'settings/profile';
  const ref = doc(db, 'settings', 'profile');

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data() as Record<string, unknown>;
      const rawGithub = String(d.githubUrl ?? '');
      const normalizedGithub =
        !rawGithub || rawGithub === 'https://github.com/alexanderbanton'
          ? 'https://github.com/ZanyClaire'
          : rawGithub;
      const rawLinkedin = String(d.linkedinUrl ?? '');
      const normalizedLinkedin =
        !rawLinkedin || rawLinkedin === 'https://linkedin.com/in/alexanderbanton'
          ? 'https://www.linkedin.com/in/alexander-banton-346314322'
          : rawLinkedin;
      onData({
        resumeUrl: String(d.resumeUrl ?? ''),
        resumeLabel: String(d.resumeLabel ?? 'Download CV'),
        availabilityText: String(d.availabilityText ?? 'Internships & Projects'),
        githubUrl: normalizedGithub,
        linkedinUrl: normalizedLinkedin,
        customCategories: Array.isArray(d.customCategories)
          ? sanitizeCustomCategories(d.customCategories.map(String))
          : [],
        updatedAtMs: timestampToMs(d.updatedAt),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeAnalyticsSummary(
  onData: (summary: AnalyticsSummary | null) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'analytics/portfolio';
  const ref = doc(db, 'analytics', 'portfolio');

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data() as Record<string, unknown>;
      onData({
        totalViews: typeof d.totalViews === 'number' ? d.totalViews : 0,
        desktopViews: typeof d.desktopViews === 'number' ? d.desktopViews : 0,
        mobileViews: typeof d.mobileViews === 'number' ? d.mobileViews : 0,
        projectOpens: typeof d.projectOpens === 'number' ? d.projectOpens : 0,
        demoClicks: typeof d.demoClicks === 'number' ? d.demoClicks : 0,
        repoClicks: typeof d.repoClicks === 'number' ? d.repoClicks : 0,
        updatedAtMs: timestampToMs(d.updatedAt),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeViewEvents(
  onData: (events: ViewEvent[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'viewEvents';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(80));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ViewEvent[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const rawType = String(data.eventType ?? 'portfolio_visit');
        const eventType: ViewEventType =
          rawType === 'project_open' || rawType === 'demo_click' || rawType === 'repo_click'
            ? rawType
            : 'portfolio_visit';
        return {
          id: d.id,
          eventType,
          projectId: String(data.projectId ?? ''),
          projectTitle: String(data.projectTitle ?? 'Portfolio'),
          deviceType: data.deviceType === 'mobile' ? 'mobile' : 'desktop',
          createdAtMs: timestampToMs(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeInquiries(
  onData: (inquiries: Inquiry[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'inquiries';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Inquiry[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          senderName: String(data.senderName ?? ''),
          senderEmail: String(data.senderEmail ?? ''),
          subject: String(data.subject ?? ''),
          message: String(data.message ?? ''),
          status: data.status === 'read' ? 'read' : 'unread',
          createdAtMs: timestampToMs(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function createCloudProject(payload: SanitizedProjectPayload): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required to upload projects.');

  const id = createSlugId('proj', payload.title);
  const path = `projects/${id}`;

  try {
    await setDoc(doc(db, 'projects', id), {
      ...payload,
      imageUrl: toStorageAssetUrl(payload.imageUrl),
      galleryImages: payload.galleryImages.map(toStorageAssetUrl),
      views: 0,
      demoClicks: 0,
      repoClicks: 0,
      ownerId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudProject(
  projectId: string,
  updates: Partial<SanitizedProjectPayload>
): Promise<void> {
  const path = `projects/${projectId}`;
  const normalizedUpdates: Partial<SanitizedProjectPayload> = {
    ...updates,
    ...(typeof updates.imageUrl === 'string'
      ? { imageUrl: toStorageAssetUrl(updates.imageUrl) }
      : {}),
    ...(Array.isArray(updates.galleryImages)
      ? { galleryImages: updates.galleryImages.map(toStorageAssetUrl) }
      : {}),
  };
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      ...normalizedUpdates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudProject(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudMilestone(payload: SanitizedMilestonePayload): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required to add credentials.');

  const id = createSlugId('ms', payload.title);
  const path = `milestones/${id}`;
  try {
    await setDoc(doc(db, 'milestones', id), {
      ...payload,
      ownerId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudMilestone(
  milestoneId: string,
  updates: Partial<SanitizedMilestonePayload>
): Promise<void> {
  const path = `milestones/${milestoneId}`;
  try {
    await updateDoc(doc(db, 'milestones', milestoneId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudMilestone(milestoneId: string): Promise<void> {
  const path = `milestones/${milestoneId}`;
  try {
    await deleteDoc(doc(db, 'milestones', milestoneId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCloudPortfolioSettings(
  payload: PortfolioSettingsFormValues
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required to update profile settings.');

  const path = 'settings/profile';
  try {
    await setDoc(doc(db, 'settings', 'profile'), {
      resumeUrl: payload.resumeUrl,
      resumeLabel: payload.resumeLabel,
      availabilityText: payload.availabilityText,
      githubUrl: payload.githubUrl,
      linkedinUrl: payload.linkedinUrl,
      customCategories: sanitizeCustomCategories(payload.customCategories),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedStarterProjectsToCloud(): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in as owner to publish starter projects.');

  for (const seed of SEED_PROJECTS) {
    const path = `projects/${seed.id}`;
    try {
      const existingSnap = await getDoc(doc(db, 'projects', seed.id));
      if (!existingSnap.exists()) {
        await setDoc(doc(db, 'projects', seed.id), {
          title: seed.title,
          summary: seed.summary,
          description: seed.description,
          problem: seed.problem ?? '',
          solution: seed.solution ?? '',
          impact: seed.impact ?? '',
          category: seed.category,
          year: seed.year,
          role: seed.role,
          liveUrl: seed.liveUrl,
          repoUrl: seed.repoUrl,
          imageUrl: toStorageAssetUrl(seed.imageUrl),
          galleryImages: (seed.galleryImages ?? []).map(toStorageAssetUrl),
          techStack: seed.techStack,
          highlights: seed.highlights,
          featured: seed.featured,
          published: seed.published,
          views: 0,
          demoClicks: 0,
          repoClicks: 0,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  for (const ms of SEED_MILESTONES) {
    const path = `milestones/${ms.id}`;
    try {
      const existingSnap = await getDoc(doc(db, 'milestones', ms.id));
      if (!existingSnap.exists()) {
        await setDoc(doc(db, 'milestones', ms.id), {
          title: ms.title,
          organization: ms.organization,
          period: ms.period,
          kind: ms.kind,
          description: ms.description,
          credentialUrl: ms.credentialUrl,
          sortOrder: ms.sortOrder,
          published: ms.published,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function recordCloudPortfolioVisit(deviceType: 'desktop' | 'mobile'): Promise<void> {
  const analyticsPath = 'analytics/portfolio';
  const analyticsRef = doc(db, 'analytics', 'portfolio');

  try {
    const snap = await getDoc(analyticsRef);
    if (!snap.exists()) {
      await setDoc(analyticsRef, {
        totalViews: 1,
        desktopViews: deviceType === 'desktop' ? 1 : 0,
        mobileViews: deviceType === 'mobile' ? 1 : 0,
        projectOpens: 0,
        demoClicks: 0,
        repoClicks: 0,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(analyticsRef, {
        totalViews: increment(1),
        ...(deviceType === 'desktop'
          ? { desktopViews: increment(1) }
          : { mobileViews: increment(1) }),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, analyticsPath);
  }

  const eventId = createSlugId('visit', deviceType);
  const eventPath = `viewEvents/${eventId}`;
  try {
    await setDoc(doc(db, 'viewEvents', eventId), {
      eventType: 'portfolio_visit',
      projectId: '',
      projectTitle: 'Portfolio Intro',
      deviceType,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, eventPath);
  }
}

export async function recordCloudProjectOpen(
  project: Project,
  deviceType: 'desktop' | 'mobile'
): Promise<void> {
  if (!project.isSeed && project.published) {
    const projPath = `projects/${project.id}`;
    try {
      await updateDoc(doc(db, 'projects', project.id), {
        views: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, projPath);
    }
  }

  const analyticsPath = 'analytics/portfolio';
  try {
    const analyticsRef = doc(db, 'analytics', 'portfolio');
    const snap = await getDoc(analyticsRef);
    if (snap.exists()) {
      await updateDoc(analyticsRef, {
        projectOpens: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, analyticsPath);
  }

  const eventId = createSlugId('open', project.id);
  const eventPath = `viewEvents/${eventId}`;
  try {
    await setDoc(doc(db, 'viewEvents', eventId), {
      eventType: 'project_open',
      projectId: project.id.slice(0, 128),
      projectTitle: project.title.slice(0, 120),
      deviceType,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, eventPath);
  }
}

export async function recordCloudProjectLinkClick(
  project: Project,
  linkType: 'demo' | 'repo',
  deviceType: 'desktop' | 'mobile'
): Promise<void> {
  const fieldName = linkType === 'demo' ? 'demoClicks' : 'repoClicks';

  if (!project.isSeed && project.published) {
    const projPath = `projects/${project.id}`;
    try {
      await updateDoc(doc(db, 'projects', project.id), {
        [fieldName]: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, projPath);
    }
  }

  const analyticsPath = 'analytics/portfolio';
  try {
    const analyticsRef = doc(db, 'analytics', 'portfolio');
    const snap = await getDoc(analyticsRef);
    if (snap.exists()) {
      await updateDoc(analyticsRef, {
        [fieldName]: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, analyticsPath);
  }

  const eventId = createSlugId(linkType, project.id);
  const eventPath = `viewEvents/${eventId}`;
  try {
    await setDoc(doc(db, 'viewEvents', eventId), {
      eventType: linkType === 'demo' ? 'demo_click' : 'repo_click',
      projectId: project.id.slice(0, 128),
      projectTitle: project.title.slice(0, 120),
      deviceType,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, eventPath);
  }
}

export async function submitCloudInquiry(payload: InquiryFormValues): Promise<string> {
  const id = createSlugId('inq', payload.subject);
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      senderName: payload.senderName,
      senderEmail: payload.senderEmail,
      subject: payload.subject,
      message: payload.message,
      status: 'unread',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudInquiryStatus(
  inquiryId: string,
  status: 'read' | 'unread'
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudInquiry(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
