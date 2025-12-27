import { useEffect, useState } from 'react';
import { useConfiguratorStore } from './store/configuratorStore';
import { getConfigFromUrl } from './utils/urlEncoder';
import { ModelSelector } from './components/configurator/ModelSelector';
import { CategoryNav } from './components/configurator/CategoryNav';
import { OptionsPanel } from './components/configurator/OptionsPanel';
import { SummaryPanel } from './components/summary/SummaryPanel';

function App() {
  const { loadConfiguration } = useConfiguratorStore();
  const [isLoaded, setIsLoaded] = useState(false);

  // Load configuration from URL on mount
  useEffect(() => {
    const urlConfig = getConfigFromUrl();
    if (urlConfig) {
      loadConfiguration(urlConfig.modelId, urlConfig.selectedOptions);
      // Clear the URL params after loading
      window.history.replaceState({}, '', window.location.pathname);
    }
    setIsLoaded(true);
  }, [loadConfiguration]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-kk-light flex items-center justify-center">
        <div className="text-kk-gray">Loading configurator...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-kk-light">
      {/* Header */}
      <header className="bg-kk-dark text-white py-4 px-4 lg:px-6 shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl lg:text-2xl font-bold">
            <span className="text-kk-orange">Kruiswagen</span> Configurator
          </h1>
          <a
            href="https://kimberleykampers.com.au"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs lg:text-sm text-gray-400 hover:text-white transition-colors"
          >
            by Kimberley Kampers
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 lg:p-6">
        {/* Model Selection */}
        <ModelSelector />

        {/* Main Layout: Categories | Options | Summary */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-6">
          {/* Category Navigation - Sidebar on desktop, tabs on mobile */}
          <aside className="lg:col-span-2">
            <CategoryNav />
          </aside>

          {/* Options Panel */}
          <section className="lg:col-span-6 mt-4 lg:mt-0">
            <OptionsPanel />
          </section>

          {/* Summary Panel - Sticky on desktop, fixed bottom on mobile */}
          <aside className="lg:col-span-4 mt-4 lg:mt-0">
            <div className="lg:sticky lg:top-24">
              <SummaryPanel />
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-kk-dark text-white py-6 px-4 mt-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-sm text-gray-400">
                Prices include GST and are ex-factory in Ballina, NSW.
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Excludes Stamp Duty, Registration Fees, dealer delivery and on road charges.
                Weights are indicative only.
              </p>
            </div>
            <div className="text-center md:text-right">
              <a
                href="https://kimberleykampers.com.au"
                target="_blank"
                rel="noopener noreferrer"
                className="text-kk-orange hover:text-white transition-colors font-medium"
              >
                www.kimberleykampers.com.au
              </a>
              <p className="text-xs text-gray-500 mt-1">
                &copy; {new Date().getFullYear()} Kimberley Kampers
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
