import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
const styles = cva('btn', {
  variants: { variant: { default: 'primary', outline: 'outline-btn', ghost: 'ghost' } },
  defaultVariants: { variant: 'default' },
})
export function Button({
  asChild,
  variant,
  className,
  ...props
}: ComponentProps<'button'> & VariantProps<typeof styles> & { asChild?: boolean }) {
  const Root = asChild ? Slot : 'button'
  return <Root className={styles({ variant, className })} {...props} />
}
