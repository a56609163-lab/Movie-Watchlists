
# 🎬 Movie Watchlist

A simple Firebase-based web application that helps users manage their personal movie watchlist. Users can add movies, give ratings out of 5, write personal notes, update watch status, edit movie details, and delete movies.

## Table of Contents

1. Features
2. Technologies Used
3. Project Folder Structure
4. What Each File Does
5. Firebase Setup
6. How to Run the Project
7. How the Application Works
8. Database Structure
9. Security Rules
10. Troubleshooting
11. Project Summary

## 1. Features

- **User Authentication:** Create an account, sign in, and log out.
- **Add Movies:** Save movie titles and details.
- **Movie Rating:** Rate movies out of 5.
- **Personal Notes:** Write personal reviews or comments.
- **Watch Status:** Choose Want to Watch, Watching, or Watched.
- **Update Movies:** Edit saved movie information.
- **Delete Movies:** Remove movies from the watchlist.
- **View Watchlist:** Display saved movies from Firestore.
- **Dark Cinematic Design:** A dark-themed user interface.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Structure of the website |
| CSS3 | Design and responsive layout |
| JavaScript | Application functionality |
| Firebase Authentication | User sign-up and login |
| Cloud Firestore | Store movie information |
| VS Code | Code editor |
| Live Server | Run the website locally |
| GitHub | Source code hosting |
| Vercel | Website deployment |

## 3. Project Folder Structure

```text
Movie-Watchlist/
├── index.html
├── style.css
├── app.js
├── firebase.js
└── README.md
```

## 4. What Each File Does

### index.html
Contains the website structure, authentication form, movie form, and movie list.

### style.css
Controls colours, fonts, spacing, movie cards, buttons, and responsive layout.

### app.js
Handles user authentication and movie operations, including adding, displaying, updating, and deleting movies.

### firebase.js
Initializes Firebase Authentication and Cloud Firestore using the Firebase Web App configuration.

### README.md
Provides project information, features, setup instructions, and troubleshooting guidance.

## 5. Firebase Setup

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Create a Firebase project.
3. Register a Firebase Web App.
4. Copy the Firebase Web App configuration into `firebase.js`, replacing the placeholder values.
5. Enable Email/Password authentication under Authentication → Sign-in method.
6. Create a Cloud Firestore database.
7. Publish Firestore Security Rules that restrict access to each user's own data.
8. Add the deployed website domain to Firebase Authentication's authorized domains if required.

**Important:** Never upload Firebase Admin SDK private keys, service-account files, or passwords to GitHub.

## 6. How to Run the Project

1. Download or clone this repository.
2. Open the `Movie-Watchlist` folder in Visual Studio Code.
3. Open `firebase.js` and configure your Firebase Web App settings.
4. Install the Live Server extension if necessary.
5. Right-click `index.html`.
6. Select **Open with Live Server**.
7. Open the website in your browser and sign up or log in.

Use Live Server because the application uses JavaScript ES modules.

## 7. How the Application Works

1. The user opens the Movie Watchlist website.
2. The user creates an account or signs in.
3. The user enters a movie title, rating, notes, and watch status.
4. JavaScript saves the movie to Cloud Firestore.
5. Saved movies are displayed on the dashboard.
6. The user can edit or delete saved movies.
7. Firestore Security Rules restrict access to the owner's movie data.

## 8. Database Structure

The application stores movies under the authenticated user's UID.

```text
users (collection)
└── userId (document)
    └── movies (subcollection)
        └── movieId (document)
            ├── title: "Example Movie"
            ├── rating: 4
            ├── notes: "My personal review"
            ├── status: "Watched"
            ├── createdAt: Timestamp
            └── updatedAt: Timestamp
```

The `createdAt` field records when a movie is created. The `updatedAt` field records the most recent save or update when supported by the application code.

## 9. Security Rules

Firestore Security Rules should ensure that authenticated users can read and modify only their own movie records.

The application uses this path for movie documents:

`users/{userId}/movies/{movieId}`

Rules must match this path and verify that the signed-in user's UID matches `userId`.

Never use open test rules such as:

```javascript
allow read, write: if true;
```

Test the rules before deploying the application.

## 10. Troubleshooting

| Problem | Possible Solution |
|---|---|
| Website does not open correctly | Run it using Live Server |
| Firebase connection error | Check `firebase.js` configuration |
| Sign-up or login fails | Check Firebase Authentication settings |
| Movies are not saving | Check Firestore setup and security rules |
| Permission denied | Check the signed-in user and Firestore rules |
| Changes are not appearing | Refresh the page and inspect the browser console |
| Deployed login fails | Check authorized domains in Firebase Authentication |

## 11. Project Summary

Movie Watchlist is an academic ADMS project developed using HTML, CSS, JavaScript, Firebase Authentication, and Cloud Firestore. It demonstrates user authentication, database CRUD operations, and user-specific data access control.

The application helps users organize their movie watchlist, record ratings out of 5, save notes, and track their watching progress.
