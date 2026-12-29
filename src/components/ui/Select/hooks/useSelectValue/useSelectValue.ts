'use client';

import { useRef, useState, type KeyboardEvent } from 'react';

export type UseSelectValueOptions = {
    /** Selected option; `''` or `undefined` means none. */
    value?: string;
    /** Called with the chosen option, or `''` when it is cleared. */
    onValueChange?: (value: string) => void;
    /** Choosing the selected option again clears it. Defaults to `true`. */
    clearable?: boolean;
};

/**
 * Select value that can go back to empty, by choosing the selected option
 * again or by setting `value` to `undefined`. Radix ignores a second choice of
 * the same option but still closes the list, so that is what this looks for.
 */
export function useSelectValue({
    value: valueProp,
    onValueChange,
    clearable = true,
}: UseSelectValueOptions) {
    const [internalValue, setInternalValue] = useState('');
    const [syncedProp, setSyncedProp] = useState(valueProp);

    // A parent going back to `undefined` resets the field.
    if (valueProp !== syncedProp) {
        setSyncedProp(valueProp);
        if (valueProp === undefined) setInternalValue('');
    }

    const value = valueProp ?? internalValue;
    const isChoosingSelected = useRef(false);

    const handleValueChange = (next: string) => {
        setInternalValue(next);
        onValueChange?.(next);
    };

    // Radix's own handler runs right after this one, in the same event, and
    // decides whether the event is a choice (mouse, touch, keyboard, typeahead).
    const markSelectedItem = () => {
        isChoosingSelected.current = true;
        queueMicrotask(() => {
            isChoosingSelected.current = false;
        });
    };

    const handleOpenChange = (open: boolean) => {
        if (open || !isChoosingSelected.current) return;
        isChoosingSelected.current = false;
        if (clearable && value) handleValueChange('');
    };

    return {
        value,
        onValueChange: handleValueChange,
        onOpenChange: handleOpenChange,
        /** Event handlers for the item of the selected option. */
        selectedItemProps: {
            onPointerUp: markSelectedItem,
            onClick: markSelectedItem,
            onKeyDown: (event: KeyboardEvent) => {
                if (event.key === 'Enter' || event.key === ' ')
                    markSelectedItem();
            },
        },
    };
}
