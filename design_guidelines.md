# Quickit E-commerce App - Design Guidelines

## Architecture Decisions

### Authentication
**Required** - Multi-role authentication system

**Implementation:**
- Firebase Authentication with Google Sign-In (SSO preferred)
- Apple Sign-In for iOS (App Store requirement)
- Role-based access control: Client (Seller), Customer, Super Admin
- Onboarding flow determines user role during first sign-up
- Role selection screen after initial auth (one-time setup)
- Each role has a completely different app experience post-login
- Login screen includes:
  - Google Sign-In button (primary)
  - Apple Sign-In button (iOS)
  - Privacy policy & terms of service links
- Account management under Settings:
  - Log out (with confirmation)
  - Delete account (nested, double confirmation)
  - Switch role (if permitted)

### Navigation Architecture

**Role-Based Navigation** - App renders different navigation structures based on authenticated user role:

#### Customer App (Tab Navigation - 4 tabs + FAB)
- **Home Tab**: Product discovery, featured items, categories
- **Search Tab**: Search with filters, category browsing
- **Orders Tab**: Order history and tracking
- **Profile Tab**: Account settings, addresses, payment methods
- **Floating Action Button**: Shopping cart (bottom-right, shows badge count)

#### Client/Seller App (Tab Navigation - 4 tabs)
- **Products Tab**: Product inventory list
- **Orders Tab**: Incoming order management
- **Analytics Tab**: Sales metrics and insights
- **Profile Tab**: Store settings, delivery pin codes, account

#### Super Admin App (Drawer Navigation)
- Drawer menu items:
  - Dashboard (default)
  - User Management
  - Product Oversight
  - Order Monitoring
  - Platform Analytics
  - Settings
- Main content area shows selected section

## Screen Specifications

### Common Screens (All Roles)

**Login Screen**
- Purpose: Authenticate users
- Layout:
  - No header
  - Centered content (logo, tagline, auth buttons)
  - Non-scrollable
- Top inset: insets.top + Spacing.xl
- Bottom inset: insets.bottom + Spacing.xl

**Role Selection Screen** (one-time after first login)
- Purpose: User chooses their role
- Layout:
  - Custom header with "Welcome to Quickit" title
  - Scrollable card list with role options
  - Each card shows role icon, title, description
- Header: transparent, no buttons
- Top inset: headerHeight + Spacing.xl
- Bottom inset: insets.bottom + Spacing.xl

### Customer Screens

**Home Screen**
- Purpose: Product discovery and browsing
- Navigation: Home tab
- Layout:
  - Transparent header with search bar
  - Right button: notification icon with badge
  - Scrollable content: banner carousel, category grid, featured products, deals section
- Components: horizontal scrolling lists, product cards, category chips
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Product Detail Screen**
- Purpose: View product information, add to cart
- Navigation: Modal stack
- Layout:
  - Default header with back button
  - Right buttons: share icon, wishlist heart icon
  - Scrollable content: image carousel, title, price, rating, description, reviews, seller info
  - Floating buttons at bottom: "Add to Cart" and "Buy Now"
- Floating button shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- Top inset: Spacing.xl (has default header)
- Bottom inset: tabBarHeight + Spacing.xl (for floating buttons)

**Cart Screen** (opened via FAB)
- Purpose: Review items, proceed to checkout
- Navigation: Modal screen
- Layout:
  - Custom header: "My Cart" title, left close button
  - Scrollable list of cart items
  - Fixed bottom section: price summary, "Proceed to Checkout" button
- Bottom section shadow: shadowOffset {width: 0, height: -2}, shadowOpacity: 0.10, shadowRadius: 4

**Checkout Screen**
- Purpose: Enter delivery details, confirm order
- Navigation: Stack push from cart
- Layout:
  - Default header with back button, title "Checkout"
  - Scrollable form: delivery address, pin code verification, payment method selection
  - Submit button: "Place Order" (below form)
- Top inset: Spacing.xl
- Bottom inset: insets.bottom + Spacing.xl

**Order Tracking Screen**
- Purpose: View order status and details
- Navigation: Orders tab or push from order list
- Layout:
  - Default header with back button
  - Scrollable content: order timeline, product details, delivery info
- Top inset: Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

### Client/Seller Screens

**Products Tab Screen**
- Purpose: Manage product inventory
- Layout:
  - Transparent header with search bar
  - Right button: add product (plus icon)
  - List of product cards with edit/delete actions
  - Empty state: "Add your first product" illustration
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Add/Edit Product Screen**
- Purpose: Create or update product listing
- Navigation: Modal screen
- Layout:
  - Custom header: "Add Product" or "Edit Product"
  - Left button: cancel, Right button: save
  - Scrollable form: image picker (multiple), title, description, price, stock, category, delivery pin codes
- Top inset: Spacing.xl
- Bottom inset: insets.bottom + Spacing.xl

**Incoming Orders Screen**
- Purpose: View and manage customer orders
- Navigation: Orders tab
- Layout:
  - Transparent header with title "Orders"
  - Segmented control: Pending, Processing, Shipped, Completed
  - List of order cards with status badges
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Analytics Screen**
- Purpose: View sales metrics
- Navigation: Analytics tab
- Layout:
  - Transparent header with title "Analytics"
  - Right button: date range picker icon
  - Scrollable content: metric cards (total sales, orders, top products), simple charts
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

### Super Admin Screens

**Dashboard Screen**
- Purpose: Platform overview
- Layout:
  - Header with hamburger menu (left), title "Dashboard"
  - Scrollable grid: total users, total products, total orders, revenue cards
- Top inset: Spacing.xl
- Bottom inset: insets.bottom + Spacing.xl

**User Management Screen**
- Purpose: Oversee all users
- Layout:
  - Header with hamburger menu, search bar
  - Segmented control: All, Customers, Sellers
  - List of user cards with role badges
- Top inset: Spacing.xl
- Bottom inset: insets.bottom + Spacing.xl

## Design System

### Color Palette
**Primary**: #FF6B35 (vibrant orange - action, CTAs)
**Secondary**: #004E89 (deep blue - trust, professionalism)
**Success**: #2A9D8F (teal - confirmations, available)
**Warning**: #F4A261 (amber - alerts)
**Error**: #E63946 (red - errors, delete actions)
**Background**: #FFFFFF (white)
**Surface**: #F8F9FA (light gray - cards)
**Text Primary**: #212529 (dark gray)
**Text Secondary**: #6C757D (medium gray)
**Border**: #DEE2E6 (light gray)

### Typography
**Headings**: System Bold (SF Pro for iOS, Roboto for Android)
- H1: 28px, bold
- H2: 24px, bold
- H3: 20px, bold

**Body**: System Regular
- Body Large: 16px
- Body: 14px
- Caption: 12px

**Prices**: System Bold, Primary color, +2px larger than context

### Component Specifications

**Product Card**
- White background with subtle border (1px, Border color)
- Product image: 16:9 aspect ratio
- Padding: Spacing.md
- No shadow, slight border instead
- Press feedback: scale to 0.98, opacity 0.8

**Button (Primary)**
- Background: Primary color
- Text: white, bold
- Border radius: 8px
- Height: 48px
- Press feedback: opacity 0.8
- No shadow

**Button (Secondary)**
- Border: 2px Primary color
- Text: Primary color, bold
- Background: transparent
- Press feedback: background becomes Primary with 10% opacity

**Floating Action Button**
- Background: Primary color
- Icon: white
- Size: 56x56px
- Border radius: 28px (circular)
- Shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- Press feedback: scale to 0.95

**Search Bar**
- Background: Surface color
- Border radius: 24px (pill shape)
- Left icon: Feather "search"
- Placeholder text: Text Secondary color

**Rating Stars**
- Use Feather "star" (outlined) and "star" (filled)
- Active color: #FFB800 (gold)
- Size: 16px
- Display average rating + review count

### Visual Design

**Icons**: Use Feather icons from @expo/vector-icons exclusively
- Navigation: "home", "search", "package", "user"
- Actions: "plus", "edit-2", "trash-2", "share-2", "heart"
- Status: "check-circle", "x-circle", "alert-circle"

**Assets Required**:
1. **App logo** (Quickit wordmark with shopping bag icon)
2. **Empty state illustrations** (3 total):
   - Empty cart (simple line drawing of empty shopping bag)
   - No products (seller's empty shelf)
   - No orders (package with checkmark)
3. **Category icons** (8 total for product categories):
   - Electronics, Fashion, Home, Beauty, Sports, Books, Toys, Groceries
   - Flat, single-color icons matching Primary color
4. **Onboarding illustrations** (3 screens):
   - Product discovery (magnifying glass with products)
   - Easy ordering (smartphone with cart)
   - Fast delivery (delivery truck)

**Image Handling**:
- Product images: user-uploaded, 1:1 or 16:9 aspect ratio
- Image placeholders: light gray background with Feather "image" icon centered

**Accessibility**:
- Minimum touch target: 44x44px
- Color contrast ratio: 4.5:1 for text
- All interactive elements have accessible labels
- Support for system font scaling