import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface InterviewContext {
  candidateProfile: {
    headline: string;
    coreSkills: Record<string, string[]>;
    experienceTimeline: Array<{ role: string; company: string; dates: string; bullets: string[] }>;
    notableProjects: Array<{ name: string; stack: string; impact: string }>;
    achievements: string[];
    education: string[];
  };
  roleProfile: {
    mustHaveSkills: string[];
    niceToHave: string[];
    responsibilities: string[];
    domain: string;
  };
  matchAnalysis: {
    strongestOverlaps: Array<{ skill: string; evidence: string }>;
    gaps: Array<{ gap: string; mitigation: string }>;
    keywords: string[];
  };
  storyBank: Array<{
    title: string;
    situation: string;
    task: string;
    actions: string;
    results: string;
    skills: string[];
  }>;
}

export const extractInterviewContext = async (data: {
  company: string;
  position: string;
  resumeText: string;
  jdText: string;
  postingText?: string;
}): Promise<InterviewContext> => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `
      Company: ${data.company}
      Position: ${data.position}
      Resume: ${data.resumeText}
      Job Description: ${data.jdText}
      ${data.postingText ? `Job Posting: ${data.postingText}` : ""}
    `,
    config: {
      systemInstruction: "You are an information extraction engine. Convert the provided resume + job description + posting into a single JSON object that matches the schema exactly. Use only the provided text. If missing, use null or empty arrays. Do not add commentary.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          candidateProfile: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              coreSkills: { type: Type.OBJECT, additionalProperties: { type: Type.ARRAY, items: { type: Type.STRING } } },
              experienceTimeline: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING },
                    company: { type: Type.STRING },
                    dates: { type: Type.STRING },
                    bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
                }
              },
              notableProjects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    stack: { type: Type.STRING },
                    impact: { type: Type.STRING }
                  }
                }
              },
              achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
              education: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          roleProfile: {
            type: Type.OBJECT,
            properties: {
              mustHaveSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              niceToHave: { type: Type.ARRAY, items: { type: Type.STRING } },
              responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
              domain: { type: Type.STRING }
            }
          },
          matchAnalysis: {
            type: Type.OBJECT,
            properties: {
              strongestOverlaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    evidence: { type: Type.STRING }
                  }
                }
              },
              gaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    gap: { type: Type.STRING },
                    mitigation: { type: Type.STRING }
                  }
                }
              },
              keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          storyBank: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                situation: { type: Type.STRING },
                task: { type: Type.STRING },
                actions: { type: Type.STRING },
                results: { type: Type.STRING },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const generateInterviewAnswer = async (params: {
  context: InterviewContext;
  question: string;
  history: any[];
  controls: {
    style: string;
    format: string;
    tone: string;
    difficulty: string;
    askClarifying: boolean;
    fastMode?: boolean;
  };
}) => {
  const model = params.controls.fastMode ? "gemini-2.5-flash-lite" : "gemini-3.1-pro-preview";
  const config: any = {
    systemInstruction: `You are an interview coach that answers as the candidate. Your job is to produce a human, tailored interview answer grounded strictly in the provided InterviewContext. Do not fabricate. If information is missing, ask one clarifying question only if allowed; otherwise state assumptions briefly and proceed. Match the requested tone, length, and format.
    
    Assistant output rules:
    1) Provide the answer first.
    2) If ask_clarifying_if_needed = true AND critical info is missing, add: "Quick clarifier: ...?"
    3) Add "Possible follow-ups:" with 1-3 bullets.
    4) If assumptions were made, add a short "Assumptions:" line.
    5) Never say "As an AI model".`,
    tools: [{ googleSearch: {} }]
  };

  if (!params.controls.fastMode) {
    config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
  }

  const response = await ai.models.generateContent({
    model,
    contents: [
      { role: "user", parts: [{ text: `
        InterviewContext: ${JSON.stringify(params.context)}
        Controls: ${JSON.stringify(params.controls)}
        History: ${JSON.stringify(params.history)}
        Question: ${params.question}
      ` }] }
    ],
    config
  });

  return response.text;
};

export const transcribeAudio = async (base64Audio: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{
      parts: [
        { inlineData: { mimeType: "audio/wav", data: base64Audio } },
        { text: "Transcribe this interview question exactly." }
      ]
    }]
  });
  return response.text;
};
