import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Text, Image, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("customer");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const roles: { value: UserRole; label: string; icon: string; description: string }[] = [
    { value: "customer", label: "Customer", icon: "shopping-bag", description: "Browse and purchase products" },
    { value: "client", label: "Seller", icon: "box", description: "List and sell your products" },
    { value: "admin", label: "Admin", icon: "shield", description: "Manage the platform" },
  ];

  const handleLogin = async () => {
    if (!email.trim() || !name.trim()) {
      setError("Please enter your email and name");
      return;
    }
    
    setIsLoading(true);
    setError("");
    
    try {
      await login(email.trim(), name.trim(), selectedRole);
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing["3xl"], paddingBottom: insets.bottom + Spacing.xl },
        ]}
      >
        <View style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: Colors.light.secondary }]}>
            <Feather name="zap" size={40} color="#FFFFFF" />
          </View>
          <ThemedText style={styles.title}>Quickit</ThemedText>
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            Your quick commerce destination
          </ThemedText>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <ThemedText style={styles.label}>Name</ThemedText>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.backgroundDefault, color: theme.text, borderColor: theme.border },
              ]}
              placeholder="Enter your name"
              placeholderTextColor={theme.textSecondary}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputContainer}>
            <ThemedText style={styles.label}>Email</ThemedText>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.backgroundDefault, color: theme.text, borderColor: theme.border },
              ]}
              placeholder="Enter your email"
              placeholderTextColor={theme.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <ThemedText style={styles.label}>I want to</ThemedText>
            <View style={styles.roleContainer}>
              {roles.map((role) => (
                <Pressable
                  key={role.value}
                  style={[
                    styles.roleCard,
                    { 
                      backgroundColor: theme.backgroundDefault,
                      borderColor: selectedRole === role.value ? Colors.light.primary : theme.border,
                      borderWidth: selectedRole === role.value ? 2 : 1,
                    },
                  ]}
                  onPress={() => setSelectedRole(role.value)}
                >
                  <View style={[
                    styles.roleIcon,
                    { backgroundColor: selectedRole === role.value ? Colors.light.primary : theme.backgroundSecondary }
                  ]}>
                    <Feather 
                      name={role.icon as any} 
                      size={20} 
                      color={selectedRole === role.value ? "#FFFFFF" : theme.textSecondary} 
                    />
                  </View>
                  <ThemedText style={styles.roleLabel}>{role.label}</ThemedText>
                  <Text style={[styles.roleDescription, { color: theme.textSecondary }]}>
                    {role.description}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.loginButton,
              { backgroundColor: Colors.light.primary, opacity: pressed ? 0.8 : 1 },
            ]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>Get Started</Text>
            )}
          </Pressable>
        </View>

        <Text style={[styles.terms, { color: theme.textSecondary }]}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.h1,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    textAlign: "center",
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: Spacing.xl,
  },
  label: {
    ...Typography.small,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    ...Typography.body,
  },
  roleContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  roleCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
  },
  roleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  roleLabel: {
    ...Typography.small,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  roleDescription: {
    ...Typography.caption,
    textAlign: "center",
  },
  errorText: {
    color: Colors.light.error,
    ...Typography.small,
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  loginButton: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.lg,
  },
  loginButtonText: {
    color: "#FFFFFF",
    ...Typography.body,
    fontWeight: "700",
  },
  terms: {
    ...Typography.caption,
    textAlign: "center",
    marginTop: Spacing.xl,
  },
});
