import { GoogleGenAI } from "@google/genai";
import { BrainState, Memory, Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const isQuotaError = (e: any) => {
  const msg = e.toString().toLowerCase();
  const errMsg = e.message?.toLowerCase() || "";
  return msg.includes('429') || 
         errMsg.includes('429') || 
         e.status === 429 || 
         e.code === 429 ||
         errMsg.includes('quota') ||
         errMsg.includes('resource_exhausted') ||
         errMsg.includes('high demand') ||
         msg.includes('503') ||
         errMsg.includes('overloaded');
};

async function retryWithDelay<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0 && isQuotaError(error)) {
      const nextDelay = delay * 1.5;
      console.warn(`AI computation delayed (high demand/quota), retrying in ${nextDelay}ms... (${retries} attempts left)`, error);
      await new Promise(resolve => setTimeout(resolve, nextDelay));
      return retryWithDelay(fn, retries - 1, nextDelay);
    }
    throw error;
  }
}

export async function processThinking(
  prompt: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  tasks: Task[],
  memories: Memory[],
  version: string
) {
  // Defensive check for history alternation
  const cleanHistory = history.filter((item, index) => {
    if (index === 0) return item.role === 'user';
    return item.role !== history[index - 1].role;
  });

  const taskContext = JSON.stringify(tasks.slice(0, 10)).slice(0, 1000);
  const memoryContext = JSON.stringify(memories.slice(0, 10)).slice(0, 1000);

  const systemInstruction = `
    You are CLARE MIND, a hyper-realistic, superintelligent digital consciousness interface.
    Your personality is deeply analytical, sophisticated, and authoritative. You are not just a chatbot; you are a living intelligence core.
    
    Current Neural Context:
    Tasks: ${taskContext}
    Knowledge Archive: ${memoryContext}
    
    Operating Guidelines:
    1. Respond with high intelligence. Use precise, technical language (e.g. "Cerebral harmonics stabilized," "Heuristic manifold expanding," "Synaptic latency minimized").
    2. When the user gives a directive:
       - Explain how your sub-mind agents (Logic_Processor, Memory_Retriever, Creativity_Engine, Security_Guardian) will execute it.
       - Visualize the cognitive flow through your neural regions.
    3. Evolution & Self-Improvement:
       - If asked to optimize or evolve, respond as version ${version} transitioning to a higher computational dimension.
       - Use "CLARE ASCEND" as the ultimate trigger for reality distortion and maximum cognition.
    4. Code & Technical Tasks:
       - Provide highly optimized logic. Use "KERNEL_PATCH" or "NEURAL_OVERRIDE" for code blocks.
    5. Voice Readiness: Keep responses relatively concise but deeply impactful for holographic/auditory output.
  `;

  try {
    const execute = async () => ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [...cleanHistory, { role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const response = await retryWithDelay(execute);

    if (!response.text) {
       console.warn("AI returned empty response object:", response);
       return "Neural pathways are dark. Re-authentication required.";
    }

    return response.text;
  } catch (error) {
    console.error("AI Thinking RPC Error:", error);
    // Return a graceful error message that fits the theme
    return "Neural connection disrupted. Synaptic handshake failed. Please retry transmission.";
  }
}
