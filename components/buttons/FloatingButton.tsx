import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

interface FloatingButtonProps {
  onPress?: () => void;
}

export const FloatingButton = ({ onPress }: FloatingButtonProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="items-center justify-center p-3 rounded-full bg-surfaceAction border-2 border-white"
    >
      <Ionicons name="add" size={24} color="white" />
    </Pressable>
  );
};
