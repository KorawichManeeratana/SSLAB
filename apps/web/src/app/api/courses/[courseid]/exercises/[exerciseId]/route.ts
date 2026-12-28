import { update, version } from '@/app/schemas/manage.schema'
import { author } from '@/lib/container'
import { positiveId } from '@/app/schemas/common.schema'
import { api, json, readJson } from '@/lib/http'
type Context = { params: Promise<{ courseid: string; exerciseId: string }> }
export async function GET(req: Request, ctx: Context) {
  return api(req, async (u) => {
    const p = await ctx.params
    const c = positiveId.parse(p.courseid)
    const id = positiveId.parse(p.exerciseId)
    return json(await author.detail(u, c, id))
  })
}
export async function PUT(req: Request, ctx: Context) {
  return api(req, async (u) => {
    const p = await ctx.params
    const c = positiveId.parse(p.courseid)
    const id = positiveId.parse(p.exerciseId)
    const { exc_update, ...x } = update.parse(await readJson(req))
    return json(await author.save(u, c, x, id, exc_update))
  })
}
export async function DELETE(req: Request, ctx: Context) {
  return api(req, async (u) => {
    const p = await ctx.params
    const c = positiveId.parse(p.courseid)
    const id = positiveId.parse(p.exerciseId)
    return json(
      await author.remove(
        u,
        c,
        id,
        version.parse(await readJson(req)).exc_update,
      ),
    )
  })
}
