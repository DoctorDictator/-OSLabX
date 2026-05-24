export interface CsvColumn<Row> {
  header: string
  value: (row: Row) => string | number | boolean | null | undefined
}

export function downloadJson(filename: string, payload: unknown): void {
  downloadText(
    ensureExtension(filename, 'json'),
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8',
  )
}

export function downloadCsv<Row>(
  filename: string,
  rows: readonly Row[],
  columns: readonly CsvColumn<Row>[],
): void {
  const header = columns
    .map((column) => escapeCsvValue(column.header))
    .join(',')
  const body = rows.map((row) =>
    columns.map((column) => escapeCsvValue(column.value(row) ?? '')).join(','),
  )

  downloadText(
    ensureExtension(filename, 'csv'),
    [header, ...body].join('\n'),
    'text/csv;charset=utf-8',
  )
}

function downloadText(
  filename: string,
  content: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function escapeCsvValue(value: string | number | boolean): string {
  const text = String(value)

  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`
  }

  return text
}

function ensureExtension(filename: string, extension: string): string {
  return filename.endsWith(`.${extension}`)
    ? filename
    : `${filename}.${extension}`
}
