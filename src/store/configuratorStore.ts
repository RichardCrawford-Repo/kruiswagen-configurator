import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SelectedOption } from '../data/types';
import { getModel } from '../data/models';
import { getOption, options } from '../data/options';

interface ConfiguratorState {
  modelId: string;
  selectedOptions: Record<string, SelectedOption>;
  activeCategory: string;

  // Actions
  setModel: (modelId: string) => void;
  toggleOption: (optionId: string, color?: string) => void;
  setOptionQuantity: (optionId: string, quantity: number) => void;
  setOptionColor: (optionId: string, color: string) => void;
  setActiveCategory: (categoryId: string) => void;
  resetConfiguration: () => void;
  loadConfiguration: (modelId: string, selectedOptions: Record<string, SelectedOption>) => void;

  // Computed
  getBasePrice: () => number;
  getOptionsTotal: () => number;
  getGrandTotal: () => number;
  getTareWeight: () => number;
  getOptionsWeight: () => number;
  getTotalWeight: () => number;
  getRemainingPayload: () => number;
  isOptionSelected: (optionId: string) => boolean;
  getOptionStatus: (optionId: string) => 'included' | 'optional' | 'not-available' | 'selected';
  getOptionPrice: (optionId: string) => number | null;
  canSelectOption: (optionId: string) => { canSelect: boolean; reason?: string };
}

export const useConfiguratorStore = create<ConfiguratorState>()(
  persist(
    (set, get) => ({
      modelId: 'classic',
      selectedOptions: {},
      activeCategory: 'body',

      setModel: (modelId: string) => {
        const model = getModel(modelId);
        if (!model) return;

        // When changing models, we need to clear options that are:
        // 1. Not available in the new model
        // 2. Already included in the new model
        const currentSelected = get().selectedOptions;
        const newSelected: Record<string, SelectedOption> = {};

        Object.entries(currentSelected).forEach(([optionId, selection]) => {
          const option = getOption(optionId);
          if (!option) return;

          const status = modelId === 'classic' ? option.classicStatus : option.ecoscapeStatus;
          // Keep only optional options (not included, not unavailable)
          if (status === 'optional') {
            newSelected[optionId] = selection;
          }
        });

        set({ modelId, selectedOptions: newSelected });
      },

      toggleOption: (optionId: string, color?: string) => {
        const state = get();
        const option = getOption(optionId);
        if (!option) return;

        const { canSelect } = state.canSelectOption(optionId);

        if (state.isOptionSelected(optionId)) {
          // Deselect
          const newSelected = { ...state.selectedOptions };
          delete newSelected[optionId];

          // Also remove any options that depend on this one
          options.forEach(opt => {
            if (opt.requires?.includes(optionId) && newSelected[opt.id]) {
              delete newSelected[opt.id];
            }
          });

          set({ selectedOptions: newSelected });
        } else if (canSelect) {
          // Select
          const newSelected = { ...state.selectedOptions };

          // If this option is in an exclusive group, deselect others in the group
          if (option.exclusiveGroup) {
            options
              .filter(o => o.exclusiveGroup === option.exclusiveGroup && o.id !== optionId)
              .forEach(o => {
                delete newSelected[o.id];
              });
          }

          newSelected[optionId] = {
            optionId,
            quantity: 1,
            color: color || option.colorChoices?.[0],
          };

          set({ selectedOptions: newSelected });
        }
      },

      setOptionQuantity: (optionId: string, quantity: number) => {
        const state = get();
        const option = getOption(optionId);
        if (!option || !state.selectedOptions[optionId]) return;

        const maxQty = option.maxQuantity || 1;
        const clampedQty = Math.max(1, Math.min(quantity, maxQty));

        set({
          selectedOptions: {
            ...state.selectedOptions,
            [optionId]: {
              ...state.selectedOptions[optionId],
              quantity: clampedQty,
            },
          },
        });
      },

      setOptionColor: (optionId: string, color: string) => {
        const state = get();
        if (!state.selectedOptions[optionId]) return;

        set({
          selectedOptions: {
            ...state.selectedOptions,
            [optionId]: {
              ...state.selectedOptions[optionId],
              color,
            },
          },
        });
      },

      setActiveCategory: (categoryId: string) => {
        set({ activeCategory: categoryId });
      },

      resetConfiguration: () => {
        set({
          modelId: 'classic',
          selectedOptions: {},
          activeCategory: 'body',
        });
      },

      loadConfiguration: (modelId: string, selectedOptions: Record<string, SelectedOption>) => {
        set({ modelId, selectedOptions });
      },

      getBasePrice: () => {
        const model = getModel(get().modelId);
        return model?.price || 0;
      },

      getOptionsTotal: () => {
        const state = get();
        let total = 0;

        Object.values(state.selectedOptions).forEach(selection => {
          const price = state.getOptionPrice(selection.optionId);
          if (price !== null) {
            total += price * selection.quantity;
          }
        });

        return total;
      },

      getGrandTotal: () => {
        const state = get();
        return state.getBasePrice() + state.getOptionsTotal();
      },

      getTareWeight: () => {
        const model = getModel(get().modelId);
        return model?.tareWeight || 0;
      },

      getOptionsWeight: () => {
        const state = get();
        let weight = 0;

        Object.values(state.selectedOptions).forEach(selection => {
          const option = getOption(selection.optionId);
          if (option?.weight) {
            weight += option.weight * selection.quantity;
          }
        });

        return weight;
      },

      getTotalWeight: () => {
        const state = get();
        return state.getTareWeight() + state.getOptionsWeight();
      },

      getRemainingPayload: () => {
        const state = get();
        const model = getModel(state.modelId);
        if (!model) return 0;
        return model.gvm - state.getTotalWeight();
      },

      isOptionSelected: (optionId: string) => {
        return !!get().selectedOptions[optionId];
      },

      getOptionStatus: (optionId: string) => {
        const state = get();
        const option = getOption(optionId);
        if (!option) return 'not-available';

        if (state.isOptionSelected(optionId)) return 'selected';

        const status = state.modelId === 'classic' ? option.classicStatus : option.ecoscapeStatus;
        return status;
      },

      getOptionPrice: (optionId: string) => {
        const state = get();
        const option = getOption(optionId);
        if (!option) return null;

        const status = state.modelId === 'classic' ? option.classicStatus : option.ecoscapeStatus;

        if (status === 'included') return 0;
        if (status === 'not-available') return null;

        // For optional options, use model-specific price if available, otherwise base price
        const modelPrice = state.modelId === 'classic' ? option.classicPrice : option.ecoscapePrice;
        return modelPrice ?? option.basePrice;
      },

      canSelectOption: (optionId: string) => {
        const state = get();
        const option = getOption(optionId);
        if (!option) return { canSelect: false, reason: 'Option not found' };

        const status = state.modelId === 'classic' ? option.classicStatus : option.ecoscapeStatus;

        if (status === 'not-available') {
          return { canSelect: false, reason: 'Not available for this model' };
        }

        if (status === 'included') {
          return { canSelect: false, reason: 'Already included with this model' };
        }

        // Check dependencies
        if (option.requires && option.requires.length > 0) {
          for (const reqId of option.requires) {
            const reqOption = getOption(reqId);
            if (!reqOption) continue;

            const reqStatus = state.modelId === 'classic' ? reqOption.classicStatus : reqOption.ecoscapeStatus;
            const isReqIncluded = reqStatus === 'included';
            const isReqSelected = state.isOptionSelected(reqId);

            if (!isReqIncluded && !isReqSelected) {
              return {
                canSelect: false,
                reason: `Requires: ${reqOption.name}`
              };
            }
          }
        }

        return { canSelect: true };
      },
    }),
    {
      name: 'kruiswagen-config',
      partialize: (state) => ({
        modelId: state.modelId,
        selectedOptions: state.selectedOptions,
      }),
    }
  )
);
