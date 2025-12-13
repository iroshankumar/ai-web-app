import React from "react";
import { View, StyleSheet, Pressable, Text, Dimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: string | number;
    imageUrl?: string;
    stock: number;
  };
  onPress: () => void;
}

const CARD_WIDTH = (Dimensions.get("window").width - Spacing.xl * 2 - Spacing.md) / 2;

export default function ProductCard({ product, onPress }: ProductCardProps) {
  const { theme } = useTheme();

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { 
          backgroundColor: theme.backgroundRoot,
          borderColor: theme.border,
          transform: [{ scale: pressed ? 0.98 : 1 }],
          opacity: pressed ? 0.8 : 1,
        },
      ]}
      onPress={onPress}
    >
      <View style={[styles.imageContainer, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="image" size={32} color={theme.textSecondary} />
      </View>
      <View style={styles.content}>
        <ThemedText style={styles.name} numberOfLines={2}>
          {product.name}
        </ThemedText>
        <Text style={[styles.price, { color: Colors.light.primary }]}>
          {formatPrice(product.price)}
        </Text>
        {product.stock <= 5 && product.stock > 0 ? (
          <Text style={[styles.stockWarning, { color: Colors.light.warning }]}>
            Only {product.stock} left
          </Text>
        ) : product.stock === 0 ? (
          <Text style={[styles.stockWarning, { color: Colors.light.error }]}>
            Out of stock
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: Spacing.md,
  },
  name: {
    ...Typography.small,
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  price: {
    ...Typography.price,
  },
  stockWarning: {
    ...Typography.caption,
    marginTop: Spacing.xs,
  },
});
