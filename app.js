// ===== Firebase Imports =====
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    collection,
    addDoc,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// ===== HTML Elements =====
const $ = (id) => document.getElementById(id);

const authSection = $("authSection");
const dashboard = $("dashboard");
const userInfo = $("userInfo");
const userEmail = $("userEmail");

const loginForm = $("loginForm");
const signupForm = $("signupForm");
const authTitle = $("authTitle");
const authSubtitle = $("authSubtitle");
const authMessage = $("authMessage");
const switchText = $("switchText");
const switchAuthBtn = $("switchAuthBtn");
const logoutBtn = $("logoutBtn");

const movieForm = $("movieForm");
const movieTitle = $("movieTitle");
const movieRating = $("movieRating");
const movieStatus = $("movieStatus");
const movieNotes = $("movieNotes");
const movieFormTitle = $("movieFormTitle");
const saveMovieBtn = $("saveMovieBtn");
const cancelEditBtn = $("cancelEditBtn");
const movieMessage = $("movieMessage");
const moviesList = $("moviesList");
const searchInput = $("searchInput");
const filterStatus = $("filterStatus");

const totalMovies = $("totalMovies");
const watchedMovies = $("watchedMovies");
const averageRating = $("averageRating");

// ===== App State =====
let currentUser = null;
let editingMovieId = null;
let unsubscribeMovies = null;
let moviesCache = [];

// ===== Messages =====
function showMessage(element, message, type = "error") {
    element.textContent = message;
    element.className = `message ${type}`;
}

function clearMessage(element) {
    element.textContent = "";
    element.className = "message";
}

function getErrorMessage(error) {
    const messages = {
        "auth/email-already-in-use": "This email is already registered.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/weak-password": "Password must be at least 6 characters.",
        "auth/invalid-credential": "Email or password is incorrect.",
        "auth/user-not-found": "No account found. Please sign up.",
        "auth/wrong-password": "Incorrect password.",
        "auth/too-many-requests": "Too many attempts. Please try again later.",
        "auth/network-request-failed": "Network error. Please check your internet.",
        "auth/operation-not-allowed": "Email/Password sign-in is not enabled in Firebase.",
        "permission-denied": "Access denied. Please check your Firestore rules.",
        "unavailable": "Connection problem. Please check your internet."
    };

    return messages[error.code] ||
        error.message ||
        "Something went wrong. Please try again.";
}

// ===== Switch Login / Signup =====
switchAuthBtn.addEventListener("click", () => {
    clearMessage(authMessage);

    const showingLogin = !loginForm.classList.contains("hidden");

    loginForm.classList.toggle("hidden", showingLogin);
    signupForm.classList.toggle("hidden", !showingLogin);

    authTitle.textContent = showingLogin ? "Create Account" : "Welcome Back!";
    authSubtitle.textContent = showingLogin
        ? "Sign up to manage your movies"
        : "Login to your account";
    switchText.textContent = showingLogin
        ? "Already have an account?"
        : "Don't have an account?";
    switchAuthBtn.textContent = showingLogin ? "Login" : "Sign Up";
});

// ===== Signup =====
signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(authMessage);

    const email = $("signupEmail").value.trim();
    const password = $("signupPassword").value;

    const button = signupForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Creating account...";

    try {
        await createUserWithEmailAndPassword(auth, email, password);
        signupForm.reset();
    } catch (error) {
        showMessage(authMessage, getErrorMessage(error));
    } finally {
        button.disabled = false;
        button.textContent = "Create Account";
    }
});

// ===== Login =====
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(authMessage);

    const email = $("loginEmail").value.trim();
    const password = $("loginPassword").value;

    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Logging in...";

    try {
        await signInWithEmailAndPassword(auth, email, password);
        loginForm.reset();
    } catch (error) {
        showMessage(authMessage, getErrorMessage(error));
    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});

// ===== Logout =====
logoutBtn.addEventListener("click", async () => {
    try {
        await signOut(auth);
    } catch (error) {
        alert(getErrorMessage(error));
    }
});

// ===== Authentication State =====
onAuthStateChanged(auth, (user) => {
    currentUser = user;

    if (unsubscribeMovies) {
        unsubscribeMovies();
        unsubscribeMovies = null;
    }

    if (user) {
        authSection.classList.add("hidden");
        dashboard.classList.remove("hidden");
        userInfo.classList.remove("hidden");

        userEmail.textContent = user.email || "Logged in";
        clearMessage(authMessage);
        listenToMovies(user.uid);
    } else {
        authSection.classList.remove("hidden");
        dashboard.classList.add("hidden");
        userInfo.classList.add("hidden");

        moviesCache = [];
        searchInput.value = "";
        filterStatus.value = "all";
        renderMovies();
        updateStats();
        resetMovieForm();
        clearMessage(movieMessage);
    }
});

// ===== Firestore Movies Collection =====
function getMoviesCollection(userId) {
    return collection(db, "users", userId, "movies");
}

// ===== Listen for Movies =====
function listenToMovies(userId) {
    moviesList.textContent = "Loading your movies...";

    unsubscribeMovies = onSnapshot(
        getMoviesCollection(userId),
        (snapshot) => {
            // "estimate" gives new movies a temporary timestamp,
            // so they appear at the top immediately.
            moviesCache = snapshot.docs.map((movieDoc) => ({
                id: movieDoc.id,
                ...movieDoc.data({ serverTimestamps: "estimate" })
            }));

            moviesCache.sort((a, b) => {
                const timeA = a.createdAt?.toMillis?.() || 0;
                const timeB = b.createdAt?.toMillis?.() || 0;
                return timeB - timeA;
            });

            renderMovies();
            updateStats();
        },
        (error) => {
            moviesList.textContent =
                "Could not load movies: " + getErrorMessage(error);
        }
    );
}

// ===== Update Dashboard Statistics =====
function updateStats() {
    totalMovies.textContent = moviesCache.length;

    watchedMovies.textContent = moviesCache.filter(
        (movie) => movie.status === "Watched"
    ).length;

    const ratings = moviesCache
        .map((movie) => Number(movie.rating))
        .filter((rating) => Number.isFinite(rating) && rating >= 0 && rating <= 5);

    const average = ratings.length
        ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
        : 0;

    averageRating.textContent = average.toFixed(1);
}

// ===== Search and Filter =====
function getVisibleMovies() {
    const query = searchInput.value.trim().toLowerCase();
    const status = filterStatus.value;

    return moviesCache.filter((movie) => {
        const matchesStatus = status === "all" || movie.status === status;
        const matchesSearch =
            !query || (movie.title || "").toLowerCase().includes(query);
        return matchesStatus && matchesSearch;
    });
}

searchInput.addEventListener("input", renderMovies);
filterStatus.addEventListener("change", renderMovies);

// ===== Render Movie List =====
function renderMovies() {
    const movies = getVisibleMovies();
    moviesList.replaceChildren();

    if (movies.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = moviesCache.length === 0
            ? "No movies added yet. Use the form to add your first movie!"
            : "No movies match your search or filter.";
        moviesList.appendChild(empty);
        return;
    }

    movies.forEach((movie) => {
        const card = document.createElement("article");
        card.className = "movie-card";

        const info = document.createElement("div");
        info.className = "movie-info";

        const title = document.createElement("h3");
        title.textContent = movie.title || "Untitled Movie";

        const rating = document.createElement("p");
        rating.className = "movie-rating";
        rating.textContent = `⭐ ${Number(movie.rating ?? 0).toFixed(1)} / 5`;

        const status = document.createElement("span");
        status.className = "movie-status";

        if (movie.status === "Watching") {
            status.classList.add("watching");
        } else if (movie.status === "Watched") {
            status.classList.add("watched");
        }

        status.textContent = movie.status || "Want to Watch";

        const notes = document.createElement("p");
        notes.className = "movie-notes";
        notes.textContent = movie.notes || "No notes added.";

        info.append(title, rating, status, notes);

        const actions = document.createElement("div");
        actions.className = "movie-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-movie-btn";
        editButton.textContent = "✏️ Edit";
        editButton.addEventListener("click", () => editMovie(movie));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-movie-btn";
        deleteButton.textContent = "🗑️ Delete";
        deleteButton.addEventListener("click", () => deleteMovie(movie.id));

        actions.append(editButton, deleteButton);
        card.append(info, actions);
        moviesList.appendChild(card);
    });
}

// ===== Add or Update Movie =====
movieForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(movieMessage);

    if (!currentUser) {
        showMessage(movieMessage, "Please log in first.");
        return;
    }

    const title = movieTitle.value.trim();
    const rating = Number(movieRating.value);
    const status = movieStatus.value;
    const notes = movieNotes.value.trim();

    if (!title) {
        showMessage(movieMessage, "Please enter a movie title.");
        return;
    }

    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
        showMessage(movieMessage, "Rating must be between 0 and 5.");
        return;
    }

    const movieData = {
        title,
        rating,
        status,
        notes,
        updatedAt: serverTimestamp()
    };

    const wasEditing = Boolean(editingMovieId);

    saveMovieBtn.disabled = true;
    saveMovieBtn.textContent = wasEditing ? "Updating movie..." : "Saving movie...";

    try {
        if (wasEditing) {
            const movieRef = doc(
                db, "users", currentUser.uid, "movies", editingMovieId
            );
            await updateDoc(movieRef, movieData);
        } else {
            await addDoc(getMoviesCollection(currentUser.uid), {
                ...movieData,
                createdAt: serverTimestamp()
            });
        }

        resetMovieForm();
        showMessage(
            movieMessage,
            wasEditing ? "Movie updated successfully!" : "Movie added successfully!",
            "success"
        );
    } catch (error) {
        showMessage(movieMessage, getErrorMessage(error));
        saveMovieBtn.textContent = wasEditing ? "💾 Update Movie" : "💾 Save Movie";
    } finally {
        saveMovieBtn.disabled = false;
    }
});

// ===== Edit Movie =====
function editMovie(movie) {
    movieTitle.value = movie.title || "";
    movieRating.value = String(movie.rating ?? 5);
    movieStatus.value = movie.status || "Want to Watch";
    movieNotes.value = movie.notes || "";

    editingMovieId = movie.id;

    movieFormTitle.textContent = "✏️ Edit Movie";
    saveMovieBtn.textContent = "💾 Update Movie";
    cancelEditBtn.classList.remove("hidden");

    clearMessage(movieMessage);
    movieTitle.focus();
    movieFormTitle.scrollIntoView({ behavior: "smooth", block: "center" });
}

// ===== Delete Movie =====
async function deleteMovie(movieId) {
    if (!currentUser) return;

    if (!confirm("Are you sure you want to delete this movie?")) return;

    try {
        const movieRef = doc(db, "users", currentUser.uid, "movies", movieId);
        await deleteDoc(movieRef);

        if (editingMovieId === movieId) {
            resetMovieForm();
        }

        showMessage(movieMessage, "Movie deleted successfully!", "success");
    } catch (error) {
        showMessage(movieMessage, getErrorMessage(error));
    }
}

// ===== Cancel Edit / Reset Form =====
cancelEditBtn.addEventListener("click", () => {
    resetMovieForm();
    clearMessage(movieMessage);
});

function resetMovieForm() {
    movieForm.reset();
    editingMovieId = null;

    movieFormTitle.textContent = "➕ Add a Movie";
    saveMovieBtn.textContent = "💾 Save Movie";
    cancelEditBtn.classList.add("hidden");
}
