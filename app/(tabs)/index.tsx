import { Check, Plus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BottleCard from '../../src/components/BottleCard';
import { supabase } from '../../src/lib/supabase';

export default function InventoryScreen() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [starterIngredients, setStarterIngredients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStarters, setSelectedStarters] = useState<string[]>([]);
  
  // Store the User ID in memory
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    initialize();
  }, []);

  async function initialize() {
    setLoading(true);
    
    // 1. Check for valid session
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
        console.log("✅ Session found for:", session.user.email);
        setCurrentUserId(session.user.id);
        loadInventory(session.user.id);
    } else {
        console.log("⚠️ No session. Auto-logging in...");
        performAutoLogin();
    }
  }

  async function performAutoLogin() {
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: 'demo@bottleboss.com',
        password: 'password123',
    });

    if (signInError) {
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: 'demo@bottleboss.com',
            password: 'password123',
        });

        if (signUpError) {
            Alert.alert("Login Error", "Could not log in. Restart app.");
            setLoading(false);
            return;
        }
        if (signUpData.user) {
            setCurrentUserId(signUpData.user.id);
            loadInventory(signUpData.user.id);
        }
    } else {
        if (signInData.user) {
            setCurrentUserId(signInData.user.id);
            loadInventory(signInData.user.id);
        }
    }
  }

  async function loadInventory(userId: string) {
    const { data: userInv } = await supabase
      .from('inventory')
      .select('*, ingredients(name, category)')
      .eq('user_id', userId);

    if (userInv && userInv.length > 0) {
      setInventory(userInv);
    } else {
      const { data: starters } = await supabase
        .from('ingredients')
        .select('*')
        .eq('is_generic', true)
        .limit(50);
      
      setStarterIngredients(starters || []);
    }
    setLoading(false);
  }

  const toggleStarter = (id: string) => {
    if (selectedStarters.includes(id)) {
      setSelectedStarters(prev => prev.filter(item => item !== id));
    } else {
      setSelectedStarters(prev => [...prev, id]);
    }
  };

  async function saveStarterBar() {
    // USE THE ID FROM STATE (Reliable)
    if (!currentUserId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            Alert.alert("Error", "Lost connection to user. Please restart app.");
            return;
        }
        setCurrentUserId(user.id);
    }

    const userIdToUse = currentUserId || (await supabase.auth.getUser()).data.user?.id;
    if (!userIdToUse) return;

    const newItems = selectedStarters.map(ingId => ({
      user_id: userIdToUse,
      ingredient_id: ingId,
      volume_level: 100, 
    }));

    const { error } = await supabase.from('inventory').insert(newItems);

    if (error) {
        Alert.alert('Save Failed', error.message);
    } else {
        Alert.alert("Success!", "Bottles added to your bar.", [
            { text: "OK", onPress: () => loadInventory(userIdToUse) } 
        ]);
    }
  }

  async function deleteBottle(id: string) {
    const { error } = await supabase.from('inventory').delete().eq('id', id);
    if (!error && currentUserId) loadInventory(currentUserId);
  }

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#D4AF37" />
    </View>
  );

  // --- EMPTY STATE (GRID) ---
  if (inventory.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Let's Stock Your Bar</Text>
          <Text style={styles.subtext}>Tap what you currently have at home.</Text>
        </View>

        <FlatList
          key="grid-view" // <--- THE MAGICAL FIX
          data={starterIngredients}
          keyExtractor={item => item.id}
          numColumns={3}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => {
            const isSelected = selectedStarters.includes(item.id);
            return (
              <TouchableOpacity 
                style={[styles.gridItem, isSelected && styles.gridItemSelected]} 
                onPress={() => toggleStarter(item.id)}
              >
                <Text style={styles.gridEmoji}>{isSelected ? '✅' : '🥃'}</Text>
                <Text style={[styles.gridText, isSelected && styles.gridTextSelected]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          }}
        />

        {selectedStarters.length > 0 && (
          <TouchableOpacity style={styles.fab} onPress={saveStarterBar}>
            <Check color="#000" size={24} />
            <Text style={styles.fabText}>Add {selectedStarters.length} Bottles</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // --- LIST STATE ---
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>My Bar ({inventory.length})</Text>
        <TouchableOpacity style={styles.smallBtn} onPress={() => Alert.alert("Scan", "Use Scan Tab")}>
          <Plus size={20} color="#D4AF37" />
        </TouchableOpacity>
      </View>

      <FlatList
        key="list-view" // <--- THE MAGICAL FIX
        data={inventory}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <BottleCard 
            name={item.ingredients?.name || "Unknown"} 
            category={item.ingredients?.category || "Spirit"}
            volume={item.volume_level}
            onDelete={() => deleteBottle(item.id)}
          />
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 20, paddingTop: 60 },
  center: { flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#D4AF37' },
  subtext: { color: '#888', marginTop: 5, fontSize: 16 },
  grid: { gap: 10 },
  gridItem: { 
    flex: 1, 
    backgroundColor: '#1E1E1E', 
    margin: 5, 
    padding: 15, 
    borderRadius: 10, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#333',
    minHeight: 100,
  },
  gridItemSelected: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  gridEmoji: { fontSize: 24, marginBottom: 8 },
  gridText: { color: '#888', textAlign: 'center', fontSize: 12 },
  gridTextSelected: { color: '#000', fontWeight: 'bold' },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    left: 20,
    backgroundColor: '#D4AF37',
    padding: 15,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  fabText: { fontWeight: 'bold', color: '#000', marginLeft: 10, fontSize: 16 },
  smallBtn: { padding: 10, backgroundColor: '#333', borderRadius: 8 },
});