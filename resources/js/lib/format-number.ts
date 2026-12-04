/**
 * Strip commas and non-numeric characters from a user-entered number string.
 */
export function stripNumberCommas(input: string, allowDecimals = true): string {
    const cleaned = input.replace(/,/g, '').replace(allowDecimals ? /[^\d.]/g : /[^\d]/g, '');

    if (!allowDecimals) {
        return cleaned;
    }

    const firstDotIndex = cleaned.indexOf('.');
    if (firstDotIndex === -1) {
        return cleaned;
    }

    const intPart = cleaned.slice(0, firstDotIndex);
    const decPart = cleaned.slice(firstDotIndex + 1).replace(/\./g, '').slice(0, 2);

    return `${intPart}.${decPart}`;
}

/**
 * Format a numeric string with Indian comma grouping (e.g. 4430000.00 -> 44,30,000.00),
 * preserving trailing decimal typing states cleanly for controlled inputs.
 */
export function formatNumberWithCommas(
    value: string | number | null | undefined,
    allowDecimals = true,
): string {
    if (value === null || value === undefined || value === '') {
        return '';
    }

    const raw = stripNumberCommas(String(value), allowDecimals);
    if (raw === '') {
        return '';
    }

    const hasDot = allowDecimals && raw.includes('.');
    const [intRaw, decRaw = ''] = raw.split('.');

    const formattedInt =
        intRaw === ''
            ? '0'
            : new Intl.NumberFormat('en-IN', {
                  maximumFractionDigits: 0,
              }).format(Number(intRaw));

    return hasDot ? `${formattedInt}.${decRaw}` : formattedInt;
}

/**
 * Format a numeric amount in Indian comma grouping for display.
 */
export function formatIndianNumber(
    value: number | string | null | undefined,
    decimals = 0,
): string {
    const num = Number(String(value ?? '').replace(/,/g, ''));
    if (!Number.isFinite(num)) {
        return '';
    }

    return new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(num);
}

/**
 * Format a price in Lakhs using Indian number grouping (e.g. 12.6L, 1,25L).
 */
export function formatPriceLakhs(price: number | string | null | undefined): string {
    const amount = Number(String(price ?? '').replace(/,/g, ''));
    if (!Number.isFinite(amount)) {
        return '';
    }

    const lakhs = amount / 100000;
    const formatted = new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(lakhs);

    return `${formatted}L`;
}
