# Soko Safi Frontend

Vanilla multi-page frontend for the Soko Safi backend, structured like a small production-ready static app.

## Folder structure

```text
frontend/
├── assets/
│   └── favicon.svg
├── components/
│   ├── footer.html
│   └── navbar.html
├── pages/
│   ├── cart.html
│   ├── customer.html
│   ├── login.html
│   ├── product.html
│   ├── register.html
│   └── vendor.html
├── scripts/
│   ├── app/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── cart.js
│   │   ├── customer.js
│   │   ├── products.js
│   │   ├── ui.js
│   │   ├── utils.js
│   │   └── vendor.js
│   └── pages/
│       ├── cart-page.js
│       ├── customer-page.js
│       ├── home-page.js
│       ├── login-page.js
│       ├── product-page.js
│       ├── register-page.js
│       └── vendor-page.js
├── styles/
│   └── main.css
├── index.html
└── README.md
```

## Routing flow

- Public user: `index.html` -> `login.html` / `register.html`
- Customer login: redirected to `pages/customer.html`
- Vendor login: redirected to `pages/vendor.html`
- Product details: `pages/product.html?id={productId}`
- Cart flow: `index.html` / `product.html` -> `pages/cart.html` -> checkout -> `pages/customer.html`

## Shared frontend architecture

- `components/navbar.html` and `components/footer.html` are fetched and injected on every page.
- `scripts/app/api.js` centralizes `fetch()` calls and `API_BASE_URL` configuration.
- `scripts/app/auth.js` manages localStorage session state and route guards.
- `scripts/app/products.js`, `cart.js`, `customer.js`, and `vendor.js` hold reusable domain logic.
- `scripts/pages/*.js` files are thin page bootstraps that connect DOM elements to the shared modules.

## LocalStorage keys

- `soko-safi.jwt`
- `soko-safi.user`
- `soko-safi.role`
- `soko-safi.cart-items`
- `soko-safi.api-base-url`

## Run it

1. Start the Spring Boot backend on `http://localhost:8080`.
2. Serve `frontend/` with a small static server.

Example:

```bash
cd frontend
python3 -m http.server 5500
```

3. Open `http://localhost:5500`.
4. If your backend runs elsewhere, update the API base URL from the marketplace or auth pages.

## Demo accounts

- Vendor: `alice / secret123`
- Customer: `bob / hunter2`
