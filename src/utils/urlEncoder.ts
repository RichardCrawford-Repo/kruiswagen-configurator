import LZString from 'lz-string';
import { SelectedOption } from '../data/types';

interface EncodedConfig {
  m: string; // modelId
  o: Array<{
    i: string; // optionId
    q: number; // quantity
    c?: string; // color
  }>;
}

export function encodeConfiguration(
  modelId: string,
  selectedOptions: Record<string, SelectedOption>
): string {
  const config: EncodedConfig = {
    m: modelId,
    o: Object.values(selectedOptions).map(opt => ({
      i: opt.optionId,
      q: opt.quantity,
      ...(opt.color && { c: opt.color }),
    })),
  };

  const json = JSON.stringify(config);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return compressed;
}

export function decodeConfiguration(
  encoded: string
): { modelId: string; selectedOptions: Record<string, SelectedOption> } | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;

    const config: EncodedConfig = JSON.parse(json);

    const selectedOptions: Record<string, SelectedOption> = {};
    config.o.forEach(opt => {
      selectedOptions[opt.i] = {
        optionId: opt.i,
        quantity: opt.q,
        color: opt.c,
      };
    });

    return {
      modelId: config.m,
      selectedOptions,
    };
  } catch {
    return null;
  }
}

export function generateShareableUrl(
  modelId: string,
  selectedOptions: Record<string, SelectedOption>
): string {
  const encoded = encodeConfiguration(modelId, selectedOptions);
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}?config=${encoded}`;
}

export function getConfigFromUrl(): { modelId: string; selectedOptions: Record<string, SelectedOption> } | null {
  const params = new URLSearchParams(window.location.search);
  const configParam = params.get('config');

  if (!configParam) return null;

  return decodeConfiguration(configParam);
}

export function copyToClipboard(text: string): Promise<boolean> {
  return navigator.clipboard.writeText(text)
    .then(() => true)
    .catch(() => false);
}
