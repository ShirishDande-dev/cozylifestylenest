import { ExternalLink } from "lucide-react";

interface MockPin {
  id: string;
  image: string;
  title: string;
}

const MOCK_PINS: MockPin[] = [
  { id: "p1", image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=400&q=70", title: "Cozy reading nook" },
  { id: "p2", image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&q=70", title: "Bohemian bedroom" },
  { id: "p3", image: "https://images.unsplash.com/photo-1567016526105-22da7c13161a?w=400&q=70", title: "Meal prep ideas" },
  { id: "p4", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&q=70", title: "Paris travel tips" },
  { id: "p5", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=70", title: "Healthy bowls" },
  { id: "p6", image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=70", title: "Living room style" },
];

interface PinterestFollowWidgetProps {
  username?: string;
  pins?: MockPin[];
}

export function PinterestFollowWidget({
  username = "nicheblooom",
  pins = MOCK_PINS,
}: PinterestFollowWidgetProps) {
  return (
    <div className="bg-white border border-stone-100 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-[#E60023]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
          </svg>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Latest Pins
          </h3>
        </div>
        <a
          href={`https://pinterest.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] text-stone-400 hover:text-[#E60023] flex items-center gap-0.5"
        >
          View <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>

      <div className="grid grid-cols-3 gap-1.5 mb-4">
        {pins.slice(0, 6).map((pin) => (
          <a
            key={pin.id}
            href={`https://pinterest.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            title={pin.title}
            className="aspect-square rounded-lg overflow-hidden block group"
          >
            <img
              src={pin.image}
              alt={pin.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </a>
        ))}
      </div>

      <a
        href={`https://pinterest.com/${username}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full text-center bg-[#E60023] hover:bg-[#c0001d] text-white text-xs font-semibold py-2 rounded-lg transition-colors"
      >
        Follow on Pinterest
      </a>
    </div>
  );
}
