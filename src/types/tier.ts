export type CardSize = 'compact' | 'standard' | 'large';
export type CardAspect = 'square' | 'portrait' | 'landscape';
export type AppView = 'board' | 'templates';

export interface TierItem {
  id: string;
  label: string;
  subtitle?: string;
  imageUrl?: string;
  accentColor?: string;
  monogram?: string;
}

export interface TierRowData {
  id: string;
  label: string;
  color: string;
  itemIds: string[];
}

export interface TierBoardState {
  id: string;
  title: string;
  subtitle?: string;
  tiers: TierRowData[];
  items: Record<string, TierItem>;
  unrankedIds: string[];
  cardSize: CardSize;
  cardAspect: CardAspect;
  showCaptions: boolean;
  updatedAt: number;
}

export interface SavedBoardSummary {
  id: string;
  title: string;
  tierCount: number;
  itemCount: number;
  rankedCount: number;
  updatedAt: number;
  board: TierBoardState;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  build: () => TierBoardState;
}
