import { StyleSheet, Text, View } from 'react-native';

export default function ShopScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>🛒 Shop</Text>
      <Text style={styles.subtext}>Smart Recommendations</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' },
  text: { color: '#D4AF37', fontSize: 24, fontWeight: 'bold' },
  subtext: { color: '#888', marginTop: 10 },
});