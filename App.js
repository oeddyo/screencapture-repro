import { useEffect, useState } from "react";
import { StyleSheet, Text, View, Button, ScrollView } from "react-native";
import * as MediaLibrary from "expo-media-library";
import { addScreenshotListener } from "expo-screen-capture";

export default function App() {
  const [log, setLog] = useState([]);

  const addLog = (msg) =>
    setLog((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  // Register a screenshot listener so expo-screen-capture's manifest is active
  useEffect(() => {
    const sub = addScreenshotListener(() => {
      addLog("Screenshot detected");
    });
    addLog("Screenshot listener registered");
    return () => sub.remove();
  }, []);

  const checkPermission = async () => {
    addLog("Checking permission...");
    const result = await MediaLibrary.getPermissionsAsync(false, [
      "photo",
      "video",
    ]);
    addLog(
      `Permission: status=${result.status}, access=${result.accessPrivileges}, canAskAgain=${result.canAskAgain}`
    );
  };

  const requestPermission = async () => {
    addLog("Requesting permission...");
    const result = await MediaLibrary.requestPermissionsAsync(false, [
      "photo",
      "video",
    ]);
    addLog(
      `Permission: status=${result.status}, access=${result.accessPrivileges}`
    );
  };

  const loadPhotos = async () => {
    addLog("Loading photos...");
    try {
      const { assets, totalCount } = await MediaLibrary.getAssetsAsync({
        first: 20,
        mediaType: ["photo"],
        sortBy: ["creationTime"],
      });
      addLog(`Loaded ${assets.length} photos (total: ${totalCount})`);
    } catch (e) {
      addLog(`ERROR: ${e.message}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>expo-screen-capture manifest merge repro</Text>
      <Text style={styles.subtitle}>
        On Android 14+ (API 34+), READ_MEDIA_IMAGES is capped at
        maxSdkVersion=33 by expo-screen-capture, breaking photo access.
      </Text>

      <View style={styles.buttons}>
        <Button title="1. Check Permission" onPress={checkPermission} />
        <Button title="2. Request Permission" onPress={requestPermission} />
        <Button title="3. Load Photos" onPress={loadPhotos} />
      </View>

      <ScrollView style={styles.log}>
        {log.map((entry, i) => (
          <Text key={i} style={styles.logEntry}>
            {entry}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  subtitle: { fontSize: 13, color: "#666", marginBottom: 16 },
  buttons: { gap: 8, marginBottom: 16 },
  log: { flex: 1, backgroundColor: "#f5f5f5", borderRadius: 8, padding: 12 },
  logEntry: { fontSize: 12, fontFamily: "monospace", marginBottom: 4 },
});
