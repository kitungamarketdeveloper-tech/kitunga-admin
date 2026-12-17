import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import type { ReactNode } from "react";
export function DataTable<T>({
  data,
  columns,
  empty,
  caption,
}: {
  data: T[];
  columns: ColumnDef<T>[];
  empty: ReactNode;
  caption: string;
}) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  return (
    <div data-slot="table-container" role="region" aria-label={caption + " — tableau défilable"} tabIndex={0}>
      <table data-slot="table" aria-label={caption}>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <th scope="col" key={header.id}>
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td
                    data-label={String(cell.column.columnDef.header)}
                    key={cell.id}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr data-empty="true">
              <td colSpan={columns.length}><div className="table-empty" role="status">{empty}</div></td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
