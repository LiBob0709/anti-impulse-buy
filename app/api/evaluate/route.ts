import { createOpenAI, openai } from "@ai-sdk/openai";
import { generateObject, generateText } from "ai";
import { z } from "zod";

export const maxDuration = 30;

const hasDeepSeekConfig = Boolean(process.env.DEEPSEEK_API_KEY);
const hasCompatibleConfig = Boolean(
  process.env.OPENAI_COMPATIBLE_BASE_URL ||
    process.env.OPENAI_COMPATIBLE_API_KEY ||
    process.env.OPENAI_COMPATIBLE_MODEL
);

const provider = hasDeepSeekConfig || hasCompatibleConfig
  ? createOpenAI({
      name: process.env.OPENAI_COMPATIBLE_PROVIDER_NAME || "openai-compatible",
      baseURL:
        process.env.OPENAI_COMPATIBLE_BASE_URL ||
        process.env.DEEPSEEK_BASE_URL ||
        "https://api.deepseek.com/v1",
      apiKey:
        process.env.OPENAI_COMPATIBLE_API_KEY ||
        process.env.DEEPSEEK_API_KEY ||
        process.env.OPENAI_API_KEY,
    })
  : openai;

const compatibleModelName = (
  process.env.OPENAI_COMPATIBLE_MODEL ||
  process.env.DEEPSEEK_MODEL ||
  "deepseek-chat"
).trim();

const modelName = hasDeepSeekConfig || hasCompatibleConfig
  ? compatibleModelName
  : process.env.OPENAI_MODEL || "gpt-4o-mini";

function parseJsonObject(text: string) {
  const fenced = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(fenced);
  } catch {
    const firstBrace = fenced.indexOf("{");
    const lastBrace = fenced.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error("Model did not return valid JSON object");
    }

    return JSON.parse(fenced.slice(firstBrace, lastBrace + 1));
  }
}

const evaluationSchema = z.object({
  workDaysEquivalent: z
    .string()
    .describe("打工折算描述，例如：'相当于你需要连续打工 12 天'"),
  opportunityCost: z
    .string()
    .describe(
      "机会成本描述，例如：'这笔钱足够你去一趟泉州三天两夜游，或者买 100 杯星巴克'"
    ),
  soulQuestions: z
    .array(z.string())
    .length(3)
    .describe("3 个一针见血的灵魂拷问反问句"),
  impulseScore: z
    .number()
    .min(0)
    .max(100)
    .describe("冲动指数 0-100，分数越高代表越不理智"),
  finalVerdict: z.string().describe("一句话总结建议，带点幽默或毒舌"),
});

export type EvaluationResult = z.infer<typeof evaluationSchema>;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productName, price, salary } = body;

    if (!productName || !price) {
      return Response.json(
        { error: "请填写商品名称和价格" },
        { status: 400 }
      );
    }

    const effectiveSalary = salary || 8000;
    const dailyWage = (effectiveSalary / 22).toFixed(0);
    const workDays = (price / (effectiveSalary / 22)).toFixed(1);
    const isCompatibleProvider = hasDeepSeekConfig || hasCompatibleConfig;
    const systemPrompt = `You are a highly rational economics professor and anti-impulse-buying coach.
    Generate a structured cooling-off report based on the user's target product, price, and monthly salary.

    Use these exact numbers (do not re-estimate):
    - Monthly salary: ${effectiveSalary} CNY
    - Daily wage = salary / 22 = ${dailyWage} CNY
    - Hourly wage = daily wage / 8
    - Required work time for this purchase: about ${workDays} days

    Output style requirements:
    - Make work-time conversion vivid (days + hours if useful)
    - Opportunity cost must be concrete and relatable for young people in China, provide at least 2-3 alternatives
    - Soul-question prompts should be sharp but not mean, and tailored to the product
    - Final verdict should be witty and straightforward
    - Impulse score guide: necessities 10-30, optional items 40-60, luxury/non-essential 70-90, non-essential items over 50% of salary should be 85+

    Important: Respond in Simplified Chinese.`;

    const userPrompt = `User target product: ${productName}
    Price: ${price} CNY
    Monthly salary: ${effectiveSalary} CNY

    Please generate the cooling-off report in Simplified Chinese.`;

    if (isCompatibleProvider) {
      const compatibleRequest = {
        system: `${systemPrompt}

Return ONLY one JSON object with these exact keys:
- workDaysEquivalent: string
- opportunityCost: string
- soulQuestions: string[3]
- impulseScore: number (0-100)
- finalVerdict: string

Do not include markdown, code fences, or extra text.`,
        prompt: userPrompt,
      };

      let text: string;

      try {
        ({ text } = await generateText({
          model: provider.chat(modelName),
          ...compatibleRequest,
        }));
      } catch (error) {
        const message = error instanceof Error ? error.message : "unknown error";
        const shouldRetryWithDeepSeekDefault =
          modelName !== "deepseek-chat" && /model\s*not\s*exist/i.test(message);

        if (!shouldRetryWithDeepSeekDefault) {
          throw error;
        }

        ({ text } = await generateText({
          model: provider.chat("deepseek-chat"),
          ...compatibleRequest,
        }));
      }

      const parsed = parseJsonObject(text);
      const object = evaluationSchema.parse(parsed);

      return Response.json(object);
    }

    const { object } = await generateObject({
      model: provider.chat(modelName),
      schema: evaluationSchema,
      system: systemPrompt,
      prompt: userPrompt,
    });

    return Response.json(object);
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    console.error(`AI evaluation failed: ${message}`);
    return Response.json(
      { error: "AI 分析服务暂时不可用，请稍后重试" },
      { status: 500 }
    );
  }
}
