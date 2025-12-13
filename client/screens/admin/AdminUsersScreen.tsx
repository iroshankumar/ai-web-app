import React, { useState } from "react";
import { View, StyleSheet, FlatList, Pressable, Text, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

const USER_TABS = ["All", "Customers", "Sellers"];

export default function AdminUsersScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState("All");

  const { data: users = [], isLoading, refetch } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });

  const filteredUsers = activeTab === "All"
    ? users
    : users.filter((user: any) => 
        activeTab === "Customers" ? user.role === "customer" : user.role === "client"
      );

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "customer": return Colors.light.success;
      case "client": return Colors.light.secondary;
      case "admin": return Colors.light.primary;
      default: return Colors.light.textSecondary;
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.tabsContainer}>
        {USER_TABS.map((tab) => (
          <Pressable
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && { backgroundColor: Colors.light.primary },
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === tab ? "#FFFFFF" : theme.textSecondary },
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.userCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <View style={[styles.avatar, { backgroundColor: getRoleBadgeColor(item.role) }]}>
              <Text style={styles.avatarText}>
                {item.name?.charAt(0)?.toUpperCase() || "U"}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <ThemedText style={styles.userName}>{item.name}</ThemedText>
              <Text style={[styles.userEmail, { color: theme.textSecondary }]}>
                {item.email}
              </Text>
            </View>
            <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(item.role) + "20" }]}>
              <Text style={[styles.roleText, { color: getRoleBadgeColor(item.role) }]}>
                {item.role === "client" ? "Seller" : item.role.charAt(0).toUpperCase() + item.role.slice(1)}
              </Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Feather name="users" size={48} color={theme.textSecondary} />
            <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
              No users found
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
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  tab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  tabText: {
    ...Typography.small,
    fontWeight: "500",
  },
  listContent: {
    padding: Spacing.xl,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    ...Typography.body,
    fontWeight: "700",
  },
  userInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  userName: {
    ...Typography.body,
    fontWeight: "600",
  },
  userEmail: {
    ...Typography.caption,
    marginTop: 2,
  },
  roleBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  roleText: {
    ...Typography.caption,
    fontWeight: "600",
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
