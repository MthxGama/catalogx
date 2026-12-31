import type { VariationImageOption, VariationOption } from '@/src/types/database';

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INTEGER_REGEX = /^\d+$/;

export function isValidHexColor(color: string | null | undefined): boolean {
  return Boolean(color && HEX_COLOR_REGEX.test(color.trim()));
}

export function sanitizeHexColor(color: string | null | undefined, fallback: string): string {
  if (color && HEX_COLOR_REGEX.test(color.trim())) {
    return color.trim();
  }
  return fallback;
}

export function isUuidOrInt(value: string): boolean {
  return UUID_REGEX.test(value) || INTEGER_REGEX.test(value);
}

export function formatCurrency(value: number | null | undefined): string {
  const safeValue = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(safeValue);
}

export function parsePriceInput(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  // Handle Brazilian formatting like "1.299,90" or "89,90" or "89.90"
  const normalized = trimmed.includes(',')
    ? trimmed.replace(/\./g, '').replace(',', '.')
    : trimmed;
  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

export function normalizeWhatsappNumber(raw: string | null | undefined): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  // If already includes Brazil country code (55 + DDD + 8/9 digits = 12 or 13 digits)
  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
    return digits;
  }
  // If standard Brazilian DDD + number (10 or 11 digits)
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function formatWhatsappDisplay(raw: string | null | undefined): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  const local = digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return raw || '';
}

export function buildWhatsappUrl(
  rawPhone: string | null | undefined,
  message?: string | null
): string | null {
  const normalized = normalizeWhatsappNumber(rawPhone);
  if (!normalized) return null;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${normalized}${query}`;
}

export function getProductImages(imgUrl: string | string[] | null | undefined): string[] {
  if (!imgUrl) return [];
  if (Array.isArray(imgUrl)) {
    return imgUrl.filter((u): u is string => typeof u === 'string' && u.trim().length > 0);
  }
  const trimmed = imgUrl.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter((u): u is string => typeof u === 'string' && u.trim().length > 0);
      }
    } catch {
      // Fallback to treating as single URL
    }
  }
  return [trimmed];
}

export function getFirstImageUrl(imgUrl: string | string[] | null | undefined): string | null {
  const images = getProductImages(imgUrl);
  return images.length > 0 ? images[0] : null;
}

export function parseBanners(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.filter((b): b is string => typeof b === 'string' && b.trim().length > 0);
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((b): b is string => typeof b === 'string' && b.trim().length > 0);
      }
    } catch {
      return [];
    }
  }
  return [];
}

export function isVariationOptionObject(opt: VariationOption): opt is VariationImageOption {
  return typeof opt === 'object' && opt !== null && 'nome' in opt;
}

export function getVariationOptionLabel(opt: VariationOption): string {
  return isVariationOptionObject(opt) ? opt.nome : String(opt);
}

export function buildCartItemKey(
  identifier: string,
  variacoes?: Record<string, string>
): string {
  if (!variacoes || Object.keys(variacoes).length === 0) {
    return identifier;
  }
  const sortedEntries = Object.keys(variacoes)
    .sort()
    .map((k) => `${k}:${variacoes[k]}`)
    .join('|');
  return `${identifier}__${sortedEntries}`;
}

export function parseCsv(rawText: string): Record<string, string>[] {
  // Strip UTF-8 BOM if present
  const text = rawText.replace(/^\uFEFF/, '');
  if (!text.trim()) return [];

  // Detect delimiter from first line (comma vs semicolon for Brazilian Excel exports)
  const firstLineEnd = text.indexOf('\n');
  const firstLine = firstLineEnd === -1 ? text : text.slice(0, firstLineEnd);
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semicolonCount > commaCount ? ';' : ',';

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (ch === '\n') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.length > 0));
  if (nonEmptyRows.length < 2) return [];

  const headers = nonEmptyRows[0].map((h) => h.trim().toLowerCase());
  return nonEmptyRows.slice(1).map((cells) => {
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = (cells[idx] ?? '').trim();
    });
    return record;
  });
}

export function isSafeInternalRedirect(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')) {
    return path;
  }
  return null;
}
