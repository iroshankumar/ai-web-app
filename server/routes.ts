import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { storage } from "./storage";
import session from "express-session";
import { randomUUID } from "crypto";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "quickit-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    })
  );

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const { email, name, role } = req.body;
    if (!email || !name) {
      return res.status(400).json({ message: "Email and name are required" });
    }

    let user = await storage.getUserByEmail(email);
    if (!user) {
      user = await storage.createUser({ email, name, role: role || "customer" });
    } else if (role && user.role !== role) {
      user = await storage.updateUser(user.id, { role });
    }

    req.session.userId = user!.id;
    res.json(user);
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/users", async (req: Request, res: Response) => {
    const { role } = req.query;
    if (role) {
      const users = await storage.getUsersByRole(role as string);
      return res.json(users);
    }
    const users = await storage.getAllUsers();
    res.json(users);
  });

  app.get("/api/users/:id", async (req: Request, res: Response) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.patch("/api/users/:id", async (req: Request, res: Response) => {
    const user = await storage.updateUser(req.params.id, req.body);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.get("/api/categories", async (req: Request, res: Response) => {
    const categories = await storage.getCategories();
    res.json(categories);
  });

  app.post("/api/categories", async (req: Request, res: Response) => {
    const category = await storage.createCategory(req.body);
    res.status(201).json(category);
  });

  app.get("/api/products", async (req: Request, res: Response) => {
    const { sellerId, categoryId, search } = req.query;
    
    if (search) {
      const products = await storage.searchProducts(search as string);
      return res.json(products);
    }
    if (sellerId) {
      const products = await storage.getProductsBySeller(sellerId as string);
      return res.json(products);
    }
    if (categoryId) {
      const products = await storage.getProductsByCategory(categoryId as string);
      return res.json(products);
    }
    
    const products = await storage.getProducts();
    res.json(products);
  });

  app.get("/api/products/:id", async (req: Request, res: Response) => {
    const product = await storage.getProduct(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    await storage.incrementProductViews(req.params.id);
    res.json(product);
  });

  app.post("/api/products", async (req: Request, res: Response) => {
    const product = await storage.createProduct(req.body);
    res.status(201).json(product);
  });

  app.patch("/api/products/:id", async (req: Request, res: Response) => {
    const product = await storage.updateProduct(req.params.id, req.body);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  });

  app.delete("/api/products/:id", async (req: Request, res: Response) => {
    await storage.deleteProduct(req.params.id);
    res.json({ message: "Product deleted" });
  });

  app.get("/api/products/:id/reviews", async (req: Request, res: Response) => {
    const reviews = await storage.getReviewsByProduct(req.params.id);
    const avgRating = await storage.getAverageRating(req.params.id);
    res.json({ reviews, averageRating: avgRating });
  });

  app.post("/api/products/:id/reviews", async (req: Request, res: Response) => {
    const review = await storage.createReview({
      ...req.body,
      productId: req.params.id,
    });
    res.status(201).json(review);
  });

  app.get("/api/orders", async (req: Request, res: Response) => {
    const { customerId, sellerId } = req.query;
    
    if (customerId) {
      const orders = await storage.getOrdersByCustomer(customerId as string);
      return res.json(orders);
    }
    if (sellerId) {
      const orders = await storage.getOrdersBySeller(sellerId as string);
      return res.json(orders);
    }
    
    const orders = await storage.getAllOrders();
    res.json(orders);
  });

  app.get("/api/orders/:id", async (req: Request, res: Response) => {
    const order = await storage.getOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const items = await storage.getOrderItems(req.params.id);
    res.json({ ...order, items });
  });

  app.post("/api/orders", async (req: Request, res: Response) => {
    const { items, ...orderData } = req.body;
    const order = await storage.createOrder(orderData);
    
    for (const item of items) {
      await storage.createOrderItem({ ...item, orderId: order.id });
    }
    
    res.status(201).json(order);
  });

  app.patch("/api/orders/:id/status", async (req: Request, res: Response) => {
    const { status } = req.body;
    const order = await storage.updateOrderStatus(req.params.id, status);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(order);
  });

  app.get("/api/addresses", async (req: Request, res: Response) => {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }
    const addresses = await storage.getAddressesByUser(userId as string);
    res.json(addresses);
  });

  app.post("/api/addresses", async (req: Request, res: Response) => {
    const address = await storage.createAddress(req.body);
    res.status(201).json(address);
  });

  app.patch("/api/addresses/:id", async (req: Request, res: Response) => {
    const address = await storage.updateAddress(req.params.id, req.body);
    if (!address) {
      return res.status(404).json({ message: "Address not found" });
    }
    res.json(address);
  });

  app.delete("/api/addresses/:id", async (req: Request, res: Response) => {
    await storage.deleteAddress(req.params.id);
    res.json({ message: "Address deleted" });
  });

  app.get("/api/cart", async (req: Request, res: Response) => {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }
    const cartItems = await storage.getCartByUser(userId as string);
    res.json(cartItems);
  });

  app.post("/api/cart", async (req: Request, res: Response) => {
    const item = await storage.addToCart(req.body);
    res.status(201).json(item);
  });

  app.patch("/api/cart/:id", async (req: Request, res: Response) => {
    const { quantity } = req.body;
    const item = await storage.updateCartItem(req.params.id, quantity);
    if (!item) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    res.json(item);
  });

  app.delete("/api/cart/:id", async (req: Request, res: Response) => {
    await storage.removeFromCart(req.params.id);
    res.json({ message: "Item removed from cart" });
  });

  app.delete("/api/cart", async (req: Request, res: Response) => {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }
    await storage.clearCart(userId as string);
    res.json({ message: "Cart cleared" });
  });

  app.get("/api/delivery-pin-codes", async (req: Request, res: Response) => {
    const { sellerId } = req.query;
    if (!sellerId) {
      return res.status(400).json({ message: "sellerId is required" });
    }
    const pinCodes = await storage.getDeliveryPinCodesBySeller(sellerId as string);
    res.json(pinCodes);
  });

  app.post("/api/delivery-pin-codes", async (req: Request, res: Response) => {
    const pinCode = await storage.addDeliveryPinCode(req.body);
    res.status(201).json(pinCode);
  });

  app.delete("/api/delivery-pin-codes/:id", async (req: Request, res: Response) => {
    await storage.removeDeliveryPinCode(req.params.id);
    res.json({ message: "Pin code removed" });
  });

  app.get("/api/check-delivery", async (req: Request, res: Response) => {
    const { sellerId, pinCode } = req.query;
    if (!sellerId || !pinCode) {
      return res.status(400).json({ message: "sellerId and pinCode are required" });
    }
    const available = await storage.checkDeliveryAvailability(sellerId as string, pinCode as string);
    res.json({ available });
  });

  app.get("/api/analytics/seller/:sellerId", async (req: Request, res: Response) => {
    const orders = await storage.getOrdersBySeller(req.params.sellerId);
    const products = await storage.getProductsBySeller(req.params.sellerId);
    
    const totalSales = orders.reduce((sum, order) => sum + parseFloat(order.totalAmount), 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;
    const totalViews = products.reduce((sum, product) => sum + product.views, 0);
    
    const ordersByStatus = {
      pending: orders.filter(o => o.status === "pending").length,
      confirmed: orders.filter(o => o.status === "confirmed").length,
      processing: orders.filter(o => o.status === "processing").length,
      shipped: orders.filter(o => o.status === "shipped").length,
      delivered: orders.filter(o => o.status === "delivered").length,
      cancelled: orders.filter(o => o.status === "cancelled").length,
    };
    
    res.json({
      totalSales,
      totalOrders,
      totalProducts,
      totalViews,
      ordersByStatus,
    });
  });

  app.get("/api/analytics/admin", async (req: Request, res: Response) => {
    const allUsers = await storage.getAllUsers();
    const allOrders = await storage.getAllOrders();
    const allProducts = await storage.getProducts();
    
    const totalRevenue = allOrders.reduce((sum, order) => sum + parseFloat(order.totalAmount), 0);
    
    res.json({
      totalUsers: allUsers.length,
      totalCustomers: allUsers.filter(u => u.role === "customer").length,
      totalSellers: allUsers.filter(u => u.role === "client").length,
      totalOrders: allOrders.length,
      totalProducts: allProducts.length,
      totalRevenue,
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
