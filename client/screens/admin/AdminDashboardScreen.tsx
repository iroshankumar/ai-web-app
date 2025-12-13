import React from "react";
import { View, StyleSheet, ScrollView, Text, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  const { theme } = useTheme();
  
  return (
    <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.statIcon, { backgroundColor: color + "20" }]}>
        <Feather name={icon as any} size={24} color={color} />
      </View>
      <View style={styles.statContent}>
        <ThemedText style={styles.statValue}>{value}</ThemedText>
        <Text style={[styles.statTitle, { color: theme.textSecondary }]}>{title}</Text>
      </View>
    </View>
  );
}

export default function AdminDashboardScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const { data: analytics, isLoading, refetch } = useQuery<any>({
    queryKey: ["/api/analytics/admin"],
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
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        showsVerticalScrollIndicator={false}
      >
        <ThemedText style={styles.headerTitle}>Platform Overview</ThemedText>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Monitor all platform activities
        </Text>

        <View style={styles.statsGrid}>
          <StatCard
            title="Total Users"
            value={analytics?.totalUsers || 0}
            icon="users"
            color={Colors.light.primary}
          />
          <StatCard
            title="Customers"
            value={analytics?.totalCustomers || 0}
            icon="shopping-bag"
            color={Colors.light.success}
          />
          <StatCard
            title="Sellers"
            value={analytics?.totalSellers || 0}
            icon="store"
            color={Colors.light.secondary}
          />
          <StatCard
            title="Products"
            value={analytics?.totalProducts || 0}
            icon="box"
            color={Colors.light.warning}
          />
          <StatCard
            title="Orders"
            value={analytics?.totalOrders || 0}
            icon="clipboard"
            color={Colors.light.primary}
          />
          <StatCard
            title="Revenue"
            value={formatCurrency(analytics?.totalRevenue || 0)}
            icon="dollar-sign"
            color={Colors.light.success}
          />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.xl,
  },
  headerTitle: {
    ...Typography.h2,
  },
  headerSubtitle: {
    ...Typography.body,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  statCard: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.md,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    ...Typography.h4,
  },
  statTitle: {
    ...Typography.caption,
    marginTop: 2,
  },
});
