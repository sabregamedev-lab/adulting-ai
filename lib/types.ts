export type IncomeRange = "under_25k" | "25k_50k" | "50k_75k" | "over_75k";

export interface UserProfile {
  age: string;
  state: string;
  income: IncomeRange;
  onboardingComplete: boolean;
  name?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  sources?: SourceCitation[];
}

export interface SourceCitation {
  title: string;
  url?: string;
  snippet: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  category: string;
  bookmarked?: boolean;
}

export const INCOME_LABELS: Record<IncomeRange, string> = {
  under_25k: "Under $25k",
  "25k_50k": "$25k – $50k",
  "50k_75k": "$50k – $75k",
  over_75k: "$75k+",
};

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California",
  "Colorado", "Connecticut", "Delaware", "Florida", "Georgia",
  "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
  "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri",
  "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
  "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
  "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
] as const;

export interface TopicCategory {
  id: string;
  label: string;
  emoji: string;
  description: string;
  samplePrompt: string;
  color: string;
}

export const TOPIC_CATEGORIES: TopicCategory[] = [
  { id: "housing", label: "Housing", emoji: "🏠", description: "Moving, leases, roommates, utilities", samplePrompt: "I need help with housing and living situations.", color: "#6C5CE7" },
  { id: "money", label: "Money", emoji: "💰", description: "Taxes, budgeting, credit, banking", samplePrompt: "I need help with money and finances.", color: "#00CEC9" },
  { id: "driving", label: "Driving", emoji: "🚗", description: "Tickets, insurance, registration", samplePrompt: "I need help with driving and car-related stuff.", color: "#FDCB6E" },
  { id: "health", label: "Health", emoji: "🏥", description: "Insurance, doctors, prescriptions", samplePrompt: "I need help with health and medical stuff.", color: "#E17055" },
  { id: "legal", label: "Legal", emoji: "⚖️", description: "Contracts, rights, small claims", samplePrompt: "I need help understanding legal stuff.", color: "#0984E3" },
  { id: "career", label: "Career", emoji: "💼", description: "Resumes, interviews, negotiation", samplePrompt: "I need help with my career and job search.", color: "#00B894" },
  { id: "life_skills", label: "Life Skills", emoji: "🍳", description: "Cooking, laundry, cleaning, adulting basics", samplePrompt: "I need help with basic life skills.", color: "#E84393" },
  { id: "tech", label: "Tech & Privacy", emoji: "📱", description: "Privacy, subscriptions, scams, digital safety", samplePrompt: "I need help with tech and digital life.", color: "#636E72" },
];

export const QUICK_QUESTIONS = [
  "I got a parking ticket",
  "How do I move out?",
  "Is this lease bad?",
  "How do I file taxes?",
  "I need to see a doctor",
  "How do I build credit?",
  "How do I do laundry?",
  "What is a W-2?",
  "How do I negotiate salary?",
  "What's renters insurance?",
];

export const FEATURED_GUIDES = [
  {
    id: "first-apartment",
    title: "Your First Apartment",
    subtitle: "Everything you need to know before signing a lease",
    emoji: "🔑",
    category: "housing",
    prompt: "Give me a complete guide to getting my first apartment. Cover everything from searching, touring, understanding the lease, move-in costs, setting up utilities, and what to do on move-in day.",
  },
  {
    id: "tax-basics",
    title: "Tax Season Survival",
    subtitle: "File your taxes without crying",
    emoji: "📊",
    category: "money",
    prompt: "Walk me through filing taxes for the first time. What forms do I need, should I use free file, what deductions can I claim, and what are the deadlines?",
  },
  {
    id: "credit-score",
    title: "Build Your Credit",
    subtitle: "From zero to 700+ credit score",
    emoji: "📈",
    category: "money",
    prompt: "Give me a step-by-step plan to build my credit score from scratch. What credit card should I get first, how do I use it responsibly, and how long does it take?",
  },
  {
    id: "doctor-visit",
    title: "Adulting at the Doctor",
    subtitle: "How to make appointments and understand insurance",
    emoji: "🩺",
    category: "health",
    prompt: "Walk me through how to find a doctor, make an appointment, understand my insurance, and what to expect at a checkup. I've never done this on my own.",
  },
];

export const TRENDING_TOPICS = [
  {
    id: "renters-rights",
    title: "Renter rights & repairs",
    subtitle: "What to do when your landlord ignores fixes",
    emoji: "🛠️",
    category: "housing",
    prompt: "My landlord is ignoring repair requests. What are my rights and next steps?",
  },
  {
    id: "student-loans",
    title: "Student loan reset",
    subtitle: "Payments, forgiveness, and budget survival",
    emoji: "🎓",
    category: "money",
    prompt: "Help me make a plan for student loan payments while budgeting on a tight income.",
  },
  {
    id: "job-offer",
    title: "Negotiating your offer",
    subtitle: "Scripts + what to ask for",
    emoji: "💼",
    category: "career",
    prompt: "Give me a script to negotiate my first job offer salary and benefits.",
  },
  {
    id: "insurance",
    title: "Picking health insurance",
    subtitle: "Deductibles, premiums, and what matters",
    emoji: "🩺",
    category: "health",
    prompt: "Explain how to choose a health insurance plan and what terms matter most.",
  },
];
