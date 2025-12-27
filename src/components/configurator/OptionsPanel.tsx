import { useState } from 'react';
import { useConfiguratorStore } from '../../store/configuratorStore';
import { getOptionsByCategory } from '../../data/options';
import { getCategory } from '../../data/categories';
import { OptionCard } from './OptionCard';
import { OptionDetailModal } from './OptionDetailModal';
import { Option } from '../../data/types';

export function OptionsPanel() {
  const { activeCategory, modelId } = useConfiguratorStore();
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
  const [hideIncluded, setHideIncluded] = useState(false);

  const category = getCategory(activeCategory);
  const categoryOptions = getOptionsByCategory(activeCategory);

  // Sort options: included first, then optional, then unavailable
  const sortedOptions = [...categoryOptions].sort((a, b) => {
    const statusOrder = { included: 0, optional: 1, 'not-available': 2 };
    const aStatus = modelId === 'classic' ? a.classicStatus : a.ecoscapeStatus;
    const bStatus = modelId === 'classic' ? b.classicStatus : b.ecoscapeStatus;
    return statusOrder[aStatus] - statusOrder[bStatus];
  });

  // Filter out included items if toggle is on
  const filteredOptions = hideIncluded
    ? sortedOptions.filter(opt => {
        const status = modelId === 'classic' ? opt.classicStatus : opt.ecoscapeStatus;
        return status !== 'included';
      })
    : sortedOptions;

  // Count included items for display
  const includedCount = sortedOptions.filter(opt => {
    const status = modelId === 'classic' ? opt.classicStatus : opt.ecoscapeStatus;
    return status === 'included';
  }).length;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-kk-dark">
              {category?.name || 'Options'}
            </h2>
            {category?.description && (
              <p className="text-sm text-gray-500 mt-1">{category.description}</p>
            )}
          </div>
        </div>

        {/* Filter toggle */}
        {includedCount > 0 && (
          <label className="flex items-center gap-2 mt-3 cursor-pointer">
            <input
              type="checkbox"
              checked={hideIncluded}
              onChange={(e) => setHideIncluded(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-kk-orange focus:ring-kk-orange"
            />
            <span className="text-sm text-gray-600">
              Hide included items
              <span className="text-gray-400 ml-1">
                (showing {filteredOptions.length} of {sortedOptions.length})
              </span>
            </span>
          </label>
        )}
      </div>

      <div className="space-y-3">
        {filteredOptions.map((option) => (
          <OptionCard
            key={option.id}
            option={option}
            onInfoClick={() => setSelectedOption(option)}
          />
        ))}
      </div>

      {filteredOptions.length === 0 && (
        <p className="text-gray-500 text-center py-8">
          {hideIncluded ? 'All options in this category are included.' : 'No options available in this category.'}
        </p>
      )}

      {selectedOption && (
        <OptionDetailModal
          option={selectedOption}
          onClose={() => setSelectedOption(null)}
        />
      )}
    </div>
  );
}
