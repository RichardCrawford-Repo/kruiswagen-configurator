import { Option, SelectedOption } from '../data/types';
import { getModel } from '../data/models';
import { getOption } from '../data/options';

export function formatPrice(amount: number): string {
  const absAmount = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(absAmount);

  return amount < 0 ? `-${formatted}` : formatted;
}

export function getOptionPriceForModel(option: Option, modelId: string): number | null {
  const status = modelId === 'classic' ? option.classicStatus : option.ecoscapeStatus;

  if (status === 'included') return 0;
  if (status === 'not-available') return null;

  const modelPrice = modelId === 'classic' ? option.classicPrice : option.ecoscapePrice;
  return modelPrice ?? option.basePrice;
}

export function calculateOptionsTotal(
  selectedOptions: Record<string, SelectedOption>,
  modelId: string
): number {
  let total = 0;

  Object.values(selectedOptions).forEach(selection => {
    const option = getOption(selection.optionId);
    if (!option) return;

    const price = getOptionPriceForModel(option, modelId);
    if (price !== null) {
      total += price * selection.quantity;
    }
  });

  return total;
}

export function calculateGrandTotal(
  selectedOptions: Record<string, SelectedOption>,
  modelId: string
): number {
  const model = getModel(modelId);
  if (!model) return 0;

  const basePrice = model.price;
  const optionsTotal = calculateOptionsTotal(selectedOptions, modelId);

  return basePrice + optionsTotal;
}

export function getSelectedOptionsSummary(
  selectedOptions: Record<string, SelectedOption>,
  modelId: string
): Array<{
  id: string;
  name: string;
  quantity: number;
  color?: string;
  unitPrice: number;
  totalPrice: number;
}> {
  const summary: Array<{
    id: string;
    name: string;
    quantity: number;
    color?: string;
    unitPrice: number;
    totalPrice: number;
  }> = [];

  Object.values(selectedOptions).forEach(selection => {
    const option = getOption(selection.optionId);
    if (!option) return;

    const price = getOptionPriceForModel(option, modelId);
    if (price === null) return;

    summary.push({
      id: option.id,
      name: option.name,
      quantity: selection.quantity,
      color: selection.color,
      unitPrice: price,
      totalPrice: price * selection.quantity,
    });
  });

  return summary.sort((a, b) => a.name.localeCompare(b.name));
}
