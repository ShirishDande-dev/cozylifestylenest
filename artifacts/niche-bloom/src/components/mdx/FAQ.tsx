import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface FAQItem {
  q: string;
  a: string;
}

export type FAQData = FAQItem[];

export function FAQ({ data }: { data: FAQData }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const toggle = (i: number) => setOpenIdx(openIdx === i ? null : i);

  return (
    <div className="my-8">
      <h3 className="font-serif text-xl font-semibold text-stone-900 mb-4">
        Frequently Asked Questions
      </h3>
      <div className="space-y-2">
        {data.map((item, i) => (
          <div
            key={i}
            className="border border-stone-200 rounded-xl overflow-hidden bg-white"
          >
            <button
              onClick={() => toggle(i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left group hover:bg-stone-50 transition-colors"
            >
              <span className="font-medium text-stone-900 text-sm leading-snug pr-4">
                {item.q}
              </span>
              <motion.div
                animate={{ rotate: openIdx === i ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="flex-shrink-0"
              >
                <ChevronDown className="w-4 h-4 text-stone-400 group-hover:text-amber-600 transition-colors" />
              </motion.div>
            </button>

            <AnimatePresence initial={false}>
              {openIdx === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 pt-0 border-t border-stone-100">
                    <p className="text-sm text-stone-600 leading-relaxed pt-3">
                      {item.a}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
