/** What a server action answers. A refusal is a value with a reason the page can translate; only a bug throws. */
export type ActionResult<Reason extends string, Data = undefined> =
  | ({ ok: true } & (Data extends undefined ? unknown : { data: Data }))
  | { ok: false; reason: Reason }
