import { Button } from '@/components/buttons/PrimaryButton';
import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import type { Player, PlayerRole } from '@/types/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const RATINGS: Player['rating'][] = ['S', 'A', 'B', 'C', 'D'];
const ROLES: PlayerRole[] = ['A', 'GK', 'ST', 'DF', 'PM'];

const mapRole = (r: PlayerRole): Player['role'] => r;

const uiRoleFromPlayerRole = (role: Player['role']): PlayerRole => role;

export default function EditPlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const players = usePlayersStore((s) => s.players);
  const updatePlayer = usePlayersStore((s) => s.updatePlayer);
  const removePlayer = usePlayersStore((s) => s.removePlayer);

  const player = useMemo(() => players.find((p) => p.id === id), [players, id]);

  const [name, setName] = useState(player?.name ?? '');
  const [rating, setRating] = useState<Player['rating']>(player?.rating ?? 'A');
  const [description, setDescription] = useState(player?.description ?? '');
  const [role, setRole] = useState<PlayerRole>(uiRoleFromPlayerRole(player?.role ?? 'A'));
  const [confirmDelete, setConfirmDelete] = useState(false);

  const cycleRating = () => {
    const idx = RATINGS.indexOf(rating);
    const next = RATINGS[(idx + 1) % RATINGS.length];
    setRating(next);
  };

  const cycleRole = () => {
    const idx = ROLES.indexOf(role);
    const next = ROLES[(idx + 1) % ROLES.length];
    setRole(next);
  };

  const handleSave = () => {
    if (!player) return;
    updatePlayer(player.id, {
      name,
      rating,
      description,
      role: mapRole(role),
    });
    router.back();
  };

  const handleDelete = () => setConfirmDelete(true);
  const cancelDelete = () => setConfirmDelete(false);
  const handleConfirmDelete = () => {
    if (!player) return;
    removePlayer(player.id);
    setConfirmDelete(false);
    router.back();
  };

  if (!player) {
    return (
      <View className="flex-1 items-center justify-center bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
        <ThemedText color="text">Player not found</ThemedText>
      </View>
    );
  }

  return (
    <View className="flex-1 px-5 py-5 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
      <View className="mb-4">
        <View className="flex-row gap-3 items-stretch">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name"
            className="flex-1 px-4 h-16 py-0 bg-surfacePrimary dark:bg-surfacePrimary-dark text-textPrimary dark:text-textPrimary-dark border border-borderPrimaryDefault"
            placeholderTextColor="#9BA1A6"
          />
          <Pressable
            onPress={cycleRole}
            className="w-16 h-16 items-center justify-center bg-surfacePrimary dark:bg-surfacePrimary-dark border border-borderPrimaryDefault"
            accessibilityRole="button"
            accessibilityLabel="Toggle role"
          >
            <ThemedText color="text">{role}</ThemedText>
          </Pressable>
          <Pressable
            onPress={cycleRating}
            className="w-16 h-16 items-center justify-center bg-surfacePrimary dark:bg-surfacePrimary-dark border border-borderPrimaryDefault"
            accessibilityRole="button"
            accessibilityLabel="Toggle rating"
          >
            <ThemedText color="text">{rating}</ThemedText>
          </Pressable>
        </View>
      </View>

      <View className="mb-4">
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Description"
          className="px-4 h-16 py-0 bg-surfacePrimary dark:bg-surfacePrimary-dark text-textPrimary dark:text-textPrimary-dark border border-borderPrimaryDefault"
          placeholderTextColor="#9BA1A6"
        />
      </View>

      <View className="absolute left-0 right-0 px-5" style={{ bottom: insets.bottom + 16 }}>
        <View className="flex-row gap-3">
          <Button title="Delete" variant="secondary" onPress={handleDelete} className="flex-1" />
          <Button title="Save" onPress={handleSave} className="flex-1" />
        </View>
      </View>

      {confirmDelete && (
        <View className="absolute inset-0 justify-center items-center px-8 bg-black/40">
          <View className="p-5 w-full bg-surfacePrimary dark:bg-surfacePrimary-dark">
            <ThemedText weight="bold" className="text-[18px] mb-3" color="text">
              Remove this player?
            </ThemedText>
            <View className="flex-row gap-3 mt-2">
              <Button title="No" variant="secondary" className="flex-1" onPress={cancelDelete} />
              <Button title="Yes" className="flex-1" onPress={handleConfirmDelete} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
