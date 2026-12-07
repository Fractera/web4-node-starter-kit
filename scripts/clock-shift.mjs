// 921-2: a clock moved forward for a whole process tree — `NODE_OPTIONS="--import <this file>" SHIFT_DAYS=3`. A template's release runs
// the tests of its prebuild once more under it: a test that fixes a date against the real clock passes on the release day and fails
// later on every server (✗ 2026-12-07: custom v0.3.269's next.test #4, «2026-12-07 10:00», red everywhere after that morning).
const shift = Number(process.env.SHIFT_DAYS || 0) * 864e5
const Real = Date
class Shifted extends Real {
  constructor(...a) { if (a.length) super(...a); else super(Real.now() + shift) }
  static now() { return Real.now() + shift }
}
globalThis.Date = Shifted
