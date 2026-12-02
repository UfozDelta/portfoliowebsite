import { llmsResponse, renderLlms } from "@/lib/llms"

/** The whole site as markdown, including every project and post write-up. */
export async function GET() {
  return llmsResponse(await renderLlms(true))
}
