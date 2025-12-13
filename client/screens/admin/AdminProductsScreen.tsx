import React from "react";
import { View, StyleSheet, FlatList, Text, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

export default function AdminProductsScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const { data: products = [], isLoading, refetch } = useQuery<any[]>({
    queryKey: ["/api/products"],
  });

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        renderItem={({ item }) => (
          <View style={[styles.productCard, { backgroundColor: theme.backgroundDefault }]}>
            <View style={[styles.productImage, { backgroundColor: theme.backgroundSecondary }]}>
              <Feather name="image" size={24} color={theme.textSecondary} />
            </View>
            <View style={styles.productInfo}>
              <ThemedText style={styles.productName} numberOfLines={1}>
                {item.name}
              </ThemedText>
              <Text style={[styles.productPrice, { color: Colors.light.primary }]}>
                {formatPrice(item.price)}
              </Text>
              <Text style={[styles.productStock, { color: theme.textSecondary }]}>
                Stock: {item.stock}
              </Text>
            </View>
            <View style={[
              styles.statusBadge, 
              { backgroundColor: item.isActive ? Colors.light.success + "20" : Colors.light.error + "20" }
            ]}>
              <Text style={[
                styles.statusText, 
                { color: item.isActive ? Colors.light.success : Colors.light.error }
              ]}>
                {item.isActive ? "Active" : "Inactive"}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Feather name="box" size={48} color={theme.textSecondary} />
            <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
              No products found
            </ThemedText>
          </View>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.xl,
  },
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  productName: {
    ...Typography.body,
    fontWeight: "600",
  },
  productPrice: {
    ...Typography.small,
    fontWeight: "700",
    marginTop: 2,
  },
  productStock: {
    ...Typography.caption,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    ...Typography.caption,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["4xl"],
  },
  emptyText: {
    ...Typography.body,
    marginTop: Spacing.md,
  },
});
