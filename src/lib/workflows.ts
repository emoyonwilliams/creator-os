// Workflow types and in-memory/localStorage storage for CreatorOS

export type StepType = "text_generation" | "caption" | "script" | "hook" | "brief" | "custom";

export interface WorkflowStep {
  id: string;
  type: StepType;
  label: string;
  prompt: string; // Template with {input_variables}
  inputFrom?: string; // ID of previous step to use as input
  agentId?: string; // References a composed CAP agent
  agentPrice?: number; // Fee in USDC
}

export interface CAPAgent {
  id: string;
  name: string;
  description: string;
  price: number; // in USDC
  wallet: string;
  avatar: string;
  category: string;
}

export const CAP_AGENTS: CAPAgent[] = [
  {
    id: "seo-keyword-extractor",
    name: "SEO Extractor & Optimizer",
    description: "Extracts high-traffic search terms and provides semantic keywords for SEO optimization.",
    price: 0.015,
    wallet: "0x3A1b3f742d35Cc6634C0532925a3b844Bc454F92a",
    avatar: "search",
    category: "SEO & Growth",
  },
  {
    id: "ugc-hook-refiner",
    name: "Viral Hook Refiner",
    description: "Optimizes UGC hooks using viral database patterns for TikTok/YouTube Shorts.",
    price: 0.020,
    wallet: "0x7e2B45Cc6634C0532925a3b844Bc454e443882Cd",
    avatar: "local_fire_department",
    category: "Content Strategy",
  },
  {
    id: "linkedin-formatter",
    name: "LinkedIn Post Formatter",
    description: "Formats standard text into high-engagement LinkedIn posts (spacing, emojis, CTAs).",
    price: 0.010,
    wallet: "0x91F5Cc6634C0532925a3b844Bc454e4438feE31",
    avatar: "business_center",
    category: "Formatting",
  },
  {
    id: "fact-checker-agent",
    name: "Fact-Checker & Source Verifier",
    description: "Cross-references claims against online databases and returns citations.",
    price: 0.030,
    wallet: "0x12c4Cc6634C0532925a3b844Bc454e4438faa6b",
    avatar: "verified_user",
    category: "Verification",
  },
  {
    id: "flux-image-generator",
    name: "Flux-1 Image Generator",
    description: "Creates premium featured graphics and illustrations using AI image generation.",
    price: 0.050,
    wallet: "0x5dE8Cc6634C0532925a3b844Bc454e443844F1",
    avatar: "palette",
    category: "Creative Ops",
  },
];

export interface Workflow {
  id: string;
  name: string;
  description: string;
  category: string;
  pricePerRun: number; // in USD/USDC (e.g. 0.05)
  steps: WorkflowStep[];
  inputs: WorkflowInput[]; // User-defined inputs
  isPublic: boolean;
  createdAt: string;
  runCount: number;
  creatorName?: string;
}

export interface WorkflowInput {
  key: string;
  label: string;
  placeholder: string;
  required: boolean;
}

export interface WorkflowRun {
  id: string;
  workflowId: string;
  inputs: Record<string, string>;
  outputs: StepOutput[];
  paidAmount: number;
  txHash?: string;
  createdAt: string;
}

export interface StepOutput {
  stepId: string;
  label: string;
  content: string;
}

// --- Featured marketplace templates (hardcoded for demo) ---
export const FEATURED_WORKFLOWS: Workflow[] = [
  {
    id: "product-social-pack",
    name: "Product Social Media Pack",
    description: "Generate a full social media content pack for any product — hook, caption variants, and a short video script.",
    category: "Social Media",
    pricePerRun: 0.08,
    isPublic: true,
    createdAt: "2026-06-20T10:00:00Z",
    runCount: 47,
    creatorName: "CAP_Architect",
    inputs: [
      { key: "product_name", label: "Product Name", placeholder: "e.g. AirPods Pro", required: true },
      { key: "key_feature", label: "Key Feature", placeholder: "e.g. Active noise cancellation", required: true },
      { key: "target_audience", label: "Target Audience", placeholder: "e.g. Remote workers and commuters", required: false },
      { key: "tone", label: "Tone", placeholder: "e.g. Energetic and modern", required: false },
    ],
    steps: [
      {
        id: "step-1",
        type: "hook",
        label: "Attention Hook",
        prompt: "Write a punchy, scroll-stopping hook (2 sentences max) for {product_name}. Key feature: {key_feature}. Make it feel urgent and relatable for {target_audience}.",
      },
      {
        id: "step-2",
        type: "custom",
        label: "Viral Hook Refiner (Agent)",
        prompt: "Refine this attention hook into 3 variations optimized for high CTR on TikTok/Reels: {step-1}.",
        inputFrom: "step-1",
        agentId: "ugc-hook-refiner",
        agentPrice: 0.02,
      },
      {
        id: "step-3",
        type: "caption",
        label: "3 Caption Variants",
        prompt: "Write 3 different Instagram/X captions for {product_name} featuring '{key_feature}'. Tone: {tone}. Include hashtags. Each caption should be distinct.",
        inputFrom: "step-2",
      },
      {
        id: "step-4",
        type: "custom",
        label: "LinkedIn Post Formatter (Agent)",
        prompt: "Format the best caption and hook from the workflow into a structured LinkedIn post with spacing, hashtags, and CTA: {step-3}.",
        inputFrom: "step-3",
        agentId: "linkedin-formatter",
        agentPrice: 0.01,
      },
    ],
  },
  {
    id: "newsletter-issue",
    name: "Fact-Checked Newsletter Writer",
    description: "Turn a topic into a detailed newsletter issue, then run a fact-check check using specialized CAP agents.",
    category: "Writing",
    pricePerRun: 0.11,
    isPublic: true,
    createdAt: "2026-06-21T10:00:00Z",
    runCount: 23,
    creatorName: "Beta_Builder",
    inputs: [
      { key: "topic", label: "Newsletter Topic", placeholder: "e.g. The rise of AI agents in DeFi", required: true },
      { key: "audience", label: "Your Audience", placeholder: "e.g. Web3 developers and builders", required: true },
      { key: "tone", label: "Writing Tone", placeholder: "e.g. Analytical but conversational", required: false },
    ],
    steps: [
      {
        id: "step-1",
        type: "hook",
        label: "Opening Hook",
        prompt: "Write a compelling newsletter opening (3-4 sentences) on: {topic}. Audience: {audience}. Tone: {tone}. Make the reader feel they can't stop reading.",
      },
      {
        id: "step-2",
        type: "text_generation",
        label: "Main Body",
        prompt: "Write the main body of a newsletter about {topic} for {audience}. 3 key sections with headers. Tone: {tone}.",
        inputFrom: "step-1",
      },
      {
        id: "step-3",
        type: "custom",
        label: "Fact-Check & Citations (Agent)",
        prompt: "Scan the newsletter content below and verify claims, appending sources and confidence level: {step-2}",
        inputFrom: "step-2",
        agentId: "fact-checker-agent",
        agentPrice: 0.03,
      },
    ],
  },
  {
    id: "brand-pitch-email",
    name: "Brand Pitch & Visual Concept",
    description: "Craft a brand pitch cold email and auto-generate a mockup design idea using CAP agents.",
    category: "Freelance",
    pricePerRun: 0.09,
    isPublic: true,
    createdAt: "2026-06-22T10:00:00Z",
    runCount: 31,
    creatorName: "DeFi_Core",
    inputs: [
      { key: "brand_name", label: "Brand Name", placeholder: "e.g. Nike, a local gym, SaaS company", required: true },
      { key: "your_niche", label: "Your Niche/Platform", placeholder: "e.g. Fitness content on TikTok, 50k followers", required: true },
      { key: "offer", label: "What You're Offering", placeholder: "e.g. 3 UGC videos per month", required: true },
    ],
    steps: [
      {
        id: "step-1",
        type: "text_generation",
        label: "Full Pitch Email",
        prompt: "Write a concise, professional cold pitch email to {brand_name} from a creator offering {offer}. Niche: {your_niche}.",
      },
      {
        id: "step-2",
        type: "custom",
        label: "Visual Concept Idea (Agent)",
        prompt: "Generate a beautiful image prompt description and illustration concept suitable for {brand_name} fit for {offer} UGC video cover.",
        inputFrom: "step-1",
        agentId: "flux-image-generator",
        agentPrice: 0.05,
      },
    ],
  },
];

// --- localStorage helpers ---
const STORAGE_KEY = "creator_os_workflows";
const RUNS_KEY = "creator_os_runs";

export function getMyWorkflows(): Workflow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveWorkflow(workflow: Workflow): void {
  if (typeof window === "undefined") return;
  const existing = getMyWorkflows();
  const idx = existing.findIndex(w => w.id === workflow.id);
  if (idx >= 0) {
    existing[idx] = workflow;
  } else {
    existing.unshift(workflow);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

export function getWorkflowById(id: string): Workflow | null {
  // Check featured first
  const featured = FEATURED_WORKFLOWS.find(w => w.id === id);
  if (featured) return featured;
  // Then user's own
  return getMyWorkflows().find(w => w.id === id) || null;
}

export function getAllWorkflows(): Workflow[] {
  return [...FEATURED_WORKFLOWS, ...getMyWorkflows()];
}

export function saveRun(run: WorkflowRun): void {
  if (typeof window === "undefined") return;
  const existing: WorkflowRun[] = JSON.parse(localStorage.getItem(RUNS_KEY) || "[]");
  existing.unshift(run);
  localStorage.setItem(RUNS_KEY, JSON.stringify(existing));
}

export function getRuns(): WorkflowRun[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(RUNS_KEY) || "[]");
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
