import { useColorScheme } from 'nativewind';
import { ReactElement, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { twMerge } from 'tailwind-merge';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost';
type ButtonSize = 'L' | 'S' | 'XS';

interface Props {
  title?: string;
  leftIcon?: ReactElement<any>;
  rightIcon?: ReactElement<any>;
  onPress?: () => void;
  className?: string;
  textClassName?: string;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIconColor?: string;
  rightIconColor?: string;
}

const getVariantClasses = (variant: ButtonVariant, disabled: boolean, pressed: boolean) => {
  const baseClasses = 'flex items-center justify-center';

  switch (variant) {
    case 'primary':
      return twMerge(
        baseClasses,
        disabled
          ? 'bg-surfaceDisabled dark:bg-surfaceDisabled-dark'
          : pressed
            ? 'bg-surfaceActionPress'
            : 'bg-surfaceAction dark:bg-surfaceAction-dark',
        'border-0',
      );
    case 'secondary':
      return twMerge(baseClasses, 'bg-surfacePrimary dark:bg-surfacePrimary-dark', 'border-0');
    case 'tertiary':
      return twMerge(baseClasses, 'border-0');
    case 'ghost':
      return twMerge(baseClasses, pressed ? 'bg-surfaceTertiary' : '', 'border-0');
    default:
      return baseClasses;
  }
};

const getTextClasses = (variant: ButtonVariant, disabled: boolean, pressed: boolean) => {
  const baseClasses = 'text-fontSize2Xl font-montserratSemiBold';

  if (disabled) {
    return twMerge(baseClasses, 'text-textDisabled');
  }

  switch (variant) {
    case 'primary':
      return twMerge(baseClasses, 'text-white');
    case 'secondary':
      return twMerge(baseClasses, 'text-textAction dark:text-textAction-dark');
    case 'tertiary':
      return twMerge(baseClasses, 'text-textSecondary dark:text-textSecondary-dark');
    case 'ghost':
      return twMerge(
        baseClasses,
        pressed ? 'text-textPress' : 'text-textSecondary dark:text-textSecondary-dark',
      );
    default:
      return baseClasses;
  }
};

const getSizeClasses = (size: ButtonSize) => {
  return 'h-16';
};

export const Button = ({
  title,
  leftIcon,
  rightIcon,
  onPress,
  className,
  textClassName,
  disabled = false,
  variant = 'primary',
  leftIconColor,
  rightIconColor,
  size = 'L',
}: Props) => {
  const [pressed, setPressed] = useState(false);
  useColorScheme();

  const handlePressIn = () => {
    if (!disabled) setPressed(true);
  };

  const handlePressOut = () => {
    setPressed(false);
  };

  const variantClasses = getVariantClasses(variant, disabled, pressed);
  const textClasses = getTextClasses(variant, disabled, pressed);
  const sizeClasses = getSizeClasses(size);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      className={twMerge(variantClasses, sizeClasses, 'w-full', className)}
    >
      <View className="flex-row gap-2 justify-center items-center">
        {leftIcon}
        {title && <Text className={twMerge(textClasses, textClassName)}>{title}</Text>}
        {rightIcon}
      </View>
    </Pressable>
  );
};
