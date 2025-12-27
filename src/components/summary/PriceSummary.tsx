import { useConfiguratorStore } from '../../store/configuratorStore';
import { formatPrice } from '../../utils/priceCalculator';

export function PriceSummary() {
  const { getBasePrice, getOptionsTotal, getGrandTotal } = useConfiguratorStore();

  const basePrice = getBasePrice();
  const optionsTotal = getOptionsTotal();
  const grandTotal = getGrandTotal();

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="font-bold text-kk-dark mb-3">Price Summary</h3>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Base Price</span>
          <span className="font-medium">{formatPrice(basePrice)}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Options</span>
          <span className={`font-medium ${optionsTotal < 0 ? 'text-green-600' : ''}`}>
            {optionsTotal !== 0 && (optionsTotal > 0 ? '+' : '')}
            {formatPrice(optionsTotal)}
          </span>
        </div>

        <div className="border-t pt-2 mt-2">
          <div className="flex justify-between">
            <span className="font-bold text-kk-dark">Total</span>
            <span className="font-bold text-kk-orange text-lg">
              {formatPrice(grandTotal)}
            </span>
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3">
        *Ex-factory. Excludes stamp duty, registration & delivery.
      </p>
    </div>
  );
}
