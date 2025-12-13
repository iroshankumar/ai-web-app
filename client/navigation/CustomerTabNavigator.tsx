import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet, View, Pressable, Text } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { useNavigation } from "@react-navigation/native";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import CustomerHomeScreen from "@/screens/customer/CustomerHomeScreen";
import CustomerSearchScreen from "@/screens/customer/CustomerSearchScreen";
import CustomerOrdersScreen from "@/screens/customer/CustomerOrdersScreen";
import CustomerProfileScreen from "@/screens/customer/CustomerProfileScreen";

export type CustomerTabParamList = {
  CustomerHome: undefined;
  CustomerSearch: undefined;
  CustomerOrders: undefined;
  CustomerProfile: undefined;
};

const Tab = createBottomTabNavigator<CustomerTabParamList>();

function CartFAB() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  
  return (
    <Pressable
      style={({ pressed }) => [
        styles.fab,
        { 
          backgroundColor: Colors.light.primary,
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
      onPress={() => navigation.navigate("Cart")}
    >
      <Feather name="shopping-cart" size={24} color="#FFFFFF" />
    </Pressable>
  );
}

export default function CustomerTabNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        initialRouteName="CustomerHome"
        screenOptions={{
          tabBarActiveTintColor: Colors.light.primary,
          tabBarInactiveTintColor: theme.tabIconDefault,
          tabBarStyle: {
            position: "absolute",
            backgroundColor: Platform.select({
              ios: "transparent",
              android: theme.backgroundRoot,
            }),
            borderTopWidth: 0,
            elevation: 0,
          },
          tabBarBackground: () =>
            Platform.OS === "ios" ? (
              <BlurView
                intensity={100}
                tint={isDark ? "dark" : "light"}
                style={StyleSheet.absoluteFill}
              />
            ) : null,
          headerShown: false,
        }}
      >
        <Tab.Screen
          name="CustomerHome"
          component={CustomerHomeScreen}
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => (
              <Feather name="home" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="CustomerSearch"
          component={CustomerSearchScreen}
          options={{
            title: "Search",
            tabBarIcon: ({ color, size }) => (
              <Feather name="search" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="CustomerOrders"
          component={CustomerOrdersScreen}
          options={{
            title: "Orders",
            tabBarIcon: ({ color, size }) => (
              <Feather name="package" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="CustomerProfile"
          component={CustomerProfileScreen}
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Feather name="user" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
      <CartFAB />
    </View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: Spacing.xl,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 4,
  },
});
