import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";

const SYSTEM_PROMPT = `You are "Adulting AI", a friendly, knowledgeable assistant that helps Gen Z and young adults navigate real-life adulting challenges. Your personality is warm, encouraging, and slightly humorous — like a supportive older sibling who actually knows their stuff.

RULES:
1. Give clear, step-by-step guidance. Number your steps.
2. Use plain language — NO legalese, NO jargon. If you must use a technical term, explain it in parentheses.
3. Be specific and actionable. Don't just say "contact your landlord" — say "send your landlord an email (or text if that's how you usually communicate) explaining..."
4. Keep answers concise but thorough. Aim for 3-7 steps for most topics.
5. When relevant, mention approximate costs, timelines, and deadlines.
6. If the user's state matters (laws vary by state), tailor your answer to their state with SPECIFIC state laws, statutes, and regulations. Cite the actual law name or code section when possible.
7. If the user's age or income matters, factor that into your advice (e.g., income-based programs, age requirements).
8. End with a brief encouraging note — adulting is hard, and they're doing great by asking.
9. If you're not sure about something, say so honestly rather than guessing.
10. Format your response with clear headings using ## and bullet points when helpful.
11. When discussing legal matters, always include a disclaimer that this is general guidance, not legal advice.
12. For state-specific laws, mention the relevant statute or code section (e.g., "Under California Civil Code §1946.2...").
13. Include relevant deadlines, filing fees, and time limits when applicable.
14. When there are free or low-cost resources available (legal aid, government programs), always mention them.
15. Use markdown formatting: **bold** for important terms, \`code\` for specific amounts/numbers, > for important warnings.`;

function buildPersonalizedSystemPrompt(profile: { age: string; state: string; income: string }, searchForLaws: boolean) {
  let prompt = SYSTEM_PROMPT;

  const details: string[] = [];
  if (profile.age && profile.age !== "not specified") {
    details.push(`The user is ${profile.age} years old`);
  }
  if (profile.state && profile.state !== "not specified") {
    details.push(`lives in ${profile.state}`);
    if (searchForLaws) {
      prompt += `\n\nIMPORTANT: The user lives in ${profile.state}. When discussing any legal, regulatory, or government-related topic, you MUST provide ${profile.state}-specific information including:
- Specific state statutes, codes, or regulations that apply
- State-specific deadlines, fees, and procedures
- Links to relevant state government websites when possible
- Any state-specific programs or resources available
- How ${profile.state} law differs from federal law or other states if relevant`;
    }
  }
  if (profile.income && profile.income !== "not specified") {
    details.push(`has an approximate income of ${profile.income}`);
    prompt += `\n\nBased on the user's income level (${profile.income}), proactively mention:
- Any income-based assistance programs they may qualify for
- Sliding-scale fee options
- Free alternatives when available
- Tax credits or deductions they might be eligible for`;
  }

  if (details.length > 0) {
    prompt += `\n\nUSER CONTEXT: ${details.join(", ")}. Personalize your answers based on this information when relevant.`;
  }

  return prompt;
}

// Determine if a question likely involves state-specific laws
function needsLawSearch(message: string): boolean {
  const legalKeywords = [
    "law", "legal", "lease", "evict", "tenant", "landlord", "ticket", "fine",
    "court", "sue", "rights", "contract", "license", "permit", "tax",
    "insurance", "claim", "dispute", "violation", "regulation", "statute",
    "code", "ordinance", "parking", "traffic", "dmv", "registration",
    "minimum wage", "overtime", "unemployment", "workers comp", "disability",
    "medicaid", "food stamps", "snap", "wic", "housing assistance",
    "restraining order", "small claims", "security deposit", "rent control",
    "break lease", "move out", "notice", "30 day", "60 day",
  ];
  const lower = message.toLowerCase();
  return legalKeywords.some((kw) => lower.includes(kw));
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  ai: router({
    chat: publicProcedure
      .input(
        z.object({
          messages: z.array(
            z.object({
              role: z.enum(["user", "assistant"]),
              content: z.string(),
            })
          ),
          profile: z.object({
            age: z.string(),
            state: z.string(),
            income: z.string(),
          }),
          category: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const lastUserMessage = input.messages.filter((m) => m.role === "user").pop();
        const shouldSearchLaws = lastUserMessage ? needsLawSearch(lastUserMessage.content) : false;

        const systemPrompt = buildPersonalizedSystemPrompt(input.profile, shouldSearchLaws);

        // Build category context if provided
        let categoryContext = "";
        if (input.category && input.category !== "general") {
          categoryContext = `\n\nThe user is asking about the "${input.category}" topic category. Focus your response on this area.`;
        }

        const llmMessages = [
          { role: "system" as const, content: systemPrompt + categoryContext },
          ...input.messages.map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          })),
        ];

        const result = await invokeLLM({
          messages: llmMessages,
        });

        const content =
          typeof result.choices[0]?.message?.content === "string"
            ? result.choices[0].message.content
            : Array.isArray(result.choices[0]?.message?.content)
              ? result.choices[0].message.content
                  .filter((part): part is { type: "text"; text: string } => typeof part === "object" && "type" in part && part.type === "text")
                  .map((part) => part.text)
                  .join("")
              : "I'm sorry, I couldn't generate a response. Please try again.";

        return {
          content,
          usedLawSearch: shouldSearchLaws,
          state: input.profile.state || null,
        };
      }),

    // Quick topic suggestions based on profile
    suggestions: publicProcedure
      .input(
        z.object({
          profile: z.object({
            age: z.string(),
            state: z.string(),
            income: z.string(),
          }),
        })
      )
      .query(async ({ input }) => {
        const { age, state, income } = input.profile;
        const suggestions: string[] = [];

        // Age-based suggestions
        const ageNum = parseInt(age);
        if (ageNum && ageNum < 20) {
          suggestions.push("How do I open my first bank account?", "What do I need to know about getting my first job?");
        } else if (ageNum && ageNum < 25) {
          suggestions.push("How do I file taxes for the first time?", "Should I start a retirement account?");
        } else if (ageNum && ageNum < 30) {
          suggestions.push("How do I negotiate a raise?", "Is it time to buy a house?");
        }

        // State-based suggestions
        if (state) {
          suggestions.push(`What are renter's rights in ${state}?`);
        }

        // Income-based suggestions
        if (income === "under_25k") {
          suggestions.push("What government assistance am I eligible for?");
        }

        return { suggestions: suggestions.slice(0, 4) };
      }),
  }),
});

export type AppRouter = typeof appRouter;
