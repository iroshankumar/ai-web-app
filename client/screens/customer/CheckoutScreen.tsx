import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable, Text, TextInput, ActivityIndicator, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest } from "@/lib/query-client";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
  };
}

interface Address {
  id: string;
  label: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [deliveryPinCode, setDeliveryPinCode] = useState("");
  const [isDeliveryAvailable, setIsDeliveryAvailable] = useState<boolean | null>(null);

  const { data: cartItems = [], isLoading: cartLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });

  const { data: addresses = [], isLoading: addressLoading } = useQuery<Address[]>({
    queryKey: ["/api/addresses"],
    enabled: !!user,
  });

  const checkDeliveryMutation = useMutation({
    mutationFn: async (pinCode: string) => {
      const response = await apiRequest("POST", "/api/check-delivery", { pinCode });
      return response.json();
    },
    onSuccess: (data) => {
      setIsDeliveryAvailable(data.available);
    },
  });

  const placeOrderMutation = useMutation({
    mutationFn: async () => {
      const items = cartItems.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      }));
      await apiRequest("POST", "/api/orders", {
        addressId: selectedAddressId,
        items,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      Alert.alert("Order Placed", "Your order has been placed successfully!", [
        { text: "OK", onPress: () => navigation.popToTop() },
      ]);
    },
    onError: () => {
      Alert.alert("Error", "Failed to place order. Please try again.");
    },
  });

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = 2.99;
  const total = subtotal + deliveryFee;

  React.useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddress.id);
      setDeliveryPinCode(defaultAddress.pinCode);
    }
  }, [addresses, selectedAddressId]);

  React.useEffect(() => {
    if (deliveryPinCode.length === 6) {
      checkDeliveryMutation.mutate(deliveryPinCode);
    }
  }, [deliveryPinCode]);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  if (cartLoading || addressLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Delivery Address</ThemedText>
          {addresses.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}>
              <Feather name="map-pin" size={24} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No saved addresses
              </Text>
            </View>
          ) : (
            addresses.map((address) => (
              <Pressable
                key={address.id}
                style={[
                  styles.addressCard,
                  {
                    backgroundColor: theme.backgroundDefault,
                    borderColor: selectedAddressId === address.id ? Colors.light.primary : theme.border,
                    borderWidth: selectedAddressId === address.id ? 2 : 1,
                  },
                ]}
                onPress={() => {
                  setSelectedAddressId(address.id);
                  setDeliveryPinCode(address.pinCode);
                }}
              >
                <View style={styles.addressHeader}>
                  <ThemedText style={styles.addressLabel}>{address.label}</ThemedText>
                  {address.isDefault ? (
                    <View style={[styles.defaultBadge, { backgroundColor: Colors.light.success }]}>
                      <Text style={styles.defaultBadgeText}>Default</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.addressText, { color: theme.textSecondary }]}>
                  {address.addressLine1}
                  {address.addressLine2 ? `, ${address.addressLine2}` : ""}
                </Text>
                <Text style={[styles.addressText, { color: theme.textSecondary }]}>
                  {address.city}, {address.state} {address.pinCode}
                </Text>
              </Pressable>
            ))
          )}
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Delivery Pin Code</ThemedText>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: theme.backgroundDefault, color: theme.text, borderColor: theme.border },
            ]}
            placeholder="Enter pin code"
            placeholderTextColor={theme.textSecondary}
            value={deliveryPinCode}
            onChangeText={setDeliveryPinCode}
            keyboardType="number-pad"
            maxLength={6}
          />
          {isDeliveryAvailable !== null ? (
            <View style={styles.deliveryStatus}>
              <Feather
                name={isDeliveryAvailable ? "check-circle" : "x-circle"}
                size={16}
                color={isDeliveryAvailable ? Colors.light.success : Colors.light.error}
              />
              <Text
                style={[
                  styles.deliveryStatusText,
                  { color: isDeliveryAvailable ? Colors.light.success : Colors.light.error },
                ]}
              >
                {isDeliveryAvailable ? "Delivery available" : "Delivery not available in this area"}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Order Summary</ThemedText>
          <View style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}>
            {cartItems.map((item) => (
              <View key={item.id} style={styles.summaryItem}>
                <Text style={[styles.summaryItemName, { color: theme.text }]}>
                  {item.product.name} x{item.quantity}
                </Text>
                <Text style={[styles.summaryItemPrice, { color: theme.text }]}>
                  ${(item.product.price * item.quantity).toFixed(2)}
                </Text>
              </View>
            ))}
            <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Subtotal</Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Delivery</Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>${deliveryFee.toFixed(2)}</Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />
            <View style={styles.summaryItem}>
              <ThemedText style={styles.totalLabel}>Total</ThemedText>
              <Text style={[styles.totalValue, { color: Colors.light.primary }]}>
                ${total.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      </KeyboardAwareScrollViewCompat>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg, backgroundColor: theme.backgroundRoot }]}>
        <Pressable
          style={[
            styles.placeOrderButton,
            {
              backgroundColor:
                selectedAddressId && isDeliveryAvailable ? Colors.light.primary : theme.backgroundSecondary,
            },
          ]}
          onPress={() => placeOrderMutation.mutate()}
          disabled={!selectedAddressId || !isDeliveryAvailable || placeOrderMutation.isPending}
        >
          {placeOrderMutation.isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.placeOrderText}>Place Order</Text>
          )}
        </Pressable>
      </View>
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
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 120,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h4,
    marginBottom: Spacing.md,
  },
  emptyCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    gap: Spacing.sm,
  },
  emptyText: {
    ...Typography.body,
  },
  addressCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.sm,
  },
  addressHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  addressLabel: {
    ...Typography.body,
    fontWeight: "600",
  },
  defaultBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  defaultBadgeText: {
    color: "#FFFFFF",
    ...Typography.caption,
    fontWeight: "600",
  },
  addressText: {
    ...Typography.small,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    ...Typography.body,
  },
  deliveryStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  deliveryStatusText: {
    ...Typography.small,
  },
  summaryCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  summaryItemName: {
    ...Typography.small,
    flex: 1,
  },
  summaryItemPrice: {
    ...Typography.small,
    fontWeight: "500",
  },
  summaryDivider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  summaryLabel: {
    ...Typography.body,
  },
  summaryValue: {
    ...Typography.body,
    fontWeight: "500",
  },
  totalLabel: {
    ...Typography.h4,
  },
  totalValue: {
    ...Typography.h3,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  placeOrderButton: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  placeOrderText: {
    color: "#FFFFFF",
    ...Typography.body,
    fontWeight: "700",
  },
});
