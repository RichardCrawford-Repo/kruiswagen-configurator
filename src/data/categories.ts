import { Category } from './types';

export const categories: Category[] = [
  {
    id: 'body',
    name: 'Body',
    icon: 'truck',
    description: 'Exterior body options, protection, and accessories',
  },
  {
    id: 'wheels',
    name: 'Wheels',
    icon: 'circle',
    description: 'Wheel and tyre options',
  },
  {
    id: 'water',
    name: 'Water',
    icon: 'droplet',
    description: 'Water storage and filtration',
  },
  {
    id: 'canvas',
    name: 'Canvas',
    icon: 'umbrella',
    description: 'Awnings and canvas accessories',
  },
  {
    id: 'comfort',
    name: 'Comfort',
    icon: 'sun',
    description: 'Climate control, heating, cooling and comfort features',
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    icon: 'utensils',
    description: 'Inside and outside kitchen equipment',
  },
  {
    id: 'power',
    name: 'Power',
    icon: 'zap',
    description: 'Batteries, solar panels and power systems',
  },
  {
    id: 'led-lights',
    name: 'LED Lights',
    icon: 'lightbulb',
    description: 'Interior and exterior lighting and power outlets',
  },
  {
    id: 'interior',
    name: 'Interior',
    icon: 'home',
    description: 'Interior fit-out, seating and finishes',
  },
  {
    id: 'multimedia',
    name: 'Multimedia',
    icon: 'speaker',
    description: 'Sound systems, TV and connectivity',
  },
];

export const getCategory = (id: string): Category | undefined => {
  return categories.find(c => c.id === id);
};
