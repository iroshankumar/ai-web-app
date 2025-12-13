import React from "react";
import { View, StyleSheet, FlatList, Pressable, Text, RefreshControl } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import SellerProductCard from "@/components/SellerProductCard";

export default function ClientProductsScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<any>();

  const { data: products = [], isLoading, refetch } = useQuery<any[]>({
    queryKey: ["/api/products", `?sellerId=${user?.id}`],
    enabled: !!user?.id,
  });

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <View>
          <ThemedText style={styles.headerTitle}>My Products</ThemedText>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            {products.length} products
          </Text>
        </View>
        <Pressable
          style={[styles.addButton, { backgroundColor: Colors.light.primary }]}
          onPress={() => navigation.navigate("AddProduct")}
        >
          <Feather name="plus" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      {products.length > 0 ? (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: tabBarHeight + Spacing.xl },
          ]}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} />
          }
          renderItem={({ item }) => (
            <SellerProductCard
              product={item}
              onPress={() => navigation.navigate("EditProduct", { productId: item.id })}
            />
          )}
        />
      ) : (
        <View style={styles.emptyState}>
          <Feather name="box" size={64} color={theme.textSecondary} />
          <ThemedText style={[styles.emptyTitle, { color: theme.textSecondary }]}>
            No products yet
          </ThemedText>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Start adding products to your store
          </Text>
          <Pressable
            style={[styles.addProductButton, { backgroundColor: Colors.light.primary }]}
            onPress={() => navigation.navigate("AddProduct")}
          >
            <Feather name="plus" size={20} color="#FFFFFF" />
            <Text style={styles.addProductButtonText}>Add Product</Text>
          </Pressable>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  headerTitle: {
    ...Typography.h2,
  },
  headerSubtitle: {
    ...Typography.small,
    marginTop: Spacing.xs,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: Spacing.xl,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  emptyTitle: {
    ...Typography.h4,
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    ...Typography.body,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  addProductButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing["2xl"],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
  },
  addProductButtonText: {
    color: "#FFFFFF",
    ...Typography.body,
    fontWeight: "600",
  },
});
