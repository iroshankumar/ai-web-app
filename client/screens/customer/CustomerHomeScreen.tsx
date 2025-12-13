import React from "react";
import { View, StyleSheet, ScrollView, FlatList, Pressable, Text, RefreshControl } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "@/hooks/useTheme";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import ProductCard from "@/components/ProductCard";
import CategoryCard from "@/components/CategoryCard";

export default function CustomerHomeScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const { data: products = [], isLoading: productsLoading, refetch } = useQuery<any[]>({
    queryKey: ["/api/products"],
  });

  const { data: categories = [] } = useQuery<any[]>({
    queryKey: ["/api/categories"],
  });

  const featuredProducts = products.slice(0, 6);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.logoContainer, { backgroundColor: Colors.light.secondary }]}>
            <Feather name="zap" size={20} color="#FFFFFF" />
          </View>
          <View>
            <ThemedText style={styles.headerTitle}>Quickit</ThemedText>
            <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
              Quick commerce
            </Text>
          </View>
        </View>
        <Pressable 
          style={[styles.notificationButton, { backgroundColor: theme.backgroundDefault }]}
          onPress={() => {}}
        >
          <Feather name="bell" size={20} color={theme.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: tabBarHeight + Spacing["4xl"] },
        ]}
        refreshControl={
          <RefreshControl refreshing={productsLoading} onRefresh={refetch} />
        }
        showsVerticalScrollIndicator={false}
      >
        <Pressable 
          style={[styles.searchBar, { backgroundColor: theme.backgroundDefault }]}
          onPress={() => navigation.navigate("CustomerSearch")}
        >
          <Feather name="search" size={20} color={theme.textSecondary} />
          <Text style={[styles.searchPlaceholder, { color: theme.textSecondary }]}>
            Search products...
          </Text>
        </Pressable>

        {categories.length > 0 ? (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Categories</ThemedText>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesContainer}
            >
              {categories.map((category: any) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onPress={() => navigation.navigate("CategoryProducts", { categoryId: category.id, categoryName: category.name })}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Featured Products</ThemedText>
            <Pressable onPress={() => navigation.navigate("CustomerSearch")}>
              <Text style={[styles.seeAll, { color: Colors.light.primary }]}>See All</Text>
            </Pressable>
          </View>
          
          {featuredProducts.length > 0 ? (
            <View style={styles.productsGrid}>
              {featuredProducts.map((product: any) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPress={() => navigation.navigate("ProductDetail", { productId: product.id })}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Feather name="package" size={48} color={theme.textSecondary} />
              <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
                No products available yet
              </ThemedText>
            </View>
          )}
        </View>
      </ScrollView>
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
    paddingBottom: Spacing.md,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    ...Typography.h4,
  },
  headerSubtitle: {
    ...Typography.caption,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  searchPlaceholder: {
    ...Typography.body,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
    marginBottom: Spacing.md,
  },
  seeAll: {
    ...Typography.small,
    fontWeight: "600",
  },
  categoriesContainer: {
    gap: Spacing.md,
  },
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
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
