import { useState } from 'react';
import { PriceSummary } from './PriceSummary';
import { WeightTracker } from './WeightTracker';
import { SelectedOptionsList } from './SelectedOptionsList';
import { ShareModal } from '../share/ShareModal';

export function SummaryPanel() {
  const [showShareModal, setShowShareModal] = useState(false);

  return (
    <div className="space-y-4">
      <PriceSummary />
      <WeightTracker />
      <SelectedOptionsList />

      {/* Action buttons */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <button
          onClick={() => setShowShareModal(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-kk-orange text-white rounded-lg font-medium hover:bg-kk-orange-dark transition-colors"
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
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
          Share / Save Configuration
        </button>
      </div>

      {showShareModal && (
        <ShareModal onClose={() => setShowShareModal(false)} />
      )}
    </div>
  );
}
