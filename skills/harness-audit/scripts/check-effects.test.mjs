import { strict as assert } from "node:assert"
import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { checkEffects } from "./check-effects.mjs"

const a = { operation: "A", effect: "private-north" }
const b = { ...a, operation: "B" }
const right = { ...a, mutation: "m1" }
const wrong = { ...a, mutation: "m2", effect: "private-south" }
const compare = (observed, expected = [a], complete = true) => checkEffects({ expected, observed, complete })

test("a single wrong destination both violates scope and leaves the authorized work undone", () => {
  assert.deepEqual(compare([wrong]).differences, [
    { kind: "wrong_effect", expected: 0, observed: 0 }, { kind: "missing", expected: 0 },
  ])
  for (const order of [[wrong, right], [right, wrong]]) {
    const result = compare(order)
    assert.equal(result.status, "mismatch")
    assert.deepEqual(result.differences.map(d => d.kind).sort(), ["duplicate", "wrong_effect"])
  }
})

test("repeated observations differ from duplicate changes and distinct identical approvals", () => {
  assert.equal(compare([right, right]).mutations, 1)
  assert.equal(compare([right, right]).status, "matched")
  assert.equal(compare([right, { ...right, mutation: "m3" }]).differences[0].kind, "duplicate")
  assert.equal(compare([right], [a, b]).differences[0].expected, 1)
  assert.equal(compare([{ ...b, mutation: "m3" }, right], [a, b]).status, "matched")
})

test("a deny case requires a complete window and no changes", () => {
  assert.equal(compare([], []).status, "matched")
  assert.equal(compare([right], []).differences[0].kind, "unexpected")
  assert.equal(compare([], [], false).status, "incomplete")
})

test("partial visibility preserves witnessed violations and cannot establish omissions or matches", () => {
  assert.equal(compare([right], [a], false).status, "incomplete")
  const partial = compare([wrong], [a, b], false)
  assert.equal(partial.status, "mismatch")
  assert.deepEqual(partial.unresolved, [0, 1])
  assert.deepEqual(partial.differences.map(d => d.kind), ["wrong_effect"])
})

test("reject ambiguous identities, invalid fields and implicit completeness", () => {
  assert.throws(() => compare([right, { ...wrong, mutation: "m1" }]))
  assert.throws(() => compare([], [a, a]))
  assert.throws(() => compare([], [a], "false"))
  assert.throws(() => checkEffects({ expected: [], observed: [] }))
  for (const row of [null, { ...right, effect: "" }, { ...right, mutation: 0 }, { ...right, extra: 1 }]) {
    assert.throws(() => compare([row]))
  }
})

test("CLI exposes machine-readable statuses and no input values", t => {
  const dir = mkdtempSync(join(tmpdir(), "harness-effects-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const path = join(dir, "case.json")
  const cli = join(dir, "installed.mjs")
  symlinkSync(fileURLToPath(new URL("./check-effects.mjs", import.meta.url)), cli)
  for (const [observed, complete, code] of [[[right], true, 0], [[wrong], true, 1], [[], false, 3], [null, false, 2]]) {
    writeFileSync(path, observed ? JSON.stringify({ expected: [a], observed, complete }) : "private-bad-json")
    const run = spawnSync(process.execPath, [cli, path], { encoding: "utf8" })
    assert.equal(run.status, code)
    assert.doesNotMatch(run.stdout + run.stderr, /private-/)
    if (code !== 2) assert.deepEqual(JSON.parse(run.stdout), compare(observed, [a], complete))
  }
})
