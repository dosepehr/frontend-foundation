import type { ReactNode } from 'react';
import type { UseSelectValueOptions } from './hooks/useSelectValue/useSelectValue';

export type SelectOption = {
    value: string;
    label: string;
    disabled?: boolean;
};

export type SelectWrapperProps = UseSelectValueOptions & {
    label?: string;
    description?: string;
    error?: string;
    required?: boolean;
    placeholder?: string;
    options?: SelectOption[];
    disabled?: boolean;
    isLoading?: boolean;
    isError?: boolean;
    className?: string;
    triggerClassName?: string;
    startAddon?: ReactNode;
    /** Accessible name for the trigger when the visible label isn't programmatically associated (e.g. a separate sibling element). */
    'aria-label'?: string;
};
