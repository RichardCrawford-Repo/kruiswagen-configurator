import { Option, SelectedOption } from '../data/types';
import { getOption, options, getExclusiveGroupOptions } from '../data/options';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateDependencies(
  optionId: string,
  selectedOptions: Record<string, SelectedOption>,
  modelId: string
): { satisfied: boolean; missingDeps: string[] } {
  const option = getOption(optionId);
  if (!option || !option.requires) {
    return { satisfied: true, missingDeps: [] };
  }

  const missingDeps: string[] = [];

  for (const reqId of option.requires) {
    const reqOption = getOption(reqId);
    if (!reqOption) continue;

    const reqStatus = modelId === 'classic' ? reqOption.classicStatus : reqOption.ecoscapeStatus;
    const isIncluded = reqStatus === 'included';
    const isSelected = !!selectedOptions[reqId];

    if (!isIncluded && !isSelected) {
      missingDeps.push(reqOption.name);
    }
  }

  return {
    satisfied: missingDeps.length === 0,
    missingDeps,
  };
}

export function validateExclusiveGroup(
  optionId: string,
  selectedOptions: Record<string, SelectedOption>
): { hasConflict: boolean; conflictingOptions: string[] } {
  const option = getOption(optionId);
  if (!option || !option.exclusiveGroup) {
    return { hasConflict: false, conflictingOptions: [] };
  }

  const conflictingOptions: string[] = [];
  const groupOptions = getExclusiveGroupOptions(option.exclusiveGroup);

  for (const groupOpt of groupOptions) {
    if (groupOpt.id !== optionId && selectedOptions[groupOpt.id]) {
      conflictingOptions.push(groupOpt.name);
    }
  }

  return {
    hasConflict: conflictingOptions.length > 0,
    conflictingOptions,
  };
}

export function validateConfiguration(
  selectedOptions: Record<string, SelectedOption>,
  modelId: string
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check each selected option
  Object.values(selectedOptions).forEach(selection => {
    const option = getOption(selection.optionId);
    if (!option) {
      errors.push(`Unknown option: ${selection.optionId}`);
      return;
    }

    // Check if option is available for this model
    const status = modelId === 'classic' ? option.classicStatus : option.ecoscapeStatus;
    if (status === 'not-available') {
      errors.push(`${option.name} is not available for this model`);
    }

    // Check dependencies
    const deps = validateDependencies(selection.optionId, selectedOptions, modelId);
    if (!deps.satisfied) {
      errors.push(`${option.name} requires: ${deps.missingDeps.join(', ')}`);
    }

    // Check quantity
    if (option.maxQuantity && selection.quantity > option.maxQuantity) {
      warnings.push(`${option.name} quantity exceeds maximum of ${option.maxQuantity}`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

export function getOptionsRequiringOption(optionId: string): Option[] {
  return options.filter(opt => opt.requires?.includes(optionId));
}

export function wouldCreateOrphanedDependents(
  optionId: string,
  selectedOptions: Record<string, SelectedOption>,
  modelId: string
): string[] {
  const dependents = getOptionsRequiringOption(optionId);
  const orphaned: string[] = [];

  dependents.forEach(dep => {
    if (selectedOptions[dep.id]) {
      // Check if this option has other ways to satisfy the requirement
      const otherReqs = dep.requires?.filter(r => r !== optionId) || [];
      const allOtherReqsSatisfied = otherReqs.every(reqId => {
        const reqOption = getOption(reqId);
        if (!reqOption) return true;
        const reqStatus = modelId === 'classic' ? reqOption.classicStatus : reqOption.ecoscapeStatus;
        return reqStatus === 'included' || !!selectedOptions[reqId];
      });

      // If no other way to satisfy, this would be orphaned
      if (!allOtherReqsSatisfied || otherReqs.length === 0) {
        orphaned.push(dep.name);
      }
    }
  });

  return orphaned;
}
