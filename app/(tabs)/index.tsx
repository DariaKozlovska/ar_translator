import { StyleSheet, View } from 'react-native';
import ObjectScanner from '@/components/ObjectScanner';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <ObjectScanner />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});