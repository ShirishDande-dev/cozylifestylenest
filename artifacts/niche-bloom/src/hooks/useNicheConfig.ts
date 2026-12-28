import { useLocation } from "wouter";
import { getNicheConfig, type NicheConfig } from "@/config/niches";

export function useNicheConfig(): NicheConfig | null {
  const [location] = useLocation();
  const match = location.match(/^\/sites\/([^/]+)/);
  if (!match) return null;
  return getNicheConfig(match[1]) ?? null;
}

export function useActiveNicheId(): string | null {
  const [location] = useLocation();
  const match = location.match(/^\/sites\/([^/]+)/);
  return match ? match[1] : null;
}
