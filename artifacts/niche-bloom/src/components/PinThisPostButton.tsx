import { useEffect, useState } from "react";

interface PinThisPostButtonProps {
  imageUrl: string;
  description: string;
  pageUrl?: string;
  niche?: string;
}

export function PinThisPostButton({ imageUrl, description, pageUrl, niche }: PinThisPostButtonProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const url = pageUrl ?? (typeof window !== "undefined" ? window.location.href : "");
  const pinUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(imageUrl)}&description=${encodeURIComponent(description)}`;
  const searchUrl = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(niche || description)}`;

  return (
    <div
      className={`fixed left-4 bottom-6 z-40 flex items-center gap-2 transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <a
        href={pinUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-pin-do="buttonPin"
        data-pin-description={description}
        data-pin-media={imageUrl}
        aria-label="Pin this post on Pinterest"
        className="flex items-center gap-2 bg-[#E60023] hover:bg-[#c0001d] text-white font-semibold text-sm px-4 py-3 rounded-full shadow-xl transition-all duration-300"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
        </svg>
        <span className="hidden sm:inline">Pin This Post</span>
        <span className="sm:hidden">Pin</span>
      </a>
      <a
        href={searchUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="See similar pins for this niche on Pinterest"
        className="hidden sm:flex items-center gap-1.5 bg-white/95 hover:bg-white text-stone-800 border border-stone-200 font-semibold text-xs px-3 py-2.5 rounded-full shadow-lg transition-all duration-300"
      >
        Similar on Pinterest
      </a>
    </div>
  );
}
