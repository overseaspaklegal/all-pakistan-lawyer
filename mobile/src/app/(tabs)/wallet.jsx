import { View, Text, StyleSheet } from "react-native";

export default function WalletScreen() {
  return (
      <View style={styles.container}>
        <Text style={styles.title}>My Wallet</Text>
        <Text style={styles.subtitle}>
          Manage your personal information
        </Text>
      </View>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#172b42',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
  },
});
