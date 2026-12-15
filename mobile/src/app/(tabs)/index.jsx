
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>APL</Text>
        <Text style={styles.title}>All Pakistan Lawyers</Text>
        <Text style={styles.subtitle}>
          Your Professional Legal Network
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.welcome}>Welcome Back</Text>
        <Text style={styles.description}>
          Manage your legal practice and client enquiries
          from one place.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#101F32",
    padding: 25,
    paddingTop: 40,
  },
  logo: {
    color: "#C6A56A",
    fontSize: 28,
    fontWeight: "bold",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 12,
  },
  subtitle: {
    color: "#CBD5E1",
    fontSize: 13,
    marginTop: 5,
  },
  content: {
    padding: 24,
    marginTop: 20,
  },
  welcome: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#101F32",
  },
  description: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
    lineHeight: 22,
  },
});
