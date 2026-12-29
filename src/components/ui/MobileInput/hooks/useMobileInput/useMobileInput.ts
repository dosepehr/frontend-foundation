'use client';

import { useControllableState } from '@/utils/hooks/useControllableState';
import { useState, type ChangeEvent, type FocusEvent } from 'react';
import {
    formatMobile,
    isTooLongMobile,
    normalizeMobile,
    sanitizeMobileText,
    toNationalMobile,
} from '../../utils/mobile/mobile';

/**
 * What to do with digits past a full number:
 * - `truncate` leaves them out of the value; they disappear on blur.
 * - `reject` ignores the edit, so a too long paste changes nothing.
 * - `error` keeps them in the text and the value and marks the field invalid.
 */
export type MobileOverflowBehavior = 'truncate' | 'reject' | 'error';

export type UseMobileInputOptions = {
    /** Controlled value, normalized as `09xxxxxxxxx`; '' means empty. */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** Shown between the digit groups once the input loses focus. */
    separator?: string;
    /** Handling of digits past a full number. Defaults to `truncate`. */
    overflowBehavior?: MobileOverflowBehavior;
    /**
     * Called, whatever the `overflowBehavior`, when an edit has too many
     * digits. Receives all of them, without the country code: `091212345678`.
     */
    onOverflow?: (digits: string) => void;
    onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
};

/**
 * Keeps what the user typed on screen (e.g. a `+98` prefix in progress)
 * while reporting the normalized number, and regroups it on blur.
 */
export function useMobileInput({
    value: valueProp,
    defaultValue = '',
    onValueChange,
    separator = ' ',
    overflowBehavior = 'truncate',
    onOverflow,
    onBlur,
}: UseMobileInputOptions) {
    const keepsOverflow = overflowBehavior === 'error';
    const normalize = keepsOverflow ? toNationalMobile : normalizeMobile;
    const [value, setValue] = useControllableState({
        value: valueProp,
        defaultValue: normalize(defaultValue),
        onChange: onValueChange,
    });
    // Text as typed, from the first edit until blur; `null` otherwise.
    const [draft, setDraft] = useState<string | null>(null);

    // The typed text wins while it still means the current value; a value
    // set from outside (a form reset) replaces it.
    const display =
        draft !== null && normalize(draft) === value
            ? draft
            : formatMobile(value, separator);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const next = sanitizeMobileText(event.target.value);
        const digits = toNationalMobile(next);
        if (isTooLongMobile(digits)) {
            onOverflow?.(digits);
            if (overflowBehavior === 'reject') return;
        }
        setDraft(next);
        setValue(normalize(next));
    };

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
        setDraft(null);
        onBlur?.(event);
    };

    return {
        value,
        display,
        isOverflowing: keepsOverflow && isTooLongMobile(value),
        handleChange,
        handleBlur,
    };
}
