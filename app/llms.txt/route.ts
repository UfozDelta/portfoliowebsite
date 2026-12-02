import { llmsResponse, renderLlms } from "@/lib/llms"

/** Short markdown index of the site for LLMs (llmstxt.org). */
export async function GET() {
  return llmsResponse(await renderLlms(false))
}
