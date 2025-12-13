import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable, Text, Image, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest } from "@/lib/query-client";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  stock: number;
  category?: { id: string; name: string };
  seller?: { id: string; name: string; storeName?: string };
  reviews?: Review[];
}

interface Review {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user?: { name: string };
}

type ProductDetailRouteProp = RouteProp<RootStackParamList, "ProductDetail">;

export default function ProductDetailScreen() {
  const route = useRoute<ProductDetailRouteProp>();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);

  const { productId } = route.params;

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["/api/products", productId],
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/cart", { productId, quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      navigation.navigate("Cart");
    },
  });

  const avgRating = product?.reviews?.length
    ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
    : 0;

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </ThemedView>
    );
  }

  if (!product) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.errorContainer}>
          <ThemedText>Product not found</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.imageContainer, { backgroundColor: theme.backgroundDefault }]}>
          {product.imageUrl ? (
            <Image source={{ uri: product.imageUrl }} style={styles.productImage} resizeMode="cover" />
          ) : (
            <Feather name="package" size={80} color={theme.textSecondary} />
          )}
        </View>

        <View style={styles.content}>
          {product.category ? (
            <Text style={[styles.category, { color: Colors.light.primary }]}>
              {product.category.name}
            </Text>
          ) : null}

          <ThemedText style={styles.name}>{product.name}</ThemedText>

          {avgRating > 0 ? (
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Feather
                  key={star}
                  name="star"
                  size={16}
                  color={star <= avgRating ? Colors.light.starActive : theme.border}
                  style={{ marginRight: 2 }}
                />
              ))}
              <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
                ({product.reviews?.length || 0} reviews)
              </Text>
            </View>
          ) : null}

          <Text style={[styles.price, { color: Colors.light.primary }]}>
            ${product.price.toFixed(2)}
          </Text>

          {product.description ? (
            <View style={styles.section}>
              <ThemedText style={styles.sectionTitle}>Description</ThemedText>
              <Text style={[styles.description, { color: theme.textSecondary }]}>
                {product.description}
              </Text>
            </View>
          ) : null}

          {product.seller ? (
            <View style={[styles.sellerCard, { backgroundColor: theme.backgroundDefault }]}>
              <View style={[styles.sellerIcon, { backgroundColor: Colors.light.secondary }]}>
                <Feather name="shopping-bag" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.sellerInfo}>
                <ThemedText style={styles.sellerName}>
                  {product.seller.storeName || product.seller.name}
                </ThemedText>
                <Text style={[styles.sellerLabel, { color: theme.textSecondary }]}>Seller</Text>
              </View>
            </View>
          ) : null}

          <View style={styles.stockRow}>
            <Feather
              name={product.stock > 0 ? "check-circle" : "x-circle"}
              size={16}
              color={product.stock > 0 ? Colors.light.success : Colors.light.error}
            />
            <Text
              style={[
                styles.stockText,
                { color: product.stock > 0 ? Colors.light.success : Colors.light.error },
              ]}
            >
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg, backgroundColor: theme.backgroundRoot }]}>
        <View style={styles.quantityContainer}>
          <Pressable
            style={[styles.quantityButton, { backgroundColor: theme.backgroundDefault }]}
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Feather name="minus" size={20} color={theme.text} />
          </Pressable>
          <ThemedText style={styles.quantityText}>{quantity}</ThemedText>
          <Pressable
            style={[styles.quantityButton, { backgroundColor: theme.backgroundDefault }]}
            onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
          >
            <Feather name="plus" size={20} color={theme.text} />
          </Pressable>
        </View>
        <Pressable
          style={[
            styles.addToCartButton,
            {
              backgroundColor: product.stock > 0 ? Colors.light.primary : theme.backgroundSecondary,
            },
          ]}
          onPress={() => addToCartMutation.mutate()}
          disabled={product.stock === 0 || addToCartMutation.isPending}
        >
          {addToCartMutation.isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Feather name="shopping-cart" size={20} color="#FFFFFF" />
              <Text style={styles.addToCartText}>Add to Cart</Text>
            </>
          )}
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: 120,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  content: {
    padding: Spacing.xl,
  },
  category: {
    ...Typography.small,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    textTransform: "uppercase",
  },
  name: {
    ...Typography.h2,
    marginBottom: Spacing.sm,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  ratingText: {
    ...Typography.small,
    marginLeft: Spacing.sm,
  },
  price: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h4,
    marginBottom: Spacing.sm,
  },
  description: {
    ...Typography.body,
    lineHeight: 24,
  },
  sellerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.lg,
  },
  sellerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    ...Typography.body,
    fontWeight: "600",
  },
  sellerLabel: {
    ...Typography.caption,
  },
  stockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  stockText: {
    ...Typography.small,
    fontWeight: "500",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: Spacing.lg,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    ...Typography.h4,
    minWidth: 30,
    textAlign: "center",
  },
  addToCartButton: {
    flex: 1,
    flexDirection: "row",
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
  },
  addToCartText: {
    color: "#FFFFFF",
    ...Typography.body,
    fontWeight: "700",
  },
});
