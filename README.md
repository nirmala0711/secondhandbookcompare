# Second-Hand Book Price Comparison

This project is a web application for searching for books and comparing available offers from different book services. Users can search by book title, author, or ISBN, compare offers, and save offers to a wishlist.

## Project structure

```text
.
├── package.json
├── .gitignore
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── public/
│   │   └── book-exchange-logo.png
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       │   ├── AuthModal.jsx
│       │   ├── BookCard.jsx
│       │   ├── ComparisonBanner.jsx
│       │   ├── ComparisonTable.jsx
│       │   ├── ErrorBoundary.jsx
│       │   ├── Navbar.jsx
│       │   └── WishlistModal.jsx
│       └── utils/
│           ├── buyLinks.js
│           └── wishlistIdentity.js
└── backend/
    ├── package.json
    ├── package-lock.json
    ├── server.js
    └── src/
        ├── app.js
        ├── server.js
        ├── config/
        │   ├── database.js
        │   └── environment.js
        ├── controllers/
        │   ├── authController.js
        │   ├── bookController.js
        │   └── wishlistController.js
        ├── middleware/
        │   └── authMiddleware.js
        ├── models/
        │   ├── User.js
        │   └── Wishlist.js
        ├── routes/
        │   ├── authRoutes.js
        │   ├── bookRoutes.js
        │   └── wishlistRoutes.js
        └── services/
            ├── booksRunService.js
            ├── googleBooksOfferService.js
            ├── googleBooksService.js
            └── pangoBooksService.js
```

`node_modules`, `dist`, and local `.env` files are not included in this structure. They contain installed packages, generated build files, or local configuration.

## Frontend

The frontend is built with React and Vite.

- `App.jsx` manages the main application state and user actions.
- `main.jsx` starts the React application.
- `components/` contains the separate interface parts, including search results, account forms, and the wishlist.
- `utils/` contains helper functions for seller links and wishlist items.
- `index.css` contains the application styles.

## Backend

The backend uses Node.js and Express.

- `server.js` starts the backend server.
- `app.js` sets up Express and connects the API routes.
- `routes/` defines the endpoints available to the frontend.
- `controllers/` handles requests and application logic.
- `services/` communicates with external book services.
- `models/` defines the MongoDB data models.
- `middleware/` contains authentication-related request checks.
- `config/` contains database and environment configuration.

## Database structure

MongoDB stores user accounts and wishlist items. Mongoose defines the data models.

### User collection

| Field | Purpose |
|---|---|
| `name` | User's name. |
| `email` | User's email address; it must be unique. |
| `password` | Hashed user password. |

### Wishlist collection

| Field | Purpose |
|---|---|
| `userId` | Identifies the user who saved the offer. |
| `bookId` | Identifies the book listing, when available. |
| `title` | Book title. |
| `author` | Author's name. |
| `price` | Offer price. |
| `priceFormatted` | Price in display format. |
| `website` | Seller or source name. |
| `condition` | Book condition. |
| `coverImage` | Book cover image URL. |
| `sourceUrl` | Link to the original offer. |

One user can save multiple wishlist items. Each wishlist item stores the user's ID in `userId`.

If MongoDB is unavailable, the application can use temporary in-memory storage. Data in this fallback store may be lost when the backend stops.

## How a book search works

1. The user searches for a book in the frontend.
2. The frontend sends a request to the Express backend.
3. The backend retrieves book details and offers from external services.
4. The backend combines and sorts the offers, then returns them as JSON.
5. The frontend displays the results for comparison.

Google Books provides book details and some purchase information. Open Library is used as a fallback source for book details. PangoBooks and BooksRun provide offer and price information.

## Main API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/books/compare?q=...` | Searches for a book and returns comparison offers. |
| `GET` | `/api/books/search?q=...` | Searches for book offers. |
| `POST` | `/api/auth/register` | Creates a user account. |
| `POST` | `/api/auth/login` | Logs in a user. |
| `GET` | `/api/auth/me` | Checks the current login. |
| `GET` | `/api/wishlist` | Retrieves wishlist items. |
| `POST` | `/api/wishlist` | Adds an offer to the wishlist. |
| `DELETE` | `/api/wishlist/:id` | Removes one wishlist item. |
| `DELETE` | `/api/wishlist` | Clears the wishlist. |

## Local development

Install Node.js and make sure MongoDB is running, or configure a MongoDB connection string.

1. In a terminal, install and start the backend:

   ```text
   cd backend
   npm install
   npm run dev
   ```

2. In a second terminal, install and start the frontend:

   ```text
   cd frontend
   npm install
   npm run dev
   ```

The backend uses port `5000` by default, and the frontend uses Vite's development server.

## Configuration and secrets

Configure local environment variables as needed:

- Backend: `PORT`, `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `GOOGLE_BOOKS_API_KEY`, and `BOOKSRUN_API_KEY`.
- Frontend: `VITE_API_URL`, set to the backend base URL (for local development, `http://localhost:5000`).

Do not add real API keys, passwords, database credentials, or other secrets to this README or commit them to GitHub. Keep them in local environment files, which are excluded by `.gitignore`.
