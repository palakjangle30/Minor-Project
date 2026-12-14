import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import { Pressable, StyleSheet, View } from "react-native";

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: "100%" }} />

      <TabList asChild>
        <View style={styles.hiddenTabs}>
          <TabTrigger name="home" href="/" asChild>
            <Pressable />
          </TabTrigger>

          <TabTrigger name="explore" href="/explore" asChild>
            <Pressable />
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  hiddenTabs: {
    display: "none",
  },
});
