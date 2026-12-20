/** Shared look of every text field, select and date field: 40px, surface-2, one border. */
export const controlClass =
  'w-full rounded-md border border-default bg-surface-2 text-primary transition placeholder:text-tertiary hover:border-strong disabled:cursor-not-allowed disabled:bg-surface-3 disabled:text-tertiary disabled:hover:border-default'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

const BUTTON_BASE =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-md border font-semibold whitespace-nowrap select-none cursor-pointer transition active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 disabled:text-tertiary'

const DISABLED_FILL = 'disabled:bg-surface-3 disabled:border-transparent'

const SECONDARY = `border-default bg-surface-2 text-primary hover:border-strong hover:bg-surface-3 ${DISABLED_FILL}`

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: `border-transparent bg-brand text-on-brand hover:bg-brand-hover ${DISABLED_FILL}`,
  secondary: SECONDARY,
  outline: SECONDARY,
  ghost:
    'border-transparent bg-transparent text-secondary hover:bg-surface-2 hover:text-primary disabled:bg-transparent',
  danger: `border-danger/30 bg-transparent text-danger hover:border-transparent hover:bg-danger-solid hover:text-on-solid ${DISABLED_FILL}`,
}

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
}

/** Button look for elements that are not <Button>, such as links. */
export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md') {
  return `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]}`
}

export type { ButtonSize, ButtonVariant }
