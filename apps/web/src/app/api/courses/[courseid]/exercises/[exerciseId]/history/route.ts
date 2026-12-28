import { filters } from '@/app/schemas/manage.schema'
import { author } from '@/lib/container'
import { positiveId } from '@/app/schemas/common.schema'
import { api, json } from '@/lib/http'
type Context = { params: Promise<{ courseid: string; exerciseId: string }> }
export async function GET(req: Request, ctx: Context) {
  return api(req, async (u) => {
    const p = await ctx.params
    const c = positiveId.parse(p.courseid)
    const id = positiveId.parse(p.exerciseId)
    return json(
      await author.history(
        u,
        c,
        id,
        filters.parse(Object.fromEntries(new URL(req.url).searchParams)).page,
      ),
    )
  })
}
