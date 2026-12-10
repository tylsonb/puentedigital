export interface DiagnosticQuestion {
  id: string;
  pillar: "presencia" | "ventas" | "gestion" | "automatizacion" | "datos";
  text: string;
  options: { label: string; score: 0 | 1 | 2 }[];
}

export const PILLARS = {
  presencia: { label: "Presencia digital", icon: "Globe" },
  ventas: { label: "Ventas digitales", icon: "ShoppingCart" },
  gestion: { label: "Gestión del negocio", icon: "ClipboardList" },
  automatizacion: { label: "Automatización", icon: "Zap" },
  datos: { label: "Uso de datos", icon: "BarChart3" },
} as const;

export type PillarKey = keyof typeof PILLARS;

export const QUESTIONS: DiagnosticQuestion[] = [
  {
    id: "q1", pillar: "presencia",
    text: "¿Tu negocio tiene ficha de Google Business?",
    options: [
      { label: "No tenemos ficha", score: 0 },
      { label: "Solo nombre y dirección", score: 1 },
      { label: "Optimizada con fotos, horario y categoría", score: 2 },
    ],
  },
  {
    id: "q2", pillar: "presencia",
    text: "¿Cómo es tu presencia en redes sociales?",
    options: [
      { label: "No tenemos redes activas", score: 0 },
      { label: "Publicamos esporádicamente", score: 1 },
      { label: "Estrategia semanal con contenido planificado", score: 2 },
    ],
  },
  {
    id: "q3", pillar: "ventas",
    text: "¿Cómo recibes pedidos hoy?",
    options: [
      { label: "Solo mostrador o llamadas", score: 0 },
      { label: "WhatsApp e Instagram de forma informal", score: 1 },
      { label: "Canales digitales ordenados con catálogo", score: 2 },
    ],
  },
  {
    id: "q4", pillar: "ventas",
    text: "¿Tienes tienda o catálogo online?",
    options: [
      { label: "No", score: 0 },
      { label: "Solo fotos sueltas en WhatsApp", score: 1 },
      { label: "Catálogo o tienda funcionando", score: 2 },
    ],
  },
  {
    id: "q5", pillar: "gestion",
    text: "¿Cómo registras tus ventas y gastos?",
    options: [
      { label: "Papel o memoria", score: 0 },
      { label: "Planilla básica", score: 1 },
      { label: "Sistema o planilla con reportes", score: 2 },
    ],
  },
  {
    id: "q6", pillar: "gestion",
    text: "¿Tu equipo conoce los procesos del negocio?",
    options: [
      { label: "Cada uno improvisa", score: 0 },
      { label: "Hay acuerdos verbales", score: 1 },
      { label: "Procesos documentados y conocidos", score: 2 },
    ],
  },
  {
    id: "q7", pillar: "automatizacion",
    text: "¿Usas herramientas que automatizan tareas repetitivas?",
    options: [
      { label: "Nada automatizado", score: 0 },
      { label: "Algunas: recordatorios, plantillas", score: 1 },
      { label: "Automatizaciones activas en la operación", score: 2 },
    ],
  },
  {
    id: "q8", pillar: "automatizacion",
    text: "¿Cómo confirmas pedidos y pagos?",
    options: [
      { label: "Manual por WhatsApp o papel", score: 0 },
      { label: "Formularios simples", score: 1 },
      { label: "Integrado con planilla o sistema", score: 2 },
    ],
  },
  {
    id: "q9", pillar: "datos",
    text: "¿Con qué frecuencia revisas los números de tu negocio?",
    options: [
      { label: "No los reviso", score: 0 },
      { label: "Cuando me acuerdo", score: 1 },
      { label: "Semanalmente con indicadores", score: 2 },
    ],
  },
  {
    id: "q10", pillar: "datos",
    text: "¿Sabes qué productos o servicios son más rentables?",
    options: [
      { label: "No lo sé", score: 0 },
      { label: "Tengo una idea general", score: 1 },
      { label: "Lo mido con datos", score: 2 },
    ],
  },
];

export interface PillarScore {
  pillar: PillarKey;
  label: string;
  score: number; // 0-100
}

export interface DiagnosticResult {
  responses: Record<string, number>;
  scores: PillarScore[];
  overall: number;
}

export function computeResult(responses: Record<string, number>): DiagnosticResult {
  const sums: Record<PillarKey, number> = { presencia: 0, ventas: 0, gestion: 0, automatizacion: 0, datos: 0 };
  const counts: Record<PillarKey, number> = { presencia: 0, ventas: 0, gestion: 0, automatizacion: 0, datos: 0 };
  for (const q of QUESTIONS) {
    const v = responses[q.id];
    if (v === undefined) continue;
    sums[q.pillar] += v;
    counts[q.pillar] += 1;
  }
  const scores: PillarScore[] = (Object.keys(PILLARS) as PillarKey[])
    .filter((p) => counts[p] > 0)
    .map((p) => ({
      pillar: p,
      label: PILLARS[p].label,
      score: Math.round((sums[p] / (counts[p] * 2)) * 100),
    }));
  const overall = scores.length ? Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length) : 0;
  return { responses, scores, overall };
}

export interface Recommendation {
  pillar: PillarKey;
  title: string;
  detail: string;
  courseSlug: string;
  courseTitle: string;
  mentorName: string;
  mentorId: string;
}

const RECOMMENDATIONS: Record<PillarKey, Omit<Recommendation, "pillar">> = {
  presencia: {
    title: "Fortalece tu presencia digital",
    detail: "Partiendo por tu ficha de Google Business y una rutina de contenidos semanal.",
    courseSlug: "presencia-digital-negocio",
    courseTitle: "Presencia digital para tu negocio",
    mentorName: "Sebastián Paredes",
    mentorId: "a1000000-0000-4000-8000-000000000006",
  },
  ventas: {
    title: "Ordena tus canales de venta",
    detail: "Convierte WhatsApp e Instagram en un canal de ventas con catálogo y seguimiento.",
    courseSlug: "vende-instagram-whatsapp",
    courseTitle: "Vende más con Instagram y WhatsApp Business",
    mentorName: "Camila Rojas",
    mentorId: "a1000000-0000-4000-8000-000000000001",
  },
  gestion: {
    title: "Ordena la gestión de tu negocio",
    detail: "Registra ventas y gastos en una planilla simple que te dé visibilidad real.",
    courseSlug: "sheets-para-pymes",
    courseTitle: "Excel y Google Sheets para pymes",
    mentorName: "Matías Herrera",
    mentorId: "a1000000-0000-4000-8000-000000000004",
  },
  automatizacion: {
    title: "Automatiza tareas repetitivas",
    detail: "Formularios, plantillas y confirmaciones que te ahorran horas cada semana.",
    courseSlug: "automatiza-tareas",
    courseTitle: "Automatiza tus tareas repetitivas",
    mentorName: "Diego Fuentes",
    mentorId: "a1000000-0000-4000-8000-000000000002",
  },
  datos: {
    title: "Toma decisiones con datos",
    detail: "Define indicadores básicos y un tablero semanal para tu negocio.",
    courseSlug: "indicadores-ventas",
    courseTitle: "Mide tus ventas: indicadores básicos",
    mentorName: "Valentina Soto",
    mentorId: "a1000000-0000-4000-8000-000000000003",
  },
};

export function getRecommendations(result: DiagnosticResult): Recommendation[] {
  return result.scores
    .filter((s) => s.score < 60)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((s) => ({ pillar: s.pillar, ...RECOMMENDATIONS[s.pillar] }));
}

export function levelLabel(score: number): { label: string; tone: "red" | "amber" | "green" } {
  if (score < 40) return { label: "Inicial", tone: "red" };
  if (score < 70) return { label: "En desarrollo", tone: "amber" };
  return { label: "Avanzado", tone: "green" };
}
