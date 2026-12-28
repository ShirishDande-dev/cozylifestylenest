import { Clock, Users, Flame } from "lucide-react";

export interface RecipeCardData {
  name: string;
  prepTime: string;
  cookTime: string;
  servings: string | number;
  calories?: number;
  ingredients: string[];
  instructions: string[];
  notes?: string;
}

export function RecipeCard({ data }: { data: RecipeCardData }) {
  const { name, prepTime, cookTime, servings, calories, ingredients, instructions, notes } = data;

  return (
    <div className="my-8 border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-500 px-6 py-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-100 mb-1">Recipe</p>
        <h3 className="font-serif text-xl font-semibold">{name}</h3>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 divide-x divide-stone-200 bg-stone-50 border-b border-stone-200">
        <div className="flex flex-col items-center py-4 gap-1">
          <Clock className="w-4 h-4 text-amber-600" />
          <span className="text-xs text-stone-400 uppercase tracking-wider">Prep</span>
          <span className="text-sm font-semibold text-stone-700">{prepTime}</span>
        </div>
        <div className="flex flex-col items-center py-4 gap-1">
          <Flame className="w-4 h-4 text-amber-600" />
          <span className="text-xs text-stone-400 uppercase tracking-wider">Cook</span>
          <span className="text-sm font-semibold text-stone-700">{cookTime}</span>
        </div>
        <div className="flex flex-col items-center py-4 gap-1">
          <Users className="w-4 h-4 text-amber-600" />
          <span className="text-xs text-stone-400 uppercase tracking-wider">Serves</span>
          <span className="text-sm font-semibold text-stone-700">{String(servings)}</span>
        </div>
      </div>

      {/* Calories */}
      {calories !== undefined && (
        <div className="px-6 py-2 bg-stone-50 border-b border-stone-100 text-center">
          <span className="text-xs text-stone-400">~{calories} calories per serving</span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
        {/* Ingredients */}
        <div className="p-6">
          <h4 className="font-semibold text-stone-800 text-sm uppercase tracking-wider mb-4">
            Ingredients
          </h4>
          <ul className="space-y-2">
            {ingredients.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-stone-600">
                <span className="w-4 h-4 bg-amber-100 text-amber-700 text-xs rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 font-medium">
                  {i + 1}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Instructions */}
        <div className="p-6">
          <h4 className="font-semibold text-stone-800 text-sm uppercase tracking-wider mb-4">
            Instructions
          </h4>
          <ol className="space-y-3">
            {instructions.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-stone-600">
                <span className="w-5 h-5 bg-amber-600 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Notes */}
      {notes && (
        <div className="px-6 py-4 bg-amber-50 border-t border-amber-100">
          <p className="text-sm text-stone-600 italic">
            <span className="font-semibold text-amber-700">Note: </span>
            {notes}
          </p>
        </div>
      )}
    </div>
  );
}
