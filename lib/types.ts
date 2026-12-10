export type AccountType = "entrepreneur" | "mentor";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  position: number;
}

export interface Mentor {
  id: string;
  full_name: string;
  bio: string | null;
  specialty: string | null;
  specialties: string[];
  experience_years: number | null;
  city: string | null;
  modality: "remote" | "in_person" | "both";
  rating: number;
  review_count: number;
}

export interface Service {
  id: string;
  mentor_id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  service_type: "consultation" | "mentoring" | "implementation";
  price_clp: number;
  duration_minutes: number;
  modality: "remote" | "in_person" | "both";
}

export interface Course {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  description: string | null;
  level: "beginner" | "intermediate" | "advanced";
  duration_hours: number;
  price_clp: number;
  instructor: string | null;
}

export interface Lesson {
  id: string;
  course_id: string;
  title: string;
  content: string | null;
  duration_min: number;
  position: number;
}

export interface Business {
  id: string;
  owner_auth_id: string;
  name: string;
  industry: string | null;
  description: string | null;
  city: string | null;
}

export interface Booking {
  id: string;
  auth_user_id: string;
  business_id: string | null;
  mentor_id: string;
  service_id: string | null;
  starts_at: string | null;
  modality: string;
  notes: string | null;
  price_clp: number;
  status: "requested" | "confirmed" | "completed" | "cancelled" | "rejected";
  created_at: string;
}

export interface Enrollment {
  id: string;
  course_id: string;
  auth_user_id: string;
  status: "active" | "completed" | "cancelled";
  enrolled_at: string;
}

export interface Project {
  id: string;
  business_id: string;
  owner_auth_id: string;
  title: string;
  objective: string | null;
  status: "draft" | "active" | "paused" | "completed";
}

export interface ProjectTask {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  position: number;
  due_date: string | null;
}

export const MODALITY_LABELS: Record<string, string> = {
  remote: "Remota",
  in_person: "Presencial",
  both: "Remota o presencial",
};

export const LEVEL_LABELS: Record<string, string> = {
  beginner: "Principiante",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatHours(hours: number): string {
  return hours % 1 === 0 ? `${hours} h` : `${hours} h`.replace(".", ",");
}
