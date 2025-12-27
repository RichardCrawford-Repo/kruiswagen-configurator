import { Option } from '../../data/types';
import { useConfiguratorStore } from '../../store/configuratorStore';
import { formatPrice } from '../../utils/priceCalculator';

interface OptionCardProps {
  option: Option;
  onInfoClick: () => void;
}

export function OptionCard({ option, onInfoClick }: OptionCardProps) {
  const {
    modelId,
    isOptionSelected,
    getOptionStatus,
    getOptionPrice,
    canSelectOption,
    toggleOption,
    setOptionQuantity,
    setOptionColor,
    selectedOptions,
  } = useConfiguratorStore();

  const status = getOptionStatus(option.id);
  const price = getOptionPrice(option.id);
  const selected = isOptionSelected(option.id);
  const { canSelect, reason } = canSelectOption(option.id);
  const selection = selectedOptions[option.id];

  const isIncluded = status === 'included';
  const isUnavailable = status === 'not-available';
  const isDisabled = isIncluded || isUnavailable || (!selected && !canSelect);

  // Check if this optional Classic item is included in Ecoscape
  const isIncludedInEcoscape = modelId === 'classic' &&
    option.classicStatus === 'optional' &&
    option.ecoscapeStatus === 'included';

  const handleToggle = () => {
    if (!isDisabled) {
      toggleOption(option.id);
    }
  };

  const handleQuantityChange = (delta: number) => {
    if (selection) {
      setOptionQuantity(option.id, selection.quantity + delta);
    }
  };

  const handleColorChange = (color: string) => {
    setOptionColor(option.id, color);
  };

  return (
    <div
      className={`relative rounded-lg border p-4 transition-all ${
        selected
          ? 'border-kk-orange bg-orange-50 shadow-md'
          : isDisabled
          ? 'border-gray-200 bg-gray-50 opacity-70'
          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
      }`}
    >
      {/* Header row with badges and info button */}
      <div className="flex items-start justify-between gap-2 mb-2">
        {/* Status badges */}
        <div className="flex gap-1 flex-wrap flex-1 min-w-0">
          {isIncluded && (
            <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
              Included
            </span>
          )}
          {isUnavailable && (
            <span className="bg-gray-400 text-white text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
              N/A
            </span>
          )}
          {selected && (
            <span className="bg-kk-orange text-white text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
              Selected
            </span>
          )}
          {isIncludedInEcoscape && !selected && (
            <span className="bg-purple-500 text-white text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
              In Ecoscape
            </span>
          )}
        </div>
        {/* Info button */}
        <button
          onClick={onInfoClick}
          className="flex-shrink-0 text-gray-400 hover:text-kk-orange transition-colors"
          title="More info"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>
      </div>

      {/* Main content */}
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <div className="pt-0.5">
          <input
            type="checkbox"
            checked={selected || isIncluded}
            disabled={isDisabled}
            onChange={handleToggle}
            className={`w-5 h-5 rounded border-2 cursor-pointer ${
              isDisabled ? 'cursor-not-allowed' : ''
            } ${
              selected || isIncluded
                ? 'bg-kk-orange border-kk-orange text-white'
                : 'border-gray-300'
            }`}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-kk-dark leading-tight">
            {option.name}
          </h3>

          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
            {option.description}
          </p>

          {/* Price */}
          <div className="mt-2">
            {price !== null && price !== 0 && (
              <span
                className={`text-lg font-bold ${
                  price < 0 ? 'text-green-600' : 'text-kk-orange'
                }`}
              >
                {price > 0 ? '+' : ''}
                {formatPrice(price)}
              </span>
            )}
            {isIncluded && (
              <span className="text-sm text-green-600 font-medium">
                Included in {modelId === 'classic' ? 'Classic' : 'Ecoscape'}
              </span>
            )}
          </div>

          {/* Disabled reason */}
          {!canSelect && !isIncluded && !isUnavailable && reason && (
            <p className="text-xs text-amber-600 mt-1">{reason}</p>
          )}

          {/* Quantity selector */}
          {selected && option.maxQuantity && option.maxQuantity > 1 && (
            <div className="flex items-center gap-2 mt-3">
              <span className="text-sm text-gray-500">Qty:</span>
              <button
                onClick={() => handleQuantityChange(-1)}
                disabled={selection?.quantity === 1}
                className="w-7 h-7 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                -
              </button>
              <span className="w-8 text-center font-medium">
                {selection?.quantity || 1}
              </span>
              <button
                onClick={() => handleQuantityChange(1)}
                disabled={selection?.quantity === option.maxQuantity}
                className="w-7 h-7 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          )}

          {/* Color selector */}
          {selected && option.colorChoices && option.colorChoices.length > 0 && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="text-sm text-gray-500">Color:</span>
              {option.colorChoices.map((color) => (
                <button
                  key={color}
                  onClick={() => handleColorChange(color)}
                  className={`px-2 py-1 text-xs rounded border transition-colors ${
                    selection?.color === color
                      ? 'border-kk-orange bg-kk-orange text-white'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
