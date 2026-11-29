import React, { useRef, useCallback, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface NumberStepperInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  fastStep?: number;
  integerOnly?: boolean;
  className?: string;
  inputClassName?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

export const NumberStepperInput: React.FC<NumberStepperInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  min,
  max,
  step = 1,
  fastStep,
  integerOnly = false,
  className = '',
  inputClassName = '',
  ariaLabel,
  disabled = false,
}) => {
  const latestProps = useRef({
    value,
    min,
    max,
    step,
    fastStep,
    integerOnly,
    onChange,
  });

  useEffect(() => {
    latestProps.current = {
      value,
      min,
      max,
      step,
      fastStep,
      integerOnly,
      onChange,
    };
  });

  const stepValue = useCallback((direction: 1 | -1, isFast = false) => {
    const {
      value: curVal,
      min: curMin,
      max: curMax,
      step: curStep,
      fastStep: curFastStep,
      integerOnly: isInt,
      onChange: triggerChange,
    } = latestProps.current;

    const currentNum = Number(curVal);
    const effectiveStep = isFast ? (curFastStep ?? curStep * 5) : curStep;

    if (curVal.trim() === '' || !Number.isFinite(currentNum)) {
      const initial =
        direction === 1
          ? curMin !== undefined
            ? Math.max(curMin, effectiveStep)
            : effectiveStep
          : curMin !== undefined
          ? curMin
          : -effectiveStep;
      triggerChange(String(initial));
      return;
    }

    let nextVal: number;
    if (isInt) {
      nextVal = Math.round(currentNum + direction * effectiveStep);
    } else {
      const stepDecimals = (effectiveStep.toString().split('.')[1] || '').length;
      const currentDecimals = (curVal.split('.')[1] || '').length;
      const precision = Math.min(8, Math.max(stepDecimals, currentDecimals));
      nextVal = Number((currentNum + direction * effectiveStep).toFixed(precision));
    }

    if (curMin !== undefined && nextVal < curMin) {
      nextVal = curMin;
    }
    if (curMax !== undefined && nextVal > curMax) {
      nextVal = curMax;
    }

    triggerChange(String(nextVal));
  }, []);

  const timerRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const steppedByPointerRef = useRef(false);

  const stopRepeat = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startRepeat = useCallback(
    (direction: 1 | -1, isFast: boolean) => {
      stopRepeat();
      stepValue(direction, isFast);

      timerRef.current = window.setTimeout(() => {
        intervalRef.current = window.setInterval(() => {
          stepValue(direction, isFast);
        }, 65);
      }, 300);
    },
    [stepValue, stopRepeat]
  );

  useEffect(() => {
    return () => {
      stopRepeat();
    };
  }, [stopRepeat]);

  const handlePointerDown = (direction: 1 | -1, e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (disabled) return;
    e.preventDefault(); // Preserves cursor & focus in input
    steppedByPointerRef.current = true;
    startRepeat(direction, e.shiftKey);
  };

  const handlePointerUp = () => {
    stopRepeat();
  };

  const handleClick = (direction: 1 | -1, e: React.MouseEvent) => {
    if (disabled) return;
    if (steppedByPointerRef.current) {
      steppedByPointerRef.current = false;
      return;
    }
    stepValue(direction, e.shiftKey);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      stepValue(1, e.shiftKey);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      stepValue(-1, e.shiftKey);
    }
  };

  const numVal = Number(value);
  const isAtMin =
    min !== undefined &&
    value.trim() !== '' &&
    Number.isFinite(numVal) &&
    numVal <= min;
  const isAtMax =
    max !== undefined &&
    value.trim() !== '' &&
    Number.isFinite(numVal) &&
    numVal >= max;

  return (
    <div className={`relative flex items-center group ${className}`}>
      <input
        id={id}
        type="number"
        step={integerOnly ? '1' : 'any'}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel}
        className={`w-full pl-3.5 pr-8 py-2.5 bg-black/40 border border-white/[0.1] rounded-xl text-white font-mono text-sm focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] transition-all placeholder:text-zinc-600 ${inputClassName}`}
      />

      <div className="absolute right-1 top-1 bottom-1 w-6 sm:w-7 flex flex-col justify-between rounded-lg bg-zinc-800/80 border border-white/[0.08] overflow-hidden group-hover:border-white/[0.18] group-focus-within:border-white/30 transition-colors shadow-sm select-none">
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Incrementar ${ariaLabel || id}`}
          title={`Incrementar (+${step}${fastStep ? `, Shift para +${fastStep}` : ''})`}
          disabled={disabled || isAtMax}
          onPointerDown={(e) => handlePointerDown(1, e)}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onClick={(e) => handleClick(1, e)}
          className="flex-1 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.12] active:bg-white/[0.22] disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-zinc-500 transition-colors cursor-pointer"
        >
          <ChevronUp className="w-3.5 h-3.5 stroke-[2.25]" />
        </button>

        <div className="h-[1px] bg-white/[0.08] w-full shrink-0" />

        <button
          type="button"
          tabIndex={-1}
          aria-label={`Decrementar ${ariaLabel || id}`}
          title={`Decrementar (-${step}${fastStep ? `, Shift para -${fastStep}` : ''})`}
          disabled={disabled || isAtMin}
          onPointerDown={(e) => handlePointerDown(-1, e)}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onClick={(e) => handleClick(-1, e)}
          className="flex-1 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.12] active:bg-white/[0.22] disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-zinc-500 transition-colors cursor-pointer"
        >
          <ChevronDown className="w-3.5 h-3.5 stroke-[2.25]" />
        </button>
      </div>
    </div>
  );
};
