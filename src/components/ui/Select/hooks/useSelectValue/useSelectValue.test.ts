import { act, renderHook } from '@testing-library/react';
import type { KeyboardEvent } from 'react';
import { useSelectValue, type UseSelectValueOptions } from './useSelectValue';

const setup = (options: UseSelectValueOptions = {}) =>
    renderHook((props: UseSelectValueOptions) => useSelectValue(props), {
        initialProps: options,
    });

describe('useSelectValue', () => {
    it('keeps its own value when uncontrolled', () => {
        const { result } = setup();
        expect(result.current.value).toBe('');

        act(() => result.current.onValueChange('a'));
        expect(result.current.value).toBe('a');
    });

    it('clears when closing from the selected item', () => {
        const onValueChange = vi.fn();
        const { result } = setup({ value: 'a', onValueChange });

        act(() => {
            result.current.selectedItemProps.onPointerUp();
            result.current.onOpenChange(false);
        });

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith('');
    });

    it('keeps the value when closed in a later event', async () => {
        const onValueChange = vi.fn();
        const { result } = setup({ value: 'a', onValueChange });

        result.current.selectedItemProps.onKeyDown({
            key: ' ',
        } as KeyboardEvent);
        await Promise.resolve();
        act(() => result.current.onOpenChange(false));

        expect(onValueChange).not.toHaveBeenCalled();
    });

    it('does not clear when clearable is false', () => {
        const onValueChange = vi.fn();
        const { result } = setup({
            value: 'a',
            clearable: false,
            onValueChange,
        });

        act(() => {
            result.current.selectedItemProps.onClick();
            result.current.onOpenChange(false);
        });

        expect(onValueChange).not.toHaveBeenCalled();
    });

    it('empties when the parent goes back to undefined', () => {
        const { result, rerender } = setup({ value: undefined });

        act(() => result.current.onValueChange('a'));
        rerender({ value: 'a' });
        rerender({ value: undefined });

        expect(result.current.value).toBe('');
    });
});
