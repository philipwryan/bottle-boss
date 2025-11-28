import { Tabs } from 'expo-router';
import { Martini, Package, ScanLine, ShoppingCart } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Hides the top header
        tabBarStyle: {
          backgroundColor: '#1E1E1E', // Dark Grey Bar
          borderTopColor: '#333',
          height: 88, // Taller bar for modern feel
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#D4AF37', // Whiskey Gold when active
        tabBarInactiveTintColor: '#666', // Grey when inactive
        tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: 5,
          fontWeight: '600',
        },
      }}>
      
      <Tabs.Screen
        name="index"
        options={{
          title: 'My Bar',
          tabBarIcon: ({ color }) => <Package size={24} color={color} />,
        }}
      />
      
      <Tabs.Screen
        name="recipes"
        options={{
          title: 'Recipes',
          tabBarIcon: ({ color }) => <Martini size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan',
          tabBarIcon: ({ color }) => <ScanLine size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="shop"
        options={{
          title: 'Shop',
          tabBarIcon: ({ color }) => <ShoppingCart size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}