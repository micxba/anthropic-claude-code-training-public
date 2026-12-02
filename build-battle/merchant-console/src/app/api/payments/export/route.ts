import { filterPayments, parseFilters, sortPayments } from "@/data/queries"
import { exportFilename, parseExportColumns, toCsv } from "@/lib/csv"
import { NextRequest, NextResponse } from "next/server"

const SCOPES = ["filter", "all"] as const
type Scope = (typeof SCOPES)[number]

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 })
}

/**
 * Exports payments as CSV.
 *
 * `columns` (comma-separated) and `scope` (`filter` | `all`) come from the
 * client and are checked against allowlists first. Both scopes go through the
 * one query builder; `all` simply runs it with no filters.
 */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams

  const scope = (params.get("scope") ?? "filter") as Scope
  if (!SCOPES.includes(scope)) return badRequest("Unknown export scope.")

  const parsed = parseExportColumns(params.get("columns"))
  if (!parsed.ok) return badRequest(parsed.error)

  const requested = parseFilters(params)
  const filters =
    scope === "all"
      ? {
          ...parseFilters(new URLSearchParams()),
          sort: requested.sort,
          direction: requested.direction,
        }
      : requested

  const rows = sortPayments(
    filterPayments(filters),
    filters.sort,
    filters.direction,
  )

  // Only allowlisted values reach the filename: the scope or a parsed status.
  const label =
    scope === "all"
      ? "all"
      : filters.status && filters.status !== "all"
        ? filters.status
        : "filtered"

  return new Response(toCsv(rows, parsed.columns), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${exportFilename(new Date(), label)}"`,
    },
  })
}
