import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

interface SellerProductCardProps {
  product: {
    id: string;
    name: string;
    price: string | number;
    stock: number;
    views: number;
    isActive: boolean;
  };
  onPress: () => void;
}

export default function SellerProductCard({ product, onPress }: SellerProductCardProps) {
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
          backgroundColor: theme.backgroundDefault,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
      onPress={onPress}
    >
      <View style={[styles.imageContainer, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="image" size={24} color={theme.textSecondary} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.name} numberOfLines={1}>
            {product.name}
          </ThemedText>
          <View style={[
            styles.statusBadge, 
            { backgroundColor: product.isActive ? Colors.light.success + "20" : Colors.light.error + "20" }
          ]}>
            <Text style={[
              styles.statusText, 
              { color: product.isActive ? Colors.light.success : Colors.light.error }
            ]}>
              {product.isActive ? "Active" : "Inactive"}
            </Text>
          </View>
        </View>

        <Text style={[styles.price, { color: Colors.light.primary }]}>
          {formatPrice(product.price)}
        </Text>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Feather name="package" size={14} color={theme.textSecondary} />
            <Text style={[styles.statText, { color: theme.textSecondary }]}>
              {product.stock} in stock
            </Text>
          </View>
          <View style={styles.stat}>
            <Feather name="eye" size={14} color={theme.textSecondary} />
            <Text style={[styles.statText, { color: theme.textSecondary }]}>
              {product.views} views
            </Text>
          </View>
        </View>
      </View>

      <Feather name="chevron-right" size={20} color={theme.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  imageContainer: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    marginLeft: Spacing.md,
    marginRight: Spacing.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  name: {
    ...Typography.body,
    fontWeight: "600",
    flex: 1,
    marginRight: Spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    ...Typography.caption,
    fontWeight: "600",
  },
  price: {
    ...Typography.small,
    fontWeight: "700",
    marginBottom: Spacing.xs,
  },
  stats: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  statText: {
    ...Typography.caption,
  },
});
