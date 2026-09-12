import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Input({ className, error, leftIcon, rightIcon, id, ...rest }: InputProps) {
  return (
    <div className="relative w-full">
      {leftIcon ? (
        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted">
          {leftIcon}
        </span>
      ) : null}
      <input
        id={id}
        className={cn(
          'w-full rounded-[4px] border bg-surface px-2.5 py-1.5 text-sm text-ink',
          'placeholder:text-ink-muted',
          'transition-[border-color,background-color] duration-[120ms] ease-out',
          'hover:border-line-strong',
          'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error
            ? 'border-danger focus:border-danger focus:ring-danger/20'
            : 'border-line',
          Boolean(leftIcon) && 'pl-8',
          Boolean(rightIcon) && 'pr-8',
          className,
        )}
        {...rest}
      />
      {rightIcon ? (
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted">
          {rightIcon}
        </span>
      ) : null}
    </div>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export function Textarea({ className, error, ...rest }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'w-full min-h-[80px] rounded-[4px] border bg-surface px-2.5 py-2 text-sm text-ink',
        'placeholder:text-ink-muted',
        'transition-[border-color,background-color] duration-[120ms] ease-out',
        'hover:border-line-strong',
        'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'resize-y',
        error
          ? 'border-danger focus:border-danger focus:ring-danger/20'
          : 'border-line',
        className,
      )}
      {...rest}
    />
  );
}

export interface SelectNativeProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export function SelectNative({ className, error, children, ...rest }: SelectNativeProps) {
  return (
    <select
      className={cn(
        'w-full appearance-none rounded-[4px] border bg-surface pl-2.5 pr-8 py-1.5 text-sm text-ink',
        'transition-[border-color,background-color] duration-[120ms] ease-out',
        'hover:border-line-strong',
        'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error
          ? 'border-danger focus:border-danger focus:ring-danger/20'
          : 'border-line',
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  );
}

export interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  description?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, required, description, error, children, className }: FieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-[13px] font-medium text-ink"
        >
          {label}
          {required ? <span className="ml-0.5 text-danger">*</span> : null}
        </label>
        {description ? (
          <span className="text-[11px] text-ink-muted">{description}</span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-[11px] text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface FieldsetProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Fieldset({ title, description, children, className }: FieldsetProps) {
  return (
    <section className={cn('space-y-4', className)}>
      <header className="space-y-0.5">
        <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
        {description ? (
          <p className="text-[12px] text-ink-muted">{description}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}
