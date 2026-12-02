import { auth } from "./firebase.js";

import {
  collection,
  addDoc,
  onSnapshot,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import { db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const authForm = document.getElementById("authForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const switchBtn = document.getElementById("switchBtn");
const switchLabel = document.getElementById("switchLabel");
const message = document.getElementById("message");
const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");
const welcomeMessage = document.getElementById("welcomeMessage");
const logoutBtn = document.getElementById("logoutBtn");
const movieForm = document.getElementById("movieForm");
const movieTitle = document.getElementById("movieTitle");
const movieRating = document.getElementById("movieRating");
const movieNotes = document.getElementById("movieNotes");
const movieStatus = document.getElementById("movieStatus");
const moviesList = document.getElementById("moviesList");
const movieMessage = document.getElementById("movieMessage");
const saveMovieBtn = document.getElementById("saveMovieBtn");
const movieFormTitle = document.getElementById("movieFormTitle");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let editingMovieId = null;

let isRegistering = false;

switchBtn.addEventListener("click", () => {
  isRegistering = !isRegistering;

  formTitle.textContent = isRegistering
    ? "Create Account"
    : "Welcome Back";

  submitBtn.textContent = isRegistering
    ? "Sign Up"
    : "Login";

  switchLabel.textContent = isRegistering
    ? "Already have an account?"
    : "Don't have an account?";

  switchBtn.textContent = isRegistering
    ? "Login"
    : "Sign Up";

  passwordInput.autocomplete = isRegistering
    ? "new-password"
    : "current-password";

  message.textContent = "";
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  message.textContent = "";
  submitBtn.disabled = true;

  try {
    if (isRegistering) {
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      message.textContent = "Account created successfully!";
    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      message.textContent = "Login successful!";
    }
  } catch (error) {
    const errors = {
      "auth/email-already-in-use":
        "This email already has an account. Please log in.",
      "auth/invalid-email":
        "Please enter a valid email address.",
      "auth/weak-password":
        "Choose a stronger password with at least 6 characters.",
      "auth/invalid-credential":
        "Incorrect email or password.",
      "auth/too-many-requests":
        "Too many attempts. Please try again later.",
      "auth/network-request-failed":
        "Network error. Check your internet connection."
    };

    message.textContent =
      errors[error.code] || "Error: " + error.message;
  } finally {
    submitBtn.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    authSection.classList.add("hidden");
    dashboard.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");

    welcomeMessage.textContent =
      "Logged in as " + user.email;
  } else {
    authSection.classList.remove("hidden");
    dashboard.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    welcomeMessage.textContent = "";
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
    message.textContent = "";
  } catch (error) {
    message.textContent = "Logout failed: " + error.message;
  }
})
// Save a movie to Firestore
movieForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const user = auth.currentUser;

  if (!user) {
    movieMessage.textContent = "Please log in first.";
    return;
  }

  saveMovieBtn.disabled = true;
  movieMessage.textContent = "Saving movie...";

  try {
    const movieData = {
  title: movieTitle.value.trim(),
  rating: Number(movieRating.value),
  notes: movieNotes.value.trim(),
  status: movieStatus.value,
  updatedAt: serverTimestamp()
};

if (editingMovieId) {
  await updateDoc(
    doc(db, "users", user.uid, "movies", editingMovieId),
    movieData
  );

  movieMessage.textContent = "Movie updated successfully! ✅";
} else {
  await addDoc(
    collection(db, "users", user.uid, "movies"),
    {
      ...movieData,
      createdAt: serverTimestamp()
    }
  );

  movieMessage.textContent = "Movie saved successfully! 🎉";
}

movieForm.reset();
editingMovieId = null;
movieFormTitle.textContent = "Add a Movie 🎬";
saveMovieBtn.textContent = "Save Movie";
cancelEditBtn.classList.add("hidden");
  } catch (error) {
    console.error("Save movie error:", error);
    movieMessage.textContent = "Error saving movie: " + error.message;
  } finally {
    saveMovieBtn.disabled = false;
  }
});

// Display movies from Firestore
onAuthStateChanged(auth, (user) => {
  if (!user) {
    moviesList.replaceChildren();
    return;
  }

  const moviesRef = collection(db, "users", user.uid, "movies");

  onSnapshot(
    moviesRef,
    (snapshot) => {
      moviesList.replaceChildren();

      if (snapshot.empty) {
        moviesList.textContent = "No movies yet. Add your first movie! 🍿";
        return;
      }

      snapshot.forEach((movieDoc) => {
        const movie = movieDoc.data();

        const card = document.createElement("div");
        card.className = "movie-card";

        const title = document.createElement("h4");
        title.textContent = movie.title;

        const rating = document.createElement("p");
        rating.textContent = "Rating: " + movie.rating + "/5";

        const status = document.createElement("p");
        status.textContent = "Status: " + movie.status;

        const notes = document.createElement("p");
        notes.textContent = "Notes: " + (movie.notes || "No notes");

        const editBtn = document.createElement("button");
editBtn.textContent = "Edit";
editBtn.className = "edit-movie-btn";

editBtn.addEventListener("click", () => {
  editingMovieId = movieDoc.id;

  movieTitle.value = movie.title;
  movieRating.value = movie.rating;
  movieNotes.value = movie.notes || "";
  movieStatus.value = movie.status;

  movieFormTitle.textContent = "Edit Movie ✏️";
  saveMovieBtn.textContent = "Update Movie";
  cancelEditBtn.classList.remove("hidden");

  movieForm.scrollIntoView({ behavior: "smooth" });
});

const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete";
deleteBtn.className = "delete-movie-btn";

deleteBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return;

  if (!confirm("Are you sure you want to delete this movie?")) {
    return;
  }

  try {
    await deleteDoc(
      doc(db, "users", user.uid, "movies", movieDoc.id)
    );

    movieMessage.textContent = "Movie deleted successfully! 🗑️";
  } catch (error) {
    console.error("Delete movie error:", error);
    movieMessage.textContent = "Delete failed: " + error.message;
  }
});

card.append(title, rating, status, notes, editBtn, deleteBtn)
        moviesList.appendChild(card);
      });
    },
    (error) => {
      console.error("Load movies error:", error);
      movieMessage.textContent = "Error loading movies: " + error.message;
    }
  );
});
cancelEditBtn.addEventListener("click", () => {
  movieForm.reset();
  editingMovieId = null;

  movieFormTitle.textContent = "Add a Movie 🎬";
  saveMovieBtn.textContent = "Save Movie";
  cancelEditBtn.classList.add("hidden");

  movieMessage.textContent = "";
});