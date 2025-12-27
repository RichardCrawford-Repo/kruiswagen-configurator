export type OptionStatus = 'included' | 'optional' | 'not-available';

export interface Model {
  id: string;
  name: string;
  price: number;
  tareWeight: number;
  gvm: number;
  payload: number;
  maxTowable: number;
  maxGcw: number;
  description: string;
}

export interface Option {
  id: string;
  name: string;
  description: string;
  category: string;
  basePrice: number;
  classicStatus: OptionStatus;
  ecoscapeStatus: OptionStatus;
  classicPrice: number | null;
  ecoscapePrice: number | null;
  weight?: number;
  exclusiveGroup?: string;
  requires?: string[];
  maxQuantity?: number;
  colorChoices?: string[];
  features?: string[];
  // Extended info for detail modal
  detailedDescription?: string;
  specifications?: string[];
  images?: string[];
  pdfPage?: number; // Reference to page in accessories guide
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface SelectedOption {
  optionId: string;
  quantity: number;
  color?: string;
}

export interface Configuration {
  modelId: string;
  selectedOptions: Map<string, SelectedOption>;
}
