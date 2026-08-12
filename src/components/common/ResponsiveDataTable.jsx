export default function ResponsiveDataTable({ headers, rows, emptyMessage = 'No data available' }) {
  if (!rows?.length) {
    return <p className="text-sm text-slate-500 py-6 text-center">{emptyMessage}</p>
  }

  return (
    <>
      <div className="md:hidden space-y-3">
        {rows.map((row, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 space-y-2"
          >
            {headers.map((header, j) => (
              <div key={`${header}-${j}`} className="flex justify-between gap-3 text-sm min-w-0">
                <span className="text-slate-500 shrink-0 text-xs uppercase tracking-wide">{header}</span>
                <span className="font-medium text-slate-900 text-right break-words">{row[j]}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto rounded-lg border border-slate-100">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {headers.map((h) => (
                <th
                  key={h}
                  className="py-3 px-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50">
                {row.map((cell, j) => (
                  <td key={j} className="py-3 px-4 whitespace-nowrap">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
