import { AlertCircle, CheckCircle2, Martini } from 'lucide-react-native';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type RecipeProps = {
  name: string;
  missingCount: number; // 0 means "Can Make Now"
  ingredients: string[];
  onPress: () => void;
};

export default function RecipeCard({ name, missingCount, ingredients, onPress }: RecipeProps) {
  const isAvailable = missingCount === 0;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      {/* Left Icon */}
      <View style={styles.imagePlaceholder}>
        <Martini size={24} color={isAvailable ? '#D4AF37' : '#666'} />
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.ingredients} numberOfLines={1}>
          {ingredients.join(', ')}
        </Text>
      </View>

      {/* Status Badge */}
      <View style={styles.status}>
        {isAvailable ? (
          <View style={[styles.badge, styles.badgeGreen]}>
            <CheckCircle2 size={12} color="#000" />
            <Text style={styles.badgeText}>Make Now</Text>
          </View>
        ) : (
          <View style={[styles.badge, styles.badgeYellow]}>
            <AlertCircle size={12} color="#000" />
            <Text style={styles.badgeText}>Missing {missingCount}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#1E1E1E',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  imagePlaceholder: {
    width: 50,
    height: 50,
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  info: { flex: 1 },
  name: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  ingredients: { color: '#888', fontSize: 12 },
  status: { marginLeft: 10 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  badgeGreen: { backgroundColor: '#00C851' },
  badgeYellow: { backgroundColor: '#FFBB33' },
  badgeText: { color: '#000', fontSize: 10, fontWeight: 'bold' },
});