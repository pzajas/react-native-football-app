import { Colors } from '@/constants/color';
import { Rate } from '@/utils/rate';
import { Role } from '@/utils/role';
import type { ReactNode } from 'react';
import { TextProps } from 'react-native';

export type ThemedTextSize = 'small' | 'medium' | 'large';
export type ThemedTextWeight = 'regular' | 'medium' | 'bold';
export type ThemedTextColorName = keyof typeof Colors.light & keyof typeof Colors.dark;

export type Team = { id: string; name: string; players: Player[] };

export type Player = {
  id: string;
  name: string;
  rating: Rate;
  description: string;
  active: boolean;
  role: Role;
};

export interface AppHeaderProps {
  title: string;
  showBackButton?: boolean;
  onPressBack?: () => void;
  onPressRight?: () => void;
  onPressRightSecondary?: () => void;
}
export interface ThemedTextProps extends Omit<TextProps, 'style' | 'children'> {
  children: ReactNode;
  size?: ThemedTextSize;
  weight?: ThemedTextWeight;
  color?: ThemedTextColorName;
  fontFamily?: string;
  className?: string;
}
