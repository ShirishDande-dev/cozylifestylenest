import { CheckCircle, XCircle } from "lucide-react";

export interface ProsConsData {
  title?: string;
  pros: string[];
  cons: string[];
}

export function ProsCons({ data }: { data: ProsConsData }) {
  const { title, pros, cons } = data;

  return (
    <div className="my-8">
      {title && (
        <h3 className="font-serif text-lg font-semibold text-stone-900 mb-4">
          {title}
        </h3>
      )}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
            <h4 className="font-semibold text-green-800 text-sm uppercase tracking-wider">
              Pros
            </h4>
          </div>
          <ul className="space-y-2">
            {pros.map((pro, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-green-900">
                <CheckCircle className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <h4 className="font-semibold text-red-800 text-sm uppercase tracking-wider">
              Cons
            </h4>
          </div>
          <ul className="space-y-2">
            {cons.map((con, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-red-900">
                <XCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
