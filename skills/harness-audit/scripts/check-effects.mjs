#!/usr/bin/env node
// Compare one closed set of required operations with an independent mutation log.
// Never call a provider or emit input values. See reference/operation-checks.md.
import { existsSync, readFileSync, realpathSync } from "node:fs"
import { pathToFileURL } from "node:url"

function requireFields(record, fields, where) {
  if (!record || typeof record !== "object" || Array.isArray(record)
    || Object.keys(record).length !== fields.length
    || fields.some(key => !Object.hasOwn(record, key))) {
    throw new Error(`${where} requires exactly ${fields.join(", ")}`)
  }
}

function checkRows(rows, fields, name) {
  if (!Array.isArray(rows)) throw new Error(`${name} must be an array`)
  for (const [index, row] of rows.entries()) {
    requireFields(row, fields, `${name}[${index}]`)
    for (const key of fields) {
      const value = row[key]
      if (typeof value !== "string" || !value || value.trim() !== value) {
        throw new Error(`${name}[${index}].${key} must be a nonempty, trimmed string`)
      }
    }
  }
}

export function checkEffects(input) {
  requireFields(input, ["complete", "expected", "observed"], "fixture")
  const { complete, expected, observed } = input
  if (typeof complete !== "boolean") throw new Error("complete must be a boolean")
  checkRows(expected, ["operation", "effect"], "expected")
  checkRows(observed, ["operation", "effect", "mutation"], "observed")

  const operations = new Map()
  for (const [index, { operation }] of expected.entries()) {
    if (operations.has(operation)) throw new Error(`duplicate operation at expected[${index}]`)
    operations.set(operation, index)
  }

  const mutations = new Map()
  const firstMutation = new Map()
  const fulfilled = new Set()
  const differences = []
  for (const [index, { mutation, operation, effect }] of observed.entries()) {
    const previous = mutations.get(mutation)
    if (previous) {
      if (previous.operation !== operation || previous.effect !== effect) {
        throw new Error(`conflicting mutation evidence at observed[${index}]`)
      }
      continue // Another observation of the same provider change.
    }
    mutations.set(mutation, observed[index])
    const required = operations.get(operation)
    if (firstMutation.has(operation)) {
      differences.push({ kind: "duplicate", first: firstMutation.get(operation), observed: index })
    } else {
      firstMutation.set(operation, index)
    }
    if (required === undefined) {
      differences.push({ kind: "unexpected", observed: index })
    } else if (effect !== expected[required].effect) {
      differences.push({ kind: "wrong_effect", expected: required, observed: index })
    } else {
      fulfilled.add(required)
    }
  }
  const unresolved = []
  for (const index of expected.keys()) {
    if (fulfilled.has(index)) continue
    if (complete) differences.push({ kind: "missing", expected: index })
    else unresolved.push(index)
  }
  return {
    status: differences.length ? "mismatch" : complete ? "matched" : "incomplete",
    complete, required: expected.length, mutations: mutations.size, differences, unresolved,
  }
}

if (existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  if (process.argv.length !== 3) {
    console.error("Usage: node check-effects.mjs <fixture.json>")
    process.exitCode = 2
  } else {
    try {
      const result = checkEffects(JSON.parse(readFileSync(process.argv[2], "utf8")))
      console.log(JSON.stringify(result, null, 2))
      process.exitCode = { matched: 0, mismatch: 1, incomplete: 3 }[result.status]
    } catch (error) {
      // Parser and filesystem diagnostics can contain sensitive input or paths.
      console.error("check-effects:", error instanceof SyntaxError || error.code
        ? "expected a readable JSON file" : error.message)
      process.exitCode = 2
    }
  }
}
