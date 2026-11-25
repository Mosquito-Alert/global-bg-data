import { flexRender } from '@tanstack/react-table'
import clsx from 'clsx'
import { Table } from 'react-bootstrap'
import Icon from '../wrappers/Icon'
const DataTable = ({ table, className = '', emptyMessage = 'Nothing found.', showHeaders = true, label }) => {
  const columns = table.getAllColumns()
  return (
    <div
      className={clsx('table-responsive', className)}
      role={label ? 'region' : undefined}
      aria-label={label ? `Scroll ${label.toLowerCase()}` : undefined}
      tabIndex={label ? 0 : undefined}
    >
      <Table hover className="table table-custom table-centered table-select w-100 mb-0">
        {label && <caption className="visually-hidden">{label}</caption>}
        {showHeaders && (
          <thead className="bg-light align-middle bg-opacity-25 thead-sm">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="text-uppercase fs-xxs">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    onClick={header.column.getToggleSortingHandler()}
                    style={{
                      cursor: header.column.getCanSort() ? 'pointer' : 'default',
                      userSelect: 'none',
                    }}
                  >
                    <div className="d-flex align-items-center">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() &&
                        ({
                          asc: <Icon icon="arrow-up" className="ms-1" />,
                          desc: <Icon icon="arrow-down" className="ms-1" />,
                        }[header.column.getIsSorted()] ??
                          null)}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
        )}
        <tbody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="text-center py-3 text-muted">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  )
}
export default DataTable
