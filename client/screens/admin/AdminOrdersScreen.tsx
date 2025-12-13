import React from "react";
import { View, StyleSheet, FlatList, Text, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

export default function AdminOrdersScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const { data: orders = [], isLoading, refetch } = useQuery<any[]>({
    queryKey: ["/api/orders"],
  });

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        renderItem={({ item }) => (
          <View style={[styles.orderCard, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.orderHeader}>
              <ThemedText style={styles.orderId}>
                Order #{item.id.slice(-8).toUpperCase()}
              </ThemedText>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "20" }]}>
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </Text>
              </View>
            </View>
            <View style={styles.orderDetails}>
              <Text style={[styles.orderDate, { color: theme.textSecondary }]}>
                {formatDate(item.createdAt)}
              </Text>
              <Text style={[styles.orderAmount, { color: Colors.light.primary }]}>
                {formatPrice(item.totalAmount)}
              </Text>
            </View>
            <Text style={[styles.orderAddress, { color: theme.textSecondary }]} numberOfLines={1}>
              {item.deliveryAddress}
            </Text>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Feather name="clipboard" size={48} color={theme.textSecondary} />
            <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
              No orders found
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
  orderCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  orderId: {
    ...Typography.body,
    fontWeight: "600",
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
  orderDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  orderDate: {
    ...Typography.small,
  },
  orderAmount: {
    ...Typography.body,
    fontWeight: "700",
  },
  orderAddress: {
    ...Typography.caption,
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
