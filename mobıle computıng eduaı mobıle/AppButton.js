import { Pressable, Text, StyleSheet } from 'react-native';
import { colors } from './theme';

export default function AppButton({ title, onPress, variant = 'primary', style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        styles[variant],
        pressed && { opacity: 0.7 },
        style,
      ]}
    >
      <Text style={[styles.text, variant === 'ghost' && { color: colors.primary }]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  text: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});