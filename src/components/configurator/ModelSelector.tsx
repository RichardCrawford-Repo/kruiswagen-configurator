import { models } from '../../data/models';
import { useConfiguratorStore } from '../../store/configuratorStore';
import { formatPrice } from '../../utils/priceCalculator';

export function ModelSelector() {
  const { modelId, setModel } = useConfiguratorStore();

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-bold text-kk-dark mb-4">Select Your Model</h2>

      <div className="grid md:grid-cols-2 gap-4">
        {models.map((model) => (
          <button
            key={model.id}
            onClick={() => setModel(model.id)}
            className={`relative p-4 rounded-lg border-2 transition-all text-left ${
              modelId === model.id
                ? 'border-kk-orange bg-orange-50'
                : 'border-gray-200 hover:border-gray-300 bg-white'
            }`}
          >
            {modelId === model.id && (
              <div className="absolute top-2 right-2 bg-kk-orange text-white text-xs px-2 py-1 rounded">
                Selected
              </div>
            )}

            <h3 className="text-lg font-bold text-kk-dark mb-1">{model.name}</h3>
            <p className="text-2xl font-bold text-kk-orange mb-2">
              {formatPrice(model.price)}
            </p>

            <p className="text-sm text-gray-600 mb-3">{model.description}</p>

            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
              <div>
                <span className="font-medium">Tare:</span> {model.tareWeight.toLocaleString()}kg
              </div>
              <div>
                <span className="font-medium">GVM:</span> {model.gvm.toLocaleString()}kg
              </div>
              <div>
                <span className="font-medium">Payload:</span> {model.payload.toLocaleString()}kg
              </div>
              <div>
                <span className="font-medium">Max Tow:</span> {model.maxTowable.toLocaleString()}kg
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
