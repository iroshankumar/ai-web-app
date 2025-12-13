import React from "react";
import { View, StyleSheet, ScrollView, Pressable, Text, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";

interface MenuItemProps {
  icon: string;
  title: string;
  onPress: () => void;
  isDestructive?: boolean;
}

function MenuItem({ icon, title, onPress, isDestructive }: MenuItemProps) {
  const { theme } = useTheme();
  
  return (
    <Pressable
      style={({ pressed }) => [
        styles.menuItem,
        { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.8 : 1 },
      ]}
      onPress={onPress}
    >
      <View style={[styles.menuIcon, { backgroundColor: isDestructive ? Colors.light.error + "20" : theme.backgroundSecondary }]}>
        <Feather name={icon as any} size={20} color={isDestructive ? Colors.light.error : theme.text} />
      </View>
      <Text style={[styles.menuTitle, { color: isDestructive ? Colors.light.error : theme.text }]}>
        {title}
      </Text>
      <Feather name="chevron-right" size={20} color={theme.textSecondary} />
    </Pressable>
  );
}

export default function AdminSettingsScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log Out", style: "destructive", onPress: logout },
      ]
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileSection}>
          <View style={[styles.avatar, { backgroundColor: Colors.light.primary }]}>
            <Feather name="shield" size={32} color="#FFFFFF" />
          </View>
          <ThemedText style={styles.userName}>{user?.name || "Admin"}</ThemedText>
          <Text style={[styles.userEmail, { color: theme.textSecondary }]}>
            {user?.email || ""}
          </Text>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Account</ThemedText>
          <View style={[styles.menuGroup, { backgroundColor: theme.backgroundDefault }]}>
            <MenuItem
              icon="user"
              title="Edit Profile"
              onPress={() => {}}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={[styles.menuGroup, { backgroundColor: theme.backgroundDefault }]}>
            <MenuItem
              icon="log-out"
              title="Log Out"
              onPress={handleLogout}
              isDestructive
            />
          </View>
        </View>

        <Text style={[styles.version, { color: theme.textSecondary }]}>
          Quickit Admin v1.0.0
        </Text>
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
  profileSection: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  userName: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
  },
  userEmail: {
    ...Typography.body,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.small,
    fontWeight: "600",
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  menuGroup: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  menuTitle: {
    flex: 1,
    ...Typography.body,
    fontWeight: "500",
  },
  version: {
    ...Typography.caption,
    textAlign: "center",
    marginTop: Spacing.xl,
  },
});
