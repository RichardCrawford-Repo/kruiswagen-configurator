import { useConfiguratorStore } from '../../store/configuratorStore';
import { getSelectedOptionsSummary, formatPrice } from '../../utils/priceCalculator';

export function SelectedOptionsList() {
  const { modelId, selectedOptions, toggleOption } = useConfiguratorStore();

  const summary = getSelectedOptionsSummary(selectedOptions, modelId);

  if (summary.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="font-bold text-kk-dark mb-3">Selected Options</h3>
        <p className="text-sm text-gray-500 text-center py-4">
          No options selected yet. Browse the categories to add options.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="font-bold text-kk-dark mb-3">
        Selected Options ({summary.length})
      </h3>

      <ul className="space-y-2 max-h-64 overflow-y-auto">
        {summary.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 text-sm py-1 border-b border-gray-100 last:border-0"
          >
            <div className="flex-1 min-w-0">
              <span className="text-gray-700 truncate block">{item.name}</span>
              {item.color && (
                <span className="text-xs text-gray-400">({item.color})</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {item.quantity > 1 && (
                <span className="text-xs text-gray-400">x{item.quantity}</span>
              )}
              <span
                className={`font-medium ${
                  item.totalPrice < 0 ? 'text-green-600' : 'text-kk-orange'
                }`}
              >
                {item.totalPrice > 0 ? '+' : ''}
                {formatPrice(item.totalPrice)}
              </span>
              <button
                onClick={() => toggleOption(item.id)}
                className="text-gray-400 hover:text-red-500 transition-colors"
                title="Remove"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
