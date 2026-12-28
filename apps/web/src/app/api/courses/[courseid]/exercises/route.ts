import { filters, exercise } from '@/app/schemas/manage.schema'
import { author } from '@/lib/container'
import { positiveId } from '@/app/schemas/common.schema'
import { api, json, readJson } from '@/lib/http'
type Context = { params: Promise<{ courseid: string }> }
export async function GET(req: Request, ctx: Context) {
  return api(req, async (u) => {
    const p = await ctx.params
    const c = positiveId.parse(p.courseid)
    return json(
      await author.list(
        u,
        c,
        filters.parse(Object.fromEntries(new URL(req.url).searchParams)),
      ),
    )
  })
}
export async function POST(req: Request, ctx: Context) {
  return api(req, async (u) => {
    const p = await ctx.params
    const c = positiveId.parse(p.courseid)
    return json(
      await author.save(u, c, exercise.parse(await readJson(req))),
      201,
    )
  })
}
