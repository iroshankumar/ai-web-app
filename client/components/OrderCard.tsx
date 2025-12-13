import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

interface OrderCardProps {
  order: {
    id: string;
    status: string;
    totalAmount: string | number;
    deliveryAddress: string;
    createdAt: string;
  };
  onPress: () => void;
  showCustomer?: boolean;
}

export default function OrderCard({ order, onPress, showCustomer }: OrderCardProps) {
  const { theme } = useTheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return Colors.light.warning;
      case "confirmed": return Colors.light.secondary;
      case "processing": return Colors.light.primary;
      case "shipped": return Colors.light.success;
      case "delivered": return Colors.light.success;
      case "cancelled": return Colors.light.error;
      default: return Colors.light.textSecondary;
    }
  };

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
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
      <View style={styles.header}>
        <View style={styles.orderInfo}>
          <ThemedText style={styles.orderId}>
            Order #{order.id.slice(-8).toUpperCase()}
          </ThemedText>
          <Text style={[styles.date, { color: theme.textSecondary }]}>
            {formatDate(order.createdAt)}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) + "20" }]}>
          <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.address, { color: theme.textSecondary }]} numberOfLines={1}>
          {order.deliveryAddress}
        </Text>
        <Text style={[styles.amount, { color: Colors.light.primary }]}>
          {formatPrice(order.totalAmount)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    ...Typography.body,
    fontWeight: "600",
  },
  date: {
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
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  address: {
    ...Typography.small,
    flex: 1,
    marginRight: Spacing.md,
  },
  amount: {
    ...Typography.price,
  },
});
