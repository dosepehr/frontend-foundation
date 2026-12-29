import { act, renderHook } from '@testing-library/react';
import type { ChangeEvent, FocusEvent } from 'react';
import { useMobileInput } from './useMobileInput';

const change = (value: string) =>
    ({ target: { value } }) as ChangeEvent<HTMLInputElement>;
const blur = {} as FocusEvent<HTMLInputElement>;

describe('useMobileInput', () => {
    it('formats and normalizes the default value', () => {
        const { result } = renderHook(() =>
            useMobileInput({ defaultValue: '+989121234567' }),
        );
        expect(result.current.value).toBe('09121234567');
        expect(result.current.display).toBe('0912 123 4567');
    });

    it('keeps the typed text while reporting the normalized value', () => {
        const onValueChange = vi.fn();
        const { result } = renderHook(() => useMobileInput({ onValueChange }));

        act(() => result.current.handleChange(change('+98 912')));

        expect(result.current.display).toBe('+98 912');
        expect(result.current.value).toBe('0912');
        expect(onValueChange).toHaveBeenLastCalledWith('0912');
    });

    it('keeps a bare +98 prefix on screen', () => {
        const { result } = renderHook(() => useMobileInput({}));

        act(() => result.current.handleChange(change('+98')));

        expect(result.current.display).toBe('+98');
        expect(result.current.value).toBe('');
    });

    it('regroups the value on blur and calls onBlur', () => {
        const onBlur = vi.fn();
        const { result } = renderHook(() => useMobileInput({ onBlur }));

        act(() => result.current.handleChange(change('۰۰۹۸۹۱۲۱۲۳۴۵۶۷')));
        act(() => result.current.handleBlur(blur));

        expect(result.current.display).toBe('0912 123 4567');
        expect(onBlur).toHaveBeenCalledWith(blur);
    });

    it('uses a custom separator', () => {
        const { result } = renderHook(() =>
            useMobileInput({ defaultValue: '09121234567', separator: '-' }),
        );
        expect(result.current.display).toBe('0912-123-4567');
    });

    it('shows a value set from outside', () => {
        const { result, rerender } = renderHook(
            ({ value }) => useMobileInput({ value }),
            { initialProps: { value: '0912' } },
        );

        rerender({ value: '' });
        expect(result.current.display).toBe('');

        rerender({ value: '09351234567' });
        expect(result.current.display).toBe('0935 123 4567');
    });
});

describe('useMobileInput — separator changes', () => {
    it.each([
        [' ', '-', '0912-123-4567'],
        ['-', '', '09121234567'],
        ['', ' ', '0912 123 4567'],
    ])('reformats from %j to %j', (from, to, expected) => {
        for (const props of [
            { value: '09121234567' },
            { defaultValue: '09121234567' },
        ]) {
            const { result, rerender } = renderHook(
                ({ separator }) => useMobileInput({ ...props, separator }),
                { initialProps: { separator: from } },
            );
            rerender({ separator: to });
            expect(result.current.display).toBe(expected);
        }
    });

    it('leaves text being typed alone until blur', () => {
        const { result, rerender } = renderHook(
            ({ separator }) => useMobileInput({ separator }),
            { initialProps: { separator: ' ' } },
        );

        act(() => result.current.handleChange(change('+98 9121')));
        rerender({ separator: '-' });
        expect(result.current.display).toBe('+98 9121');

        act(() => result.current.handleBlur(blur));
        expect(result.current.display).toBe('0912-1');
    });
});

describe('useMobileInput — overflow', () => {
    const TOO_LONG = '+98 912 123 45678';

    it('truncates by default and reports the digits', () => {
        const onOverflow = vi.fn();
        const { result } = renderHook(() => useMobileInput({ onOverflow }));

        act(() => result.current.handleChange(change(TOO_LONG)));

        expect(result.current.value).toBe('09121234567');
        expect(result.current.display).toBe(TOO_LONG);
        expect(result.current.isOverflowing).toBe(false);
        expect(onOverflow).toHaveBeenCalledExactlyOnceWith('091212345678');
    });

    it('ignores the edit with reject', () => {
        const onOverflow = vi.fn();
        const onValueChange = vi.fn();
        const { result } = renderHook(() =>
            useMobileInput({
                defaultValue: '0912',
                overflowBehavior: 'reject',
                onOverflow,
                onValueChange,
            }),
        );

        act(() => result.current.handleChange(change(TOO_LONG)));

        expect(result.current.display).toBe('0912');
        expect(onValueChange).not.toHaveBeenCalled();
        expect(onOverflow).toHaveBeenCalledExactlyOnceWith('091212345678');
    });

    it('keeps the digits with error, also after blur', () => {
        const { result } = renderHook(() =>
            useMobileInput({ overflowBehavior: 'error' }),
        );

        act(() => result.current.handleChange(change(TOO_LONG)));
        expect(result.current.value).toBe('091212345678');
        expect(result.current.isOverflowing).toBe(true);

        act(() => result.current.handleBlur(blur));
        expect(result.current.display).toBe('0912 123 45678');

        act(() => result.current.handleChange(change('09121234567')));
        expect(result.current.isOverflowing).toBe(false);
    });

    it('does not report a complete international number', () => {
        const onOverflow = vi.fn();
        const { result } = renderHook(() => useMobileInput({ onOverflow }));

        for (const text of ['+989121234567', '00989121234567', '989121234567'])
            act(() => result.current.handleChange(change(text)));

        expect(onOverflow).not.toHaveBeenCalled();
    });
});
