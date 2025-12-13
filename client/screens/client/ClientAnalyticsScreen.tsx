import React from "react";
import { View, StyleSheet, ScrollView, Text, RefreshControl } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
}

function MetricCard({ title, value, icon, color }: MetricCardProps) {
  const { theme } = useTheme();
  
  return (
    <View style={[styles.metricCard, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.metricIcon, { backgroundColor: color + "20" }]}>
        <Feather name={icon as any} size={24} color={color} />
      </View>
      <ThemedText style={styles.metricValue}>{value}</ThemedText>
      <Text style={[styles.metricTitle, { color: theme.textSecondary }]}>{title}</Text>
    </View>
  );
}

export default function ClientAnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user } = useAuth();

  const { data: analytics, isLoading, refetch } = useQuery<any>({
    queryKey: ["/api/analytics/seller", user?.id],
    enabled: !!user?.id,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.xl, paddingBottom: tabBarHeight + Spacing.xl },
        ]}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        showsVerticalScrollIndicator={false}
      >
        <ThemedText style={styles.headerTitle}>Analytics</ThemedText>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Your store performance
        </Text>

        <View style={styles.metricsGrid}>
          <MetricCard
            title="Total Sales"
            value={formatCurrency(analytics?.totalSales || 0)}
            icon="dollar-sign"
            color={Colors.light.success}
          />
          <MetricCard
            title="Orders"
            value={analytics?.totalOrders || 0}
            icon="shopping-bag"
            color={Colors.light.primary}
          />
          <MetricCard
            title="Products"
            value={analytics?.totalProducts || 0}
            icon="box"
            color={Colors.light.secondary}
          />
          <MetricCard
            title="Views"
            value={analytics?.totalViews || 0}
            icon="eye"
            color={Colors.light.warning}
          />
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Order Status</ThemedText>
          <View style={[styles.statusCard, { backgroundColor: theme.backgroundDefault }]}>
            {Object.entries(analytics?.ordersByStatus || {}).map(([status, count]) => (
              <View key={status} style={styles.statusRow}>
                <View style={styles.statusLeft}>
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor(status) }]} />
                  <Text style={[styles.statusLabel, { color: theme.text }]}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Text>
                </View>
                <ThemedText style={styles.statusCount}>{count as number}</ThemedText>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case "pending": return Colors.light.warning;
    case "confirmed": return Colors.light.secondary;
    case "processing": return Colors.light.primary;
    case "shipped": return Colors.light.success;
    case "delivered": return Colors.light.success;
    case "cancelled": return Colors.light.error;
    default: return Colors.light.textSecondary;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.xl,
  },
  headerTitle: {
    ...Typography.h2,
  },
  headerSubtitle: {
    ...Typography.body,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  metricCard: {
    width: "48%",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  metricValue: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
  },
  metricTitle: {
    ...Typography.small,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h4,
    marginBottom: Spacing.md,
  },
  statusCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusLabel: {
    ...Typography.body,
  },
  statusCount: {
    ...Typography.body,
    fontWeight: "600",
  },
});
