import React from "react";
import { View, StyleSheet, FlatList, Pressable, Text, Image, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest } from "@/lib/query-client";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
    sellerName?: string;
  };
}

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: cartItems = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      await apiRequest("PUT", `/api/cart/${id}`, { quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/cart/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
  });

  const total = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={[styles.cartItem, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.itemImage, { backgroundColor: theme.backgroundSecondary }]}>
        {item.product.imageUrl ? (
          <Image source={{ uri: item.product.imageUrl }} style={styles.productImage} />
        ) : (
          <Feather name="package" size={32} color={theme.textSecondary} />
        )}
      </View>
      <View style={styles.itemDetails}>
        <ThemedText style={styles.itemName} numberOfLines={2}>
          {item.product.name}
        </ThemedText>
        <Text style={[styles.itemPrice, { color: Colors.light.primary }]}>
          ${item.product.price.toFixed(2)}
        </Text>
        <View style={styles.quantityContainer}>
          <Pressable
            style={[styles.quantityButton, { backgroundColor: theme.backgroundSecondary }]}
            onPress={() => {
              if (item.quantity > 1) {
                updateQuantityMutation.mutate({ id: item.id, quantity: item.quantity - 1 });
              }
            }}
          >
            <Feather name="minus" size={16} color={theme.text} />
          </Pressable>
          <ThemedText style={styles.quantityText}>{item.quantity}</ThemedText>
          <Pressable
            style={[styles.quantityButton, { backgroundColor: theme.backgroundSecondary }]}
            onPress={() => updateQuantityMutation.mutate({ id: item.id, quantity: item.quantity + 1 })}
          >
            <Feather name="plus" size={16} color={theme.text} />
          </Pressable>
        </View>
      </View>
      <Pressable
        style={styles.removeButton}
        onPress={() => removeItemMutation.mutate(item.id)}
      >
        <Feather name="trash-2" size={20} color={Colors.light.error} />
      </Pressable>
    </View>
  );

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="shopping-cart" size={48} color={theme.textSecondary} />
          </View>
          <ThemedText style={styles.emptyTitle}>Your cart is empty</ThemedText>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            Browse products and add them to your cart
          </Text>
          <Pressable
            style={[styles.browseButton, { backgroundColor: Colors.light.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.browseButtonText}>Browse Products</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
          <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg, backgroundColor: theme.backgroundRoot }]}>
            <View style={styles.totalRow}>
              <ThemedText style={styles.totalLabel}>Total</ThemedText>
              <Text style={[styles.totalAmount, { color: Colors.light.primary }]}>
                ${total.toFixed(2)}
              </Text>
            </View>
            <Pressable
              style={[styles.checkoutButton, { backgroundColor: Colors.light.primary }]}
              onPress={() => navigation.navigate("Checkout")}
            >
              <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
              <Feather name="arrow-right" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </>
      )}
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
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  browseButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
  },
  browseButtonText: {
    color: "#FFFFFF",
    ...Typography.body,
    fontWeight: "600",
  },
  listContent: {
    padding: Spacing.lg,
  },
  cartItem: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.lg,
  },
  productImage: {
    width: "100%",
    height: "100%",
    borderRadius: BorderRadius.xs,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    ...Typography.body,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  itemPrice: {
    ...Typography.price,
    marginBottom: Spacing.sm,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    ...Typography.body,
    fontWeight: "600",
    minWidth: 30,
    textAlign: "center",
  },
  removeButton: {
    padding: Spacing.sm,
  },
  separator: {
    height: Spacing.sm,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  totalLabel: {
    ...Typography.h3,
  },
  totalAmount: {
    ...Typography.h2,
  },
  checkoutButton: {
    flexDirection: "row",
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
  },
  checkoutButtonText: {
    color: "#FFFFFF",
    ...Typography.body,
    fontWeight: "700",
  },
});
