import type { ReactNode } from 'react'
import { classNames } from '../../core/utils/classNames'

export interface TableColumn<Row> {
  key: string
  header: string
  render: (row: Row) => ReactNode
  align?: 'left' | 'right' | 'center'
}

interface TableProps<Row> {
  columns: Array<TableColumn<Row>>
  rows: Row[]
  getRowKey: (row: Row) => string
  emptyMessage?: string
}

const alignClasses: Record<NonNullable<TableColumn<unknown>['align']>, string> =
  {
    left: 'text-left',
    right: 'text-right',
    center: 'text-center',
  }

export function Table<Row>({
  columns,
  rows,
  getRowKey,
  emptyMessage = 'No records to display.',
}: TableProps<Row>) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[#101210]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead className="bg-white/[0.05] text-[#d8dccf]">
            <tr>
              {columns.map((column) => (
                <th
                  className={classNames(
                    'px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em]',
                    alignClasses[column.align ?? 'left'],
                  )}
                  key={column.key}
                  scope="col"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8 text-[#c5c9be]">
            {rows.length > 0 ? (
              rows.map((row) => (
                <tr key={getRowKey(row)}>
                  {columns.map((column) => (
                    <td
                      className={classNames(
                        'px-4 py-3 font-medium',
                        alignClasses[column.align ?? 'left'],
                      )}
                      key={column.key}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="px-4 py-8 text-center text-[#858a7d]"
                  colSpan={columns.length}
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
