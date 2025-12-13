import React from "react";
import { View, StyleSheet, ScrollView, Text, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    name: string;
    imageUrl?: string;
  };
}

interface Order {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
  address?: {
    label: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pinCode: string;
  };
  user?: {
    name: string;
    email: string;
  };
}

type OrderDetailRouteProp = RouteProp<RootStackParamList, "OrderDetail">;

const statusColors: Record<string, string> = {
  pending: Colors.light.warning,
  confirmed: Colors.light.secondary,
  processing: Colors.light.secondary,
  shipped: Colors.light.primary,
  delivered: Colors.light.success,
  cancelled: Colors.light.error,
};

const statusIcons: Record<string, string> = {
  pending: "clock",
  confirmed: "check",
  processing: "package",
  shipped: "truck",
  delivered: "check-circle",
  cancelled: "x-circle",
};

export default function OrderDetailScreen() {
  const route = useRoute<OrderDetailRouteProp>();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const { orderId } = route.params;

  const { data: order, isLoading } = useQuery<Order>({
    queryKey: ["/api/orders", orderId],
  });

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </ThemedView>
    );
  }

  if (!order) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.errorContainer}>
          <ThemedText>Order not found</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const statusColor = statusColors[order.status] || Colors.light.textSecondary;
  const statusIcon = statusIcons[order.status] || "help-circle";

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + Spacing.xl }]}
      >
        <View style={[styles.statusCard, { backgroundColor: statusColor }]}>
          <Feather name={statusIcon as any} size={32} color="#FFFFFF" />
          <Text style={styles.statusText}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</Text>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Order Information</ThemedText>
          <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Order ID</Text>
              <ThemedText style={styles.infoValue}>#{order.id.slice(0, 8)}</ThemedText>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Date</Text>
              <ThemedText style={styles.infoValue}>
                {new Date(order.createdAt).toLocaleDateString()}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Total</Text>
              <Text style={[styles.totalValue, { color: Colors.light.primary }]}>
                ${order.total.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {order.user ? (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Customer</ThemedText>
            <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Name</Text>
                <ThemedText style={styles.infoValue}>{order.user.name}</ThemedText>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Email</Text>
                <ThemedText style={styles.infoValue}>{order.user.email}</ThemedText>
              </View>
            </View>
          </View>
        ) : null}

        {order.address ? (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Delivery Address</ThemedText>
            <View style={[styles.addressCard, { backgroundColor: theme.backgroundDefault }]}>
              <Feather name="map-pin" size={20} color={Colors.light.primary} style={styles.addressIcon} />
              <View style={styles.addressContent}>
                <ThemedText style={styles.addressLabel}>{order.address.label}</ThemedText>
                <Text style={[styles.addressText, { color: theme.textSecondary }]}>
                  {order.address.addressLine1}
                  {order.address.addressLine2 ? `, ${order.address.addressLine2}` : ""}
                </Text>
                <Text style={[styles.addressText, { color: theme.textSecondary }]}>
                  {order.address.city}, {order.address.state} {order.address.pinCode}
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Items ({order.items.length})</ThemedText>
          {order.items.map((item) => (
            <View key={item.id} style={[styles.itemCard, { backgroundColor: theme.backgroundDefault }]}>
              <View style={[styles.itemImage, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="package" size={24} color={theme.textSecondary} />
              </View>
              <View style={styles.itemDetails}>
                <ThemedText style={styles.itemName} numberOfLines={2}>
                  {item.product.name}
                </ThemedText>
                <Text style={[styles.itemQuantity, { color: theme.textSecondary }]}>
                  Qty: {item.quantity}
                </Text>
              </View>
              <Text style={[styles.itemPrice, { color: Colors.light.primary }]}>
                ${(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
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
    padding: Spacing.lg,
  },
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  statusText: {
    color: "#FFFFFF",
    ...Typography.h3,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h4,
    marginBottom: Spacing.md,
  },
  infoCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  infoLabel: {
    ...Typography.body,
  },
  infoValue: {
    ...Typography.body,
    fontWeight: "600",
  },
  totalValue: {
    ...Typography.h4,
  },
  addressCard: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
  },
  addressIcon: {
    marginRight: Spacing.md,
    marginTop: 2,
  },
  addressContent: {
    flex: 1,
  },
  addressLabel: {
    ...Typography.body,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  addressText: {
    ...Typography.small,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.sm,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    ...Typography.body,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  itemQuantity: {
    ...Typography.small,
  },
  itemPrice: {
    ...Typography.price,
  },
});
