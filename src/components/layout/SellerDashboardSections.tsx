import type { ReactNode } from 'react'

type SellerMetric = {
  label: string
  value: string
  description: ReactNode
}

export function SellerMetrics({ items }: { items: SellerMetric[] }) {
  return (
    <dl className="seller-metrics">
      {items.map(({ label, value, description }) => (
        <div className="seller-panel seller-metrics__item" key={label}>
          <dt>{label}</dt>
          <dd className="seller-metrics__value">{value}</dd>
          <dd className="seller-metrics__description">{description}</dd>
        </div>
      ))}
    </dl>
  )
}

type SellerColumn<Row> = {
  label: string
  numeric?: boolean
  render: (row: Row) => ReactNode
}

type SellerDataTableProps<Row> = {
  label: string
  rows: readonly Row[]
  columns: SellerColumn<Row>[]
}

export function SellerDataTable<Row extends { id: string }>({ label, rows, columns }: SellerDataTableProps<Row>) {
  return (
    <div className="seller-panel seller-table">
      <table role="table" aria-label={label}>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                role="columnheader"
                className={column.numeric ? 'seller-table__number' : undefined}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row) => (
            <tr key={row.id} role="row">
              {columns.map((column) => (
                <td
                  key={column.label}
                  role="cell"
                  className={column.numeric ? 'seller-table__number' : undefined}
                >
                  <span className="seller-table__mobile-label" aria-hidden="true">{column.label}</span>
                  <div>{column.render(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
