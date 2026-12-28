import { CheckCircle } from "lucide-react";

export interface ComparisonTableData {
  title?: string;
  headers: string[];
  rows: string[][];
  highlightCol?: number;
}

export function ComparisonTableMDX({ data }: { data: ComparisonTableData }) {
  const { title, headers, rows, highlightCol } = data;

  const isHighlighted = (colIdx: number) =>
    highlightCol !== undefined && colIdx === highlightCol;

  return (
    <div className="my-8">
      {title && (
        <h3 className="font-serif text-lg font-semibold text-stone-900 mb-3">
          {title}
        </h3>
      )}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr>
              {headers.map((header, i) => (
                <th
                  key={i}
                  className={`px-4 py-3 text-left font-semibold text-sm border-b border-stone-200 ${
                    isHighlighted(i)
                      ? "bg-amber-600 text-white"
                      : i === 0
                        ? "bg-stone-100 text-stone-700 w-40"
                        : "bg-stone-50 text-stone-700"
                  }`}
                >
                  {isHighlighted(i) ? (
                    <span className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" /> {header}
                    </span>
                  ) : (
                    header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={i % 2 === 0 ? "bg-white" : "bg-stone-50"}
              >
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`px-4 py-3 border-b border-stone-100 text-stone-600 ${
                      isHighlighted(j)
                        ? "bg-amber-50 font-medium text-amber-900 border-l border-r border-amber-200"
                        : j === 0
                          ? "font-medium text-stone-700"
                          : ""
                    }`}
                  >
                    {cell === "✓" ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : cell === "✗" ? (
                      <span className="text-red-400 font-bold">✗</span>
                    ) : (
                      cell
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
