export type PlanTier = "free" | "tuition" | "academy";

export interface PlanConfig {
  id: PlanTier;
  name: string;
  priceMonthly: number; // PKR
  priceAnnualMonthly: number; // PKR
  maxStudents: number;
  maxTeachers: number;
  maxCourses: number;
  sectionsEnabled: boolean;
  degreesEnabled: boolean;
  enrollmentRequestsEnabled: boolean;
  badge: string;
}

export const ACADEMY_PLANS: Record<PlanTier, PlanConfig> = {
  free: {
    id: "free",
    name: "Free Starter Plan",
    priceMonthly: 0,
    priceAnnualMonthly: 0,
    maxStudents: 10,
    maxTeachers: 1,
    maxCourses: 1,
    sectionsEnabled: false,
    degreesEnabled: false,
    enrollmentRequestsEnabled: false,
    badge: "Solo Tutor & Friends",
  },
  tuition: {
    id: "tuition",
    name: "Tuition Center Plan",
    priceMonthly: 1999,
    priceAnnualMonthly: 1499,
    maxStudents: 50,
    maxTeachers: 5,
    maxCourses: 5,
    sectionsEnabled: true,
    degreesEnabled: true,
    enrollmentRequestsEnabled: true,
    badge: "Standard Tuition Center",
  },
  academy: {
    id: "academy",
    name: "Academy Pro Plan",
    priceMonthly: 4499,
    priceAnnualMonthly: 3499,
    maxStudents: 999999, // Unlimited
    maxTeachers: 999999, // Unlimited
    maxCourses: 999999,  // Unlimited
    sectionsEnabled: true,
    degreesEnabled: true,
    enrollmentRequestsEnabled: true,
    badge: "Unlimited Scale",
  },
};

const PLAN_STORAGE_KEY = "learnsphere_academy_plan";
const FEATURE_FLAGS_KEY = "learnsphere_workspace_features";

export interface WorkspaceFeatureFlags {
  sectionsEnabled: boolean;
  degreesEnabled: boolean;
  enrollmentRequestsEnabled: boolean;
}

export function getWorkspaceFeatureFlags(): WorkspaceFeatureFlags {
  if (typeof window === "undefined") return { sectionsEnabled: true, degreesEnabled: true, enrollmentRequestsEnabled: true };
  try {
    const raw = localStorage.getItem(FEATURE_FLAGS_KEY);
    if (!raw) return { sectionsEnabled: true, degreesEnabled: true, enrollmentRequestsEnabled: true };
    const parsed = JSON.parse(raw);
    return {
      sectionsEnabled: parsed.sectionsEnabled !== false,
      degreesEnabled: parsed.degreesEnabled !== false,
      enrollmentRequestsEnabled: parsed.enrollmentRequestsEnabled !== false,
    };
  } catch {
    return { sectionsEnabled: true, degreesEnabled: true, enrollmentRequestsEnabled: true };
  }
}

export function setWorkspaceFeatureFlags(flags: WorkspaceFeatureFlags) {
  if (typeof window !== "undefined") {
    localStorage.setItem(FEATURE_FLAGS_KEY, JSON.stringify(flags));
    window.dispatchEvent(new Event("academy-plan-changed"));
  }
}

export function isUnlimited(capacity: number): boolean {
  return capacity >= 99999;
}

export function formatCapacity(capacity: number): string {
  return isUnlimited(capacity) ? "Unlimited" : capacity.toString();
}

export function getActivePlanTier(): PlanTier {
  if (typeof window === "undefined") return "free";
  const stored = localStorage.getItem(PLAN_STORAGE_KEY) as PlanTier | null;
  if (stored && ACADEMY_PLANS[stored]) {
    return stored;
  }
  return "free";
}

export function setActivePlanTier(tier: PlanTier) {
  if (typeof window !== "undefined") {
    localStorage.setItem(PLAN_STORAGE_KEY, tier);
    window.dispatchEvent(new Event("academy-plan-changed"));
  }
}

export function getActivePlanConfig(): PlanConfig {
  const base = ACADEMY_PLANS[getActivePlanTier()];
  if (base.id === "free") {
    return { ...base, sectionsEnabled: false, degreesEnabled: false, enrollmentRequestsEnabled: false };
  }
  const flags = getWorkspaceFeatureFlags();
  return {
    ...base,
    sectionsEnabled: flags.sectionsEnabled,
    degreesEnabled: flags.degreesEnabled,
    enrollmentRequestsEnabled: flags.enrollmentRequestsEnabled,
  };
}
