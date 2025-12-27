import { Model } from './types';

export const models: Model[] = [
  {
    id: 'classic',
    name: 'Kruiswagen Classic',
    price: 199850,
    tareWeight: 3340,
    gvm: 4100,
    payload: 760,
    maxTowable: 2000,
    maxGcw: 6100,
    description: 'The entry point to luxury off-road motorhome travel. Built on the Mercedes Sprinter 419 LWB with AWD and factory off-road lift kit.',
  },
  {
    id: 'ecoscape',
    name: 'Kruiswagen Ecoscape',
    price: 247990,
    tareWeight: 3565,
    gvm: 4100,
    payload: 535,
    maxTowable: 2000,
    maxGcw: 6100,
    description: 'The fully-loaded premium package with enhanced features, larger battery, more solar, and premium inclusions throughout.',
  },
];

export const getModel = (id: string): Model | undefined => {
  return models.find(m => m.id === id);
};
