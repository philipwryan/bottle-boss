import { CameraView, useCameraPermissions } from 'expo-camera';
import { Check, RefreshCw } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Button, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { identifyBottles } from '../../src/lib/gemini';
import { supabase } from '../../src/lib/supabase';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [detectedBottles, setDetectedBottles] = useState<any[]>([]);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.text}>We need camera access to find bottles.</Text>
        <Button onPress={requestPermission} title="Grant Permission" color="#D4AF37" />
      </View>
    );
  }

  async function takePicture() {
    if (!cameraRef.current) return;
    const photoData = await cameraRef.current.takePictureAsync({
      base64: true,
      quality: 0.5,
    });
    setPhoto(photoData);
    analyzeImage(photoData?.base64);
  }

  async function analyzeImage(base64: string | undefined) {
    if (!base64) return;
    setAnalyzing(true);

    const data = await identifyBottles(base64);
    setAnalyzing(false);
    
    if (data && data.bottles) {
        setDetectedBottles(data.bottles);
    } else {
        Alert.alert("No Bottles Found", "Try better lighting or a clearer angle.");
        setPhoto(null);
    }
  }

  async function saveBottle(bottle: any) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: ingData, error: ingError } = await supabase
        .from('ingredients')
        .insert({ name: bottle.name, category: bottle.category })
        .select()
        .single();

    let ingredientId = ingData?.id;

    if (ingError) {
        const { data: existing } = await supabase
            .from('ingredients')
            .select('id')
            .eq('name', bottle.name)
            .single();
        ingredientId = existing?.id;
    }

    if (ingredientId) {
        await supabase.from('inventory').insert({
            user_id: user.id,
            ingredient_id: ingredientId,
            volume_level: 100
        });
        Alert.alert("Saved!", `${bottle.name} added.`);
        setDetectedBottles(prev => prev.filter(b => b.name !== bottle.name));
    }
  }

  function reset() {
    setPhoto(null);
    setDetectedBottles([]);
  }

  // --- CAMERA VIEW ---
  if (!photo) {
    return (
      <View style={styles.container}>
        {/* 1. The Camera Layer */}
        <CameraView style={StyleSheet.absoluteFill} ref={cameraRef} facing="back" />
        
        {/* 2. The UI Overlay Layer (Sitting ON TOP, not inside) */}
        <View style={styles.overlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.hint}>Center bottle in frame</Text>
            <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
                <View style={styles.captureBtnInner} />
            </TouchableOpacity>
        </View>
      </View>
    );
  }

  // --- RESULTS VIEW ---
  return (
    <View style={styles.container}>
        <Image source={{ uri: photo.uri }} style={styles.previewImage} />
        
        <View style={styles.resultsOverlay}>
            <View style={styles.headerRow}>
                <Text style={styles.title}>
                    {analyzing ? "Analyzing..." : "Detected Bottles"}
                </Text>
                {!analyzing && (
                    <TouchableOpacity onPress={reset}>
                        <RefreshCw color="#D4AF37" size={24} />
                    </TouchableOpacity>
                )}
            </View>

            {analyzing ? (
                <ActivityIndicator size="large" color="#D4AF37" style={{marginTop: 20}} />
            ) : (
                <ScrollView style={styles.list}>
                    {detectedBottles.map((bottle, index) => (
                        <View key={index} style={styles.bottleItem}>
                            <View style={{flex: 1}}>
                                <Text style={styles.bottleName}>{bottle.name}</Text>
                                <Text style={styles.bottleCat}>{bottle.category}</Text>
                            </View>
                            <TouchableOpacity style={styles.addBtn} onPress={() => saveBottle(bottle)}>
                                <Check color="#000" size={20} />
                                <Text style={styles.addBtnText}>Add</Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                </ScrollView>
            )}
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  text: { color: '#fff', marginBottom: 20 },
  
  // Camera UI
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 50 },
  scanFrame: { 
    position: 'absolute', top: '20%', width: 250, height: 250, 
    borderWidth: 2, borderColor: '#D4AF37', borderRadius: 20, opacity: 0.5 
  },
  hint: { color: '#fff', marginBottom: 30, fontSize: 16, fontWeight: '600', backgroundColor:'rgba(0,0,0,0.5)', padding: 8, borderRadius: 5 },
  captureBtn: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  captureBtnInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff' },

  // Results UI
  previewImage: { height: '40%', width: '100%', opacity: 0.6 },
  resultsOverlay: { 
    flex: 1, backgroundColor: '#121212', marginTop: -20, 
    borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#D4AF37' },
  list: { marginTop: 10 },
  bottleItem: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1E1E1E', padding: 15, borderRadius: 10, marginBottom: 10,
    borderWidth: 1, borderColor: '#333'
  },
  bottleName: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  bottleCat: { color: '#888', fontSize: 12 },
  addBtn: { 
    backgroundColor: '#D4AF37', flexDirection: 'row', alignItems: 'center', 
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20 
  },
  addBtnText: { color: '#000', fontWeight: 'bold', marginLeft: 5 }
});