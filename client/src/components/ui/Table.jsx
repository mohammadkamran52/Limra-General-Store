export default function Table({ columns, rows }) {
    return (
      <div className="rounded-3xl bg-white p-3 shadow-clay">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                {columns.map((c) => <th key={c.key} className="whitespace-nowrap px-3 py-2">{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-200">
                  {columns.map((c) => (
                    <td key={c.key} className="px-3 py-3">{c.render ? c.render(row) : row[c.key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }