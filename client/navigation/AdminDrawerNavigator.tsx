import React from "react";
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerContentComponentProps } from "@react-navigation/drawer";
import { View, StyleSheet, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, Typography } from "@/constants/theme";
import AdminDashboardScreen from "@/screens/admin/AdminDashboardScreen";
import AdminUsersScreen from "@/screens/admin/AdminUsersScreen";
import AdminProductsScreen from "@/screens/admin/AdminProductsScreen";
import AdminOrdersScreen from "@/screens/admin/AdminOrdersScreen";
import AdminSettingsScreen from "@/screens/admin/AdminSettingsScreen";

export type AdminDrawerParamList = {
  AdminDashboard: undefined;
  AdminUsers: undefined;
  AdminProducts: undefined;
  AdminOrders: undefined;
  AdminSettings: undefined;
};

const Drawer = createDrawerNavigator<AdminDrawerParamList>();

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  
  return (
    <DrawerContentScrollView {...props} style={{ backgroundColor: theme.backgroundRoot }}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}>
        <View style={styles.logoContainer}>
          <Feather name="shield" size={32} color={Colors.light.primary} />
        </View>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Quickit Admin</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>Platform Management</Text>
      </View>
      <DrawerItemList {...props} />
    </DrawerContentScrollView>
  );
}

export default function AdminDrawerNavigator() {
  const { theme } = useTheme();

  return (
    <Drawer.Navigator
      initialRouteName="AdminDashboard"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerTintColor: theme.text,
        headerStyle: {
          backgroundColor: theme.backgroundRoot,
        },
        drawerActiveTintColor: Colors.light.primary,
        drawerInactiveTintColor: theme.textSecondary,
        drawerStyle: {
          backgroundColor: theme.backgroundRoot,
        },
      }}
    >
      <Drawer.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{
          title: "Dashboard",
          drawerIcon: ({ color, size }) => (
            <Feather name="home" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="AdminUsers"
        component={AdminUsersScreen}
        options={{
          title: "User Management",
          drawerIcon: ({ color, size }) => (
            <Feather name="users" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="AdminProducts"
        component={AdminProductsScreen}
        options={{
          title: "Products",
          drawerIcon: ({ color, size }) => (
            <Feather name="box" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="AdminOrders"
        component={AdminOrdersScreen}
        options={{
          title: "Orders",
          drawerIcon: ({ color, size }) => (
            <Feather name="shopping-bag" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="AdminSettings"
        component={AdminSettingsScreen}
        options={{
          title: "Settings",
          drawerIcon: ({ color, size }) => (
            <Feather name="settings" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    marginBottom: Spacing.md,
  },
  logoContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.backgroundDefault,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  headerTitle: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    ...Typography.small,
  },
});
