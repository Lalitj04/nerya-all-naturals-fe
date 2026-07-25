# Frontend Build Tasks

This React 19 + Vite frontend currently has zero backend integration: there is no `fetch`/`axios` call anywhere in `src`, no API base URL config, and no `.env` file. All product, category, and blog data comes from hardcoded arrays in `src/data/products.js` and `src/data/blogs.js`, and the "Admin" panel writes to `localStorage` rather than any server. Auth, cart, and checkout are all faked client-side with `setTimeout`/`localStorage`/`sessionStorage`. The backend (documented in `nerya-all-naturals/API_REFERENCE.md`) is a full Spring Boot REST API with JWT auth, real product/category/media/cart/order/payment/blog/inventory/review/user endpoints — essentially none of it is wired up yet. This document catalogs the gap and lays out concrete tasks to close it.

## Current State Summary

| Area | Status |
|---|---|
| API client / env config | **Missing entirely.** No `axios`/`fetch` usage, no `import.meta.env` usage, no `.env`/`.env.example`, no `src/services` or `src/api` folder. |
| Auth (login/signup/JWT) | **Mock only.** `src/components/Auth/Login.jsx` and `Signup.jsx` fake success with `setTimeout` and store a fabricated user object in `sessionStorage` via `UserContext`. No token storage, no `/api/auth/*` calls, no refresh flow. |
| Products (list/detail/search/filter) | **Mock data only.** `src/context/ProductsContext.jsx` reads from `src/data/products.js` (16 hardcoded items) and persists edits to `localStorage` under key `nerya_products`. No pagination, search, category filter, or price filter wired to `/api/products`. |
| Categories | **Hardcoded.** Category titles/slugs (`skincare`, `haircare`, `edible-oils`, `body-care`) are hardcoded in `ProductsContext.getCategoryTitle` and in `Admin.jsx`'s `CATEGORIES` const — not fetched from `/api/categories`. |
| Cart | **Client-only.** `src/context/CartContext.jsx` stores cart items in `localStorage`, parses price strings like `"$29.99"`. No `/api/cart` calls, no stock validation, no server-side cart. |
| Checkout / Orders | **Not implemented.** `Cart.jsx`'s `handleCheckout` just shows a `window.alert` and clears the local cart. No order placement, no `/api/orders/checkout`, no order history page, no address selection, no payment integration. |
| Admin panel | **Fake CRUD.** `src/components/Admin/Admin.jsx` only manages the mock `ProductsContext` (name/price/category/image/inventory) via `localStorage`. No real admin auth/role check, no category admin, no order management, no media upload, no inventory admin, no blog admin, no user admin. |
| Blog | **Mock data, partially routed.** `src/data/blogs.js` has 5 hardcoded posts. `Blog` component (carousel) is used inside `LandingPage.jsx`; `BlogDetail` is routed at `/blog/:id` in `App.jsx` but resolves posts by **array index**, not slug, and renders **Lorem Ipsum filler text** instead of the blog's real content. No public blog listing page/route, no `/api/blogs` calls. |
| User Profile / Addresses | **Not implemented.** No profile page, no address management UI. `UserContext` only stores a fake `{id, name, email, avatar}` object. |
| Reviews | **Not implemented.** No UI for viewing or submitting product reviews. |
| Payments | **Not implemented.** No Razorpay/COD integration. |

## Existing Issues to Fix

1. **No API client / env config at all** — `package.json` has no `axios` dependency; no `.env`/`.env.example`; no `import.meta.env.VITE_API_BASE_URL` usage anywhere. Every future task below depends on this.
2. **`src/components/Auth/Login.jsx` and `Signup.jsx`** — fully mocked with `setTimeout`; `Signup.jsx` enforces `password.length < 6` client-side but the backend (`API_REFERENCE.md` §1) requires min 8 chars — validation will mismatch once wired up.
3. **`src/context/UserContext.jsx`** — stores an ad-hoc `{id, name, email, avatar}` shape in `sessionStorage`, not the backend's `AuthResponse` (`token`, `refreshToken`, `username`, `email`, `roles`, `customerId`). No token/refreshToken persistence at all, so authenticated requests are impossible today.
4. **`src/context/CartContext.jsx`** — cart items store `price` as a formatted string (`"$29.99"`) and parse it with `.replace('$','')` in multiple places (`Cart.jsx` line 77, `getTotalPrice`). This breaks once real `ProductResponse.sellingPrice` (a number) is used, and duplicates logic that `/api/cart` would own server-side.
5. **`src/context/ProductsContext.jsx`** — persists mock products to `localStorage` key `nerya_products`; will silently keep serving stale mock data forever unless removed/migrated when real API integration lands.
6. **`src/components/Cart/Cart.jsx` `handleCheckout`** — literally just `alert(...)` + `clearCart()` + navigate home. No real order creation, no address selection, no payment step.
7. **`src/components/Blog/BlogDetail.jsx`** — resolves the blog post by `blogs[parseInt(id)]` (array index used as URL param) rather than by slug (`GET /api/blogs/{slug}`), and the entire body content is hardcoded Lorem Ipsum instead of `blog.content`. Route is `/blog/:id` in `App.jsx` but should become `/blog/:slug` for real backend integration.
8. **No blog listing route** — `Blog` component (carousel) only appears embedded in `LandingPage.jsx`; there is no dedicated `/blog` (or `/blogs`) route/page showing all posts, even though the backend supports paged `GET /api/blogs`.
9. **`src/components/Admin/Admin.jsx`** — no auth/role guard; `/admin` route in `App.jsx` is reachable by anyone regardless of `ROLE_ADMIN`. Manages only products (name/price/category/image/inventory) against the mock `ProductsContext`, nothing else (no categories, orders, media, inventory, blog, users admin).
10. **`src/components/LandingPage/Header.jsx`** — `Admin` nav link (`<Link to="/admin">Admin</Link>`) is always visible to every visitor, logged in or not, mock or real user; should be conditionally rendered for `ROLE_ADMIN` only once real auth exists.
11. **`src/data/products.js` price fields are strings** (`"$29.99"`) instead of numbers — inconsistent with backend `ProductResponse.price`/`sellingPrice` (numeric). Every consumer (`Cart.jsx`, `ProductDetail.jsx`, `Admin.jsx`) does ad hoc string parsing that will need rework.
12. **`src/components/ProductDetail/ProductDetail.jsx`** — hardcodes fake offer copy, a fake `original-price` of `$39.99`, a fake `25% OFF` badge, fake delivery/return/warranty info, and duplicates the same single image three times as "thumbnails" — none of this reflects real `ProductResponse` fields (`discountPercentage`, `images[]`, `averageRating`, `totalReviews`, `tags`, etc.).
13. **No product search/filter UI** — `ProductListing.jsx` only filters by `category` param via the mock context; there's no keyword search, price range, or in-stock filter UI even though `GET /api/products` supports `q`, `minPrice`, `maxPrice`, `inStock`.
14. **No loading/error states anywhere** — `.cursorrules` explicitly requires "Add loading and error states for async operations," but no component has any (expected, since nothing is async yet, but this needs to be built in from the start of API integration).
15. **No PropTypes on several components** — `.cursorrules` says "Always validate props with PropTypes"; `ProductDetail.jsx`, `Cart.jsx`, `Admin.jsx`, `Header.jsx` have no `propTypes` declarations (they take no props currently, but will once real data threading starts).
16. **Category slugs are duplicated in three places** — `src/data/products.js` (`getCategoryTitle`), `src/context/ProductsContext.jsx` (`getCategoryTitle`), and `src/components/Admin/Admin.jsx` (`CATEGORIES` const) — all hardcode the same 4 categories (`skincare`, `haircare`, `edible-oils`, `body-care`). These should come from `GET /api/categories` and live in one place.
17. **`src/data/products.js` also exports unused-in-context helper functions** `getProductsByCategory`/`getCategoryTitle` that duplicate identical logic already re-implemented in `ProductsContext.jsx` — dead/duplicate code once API integration replaces the data file.
18. **No `src/services` or `src/api` directory** — `.cursorrules` requires "Create separate service files for API calls"; there is currently no place for them.
19. **`Products.jsx` product card `onClick` does `console.log('Product clicked:', product.name)`** (line 75) — `.cursorrules` explicitly says "No console.logs in production code."
20. **No route for user profile/addresses, order history, or order confirmation** — these pages don't exist in `App.jsx` at all despite being core backend capabilities (`/api/customers/me`, `/api/customers/me/addresses`, `/api/orders/me`).
21. **No idempotency-key handling anywhere** — relevant once checkout is implemented (`API_REFERENCE.md` §7 notes optional `Idempotency-Key` header on `POST /api/orders/checkout`).

## Tasks (Sequential Execution Order)

Execute these **one at a time, top to bottom** — the order respects dependencies (infra → auth → products → cart → checkout → admin → profile → blog → polish). Each task is self-contained enough to complete and verify before starting the next. Check the box when done.

### Phase 1 — Infra / Config (foundation; nothing else works without this)
- [x] **T1.** Add `axios` (or confirm a native `fetch` wrapper) to `package.json` dependencies and install.
- [x] **T2.** Create `.env.example` and `.env` with `VITE_API_BASE_URL=http://localhost:8080`; add `.env` (not `.env.example`) to `.gitignore`.
- [x] **T3.** Decide + document token storage strategy (`localStorage` for `token`/`refreshToken`, replacing the ad hoc `sessionStorage` user object in `UserContext.jsx`).
- [x] **T4.** Create `src/services/apiClient.js` — configured axios instance reading `import.meta.env.VITE_API_BASE_URL`, attaching `Authorization: Bearer <token>`, and centrally handling the standard error shape (`code`, `message`, `timestamp`, `path`, `fieldErrors`).
- [x] **T5.** Add request/response interceptor for automatic `401` → `POST /api/auth/refresh` → retry flow (per the "Quick auth flow" section of `API_REFERENCE.md`).
- [x] **T6.** Scaffold one service file per resource area: `authService.js`, `productsService.js`, `categoriesService.js`, `cartService.js`, `ordersService.js`, `paymentsService.js`, `blogService.js`, `mediaService.js`, `reviewsService.js`, `customersService.js`, `inventoryService.js`, `usersService.js`.
- [x] **T7.** Create shared `<Spinner>` and `<ErrorMessage>` components and a global `<ErrorBoundary>` (per `.cursorrules`) for reuse across all async views.

### Phase 2 — Auth
- [x] **T8.** Rewrite `src/context/UserContext.jsx` to store the real `AuthResponse` shape (`token`, `refreshToken`, `username`, `email`, `roles`, `customerId`); expose `isAuthenticated`/`isAdmin` helpers derived from `roles`.
- [x] **T9.** Wire `src/components/Auth/Login.jsx` to `POST /api/auth/login` (`{ usernameOrEmail, password }`); handle the plain-text `401` body and the `429` rate-limit JSON body.
- [x] **T10.** Wire `src/components/Auth/Signup.jsx` to `POST /api/auth/register` (`{ username, email, password, firstName, lastName, phoneNumber }`); change password validation from `< 6` to `min 8`; split `name` into `firstName`/`lastName` and add the missing `username` field.
- [x] **T11.** Implement `POST /api/auth/logout` (with stored `refreshToken`) on the Header logout button, then clear local auth state.
- [x] **T12.** Implement `POST /api/auth/refresh` (used by T5's interceptor) and validate existing token on app load via `GET /api/auth/validate`.
- [x] **T13.** Add `ProtectedRoute` + `AdminRoute` wrapper components and apply to `/admin` (checkout/profile/order routes don't exist yet — added in later phases).
- [x] **T14.** In `src/components/LandingPage/Header.jsx`, only render the `<Link to="/admin">Admin</Link>` nav item when `isAuthenticated && roles.includes('ROLE_ADMIN')`.

### Phase 3 — Products & Categories
- [ ] **T15.** Create a `CategoriesContext`/shared hook fetching `GET /api/categories` (+ `GET /api/categories/parents`); remove the duplicated hardcoded category lists in `ProductsContext.jsx`, `data/products.js`, and `Admin.jsx`.
- [ ] **T16.** Replace mock data in `src/context/ProductsContext.jsx` with `GET /api/products` (query params `q`, `categoryId`, `minPrice`, `maxPrice`, `inStock`, `page`, `size`, `sort`) and `GET /api/products/{id}`; add loading/error state; remove the `nerya_products` `localStorage` persistence.
- [ ] **T17.** Update `src/components/ProductListing/ProductListing.jsx` to route by numeric `categoryId` (not string slugs), call the API, and add loading/error states.
- [ ] **T18.** Add search/filter UI (keyword `q`, price range, `inStock` toggle) + pagination controls (consuming the `PagedResponse` envelope) to `ProductListing.jsx`.
- [ ] **T19.** Rewrite `src/components/ProductDetail/ProductDetail.jsx` to use real `ProductResponse` fields (`images[]` gallery, `discountPercentage`/`price`/`sellingPrice`, `averageRating`/`totalReviews`, `tags`, `brand`, `weight`, `shortDescription`/`longDescription`); remove the fake tripled thumbnails, `$39.99`/`25% OFF`, and fabricated offer/delivery/warranty blocks.
- [ ] **T20.** Add a product reviews section to `ProductDetail.jsx`: list via `GET /api/products/{productId}/reviews` (paged); create/edit/delete via `POST`/`PUT`/`DELETE /api/products/{productId}/reviews/me` for authenticated customers.
- [ ] **T21.** Update `src/components/Products/Products.jsx` (landing carousel) to source categories from the API and remove the `console.log` on line 75.

### Phase 4 — Cart
- [ ] **T22.** Rewrite `src/context/CartContext.jsx` onto `/api/cart`: `GET /api/cart` on load/login, `POST /api/cart/items` (add/merge), `PUT /api/cart/items/{productId}` (set qty, 0 removes), `DELETE /api/cart/items/{productId}`, `DELETE /api/cart` (clear). Use numeric `unitPrice`/`lineTotal`/`grandTotal` from `CartResponse` — remove all `item.price.replace('$','')` parsing.
- [ ] **T23.** Handle `409 INSUFFICIENT_STOCK` from `POST /api/cart/items` with a user-facing message in the add-to-cart flows.
- [ ] **T24.** Implement guest-cart behavior: since the backend cart is JWT-scoped, either require login before add-to-cart, or keep a local guest cart and merge/sync to `/api/cart` on login.

### Phase 5 — User Profile & Addresses (checkout depends on addresses)
- [ ] **T25.** Create a `/profile` page/route showing `GET /api/customers/me` (`customerName`, `customerPhone`, `dateOfBirth`, `gender`, `username`, `email`) with edits via `PUT /api/customers/me`; link it from the Header user menu.
- [ ] **T26.** Build an address book UI (on profile, reused in checkout): `GET`/`POST`/`PUT`/`DELETE /api/customers/me/addresses[/{addressId}]` with `isDefault` handling.

### Phase 6 — Checkout / Orders / Payments (revenue-critical path)
- [ ] **T27.** Build a checkout address-selection step using the T26 address book (`GET /api/customers/me/addresses`).
- [ ] **T28.** Replace `handleCheckout` in `src/components/Cart/Cart.jsx` (currently `alert()` + `clearCart()`) with `POST /api/orders/checkout` (`{ addressId }`, optional `Idempotency-Key` header); handle `409` (empty cart / insufficient stock) and `404` (address not owned).
- [ ] **T29.** After order creation, call `POST /api/payments/create` (`{ orderNumber, provider }` — `"COD"`/`"RAZORPAY"`); COD → immediate success; Razorpay → integrate the Checkout widget using returned `checkoutKeyId`/`providerOrderId`/`amount`/`currency`.
- [ ] **T30.** Create order confirmation route `/orders/:orderNumber` showing the placed order.
- [ ] **T31.** Create order history route `/orders` via `GET /api/orders/me` (paged) with detail via `GET /api/orders/me/{orderNumber}`.
- [ ] **T32.** Add order cancellation UI (shown only while `status` ∈ `PENDING`/`CONFIRMED`/`PACKED`) calling `POST /api/orders/me/{orderNumber}/cancel`.
- [ ] **T33.** Register new routes in `src/App.jsx`: `/checkout`, `/orders`, `/orders/:orderNumber`, `/profile`.

### Phase 7 — Admin panel (gated by ROLE_ADMIN)
- [ ] **T34.** Gate `/admin` in `App.jsx` with the `AdminRoute` guard from T13.
- [ ] **T35.** Rewrite the "Products" tab in `Admin.jsx` to real endpoints: `GET /api/products/admin/all`, `POST /api/products/admin` (full request: `sku`, `shortDescription`, `longDescription`, `discountPercentage`, `brand`, `weight`, `minQuantity`, `isFeatured`, `categoryId`, `tags`, `metaTitle`, `metaDescription`, `mediaAssetIds`), `PUT`/`DELETE /api/products/admin/{id}`.
- [ ] **T36.** Rewrite the "Inventory" tab to `GET /api/inventory/admin/all` + `PUT /api/inventory/admin/{id}` (`quantityOnHand`, `quantityReserved`, `quantitySold`, `minStockLevel`, `maxStockLevel`, `reorderQuantity`).
- [ ] **T37.** Add a "Categories" admin tab: `GET /api/categories`, `POST /api/categories/admin`, `PUT`/`DELETE /api/categories/admin/{id}` (handle `409` when still referenced).
- [ ] **T38.** Add an "Orders" admin tab: `GET /api/orders/admin` (filters `status`, `customerId`, `from`, `to`, paged), `GET /api/orders/admin/{orderNumber}`, `PUT /api/orders/admin/{orderNumber}/status` (handle `409` illegal transitions).
- [ ] **T39.** Add media upload (embedded in product/category/blog forms): `POST /api/media/admin/upload` (multipart: `file`, `category`, `altText`, `sortOrder`, `productId`/`categoryId`/`blogId`), replacing raw "Image URL" text inputs; support `PUT`/`DELETE /api/media/admin/{id}?hard=`.
- [ ] **T40.** Add review moderation (delete) via `DELETE /api/reviews/admin/{reviewId}`.
- [ ] **T41.** Add a "Users" admin tab (lower priority): `GET /api/users`, `POST /api/users`, `PUT`/`DELETE /api/users/{id}`.

### Phase 8 — Blog
- [ ] **T42.** Create a public blog listing route `/blog` via `GET /api/blogs` (paged, published-only), distinct from the landing carousel.
- [ ] **T43.** Change the blog detail route from `/blog/:id` to `/blog/:slug` and rewrite `BlogDetail.jsx` to fetch `GET /api/blogs/{slug}` and render the real `content` field (removing the array-index lookup and Lorem Ipsum filler).
- [ ] **T44.** Update `src/components/Blog/Blog.jsx` "Read More" navigation from `/blog/${index}` to `blog.slug`.
- [ ] **T45.** Add a "Blog" admin tab: create/edit via `POST`/`PUT /api/blogs/admin[/{id}]`, list via `GET /api/blogs/admin`, publish/unpublish via `POST /api/blogs/admin/{id}/publish` / `/unpublish`, delete via `DELETE /api/blogs/admin/{id}`, with cover-image upload (`category=BLOG`, `blogId`, `sortOrder=0`).

### Phase 9 — Cleanup / Polish
- [ ] **T46.** Delete now-dead code once API integration is live: `getProductsByCategory`/`getCategoryTitle` exports in `src/data/products.js`, `src/data/products.js` itself, and `src/data/blogs.js`.
- [ ] **T47.** Ensure loading/error states and PropTypes (per `.cursorrules`) are present on all components touched above; audit for any remaining `console.log`s.

## Rationale for the Ordering

- **Phase 1 (Infra)** must come first — the API client, env config, and `401`-refresh interceptor are prerequisites for every network call.
- **Phase 2 (Auth)** next — cart, checkout, admin, and profile all require a valid JWT and correct role data.
- **Phase 3 (Products & Categories)** unblocks Cart/Checkout/Admin, which need real `productId`s and numeric prices.
- **Phase 4 (Cart)** then **Phase 5 (Profile/Addresses)** before **Phase 6 (Checkout)**, since checkout consumes both a real cart and a saved address.
- **Phase 7 (Admin)** and **Phase 8 (Blog)** are lower business-criticality and depend on the primary shopping flow being real first.
- **Phase 9** is final cleanup once nothing references the mock data.
