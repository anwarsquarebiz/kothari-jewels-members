import { Input } from '@/components/ui/input';
import { formatNumberWithCommas, stripNumberCommas } from '@/lib/format-number';
import * as React from 'react';

interface FormattedNumberInputProps
    extends Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'type'> {
    value: string | number | null | undefined;
    onValueChange: (rawNumericValue: string) => void;
    allowDecimals?: boolean;
    unstyled?: boolean;
}

export function FormattedNumberInput({
    value,
    onValueChange,
    allowDecimals = true,
    unstyled = false,
    placeholder,
    className,
    ...props
}: FormattedNumberInputProps) {
    const displayValue = formatNumberWithCommas(value, allowDecimals);
    const formattedPlaceholder =
        placeholder && /^\d[\d.]*$/.test(placeholder)
            ? formatNumberWithCommas(placeholder, allowDecimals)
            : placeholder;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = stripNumberCommas(e.target.value, allowDecimals);
        onValueChange(raw);
    };

    if (unstyled) {
        return (
            <input
                {...props}
                type="text"
                inputMode={allowDecimals ? 'decimal' : 'numeric'}
                value={displayValue}
                onChange={handleChange}
                placeholder={formattedPlaceholder}
                className={className}
            />
        );
    }

    return (
        <Input
            {...props}
            type="text"
            inputMode={allowDecimals ? 'decimal' : 'numeric'}
            value={displayValue}
            onChange={handleChange}
            placeholder={formattedPlaceholder}
            className={className}
        />
    );
}
