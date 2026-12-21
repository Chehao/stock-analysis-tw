import { ColumnDef, flexRender, RowData, useTable } from "@tanstack/react-table";
import { Button, Form } from "react-bootstrap";
import { AppTableFeatures, tableFeatureSet } from "./tableFeatures";

const pageSizeOptions = [25, 50, 100, 250, 500];

interface DataTableProps<TData extends RowData> {
  data: TData[];
  columns: ColumnDef<AppTableFeatures, TData, any>[];
  className?: string;
  wrapperClassName?: string;
}

export default function DataTable<TData extends RowData>({
  data,
  columns,
  className,
  wrapperClassName,
}: DataTableProps<TData>) {
  const table = useTable(
    {
      features: tableFeatureSet,
      columns,
      data,
      initialState: {
        pagination: {
          pageIndex: 0,
          pageSize: 50,
        },
      },
    },
    (state) => state,
  );

  const pagination = table.state.pagination;
  const rowCount = table.getRowCount();
  const pageCount = Math.max(table.getPageCount(), 1);
  const rows = table.getRowModel().rows;

  return (
    <div className={wrapperClassName}>
      <table
        className={["table", "table-sm", "table-hover", "data-table", className]
          .filter(Boolean)
          .join(" ")}
      >
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sorted = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    style={header.column.columnDef.meta?.headerStyle}
                    className={canSort ? "sortable-header" : undefined}
                    onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                    {sorted === "asc" ? " ↑" : sorted === "desc" ? " ↓" : null}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="empty-state">尚未匯入資料。把元大 Excel 拖到下方即可開始分析。</div>
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} style={cell.column.columnDef.meta?.cellStyle}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      <p className="table-scroll-hint">左右滑動可查看更多欄位</p>
      <div className="table-pagination">
        <span>共 {rowCount} 筆</span>
        <Form.Select
          size="sm"
          aria-label="每頁筆數"
          value={pagination.pageSize}
          onChange={(event) => table.setPageSize(Number(event.target.value))}
        >
          {pageSizeOptions.map((size) => (
            <option key={size} value={size}>
              {size} 筆 / 頁
            </option>
          ))}
        </Form.Select>
        <Button
          size="sm"
          variant="outline-secondary"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          上一頁
        </Button>
        <span>
          {pagination.pageIndex + 1} / {pageCount}
        </span>
        <Button
          size="sm"
          variant="outline-secondary"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          下一頁
        </Button>
      </div>
    </div>
  );
}
