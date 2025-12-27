import { categories } from '../../data/categories';
import { useConfiguratorStore } from '../../store/configuratorStore';

const iconMap: Record<string, string> = {
  truck: '🚐',
  circle: '⚙️',
  droplet: '💧',
  umbrella: '⛱️',
  sun: '🌡️',
  utensils: '🍳',
  zap: '⚡',
  lightbulb: '💡',
  home: '🏠',
  speaker: '🔊',
};

export function CategoryNav() {
  const { activeCategory, setActiveCategory } = useConfiguratorStore();

  return (
    <nav className="bg-white rounded-lg shadow-md p-2 mb-6 lg:mb-0 lg:sticky lg:top-4">
      <h2 className="text-sm font-semibold text-gray-500 px-3 py-2 hidden lg:block">
        Categories
      </h2>

      {/* Desktop: Vertical list */}
      <ul className="hidden lg:block space-y-1">
        {categories.map((category) => (
          <li key={category.id}>
            <button
              onClick={() => setActiveCategory(category.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                activeCategory === category.id
                  ? 'bg-kk-orange text-white'
                  : 'text-kk-gray hover:bg-gray-100'
              }`}
            >
              <span className="text-lg">{iconMap[category.icon] || '📦'}</span>
              <span className="text-sm font-medium">{category.name}</span>
            </button>
          </li>
        ))}
      </ul>

      {/* Mobile: Horizontal scrollable tabs */}
      <div className="lg:hidden flex overflow-x-auto gap-2 pb-1 -mx-1 px-1">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeCategory === category.id
                ? 'bg-kk-orange text-white'
                : 'text-kk-gray bg-gray-100 hover:bg-gray-200'
            }`}
          >
            <span>{iconMap[category.icon] || '📦'}</span>
            <span>{category.name}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
