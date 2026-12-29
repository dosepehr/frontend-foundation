'use client';

import type { NumberFormatOptions } from '@/utils/funcs/numberFormat';
import {
    addStep,
    caretFromEnd,
    clampNumber,
    countSignificantAfter,
    formatNumber,
    formatNumberString,
    parseNumber,
    sanitizeNumber,
} from '@/utils/funcs/numberFormat';
import { assignRef } from '@/utils/funcs/refs';
import {
    useCallback,
    useLayoutEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FocusEvent,
    type KeyboardEvent,
    type Ref,
} from 'react';

export type UseNumberInputOptions = NumberFormatOptions & {
    /**
     * Controlled value; `null` means empty. A number the parent doesn't accept
     * is not kept on screen; unfinished text (`''`, `'-'`) stays until blur.
     */
    value?: number | null;
    defaultValue?: number | null;
    onValueChange?: (value: number | null) => void;
    min?: number;
    max?: number;
    /** Amount added by the arrow keys and stepper buttons. */
    step?: number;
    disabled?: boolean;
    readOnly?: boolean;
    ref?: Ref<HTMLInputElement>;
    onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
};

type Display = {
    text: string;
    /** Significant characters after the caret; `null` leaves the caret alone. */
    afterCaret: number | null;
};

const PAGE_MULTIPLIER = 10;

/**
 * State and handlers for a text input that edits a number: sanitizes typing,
 * groups thousands while keeping the caret in place, steps with the arrow
 * keys and clamps to `min`/`max` on blur.
 */
export function useNumberInput({
    value,
    defaultValue = null,
    onValueChange,
    min,
    max,
    step = 1,
    thousandSeparator = '',
    decimalScale,
    fixedDecimalScale = false,
    allowNegative = min === undefined || min < 0,
    disabled = false,
    readOnly = false,
    ref,
    onBlur,
    onKeyDown,
}: UseNumberInputOptions) {
    const format = { thousandSeparator, decimalScale, fixedDecimalScale };
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const current = isControlled ? value : internalValue;

    const [display, setDisplay] = useState<Display>(() => ({
        text: formatNumber(current, format),
        afterCaret: null,
    }));
    const [syncedValue, setSyncedValue] = useState(current);

    // Rewrite the text when the value changes from outside (controlled
    // updates, stepping), but not while it already matches what was typed.
    if (!Object.is(current, syncedValue)) {
        setSyncedValue(current);
        if (parseNumber(display.text) !== current) {
            setDisplay({
                text: formatNumber(current, format),
                afterCaret: null,
            });
        }
    }

    // A typed number the parent rejected gives way to the current value. Text
    // that isn't a number yet stays, or the field could never be cleared to
    // type a new one.
    const typed = parseNumber(display.text);
    const inputValue =
        typed !== null && typed !== current
            ? formatNumber(current, format)
            : display.text;

    const inputRef = useRef<HTMLInputElement | null>(null);
    const setRef = useCallback(
        (node: HTMLInputElement | null) => {
            inputRef.current = node;
            assignRef(ref, node);
        },
        [ref],
    );

    useLayoutEffect(() => {
        const input = inputRef.current;
        if (display.afterCaret === null || !input) return;
        if (input.ownerDocument.activeElement !== input) return;
        const caret = caretFromEnd(inputValue, display.afterCaret);
        input.setSelectionRange(caret, caret);
    }, [display, inputValue]);

    const commit = (next: number | null) => {
        if (Object.is(next, current)) return;
        if (!isControlled) setInternalValue(next);
        onValueChange?.(next);
    };

    const stepBy = (delta: number) => {
        if (disabled || readOnly) return;
        const next = clampNumber(addStep(current ?? 0, delta), min, max);
        setDisplay({ text: formatNumber(next, format), afterCaret: null });
        commit(next);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const raw = event.target.value;
        const caret = event.target.selectionStart ?? raw.length;
        const clean = sanitizeNumber(raw, { allowNegative, decimalScale });
        const next = parseNumber(clean);
        // Too large for a number: ignore the edit and keep the last value.
        if (next === null && /\d/.test(clean)) return;

        setDisplay({
            text: formatNumberString(clean, thousandSeparator),
            afterCaret: countSignificantAfter(raw, caret),
        });
        commit(next);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;

        const deltas: Record<string, number> = {
            ArrowUp: step,
            ArrowDown: -step,
            PageUp: step * PAGE_MULTIPLIER,
            PageDown: -step * PAGE_MULTIPLIER,
        };
        if (event.key in deltas) {
            event.preventDefault();
            stepBy(deltas[event.key]);
            return;
        }

        // Deleting next to a separator removes the digit behind it instead,
        // otherwise regrouping would put the separator straight back.
        const input = event.currentTarget;
        const { selectionStart: start, selectionEnd: end } = input;
        if (!thousandSeparator || start === null || start !== end) return;
        const size = thousandSeparator.length;
        if (
            event.key === 'Backspace' &&
            input.value.slice(start - size, start) === thousandSeparator
        ) {
            input.setSelectionRange(start - size, start - size);
        } else if (
            event.key === 'Delete' &&
            input.value.slice(start, start + size) === thousandSeparator
        ) {
            input.setSelectionRange(start + size, start + size);
        }
    };

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
        const next = current === null ? null : clampNumber(current, min, max);
        setDisplay({ text: formatNumber(next, format), afterCaret: null });
        commit(next);
        onBlur?.(event);
    };

    const isEditable = !disabled && !readOnly;

    return {
        inputRef: setRef,
        value: current,
        inputValue,
        onChange: handleChange,
        onKeyDown: handleKeyDown,
        onBlur: handleBlur,
        increment: () => stepBy(step),
        decrement: () => stepBy(-step),
        canIncrement:
            isEditable &&
            (max === undefined || current === null || current < max),
        canDecrement:
            isEditable &&
            (min === undefined || current === null || current > min),
    };
}
