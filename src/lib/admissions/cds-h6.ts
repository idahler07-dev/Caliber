export type CdsSuggestedAidPolicy =
  | "NEED_BLIND"
  | "NEED_AWARE"
  | "LIMITED"
  | "NONE"
  | "UNKNOWN";

export type CdsH6Extract = {
  intlRecipientsCount: number | null;
  avgIntlAwardUsd: number | null;
  totalIntlAidUsd: number | null;
  needBasedAvailable: boolean | null;
  meritAvailable: boolean | null;
  noneAvailable: boolean | null;
  suggestedPolicy: CdsSuggestedAidPolicy;
  meetsFullNeedHint: boolean;
  isfaaHint: boolean;
  cssProfileHint: boolean;
  warnings: string[];
  rawMatchedLines: string[];
};

function parseIntNumber(token: string): number | null {
  const digits = token.replace(/[^0-9]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isSafeInteger(n) ? n : null;
}

function parseUsdAmount(textAfterLabel: string): number | null {
  // Match either `$61,420` or `61,420` or `61420` (allow optional decimals `.00`)
  const dollar = textAfterLabel.match(/\$\s*([0-9][0-9,]*(?:\.\d{1,2})?)/);
  if (dollar) {
    const val = Number(dollar[1].replace(/,/g, ""));
    return Number.isFinite(val) ? Math.round(val) : null;
  }
  const plain = textAfterLabel.match(/(?:^|[\s:])([0-9]{3,}(?:,[0-9]{3})*(?:\.\d{1,2})?)(?:\s|$)/);
  if (plain) {
    const val = Number(plain[1].replace(/,/g, ""));
    return Number.isFinite(val) ? Math.round(val) : null;
  }
  return null;
}

function parseCountAfter(text: string): number | null {
  // Prefer number after colon/label, stripping small section numbers like H6
  const colonMatch = text.match(/:\s*([0-9][0-9,]*)\s*$/);
  if (colonMatch) {
    return parseIntNumber(colonMatch[1]);
  }
  const match = text.match(/\b([0-9][0-9,]*)\s*$/);
  if (!match) return null;
  // Avoid mistaking trailing calendar years (e.g. "in 2025" or "2024-2025") for recipient counts.
  if (/^20\d{2}$/.test(match[1])) return null;
  return parseIntNumber(match[1]);
}

function isLineChecked(line: string): boolean | null {
  const trimmed = line.trim();
  if (/^\[\s*\]/.test(trimmed) || /^☐/.test(trimmed)) return false;
  if (/^(?:\[[xX]\]|[☑✓✔]|X\b|Yes\b)/i.test(trimmed)) return true;
  if (/(?:\[[xX]\]|[☑✓✔]|\s[xX]|\bYes)$/i.test(trimmed)) return true;
  if (/(?:\bNo|\[\s*\]|☐)$/i.test(trimmed)) return false;
  return null;
}

/**
 * Extracts Common Data Set Section H6 (Aid to Undergraduate Degree-Seeking Nonresidents)
 * fields from copy-pasted PDF or web CDS text.
 */
export function extractCdsSectionH6(rawText: string): CdsH6Extract {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let intlRecipientsCount: number | null = null;
  let avgIntlAwardUsd: number | null = null;
  let totalIntlAidUsd: number | null = null;
  let needBasedAvailable: boolean | null = null;
  let meritAvailable: boolean | null = null;
  let noneAvailable: boolean | null = null;
  const rawMatchedLines: string[] = [];
  const warnings: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const nextLine = lines[i + 1] ?? "";
    const lower = line.toLowerCase();

    if (
      lower.includes("number of undergraduate") ||
      lower.includes("nonresidents who were awarded") ||
      lower.includes("nonresident aliens who were awarded") ||
      lower.includes("recipients")
    ) {
      let count = parseCountAfter(line);
      if (count === null && /^[0-9][0-9,]*$/.test(nextLine) && !/^20\d{2}$/.test(nextLine)) {
        count = parseIntNumber(nextLine);
      }
      if (count !== null && count >= 0 && count <= 50_000) {
        intlRecipientsCount = count;
        rawMatchedLines.push(line);
      }
      continue;
    }

    if (lower.includes("average dollar amount") || lower.includes("average award")) {
      const avgLabelRe = /^.*?average[^:]*:/i;
      const afterLabel = avgLabelRe.test(line) ? line.replace(avgLabelRe, "") : line;
      let avg = parseUsdAmount(afterLabel);
      if (avg === null && /^\$?\s*[0-9][0-9,]*(?:\.\d{1,2})?$/.test(nextLine)) {
        avg = parseUsdAmount(nextLine);
      }
      if (avg !== null) {
        avgIntlAwardUsd = avg;
        rawMatchedLines.push(line);
      }
      continue;
    }

    if (lower.includes("total dollar amount") || lower.includes("total institutional")) {
      const totalLabelRe = /^.*?total[^:]*:/i;
      const afterLabel = totalLabelRe.test(line) ? line.replace(totalLabelRe, "") : line;
      let total = parseUsdAmount(afterLabel);
      if (total === null && /^\$?\s*[0-9][0-9,]*(?:\.\d{1,2})?$/.test(nextLine)) {
        total = parseUsdAmount(nextLine);
      }
      if (total !== null) {
        totalIntlAidUsd = total;
        rawMatchedLines.push(line);
      }
      continue;
    }

    const saysNotAvailable = /\bnot\s+available\b|\bno\b.*\bavailable\b|\bunavailable\b/.test(lower);

    if (
      lower.includes("financial aid is not available") ||
      lower.includes("no institutional financial aid") ||
      lower.includes("no aid available")
    ) {
      const checked = isLineChecked(line);
      if (checked !== null) {
        noneAvailable = checked;
        rawMatchedLines.push(line);
      }
      continue;
    }

    if (
      !lower.includes("non-need") &&
      (lower.includes("need-based scholarship") ||
        (lower.includes("need-based") && lower.includes("available")))
    ) {
      const checked = isLineChecked(line);
      if (checked !== null) {
        needBasedAvailable = saysNotAvailable ? !checked : checked;
        rawMatchedLines.push(line);
      } else if (saysNotAvailable) {
        needBasedAvailable = false;
        rawMatchedLines.push(line);
      }
      continue;
    }

    if (
      lower.includes("non-need-based") ||
      (lower.includes("merit") && lower.includes("available"))
    ) {
      const checked = isLineChecked(line);
      if (checked !== null) {
        meritAvailable = saysNotAvailable ? !checked : checked;
        rawMatchedLines.push(line);
      } else if (saysNotAvailable) {
        meritAvailable = false;
        rawMatchedLines.push(line);
      }
      continue;
    }
  }

  // Derive average from total / recipients when only total + count appear
  if (
    avgIntlAwardUsd === null &&
    totalIntlAidUsd !== null &&
    intlRecipientsCount !== null &&
    intlRecipientsCount > 0
  ) {
    avgIntlAwardUsd = Math.round(totalIntlAidUsd / intlRecipientsCount);
    warnings.push(
      `Computed average award ($${avgIntlAwardUsd.toLocaleString("en-US")}) from total aid divided by ${intlRecipientsCount} recipients.`,
    );
  }

  // Sanity check recipients * avg against total
  if (
    intlRecipientsCount !== null &&
    intlRecipientsCount > 0 &&
    avgIntlAwardUsd !== null &&
    totalIntlAidUsd !== null &&
    totalIntlAidUsd > 0
  ) {
    const product = intlRecipientsCount * avgIntlAwardUsd;
    const relDiff = Math.abs(product - totalIntlAidUsd) / totalIntlAidUsd;
    if (relDiff > 0.2) {
      warnings.push(
        `Recipients × average ($${product.toLocaleString("en-US")}) differs from extracted total ($${totalIntlAidUsd.toLocaleString("en-US")}); verify numbers.`,
      );
    }
  }

  const fullLower = rawText.toLowerCase();
  const isfaaHint = /\bisfaa\b/i.test(rawText);
  const cssProfileHint = /css\s+profile/i.test(rawText);
  const meetsFullNeedHint =
    /meets?\s+(?:100%|full)\s+(?:of\s+)?(?:demonstrated\s+)?(?:financial\s+)?need/i.test(
      rawText,
    );

  const negatedNeedBlind =
    /\b(?:not|never|no\s+longer|isn'?t|aren'?t|non[-\s]?)\s*need[-\s]blind\b/.test(
      fullLower,
    );

  let suggestedPolicy: CdsSuggestedAidPolicy = "UNKNOWN";
  if (
    noneAvailable === true ||
    intlRecipientsCount === 0 ||
    (/no\s+institutional\s+(?:financial\s+)?aid/.test(fullLower) &&
      needBasedAvailable !== true &&
      meritAvailable !== true)
  ) {
    suggestedPolicy = "NONE";
  } else if (/need[-\s]aware/.test(fullLower) || /need[-\s]sensitive/.test(fullLower)) {
    suggestedPolicy = "NEED_AWARE";
  } else if (/need[-\s]blind/.test(fullLower) && !negatedNeedBlind) {
    suggestedPolicy = "NEED_BLIND";
  } else if (needBasedAvailable === true) {
    // Default cautiously to NEED_AWARE unless college explicitly states need-blind
    suggestedPolicy =
      avgIntlAwardUsd !== null && avgIntlAwardUsd < 15_000
        ? "LIMITED"
        : "NEED_AWARE";
  } else if (meritAvailable === true && needBasedAvailable === false) {
    suggestedPolicy = "LIMITED";
  }

  if (lines.length === 0) {
    warnings.push("Paste text from Common Data Set Section H6 first.");
  } else if (
    intlRecipientsCount === null &&
    avgIntlAwardUsd === null &&
    totalIntlAidUsd === null &&
    needBasedAvailable === null &&
    meritAvailable === null &&
    noneAvailable === null
  ) {
    warnings.push(
      "Could not detect H6 rows automatically. Review or enter the aid numbers manually below.",
    );
  }

  return {
    intlRecipientsCount,
    avgIntlAwardUsd,
    totalIntlAidUsd,
    needBasedAvailable,
    meritAvailable,
    noneAvailable,
    suggestedPolicy,
    meetsFullNeedHint,
    isfaaHint,
    cssProfileHint,
    warnings,
    rawMatchedLines,
  };
}
