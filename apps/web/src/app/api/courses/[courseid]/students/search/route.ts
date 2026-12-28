import { roster } from '@/lib/container'
import { positiveId } from '@/app/schemas/common.schema'
import { api, json, readJson } from '@/lib/http'
import { z } from 'zod'
type Context = { params: Promise<{ courseid: string }> }
export async function POST(req: Request, ctx: Context) {
  return api(req, async (u) => {
    const p = await ctx.params
    const c = positiveId.parse(p.courseid)
    const x = z
      .strictObject({ code: z.string().trim().min(1).max(80) })
      .parse(await readJson(req))
    return json(await roster.search(u, c, x.code))
  })
}
