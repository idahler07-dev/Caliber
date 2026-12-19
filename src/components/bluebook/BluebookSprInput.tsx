"use client";

import React, { useMemo, useState } from "react";
import "./bluebook-math.css";

interface BluebookSprInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  disabled?: boolean;
}

export interface SprValidationResult {
  isValid: boolean;
  isIncomplete: boolean;
  error: string | null;
  maxLength: number;
}

/**
 * Exact Digital SAT Bluebook SPR rules:
 * - Allowed chars: 0-9, ".", "/", leading "-"
 * - Positive max length: 5 characters
 * - Negative max length: 6 characters (including leading "-")
 * - Cannot mix "." and "/", cannot repeat "." or "/"
 */
export function validateSprValue(raw: string): SprValidationResult {
  const isNegative = raw.startsWith("-");
  const maxLength = isNegative ? 6 : 5;

  if (raw === "") {
    return { isValid: true, isIncomplete: false, error: null, maxLength };
  }

  if (!/^-?[0-9./]*$/.test(raw)) {
    return {
      isValid: false,
      isIncomplete: false,
      error: "Only numbers, a decimal point, a slash (/), or a leading minus sign are allowed.",
      maxLength,
    };
  }

  if (raw.length > maxLength) {
    return {
      isValid: false,
      isIncomplete: false,
      error: `Enter at most ${maxLength} characters${isNegative ? " (including minus sign)" : ""}.`,
      maxLength,
    };
  }

  const body = isNegative ? raw.slice(1) : raw;
  const dotCount = (body.match(/\./g) ?? []).length;
  const slashCount = (body.match(/\//g) ?? []).length;

  if (dotCount > 1) {
    return { isValid: false, isIncomplete: false, error: "Use at most one decimal point.", maxLength };
  }
  if (slashCount > 1) {
    return { isValid: false, isIncomplete: false, error: "Use at most one fraction bar (/).", maxLength };
  }
  if (dotCount > 0 && slashCount > 0) {
    return { isValid: false, isIncomplete: false, error: "Cannot combine a decimal and a fraction.", maxLength };
  }

  // Incomplete but still typeable states ("-", ".", "3/", "/4")
  if (body === "" || body === ".") {
    return { isValid: true, isIncomplete: true, error: null, maxLength };
  }

  if (slashCount === 1) {
    const [num, den] = body.split("/");
    if (!num || !den) {
      return { isValid: true, isIncomplete: true, error: null, maxLength };
    }
    if (/^0+$/.test(den)) {
      return { isValid: false, isIncomplete: false, error: "Denominator cannot be zero.", maxLength };
    }
  }

  return { isValid: true, isIncomplete: false, error: null, maxLength };
}

export function BluebookSprInput({ value, onChange, disabled = false }: BluebookSprInputProps) {
  const [rejectedMsg, setRejectedMsg] = useState<string | null>(null);
  const validation = useMemo(() => validateSprValue(value), [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value.replace(/\s+/g, "");
    const check = validateSprValue(next);

    // Block disallowed characters or length overflow immediately, like Bluebook
    if (!/^-?[0-9./]*$/.test(next)) {
      setRejectedMsg("Only digits, ., /, and leading - are allowed.");
      return;
    }
    if (next.length > check.maxLength) {
      setRejectedMsg(`Maximum ${check.maxLength} characters reached.`);
      return;
    }

    setRejectedMsg(null);
    onChange(next);
  };

  const renderPreview = () => {
    if (!value) {
      return <span className="bb-spr-preview-empty">Your answer will appear here</span>;
    }

    const isNegative = value.startsWith("-");
    const body = isNegative ? value.slice(1) : value;

    if (body.includes("/")) {
      const [num, den] = body.split("/");
      return (
        <span className="bb-frac" aria-label={value}>
          {isNegative && <span className="bb-frac-sign">−</span>}
          <span className="bb-frac-stack">
            <span className="bb-frac-num">{num || "?"}</span>
            <span className="bb-frac-den">{den || "?"}</span>
          </span>
        </span>
      );
    }

    // Render the proper mathematical minus sign (−) instead of a hyphen (-)
    const displayText = isNegative ? `−${body}` : body;
    return <span>{displayText}</span>;
  };

  const activeError = validation.error ?? rejectedMsg;

  return (
    <div className="bb-spr-wrap">
      <div className="bb-spr-input-group">
        <label htmlFor="bb-spr-field" className="bb-spr-label">
          Answer
        </label>
        <input
          id="bb-spr-field"
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          disabled={disabled}
          value={value}
          onChange={handleChange}
          placeholder="Type your answer"
          aria-invalid={!validation.isValid}
          className={`bb-spr-input ${!validation.isValid ? "is-invalid" : ""}`}
        />
        <div className="bb-spr-meta">
          <span className={activeError ? "bb-spr-error" : undefined}>
            {activeError ??
              (validation.isIncomplete ? "Finish entering your value." : "Up to 5 characters (6 if negative)")}
          </span>
          <span>
            {value.length}/{validation.maxLength}
          </span>
        </div>
      </div>

      <div className="bb-spr-preview-box" aria-live="polite">
        <span className="bb-spr-preview-label">Answer Preview:</span>
        <div className="bb-spr-preview-value">{renderPreview()}</div>
      </div>
    </div>
  );
}

/**
 * Official Student-Produced Response Directions card (mounts in the left pane
 * on Math grid-in questions).
 */
export function BluebookSprDirections({ defaultOpen = true }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <aside className="bb-spr-directions" aria-label="Student-Produced Response Directions">
      <button
        type="button"
        className="bb-spr-dir-header"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span>Student-Produced Response Directions</span>
        <svg
          className={`bb-chevron ${open ? "is-open" : ""}`}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2.5 4.5L6 8L9.5 4.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="bb-spr-dir-body">
          <ul className="bb-spr-dir-list">
            <li>If you find more than one correct answer, enter only one answer.</li>
            <li>
              You can enter up to <strong>5 characters</strong> for a positive answer and up to{" "}
              <strong>6 characters</strong> (including the negative sign) for a negative answer.
            </li>
            <li>
              If your answer is a fraction that doesn&apos;t fit in the provided space, enter the
              decimal equivalent.
            </li>
            <li>
              If your answer is a decimal that doesn&apos;t fit in the provided space, enter it by
              truncating or rounding at the fourth digit.
            </li>
            <li>
              If your answer is a mixed number (such as 3½), enter it as an improper fraction (
              <code>7/2</code>) or its decimal equivalent (<code>3.5</code>).
            </li>
            <li>
              Don&apos;t enter symbols such as a percent sign, comma, or dollar sign.
            </li>
          </ul>

          <table className="bb-spr-table">
            <thead>
              <tr>
                <th>Answer</th>
                <th>Acceptable ways to enter</th>
                <th>Unacceptable (no credit)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>3.5</td>
                <td>
                  <code>3.5</code>, <code>3.50</code>, <code>7/2</code>
                </td>
                <td>
                  <code>31/2</code>, <code>3 1/2</code>
                </td>
              </tr>
              <tr>
                <td>2/3</td>
                <td>
                  <code>2/3</code>, <code>.6666</code>, <code>.6667</code>, <code>0.666</code>,{" "}
                  <code>0.667</code>
                </td>
                <td>
                  <code>0.66</code>, <code>.66</code>, <code>0.67</code>, <code>.67</code>
                </td>
              </tr>
              <tr>
                <td>−1/3</td>
                <td>
                  <code>-1/3</code>, <code>-.3333</code>, <code>-0.333</code>
                </td>
                <td>
                  <code>-.33</code>, <code>-0.33</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </aside>
  );
}
