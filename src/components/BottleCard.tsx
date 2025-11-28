import { Trash2 } from 'lucide-react-native';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type BottleProps = {
  name: string;
  category: string;
  volume: number; // 0 to 100
  onDelete: () => void;
};

export default function BottleCard({ name, category, volume, onDelete }: BottleProps) {
  // Helper to get color based on volume
  const getVolumeColor = (vol: number) => {
    if (vol === 0) return '#FF4444'; // Red (Empty)
    if (vol < 30) return '#FFBB33'; // Yellow (Low)
    return '#00C851'; // Green (Good)
  };

  return (
    <View style={styles.card}>
      {/* Icon / Image Placeholder */}
      <View style={styles.iconBox}>
        <Text style={styles.iconText}>{name.charAt(0)}</Text>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.category}>{category}</Text>
        
        {/* Visual Volume Bar */}
        <View style={styles.volumeContainer}>
          <View style={[styles.volumeFill, { width: `${volume}%`, backgroundColor: getVolumeColor(volume) }]} />
        </View>
      </View>

      {/* Actions */}
      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
        <Trash2 size={20} color="#666" />
      </TouchableOpacity>
    </View>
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
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  iconText: {
    color: '#D4AF37',
    fontSize: 24,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
  },
  name: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  category: {
    color: '#888',
    fontSize: 12,
    marginBottom: 6,
  },
  volumeContainer: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    width: '100%',
    maxWidth: 100,
  },
  volumeFill: {
    height: '100%',
    borderRadius: 2,
  },
  deleteBtn: {
    padding: 10,
  },
});