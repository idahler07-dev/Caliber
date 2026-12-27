"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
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
export function validateSprValue(input: string): SprValidationResult {
  const raw = input.replace(/[\u2212\u2013]/g, "-");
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
  const uid = useId();
  const fieldId = `bb-spr-field-${uid}`;
  const errorId = `bb-spr-error-${uid}`;
  const [rejectedMsg, setRejectedMsg] = useState<string | null>(null);
  const validation = useMemo(() => validateSprValue(value), [value]);

  useEffect(() => {
    setRejectedMsg(null);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value.replace(/\s+/g, "").replace(/[\u2212\u2013]/g, "-");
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
    if (!value) return null;

    const isNegative = value.startsWith("-");
    const body = isNegative ? value.slice(1) : value;

    if (body.includes("/")) {
      const [num, den] = body.split("/");
      return (
        <span className="bb-frac" aria-label={value}>
          {isNegative && <span className="bb-frac-sign">−</span>}
          <span className="bb-frac-stack">
            <span className="bb-frac-num">{num || "\u00a0"}</span>
            <span className="bb-frac-den">{den || "\u00a0"}</span>
          </span>
        </span>
      );
    }

    // Render the proper mathematical minus sign (−) instead of a hyphen (-)
    return <span>{isNegative ? `−${body}` : body}</span>;
  };

  const activeError = validation.error ?? rejectedMsg;

  /* Bluebook: a small rounded box with a short underline, then "Answer Preview:" in the
     passage serif with the typed answer set as math beside it. No label, hint or counter. */
  return (
    <div className="bb-spr-wrap">
      <div className={`bb-spr-box ${!validation.isValid ? "is-invalid" : ""}`}>
        <input
          id={fieldId}
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          disabled={disabled}
          value={value}
          onChange={handleChange}
          onBlur={() => setRejectedMsg(null)}
          aria-label="Answer"
          aria-invalid={!validation.isValid}
          aria-describedby={activeError ? errorId : undefined}
          className="bb-spr-input"
        />
        <span className="bb-spr-underline" aria-hidden="true" />
      </div>
      {activeError && (
        <p id={errorId} className="bb-spr-error" role="alert">
          {activeError}
        </p>
      )}

      <div className="bb-spr-preview" aria-live="polite">
        <span className="bb-spr-preview-label">Answer Preview:</span>
        <span className="bb-spr-preview-value">{renderPreview()}</span>
      </div>
    </div>
  );
}

/**
 * Student-produced response directions, shown in the left pane on Math grid-in questions
 * exactly as Bluebook lays them out: a serif heading, a bulleted list, then examples.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function BluebookSprDirections(_props: { defaultOpen?: boolean } = {}) {
  return (
    <aside className="bb-spr-directions" aria-label="Student-produced response directions">
      <h3 className="bb-spr-dir-title">Student-produced response directions</h3>
      <ul className="bb-spr-dir-list">
        <li>
          If you find <strong>more than one correct answer</strong>, enter only one answer.
        </li>
        <li>
          You can enter up to 5 characters for a <strong>positive</strong> answer and up to 6 characters (including
          the negative sign) for a <strong>negative</strong> answer.
        </li>
        <li>
          If your answer is a <strong>fraction</strong> that doesn&apos;t fit in the provided space, enter the decimal
          equivalent.
        </li>
        <li>
          If your answer is a <strong>decimal</strong> that doesn&apos;t fit in the provided space, enter it by
          truncating or rounding at the fourth digit.
        </li>
        <li>
          If your answer is a <strong>mixed number</strong> (such as 3
          <span className="bb-mini-frac">
            <span>1</span>
            <span>2</span>
          </span>
          ), enter it as an improper fraction (7/2) or its decimal equivalent (3.5).
        </li>
        <li>
          Don&apos;t enter <strong>symbols</strong> such as a percent sign, comma, or dollar sign.
        </li>
      </ul>

      <p className="bb-spr-dir-examples">Examples</p>
      <div className="bb-spr-table-wrap">
        <table className="bb-spr-table">
          <thead>
            <tr>
              <th scope="col">Answer</th>
              <th scope="col">Acceptable ways to enter answer</th>
              <th scope="col">Unacceptable: will NOT receive credit</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>3.5</td>
              <td>3.5<br />3.50<br />7/2</td>
              <td>31/2<br />3 1/2</td>
            </tr>
            <tr>
              <td>
                <span className="bb-mini-frac is-big">
                  <span>2</span>
                  <span>3</span>
                </span>
              </td>
              <td>2/3<br />.6666<br />.6667<br />0.666<br />0.667</td>
              <td>0.66<br />.66<br />0.67<br />.67</td>
            </tr>
            <tr>
              <td>
                −
                <span className="bb-mini-frac is-big">
                  <span>1</span>
                  <span>3</span>
                </span>
              </td>
              <td>−1/3<br />−.3333<br />−0.333</td>
              <td>−.33<br />−0.33</td>
            </tr>
          </tbody>
        </table>
      </div>
    </aside>
  );
}
