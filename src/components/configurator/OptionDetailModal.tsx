import { useState } from 'react';
import { Option } from '../../data/types';
import { useConfiguratorStore } from '../../store/configuratorStore';
import { formatPrice } from '../../utils/priceCalculator';

interface OptionDetailModalProps {
  option: Option;
  onClose: () => void;
}

export function OptionDetailModal({ option, onClose }: OptionDetailModalProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const {
    modelId,
    isOptionSelected,
    getOptionStatus,
    getOptionPrice,
    canSelectOption,
    toggleOption,
  } = useConfiguratorStore();

  const images = option.images || [];

  const status = getOptionStatus(option.id);
  const price = getOptionPrice(option.id);
  const selected = isOptionSelected(option.id);
  const { canSelect, reason } = canSelectOption(option.id);

  const isIncluded = status === 'included';
  const isUnavailable = status === 'not-available';
  const isDisabled = isIncluded || isUnavailable || (!selected && !canSelect);

  const handleToggle = () => {
    if (!isDisabled) {
      toggleOption(option.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-kk-dark text-white p-4">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-xl font-bold">{option.name}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <svg
                className="w-6 h-6"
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

          {/* Status and Price */}
          <div className="flex items-center gap-3 mt-2">
            {isIncluded && (
              <span className="bg-green-500 text-white text-sm px-3 py-1 rounded-full">
                Included with {modelId === 'classic' ? 'Classic' : 'Ecoscape'}
              </span>
            )}
            {isUnavailable && (
              <span className="bg-gray-500 text-white text-sm px-3 py-1 rounded-full">
                Not available for {modelId === 'classic' ? 'Classic' : 'Ecoscape'}
              </span>
            )}
            {!isIncluded && !isUnavailable && price !== null && (
              <span className="text-kk-orange text-xl font-bold">
                {price > 0 ? '+' : ''}
                {formatPrice(price)}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {/* Image Gallery */}
          {images.length > 0 && (
            <div className="mb-4">
              <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={images[currentImageIndex]}
                  alt={`${option.name} - Image ${currentImageIndex + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/images/placeholder.jpg';
                  }}
                />
                {/* Image navigation */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    {/* Image dots indicator */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            index === currentImageIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/75'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
              {/* Thumbnail strip for multiple images */}
              {images.length > 1 && (
                <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-16 h-12 rounded overflow-hidden border-2 transition-colors ${
                        index === currentImageIndex ? 'border-kk-orange' : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/images/placeholder.jpg';
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Description - use detailed if available */}
          <p className="text-gray-700">
            {option.detailedDescription || option.description}
          </p>

          {/* Specifications */}
          {option.specifications && option.specifications.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold text-kk-dark mb-2">Specifications</h3>
              <div className="bg-gray-50 rounded-lg p-3">
                <ul className="space-y-1">
                  {option.specifications.map((spec, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-kk-orange font-medium">•</span>
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Features list if available */}
          {option.features && option.features.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold text-kk-dark mb-2">Features</h3>
              <ul className="space-y-1">
                {option.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-600"
                  >
                    <svg
                      className="w-4 h-4 text-kk-orange flex-shrink-0 mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Color choices */}
          {option.colorChoices && option.colorChoices.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold text-kk-dark mb-2">
                Available Colors
              </h3>
              <div className="flex flex-wrap gap-2">
                {option.colorChoices.map((color) => (
                  <span
                    key={color}
                    className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                  >
                    {color}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Max quantity */}
          {option.maxQuantity && option.maxQuantity > 1 && (
            <div className="mt-4">
              <p className="text-sm text-gray-500">
                Maximum quantity: {option.maxQuantity}
              </p>
            </div>
          )}

          {/* Dependencies */}
          {option.requires && option.requires.length > 0 && (
            <div className="mt-4 p-3 bg-amber-50 rounded-lg">
              <p className="text-sm text-amber-700">
                <strong>Requires:</strong> This option requires other options to
                be selected first.
              </p>
            </div>
          )}

          {/* Weight impact */}
          {option.weight && (
            <div className="mt-4">
              <p className="text-sm text-gray-500">
                Weight impact: {option.weight > 0 ? '+' : ''}
                {option.weight}kg
              </p>
            </div>
          )}

          {/* PDF Reference */}
          {option.pdfPage && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-400">
                See page {option.pdfPage} of the Kruiswagen Accessories Guide for more details.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          {!canSelect && reason && !isIncluded && !isUnavailable && (
            <p className="text-sm text-amber-600 mb-3">{reason}</p>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Close
            </button>

            {!isIncluded && !isUnavailable && (
              <button
                onClick={handleToggle}
                disabled={!canSelect && !selected}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                  selected
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : canSelect
                    ? 'bg-kk-orange text-white hover:bg-kk-orange-dark'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {selected ? 'Remove' : 'Add to Configuration'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
