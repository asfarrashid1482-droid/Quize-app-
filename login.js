// Firebase Authentication config (project: quizelogin-8436b)
var loginFirebaseConfig = {
    apiKey: "AIzaSyB3WnkSqkPQ4m5-Clk3DFHWi1Mrqd0n8dA",
    authDomain: "quizelogin-8436b.firebaseapp.com",
    projectId: "quizelogin-8436b",
    storageBucket: "quizelogin-8436b.firebasestorage.app",
    messagingSenderId: "973610214765",
    appId: "1:973610214765:web:72b20766498c1890a1a664",
    measurementId: "G-6DL2MKT45W"
};

// Initialize a named Firebase app for login so it does not clash with database.js
var authApp = firebase.initializeApp(loginFirebaseConfig, "authApp");
var firebaseAuth = authApp.auth();

function loginUser(email, password) {
    return firebaseAuth.signInWithEmailAndPassword(email, password);
}

function registerUser(fullName, email, password) {
    return firebaseAuth.createUserWithEmailAndPassword(email, password).then(function (result) {
        if (result.user && fullName) {
            return result.user.updateProfile({ displayName: fullName }).then(function () {
                return result;
            });
        }
        return result;
    });
}

function logoutUser() {
    return firebaseAuth.signOut();
}

function watchAuthUser(callback) {
    return firebaseAuth.onAuthStateChanged(callback);
}

function getFriendlyAuthError(error) {
    var code = error && error.code ? error.code : "";

    if (code === "auth/invalid-email") {
        return "Please enter a valid email address.";
    }
    if (code === "auth/user-not-found") {
        return "No account found with this email. Please create an account first.";
    }
    if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        return "Incorrect email or password. Please try again.";
    }
    if (code === "auth/email-already-in-use") {
        return "This email is already registered. Try signing in instead.";
    }
    if (code === "auth/weak-password") {
        return "Password should be at least 6 characters long.";
    }
    if (code === "auth/operation-not-allowed") {
        return "Email/Password sign-in is not enabled in your Firebase Auth Console.";
    }
    if (code === "auth/network-request-failed") {
        return "Network error. Please check your internet connection.";
    }

    return (error && error.message) ? error.message : "Login failed. Please try again.";
}
