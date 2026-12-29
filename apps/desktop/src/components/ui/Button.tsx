import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { Loader2 } from 'lucide-react';
import type { VariantProps } from 'class-variance-authority';
import { buttonVariants } from '../shadcn/button';
import { cn } from '../../lib/utils';

export type ButtonVariant =
    | 'primary'
    | 'secondary'
    | 'ghost'
    | 'outline'
    | 'destructive'
    | 'destructive-ghost';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    fullWidth?: boolean;
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
    asChild?: boolean;
}

type ShadcnVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;

const variantToShadcn: Record<ButtonVariant, ShadcnVariant> = {
    primary: 'default',
    secondary: 'secondary',
    ghost: 'ghost',
    outline: 'outline',
    destructive: 'destructive',
    'destructive-ghost': 'destructive-ghost',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
        className,
        variant = 'primary',
        size = 'md',
        loading = false,
        fullWidth = false,
        leadingIcon,
        trailingIcon,
        children,
        disabled,
        type = 'button',
        asChild = false,
        ...props
    },
    ref,
) {
    const classes = cn(
        buttonVariants({ variant: variantToShadcn[variant], size }),
        fullWidth && 'w-full',
        className,
    );

    if (asChild) {
        return (
            <Slot ref={ref} className={classes} {...props}>
                {children}
            </Slot>
        );
    }

    return (
        <button
            ref={ref}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={classes}
            {...props}
        >
            {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
                leadingIcon
            )}
            {children}
            {!loading && trailingIcon}
        </button>
    );
});
