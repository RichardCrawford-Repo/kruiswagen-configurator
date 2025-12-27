import { useConfiguratorStore } from '../../store/configuratorStore';
import { getModel } from '../../data/models';

export function WeightTracker() {
  const { modelId, getTareWeight, getOptionsWeight, getTotalWeight, getRemainingPayload } = useConfiguratorStore();

  const model = getModel(modelId);
  if (!model) return null;

  const tareWeight = getTareWeight();
  const optionsWeight = getOptionsWeight();
  const totalWeight = getTotalWeight();
  const remainingPayload = getRemainingPayload();

  const gvm = model.gvm;
  const percentUsed = (totalWeight / gvm) * 100;

  // Determine status color
  let statusColor = 'bg-green-500';
  let statusText = 'Good';
  if (percentUsed > 95) {
    statusColor = 'bg-red-500';
    statusText = 'Over Limit';
  } else if (percentUsed > 85) {
    statusColor = 'bg-amber-500';
    statusText = 'Near Limit';
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="font-bold text-kk-dark mb-3">Weight Tracker</h3>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-500">Current: {totalWeight.toLocaleString()}kg</span>
          <span className="text-gray-500">GVM: {gvm.toLocaleString()}kg</span>
        </div>
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              percentUsed > 100
                ? 'bg-red-500'
                : percentUsed > 85
                ? 'bg-amber-500'
                : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(percentUsed, 100)}%` }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Base Tare</span>
          <span className="font-medium">{tareWeight.toLocaleString()}kg</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Options</span>
          <span className="font-medium">
            {optionsWeight >= 0 ? '+' : ''}
            {optionsWeight.toLocaleString()}kg
          </span>
        </div>

        <div className="border-t pt-2 mt-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Remaining Payload</span>
            <div className="flex items-center gap-2">
              <span
                className={`font-bold ${
                  remainingPayload < 0
                    ? 'text-red-600'
                    : remainingPayload < 100
                    ? 'text-amber-600'
                    : 'text-green-600'
                }`}
              >
                {remainingPayload.toLocaleString()}kg
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full text-white ${statusColor}`}
              >
                {statusText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {remainingPayload < 100 && remainingPayload >= 0 && (
        <p className="text-xs text-amber-600 mt-2">
          Consider your passenger and cargo weight when planning trips.
        </p>
      )}

      {remainingPayload < 0 && (
        <p className="text-xs text-red-600 mt-2">
          Warning: Configuration exceeds GVM. Consider removing some options or
          upgrading the GVM.
        </p>
      )}
    </div>
  );
}
