import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const apiKey = process.env.GOOGLE_GENAI_API_KEY;

if (!apiKey) {
    throw new Error("GOOGLE_GENAI_API_KEY is missing from environment variables");
}

const ai = new GoogleGenAI({ apiKey });

console.log("Gemini API Key Loaded:", Boolean(apiKey));

const MODEL_CANDIDATES = [
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
];

export const InterviewReportSchema = z.object({
    matchScore: z
        .number()
        .min(0)
        .max(100)
        .describe(
            "A score between 0 and 100 indicating how well the candidate's resume, skills, and experience match the job requirements"
        ),

    technicalQuestions: z
        .array(
            z.object({
                question: z
                    .string()
                    .describe(
                        "A relevant technical interview question based on the candidate's technical skills, projects, experience, and the job requirements"
                    ),
                intention: z
                    .string()
                    .describe(
                        "The interviewer's intention behind asking this question, including the specific technical knowledge, problem-solving ability, or practical experience being evaluated"
                    ),
                answer: z
                    .string()
                    .describe(
                        "A detailed and technically accurate sample answer explaining the concepts, approach, implementation, and relevant examples the candidate should cover"
                    ),
            })
        )
        .describe(
            "A list of relevant technical interview questions with interviewer intentions and detailed sample answers tailored to the candidate's profile and target job"
        ),

    behavioralQuestions: z
        .array(
            z.object({
                question: z
                    .string()
                    .describe(
                        "A relevant behavioral interview question designed to evaluate the candidate's communication, teamwork, leadership, adaptability, and problem-solving skills"
                    ),
                intention: z
                    .string()
                    .describe(
                        "The interviewer's intention behind asking this question and the professional qualities or workplace behavior being evaluated"
                    ),
                answer: z
                    .string()
                    .describe(
                        "A realistic and professional sample answer using the STAR method: Situation, Task, Action, and Result, without inventing the candidate's personal experiences"
                    ),
            })
        )
        .describe(
            "A list of behavioral interview questions with their evaluation purpose and structured sample answers to help the candidate prepare for HR and managerial interview rounds"
        ),

    skillGap: z
        .array(
            z.object({
                skill: z
                    .string()
                    .describe(
                        "The specific technical or professional skill that is missing, weak, or not sufficiently demonstrated in the candidate's resume compared with the job requirements"
                    ),
                severity: z
                    .enum(["low", "medium", "high"])
                    .describe(
                        "The severity of the skill gap: low for minor gaps, medium for skills requiring improvement, and high for important missing skills that directly affect job readiness"
                    ),
            })
        )
        .describe(
            "A list of identified skill gaps based on the comparison between the candidate's resume, self-description, and job requirements, including the severity of each gap"
        ),

    preparationPlan: z
        .array(
            z.object({
                day: z
                    .number()
                    .int()
                    .min(1)
                    .max(14)
                    .describe(
                        "The sequential day number of the 14-day interview preparation plan, starting from day 1"
                    ),
                focus: z
                    .string()
                    .describe(
                        "The primary technical or professional topic the candidate should focus on during this preparation day, based on identified skill gaps and interview requirements"
                    ),
                tasks: z
                    .array(z.string())
                    .describe(
                        "A list of specific, practical, and actionable learning or coding tasks the candidate should complete on this day to improve interview readiness"
                    ),
            })
        )
        .describe(
            "A structured 14-day interview preparation roadmap covering technical fundamentals, job-specific skills, identified skill gaps, coding practice, and interview preparation in a logical learning sequence"
        ),
        title: z.string().describe("The title of the job for which the interview report is generated")
});

function buildJsonSchema() {
    if (typeof z.toJSONSchema === "function") {
        return z.toJSONSchema(InterviewReportSchema);
    }
    throw new Error(
        "Zod v4 (z.toJSONSchema) is required for responseJsonSchema. Upgrade zod or pass a prebuilt JSON Schema."
    );
}

const interviewJsonSchema = buildJsonSchema();

function isRetryableGeminiError(error) {
    const status = error?.status ?? error?.error?.code;
    if ([429, 500, 502, 503, 504].includes(status)) {
        return true;
    }
    const msg = String(error?.message ?? "").toLowerCase();
    return (
        msg.includes("unavailable") ||
        msg.includes("high demand") ||
        msg.includes("overloaded") ||
        msg.includes("resource_exhausted")
    );
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetryAndFallback(buildParams, maxRetriesPerModel = 3) {
    let lastError;

    for (const model of MODEL_CANDIDATES) {
        for (let attempt = 0; attempt <= maxRetriesPerModel; attempt++) {
            try {
                const response = await ai.models.generateContent({
                    model,
                    ...buildParams(model),
                });
                return { response, modelUsed: model };
            } catch (error) {
                lastError = error;
                if (!isRetryableGeminiError(error)) {
                    throw error;
                }
                if (attempt < maxRetriesPerModel) {
                    const baseDelay = Math.min(8000, 1000 * 2 ** attempt);
                    const jitter = Math.floor(Math.random() * 400);
                    await sleep(baseDelay + jitter);
                }
            }
        }
        console.warn(`Model ${model} remained unavailable; trying next fallback model.`);
    }

    throw lastError;
}

function parseJsonSafely(rawText) {
    const cleaned = rawText
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");
    return JSON.parse(cleaned);
}

export async function ex() {
    try {
        const { response, modelUsed } = await generateWithRetryAndFallback(() => ({
            contents: "Hello Gemini! Explain what an interview is.",
        }));
        console.log(`ex() succeeded on ${modelUsed}`);
        console.log(response.text);
        return response.text;
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("Gemini Error:", message);
        throw error;
    }
}

export async function generateInterviewReport({
    resume,
    jobDescription,
    selfDescription,
}) {
    if (!resume || !jobDescription?.trim()) {
        throw new Error("Both resume and jobDescription are required.");
    }

    const prompt = `Analyze the candidate's fit for the target role using ONLY the provided Job Description, Resume, and Self-Description.

Requirements:
- Ground technicalQuestions in actual skills/projects from the resume and requirements from the job description.
- Ground behavioralQuestions in realistic STAR answers that do not invent unstated past events (use placeholders like [Project/Team Context] when needed).
- Set skillGap.severity strictly to "low", "medium", or "high".
- Produce a sequential 14-day preparationPlan (days 1 through 14) ordered from foundational/high-severity gaps to mock/interview readiness.
- Return ONLY valid JSON matching the schema.

--- JOB DESCRIPTION ---
${jobDescription.trim()}

--- CANDIDATE RESUME ---
${resume}

--- CANDIDATE SELF-DESCRIPTION ---
${(selfDescription ?? "").trim() || "Not provided."}`;

    try {
        const { response, modelUsed } = await generateWithRetryAndFallback(() => ({
            contents: prompt,
            config: {
                systemInstruction:
                    "You are a strict technical recruiter and interview coach. Never fabricate employers, degrees, metrics, projects, or personal experiences. If evidence is missing, reflect it in skillGap and matchScore.",
                responseMimeType: "application/json",
                responseJsonSchema: interviewJsonSchema,
                temperature: 0.3,
                maxOutputTokens: 8192,
            },
        }));

        if (!response.text) {
            throw new Error("Gemini returned an empty response.");
        }

        if (response.usageMetadata) {
            console.log("Gemini usageMetadata:", {
                modelUsed,
                promptTokenCount: response.usageMetadata.promptTokenCount,
                candidatesTokenCount: response.usageMetadata.candidatesTokenCount,
                totalTokenCount: response.usageMetadata.totalTokenCount,
            });
        }

        const parsed = parseJsonSafely(response.text);
        const validated = InterviewReportSchema.parse(parsed);
        return validated;
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("generateInterviewReport failed:", message);
        throw error;
    }
}

export { ai };
export default generateInterviewReport;