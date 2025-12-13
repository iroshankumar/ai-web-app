import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useAuth } from "@/contexts/AuthContext";
import { Colors } from "@/constants/theme";

import LoginScreen from "@/screens/auth/LoginScreen";
import CustomerTabNavigator from "@/navigation/CustomerTabNavigator";
import ClientTabNavigator from "@/navigation/ClientTabNavigator";
import AdminDrawerNavigator from "@/navigation/AdminDrawerNavigator";

import CartScreen from "@/screens/customer/CartScreen";
import ProductDetailScreen from "@/screens/customer/ProductDetailScreen";
import CheckoutScreen from "@/screens/customer/CheckoutScreen";
import OrderDetailScreen from "@/screens/shared/OrderDetailScreen";
import AddProductScreen from "@/screens/client/AddProductScreen";
import EditProductScreen from "@/screens/client/EditProductScreen";

export type RootStackParamList = {
  Login: undefined;
  CustomerMain: undefined;
  ClientMain: undefined;
  AdminMain: undefined;
  Cart: undefined;
  ProductDetail: { productId: string };
  Checkout: undefined;
  OrderDetail: { orderId: string };
  AddProduct: undefined;
  EditProduct: { productId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={Colors.light.primary} />
    </View>
  );
}

function getInitialRouteName(isAuthenticated: boolean, role: string | undefined): keyof RootStackParamList {
  if (!isAuthenticated) return "Login";
  switch (role) {
    case "admin":
      return "AdminMain";
    case "client":
      return "ClientMain";
    default:
      return "CustomerMain";
  }
}

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  const initialRouteName = getInitialRouteName(isAuthenticated, user?.role);

  return (
    <Stack.Navigator 
      screenOptions={screenOptions}
      initialRouteName={initialRouteName}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      
      <Stack.Screen
        name="CustomerMain"
        component={CustomerTabNavigator}
        options={{ headerShown: false }}
      />
      
      <Stack.Screen
        name="ClientMain"
        component={ClientTabNavigator}
        options={{ headerShown: false }}
      />
      
      <Stack.Screen
        name="AdminMain"
        component={AdminDrawerNavigator}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{
          presentation: "modal",
          headerTitle: "Cart",
        }}
      />
      
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{
          presentation: "modal",
          headerTitle: "Product",
        }}
      />
      
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{
          presentation: "modal",
          headerTitle: "Checkout",
        }}
      />
      
      <Stack.Screen
        name="OrderDetail"
        component={OrderDetailScreen}
        options={{
          presentation: "modal",
          headerTitle: "Order Details",
        }}
      />
      
      <Stack.Screen
        name="AddProduct"
        component={AddProductScreen}
        options={{
          presentation: "modal",
          headerTitle: "Add Product",
        }}
      />
      
      <Stack.Screen
        name="EditProduct"
        component={EditProductScreen}
        options={{
          presentation: "modal",
          headerTitle: "Edit Product",
        }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
