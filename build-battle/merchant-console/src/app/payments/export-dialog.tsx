"use client"

import { Button } from "@/components/Button"
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/Drawer"
import { Download } from "lucide-react"
import { useState } from "react"

const COLUMN_LABELS: Record<string, string> = {
  id: "Payment ID",
  created_at: "Created (UTC)",
  merchant: "Merchant",
  description: "Description",
  status: "Status",
  method: "Method",
  card_brand: "Card brand",
  last4: "Card last four",
  amount: "Amount",
  currency: "Currency",
}

type Scope = "filter" | "all"

/**
 * Export options for the payments table. The browser only builds the request;
 * the route validates the columns and scope and runs the query builder, so
 * every matching row is exported, not just the current page.
 */
export function ExportDialog({
  columns,
  defaultColumns,
  query,
  filteredCount,
  totalCount,
}: {
  columns: readonly string[]
  defaultColumns: readonly string[]
  /** The active filter params, as on the payments page URL. */
  query: string
  filteredCount: number
  totalCount: number
}) {
  const [selected, setSelected] = useState<string[]>([...defaultColumns])
  const [scope, setScope] = useState<Scope>("filter")

  const toggle = (column: string) =>
    setSelected((current) =>
      current.includes(column)
        ? current.filter((c) => c !== column)
        : [...current, column],
    )

  const rowCount = scope === "all" ? totalCount : filteredCount
  const canDownload = selected.length > 0

  const download = () => {
    const params = new URLSearchParams(query)
    params.delete("page")
    params.set("scope", scope)
    // Send columns in table order, whatever order they were ticked in.
    params.set("columns", columns.filter((c) => selected.includes(c)).join(","))
    window.location.assign(`/api/payments/export?${params.toString()}`)
  }

  return (
    <Drawer
      onOpenChange={(open) => {
        if (open) {
          setSelected([...defaultColumns])
          setScope("filter")
        }
      }}
    >
      <DrawerTrigger asChild>
        <Button variant="secondary" className="w-full gap-2 py-1.5 sm:w-fit">
          <Download
            className="-ml-0.5 size-4 shrink-0 text-gray-400 dark:text-gray-600"
            aria-hidden="true"
          />
          Export
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Export payments</DrawerTitle>
          <DrawerDescription>
            Choose the rows and columns for the CSV file.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex flex-col gap-6">
          <fieldset>
            <legend className="text-sm font-medium text-gray-900 dark:text-gray-50">
              Rows
            </legend>
            <div className="mt-2 flex flex-col gap-2">
              {(
                [
                  ["filter", "Current filter", filteredCount],
                  ["all", "All payments", totalCount],
                ] as const
              ).map(([value, label, count]) => (
                <label
                  key={value}
                  className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  <input
                    type="radio"
                    name="export-scope"
                    value={value}
                    checked={scope === value}
                    onChange={() => setScope(value)}
                    className="size-4 accent-blue-500"
                  />
                  {label}
                  <span className="text-gray-500">
                    ({count.toLocaleString("en-US")})
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-medium text-gray-900 dark:text-gray-50">
              Columns
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {columns.map((column) => (
                <label
                  key={column}
                  className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(column)}
                    onChange={() => toggle(column)}
                    className="size-4 accent-blue-500"
                  />
                  {COLUMN_LABELS[column] ?? column}
                </label>
              ))}
            </div>
            {!canDownload && (
              <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-500">
                Choose at least one column to export.
              </p>
            )}
          </fieldset>
        </DrawerBody>
        <DrawerFooter className="items-center gap-2">
          <p
            aria-live="polite"
            className="mr-auto text-sm text-gray-500 dark:text-gray-500"
          >
            {rowCount.toLocaleString("en-US")}{" "}
            {rowCount === 1 ? "row" : "rows"} will be exported
          </p>
          <DrawerClose asChild>
            <Button variant="secondary" className="w-full sm:w-fit">
              Cancel
            </Button>
          </DrawerClose>
          <Button
            className="w-full sm:w-fit"
            disabled={!canDownload}
            onClick={download}
          >
            Download CSV
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
