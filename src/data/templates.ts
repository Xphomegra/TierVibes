import { TemplateDefinition, TierBoardState, TierRowData } from '../types/tier';

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function createDefaultTiers(): TierRowData[] {
  return [
    { id: createId('tier'), label: 'S', color: '#F43F5E', itemIds: [] },
    { id: createId('tier'), label: 'A', color: '#F97316', itemIds: [] },
    { id: createId('tier'), label: 'B', color: '#EAB308', itemIds: [] },
    { id: createId('tier'), label: 'C', color: '#10B981', itemIds: [] },
    { id: createId('tier'), label: 'D', color: '#0EA5E9', itemIds: [] },
  ];
}

export const STARTER_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'classic-desserts',
    name: 'Classic Desserts & Pastries',
    category: 'Culinary',
    description: 'Eight iconic patisserie & cafe classics ready to drag, compare, and rank.',
    build: (): TierBoardState => {
      const tiers = createDefaultTiers();
      const items = {
        item_tiramisu: {
          id: 'item_tiramisu',
          label: 'Tiramisu',
          subtitle: 'Espresso & mascarpone',
          imageUrl: '/src/assets/images/dessert_tiramisu_1796580091516.jpg',
          accentColor: '#44403C',
        },
        item_croissant: {
          id: 'item_croissant',
          label: 'Butter Croissant',
          subtitle: 'Laminated pastry',
          imageUrl: '/src/assets/images/dessert_croissant_1796580091342.jpg',
          accentColor: '#78350F',
        },
        item_matcha: {
          id: 'item_matcha',
          label: 'Matcha Cheesecake',
          subtitle: 'Basque ceremonial',
          imageUrl: '/src/assets/images/dessert_matcha_cake_1796580091497.jpg',
          accentColor: '#064E3B',
        },
        item_brulee: {
          id: 'item_brulee',
          label: 'Crème Brûlée',
          subtitle: 'Caramelized custard',
          imageUrl: '/src/assets/images/dessert_creme_brulee_1796580091804.jpg',
          accentColor: '#78350F',
        },
        item_gelato: {
          id: 'item_gelato',
          label: 'Artisan Gelato',
          subtitle: 'Pistachio & dark cacao',
          imageUrl: '/src/assets/images/dessert_gelato_1796580092625.jpg',
          accentColor: '#1E293B',
        },
        item_macaron: {
          id: 'item_macaron',
          label: 'French Macarons',
          subtitle: 'Almond meringue',
          imageUrl: '/src/assets/images/dessert_macaron_1796580093182.jpg',
          accentColor: '#881337',
        },
        item_cannoli: {
          id: 'item_cannoli',
          label: 'Sicilian Cannoli',
          subtitle: 'Sweet ricotta shell',
          monogram: 'CN',
          accentColor: '#78350F',
        },
        item_millefeuille: {
          id: 'item_millefeuille',
          label: 'Mille-Feuille',
          subtitle: 'Puff pastry & vanilla',
          monogram: 'MF',
          accentColor: '#312E81',
        },
      };

      tiers[0].itemIds = ['item_tiramisu'];
      tiers[1].itemIds = ['item_croissant', 'item_brulee'];

      return {
        id: createId('board'),
        title: 'Classic Desserts & Pastries',
        subtitle: 'Personal patisserie ranking',
        tiers,
        items,
        unrankedIds: [
          'item_matcha',
          'item_gelato',
          'item_macaron',
          'item_cannoli',
          'item_millefeuille',
        ],
        cardSize: 'standard',
        cardAspect: 'square',
        showCaptions: true,
        updatedAt: Date.now(),
      };
    },
  },
  {
    id: 'dev-languages',
    name: 'Programming Languages',
    category: 'Engineering',
    description: 'Ten modern runtimes and systems languages styled as clean monogram tiles.',
    build: (): TierBoardState => {
      const tiers = createDefaultTiers();
      const defs = [
        { id: 'lang_ts', label: 'TypeScript', subtitle: 'Typed JS', monogram: 'TS', accentColor: '#0C4A6E' },
        { id: 'lang_rs', label: 'Rust', subtitle: 'Memory safe', monogram: 'RS', accentColor: '#78350F' },
        { id: 'lang_py', label: 'Python', subtitle: 'Scripting & ML', monogram: 'PY', accentColor: '#312E81' },
        { id: 'lang_go', label: 'Go', subtitle: 'Cloud & CLI', monogram: 'GO', accentColor: '#064E3B' },
        { id: 'lang_zig', label: 'Zig', subtitle: 'Systems C alt', monogram: 'ZG', accentColor: '#44403C' },
        { id: 'lang_swift', label: 'Swift', subtitle: 'Apple native', monogram: 'SW', accentColor: '#881337' },
        { id: 'lang_ex', label: 'Elixir', subtitle: 'BEAM actor', monogram: 'EX', accentColor: '#581C87' },
        { id: 'lang_cpp', label: 'C++', subtitle: 'Zero overhead', monogram: 'C+', accentColor: '#1E293B' },
        { id: 'lang_kt', label: 'Kotlin', subtitle: 'JVM & Android', monogram: 'KT', accentColor: '#312E81' },
        { id: 'lang_rb', label: 'Ruby', subtitle: 'Developer joy', monogram: 'RB', accentColor: '#881337' },
      ];

      const items: TierBoardState['items'] = {};
      defs.forEach((d) => {
        items[d.id] = d;
      });

      return {
        id: createId('board'),
        title: 'Programming Languages',
        subtitle: 'Daily ergonomics & ecosystem',
        tiers,
        items,
        unrankedIds: defs.map((d) => d.id),
        cardSize: 'standard',
        cardAspect: 'square',
        showCaptions: true,
        updatedAt: Date.now(),
      };
    },
  },
  {
    id: 'cinema-genres',
    name: 'Cinema & Film Genres',
    category: 'Film & Media',
    description: 'Eight narrative cinema genres for movie night debates and film club rankings.',
    build: (): TierBoardState => {
      const tiers = createDefaultTiers();
      const defs = [
        { id: 'film_scifi', label: 'Sci-Fi Noir', subtitle: 'Dystopian futures', monogram: 'SF', accentColor: '#0C4A6E' },
        { id: 'film_thriller', label: 'Psych Thriller', subtitle: 'Tension & mystery', monogram: 'PT', accentColor: '#881337' },
        { id: 'film_anim', label: 'Animated Feature', subtitle: 'Hand-drawn & 3D', monogram: 'AN', accentColor: '#064E3B' },
        { id: 'film_heist', label: 'Heist Caper', subtitle: 'Ensemble strategy', monogram: 'HC', accentColor: '#78350F' },
        { id: 'film_doc', label: 'Documentary', subtitle: 'Real-world stories', monogram: 'DC', accentColor: '#44403C' },
        { id: 'film_indie', label: 'Indie Drama', subtitle: 'Character studies', monogram: 'ID', accentColor: '#312E81' },
        { id: 'film_horror', label: 'Cosmic Horror', subtitle: 'Atmospheric dread', monogram: 'CH', accentColor: '#581C87' },
        { id: 'film_western', label: 'Neo-Western', subtitle: 'Frontier epics', monogram: 'NW', accentColor: '#1E293B' },
      ];

      const items: TierBoardState['items'] = {};
      defs.forEach((d) => {
        items[d.id] = d;
      });

      return {
        id: createId('board'),
        title: 'Cinema & Film Genres',
        subtitle: 'All-time rewatchability',
        tiers,
        items,
        unrankedIds: defs.map((d) => d.id),
        cardSize: 'standard',
        cardAspect: 'square',
        showCaptions: true,
        updatedAt: Date.now(),
      };
    },
  },
  {
    id: 'blank-board',
    name: 'Blank Custom Board',
    category: 'Custom',
    description: 'Clean S through D tier grid ready for your uploaded photos or custom text cards.',
    build: (): TierBoardState => ({
      id: createId('board'),
      title: 'Untitled Tier List',
      subtitle: '',
      tiers: createDefaultTiers(),
      items: {},
      unrankedIds: [],
      cardSize: 'standard',
      cardAspect: 'square',
      showCaptions: true,
      updatedAt: Date.now(),
    }),
  },
];
