import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Button, FlatList, StyleSheet, Text, View } from 'react-native';
import RecipeCard from '../../src/components/RecipeCard';
import { supabase } from '../../src/lib/supabase';

export default function RecipesScreen() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      setErrorMsg(null);
      setLoading(true);
      forceLoad();
    }, [])
  );

  async function forceLoad() {
    console.log("🍹 RECIPES: Starting Independent Load...");

    // 1. Try to get existing session
    const { data: { session } } = await supabase.auth.getSession();
    let currentUser = session?.user;

    // 2. If no session, FORCE LOGIN right here
    if (!currentUser) {
        console.log("🍹 RECIPES: No session. Logging in directly...");
        const { data: signInData, error } = await supabase.auth.signInWithPassword({
            email: 'demo@bottleboss.com',
            password: 'password123',
        });

        if (error) {
            console.error("❌ RECIPES LOGIN FAILED:", error.message);
            setErrorMsg(error.message); // Show error to user (e.g. "Too many requests")
            setLoading(false);
            return;
        }
        currentUser = signInData.user;
    }

    // 3. If we still don't have a user, fail
    if (!currentUser) {
        setErrorMsg("Could not log in.");
        setLoading(false);
        return;
    }

    console.log("✅ RECIPES: User Secured:", currentUser.id);
    calculateMatches(currentUser);
  }

  async function calculateMatches(currentUser: any) {
    // 4. Get My Inventory IDs
    const { data: myInv, error: invError } = await supabase
      .from('inventory')
      .select('ingredient_id')
      .eq('user_id', currentUser.id);

    if (invError) {
        console.error("❌ Inventory Error:", invError.message);
        setLoading(false);
        return;
    }
    
    const myIngredientIds = new Set(myInv?.map(i => i.ingredient_id));

    // 5. Get All Recipes
    const { data: allRecipes, error: recipeError } = await supabase
      .from('recipes')
      .select('*, recipe_ingredients(ingredient_id, ingredients(name))');

    if (recipeError) {
        console.error("❌ Recipe Error:", recipeError.message);
        setLoading(false);
        return;
    }

    if (!allRecipes || allRecipes.length === 0) {
        setRecipes([]); 
        setLoading(false);
        return;
    }

    // 6. Match Logic
    const processedRecipes = allRecipes.map(recipe => {
      let missing = 0;
      const ingredientNames: string[] = [];

      recipe.recipe_ingredients?.forEach((ri: any) => {
        const name = ri.ingredients?.name || "Unknown";
        ingredientNames.push(name);
        
        if (!myIngredientIds.has(ri.ingredient_id)) {
          missing++;
        }
      });

      return {
        ...recipe,
        missingCount: missing,
        ingredientList: ingredientNames
      };
    });

    // 7. Sort
    processedRecipes.sort((a, b) => a.missingCount - b.missingCount);

    setRecipes(processedRecipes);
    setLoading(false);
  }

  // --- VIEWS ---

  if (loading) {
    return (
        <View style={styles.center}>
            <ActivityIndicator size="large" color="#D4AF37" />
            <Text style={styles.subtext}>Mixing logic...</Text>
        </View>
    );
  }

  if (errorMsg) {
      return (
        <View style={styles.center}>
            <Text style={styles.subtext}>Access Issue</Text>
            <Text style={{color:'#666', margin: 10, textAlign:'center'}}>{errorMsg}</Text>
            <Button title="Try Again" onPress={forceLoad} color="#D4AF37" />
        </View>
      );
  }

  if (recipes.length === 0) {
    return (
        <View style={styles.center}>
            <Text style={styles.subtext}>No Recipes Found.</Text>
            <Text style={{color:'#666', marginTop: 10, textAlign:'center', padding:20}}>
                The database looks empty.{'\n'}Did you run the Recipe SQL Script?
            </Text>
            <Button title="Retry" onPress={forceLoad} color="#D4AF37" />
        </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cocktail Menu</Text>
      <FlatList
        data={recipes}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
            <RecipeCard 
                name={item.name}
                missingCount={item.missingCount}
                ingredients={item.ingredientList}
                onPress={() => Alert.alert(item.name, item.instructions)}
            />
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 20, paddingTop: 60 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#D4AF37', marginBottom: 20 },
  subtext: { color: '#888', marginTop: 10, fontSize: 16 },
});