// Firebase Database config (project: quizedatabase-8bac5)
var databaseFirebaseConfig = {
    apiKey: "AIzaSyB1_r_bdyNE_IbJke9qoX7vf1AVoFhAIcs",
    authDomain: "quizedatabase-8bac5.firebaseapp.com",
    databaseURL: "https://quizedatabase-8bac5-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "quizedatabase-8bac5",
    storageBucket: "quizedatabase-8bac5.firebasestorage.app",
    messagingSenderId: "815145122883",
    appId: "1:815145122883:web:5633001509462ba18928f6",
    measurementId: "G-FGK1W80PP1"
};

// Initialize a named Firebase app for Firestore database
var dbApp = firebase.initializeApp(databaseFirebaseConfig, "dbApp");
var firestoreDb = dbApp.firestore();

// Helpers for localStorage backup if Firestore rules or network block a request
function readLocalList(storageKey) {
    try {
        var raw = localStorage.getItem(storageKey);
        return raw ? JSON.parse(raw) : [];
    } catch (err) {
        return [];
    }
}

function writeLocalList(storageKey, list) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(list));
    } catch (err) {
        // Ignore storage errors
    }
}

function saveQuizResultToDb(resultData) {
    var localKey = "quiz_results_" + resultData.uid;
    var nowMs = new Date().getTime();

    var localCopy = {
        id: "local_" + nowMs,
        uid: resultData.uid,
        userName: resultData.userName,
        userEmail: resultData.userEmail,
        score: resultData.score,
        totalQuestions: resultData.totalQuestions,
        percentage: resultData.percentage,
        correctCount: resultData.correctCount,
        wrongCount: resultData.wrongCount,
        timedOutCount: resultData.timedOutCount,
        timeSpentSeconds: resultData.timeSpentSeconds,
        createdAtMs: nowMs,
        source: "local"
    };

    var existingLocal = readLocalList(localKey);
    existingLocal.unshift(localCopy);
    if (existingLocal.length > 30) {
        existingLocal = existingLocal.slice(0, 30);
    }
    writeLocalList(localKey, existingLocal);

    var cloudRecord = {
        uid: resultData.uid,
        userName: resultData.userName,
        userEmail: resultData.userEmail,
        score: resultData.score,
        totalQuestions: resultData.totalQuestions,
        percentage: resultData.percentage,
        correctCount: resultData.correctCount,
        wrongCount: resultData.wrongCount,
        timedOutCount: resultData.timedOutCount,
        timeSpentSeconds: resultData.timeSpentSeconds,
        createdAtMs: nowMs,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    return firestoreDb.collection("quizResults").add(cloudRecord).then(function (docRef) {
        return { savedToCloud: true, id: docRef.id };
    }).catch(function (err) {
        console.log("Firestore save failed, kept local copy:", err);
        return { savedToCloud: false, id: localCopy.id };
    });
}

function loadQuizResultsFromDb(uid) {
    var localKey = "quiz_results_" + uid;

    return firestoreDb.collection("quizResults").where("uid", "==", uid).get().then(function (snapshot) {
        var results = [];
        snapshot.forEach(function (doc) {
            var item = doc.data();
            item.id = doc.id;
            item.source = "firebase";
            results.push(item);
        });

        results.sort(function (a, b) {
            return (b.createdAtMs || 0) - (a.createdAtMs || 0);
        });

        return results;
    }).catch(function (err) {
        console.log("Could not load Firestore results, using localStorage:", err);
        return readLocalList(localKey);
    });
}

function deleteQuizResultFromDb(uid, resultId) {
    var localKey = "quiz_results_" + uid;
    var list = readLocalList(localKey);
    var updated = [];

    for (var i = 0; i < list.length; i++) {
        var currId = list[i].id || list[i].createdAtMs;
        if (currId !== resultId && list[i].id !== resultId) {
            updated.push(list[i]);
        }
    }
    writeLocalList(localKey, updated);

    if (!resultId || String(resultId).indexOf("local_") === 0 || typeof resultId === "number") {
        return Promise.resolve();
    }

    return firestoreDb.collection("quizResults").doc(resultId).delete().catch(function (err) {
        console.log("Could not delete quiz result from Firestore:", err);
    });
}

function clearAllQuizResultsFromDb(uid) {
    var localKey = "quiz_results_" + uid;
    writeLocalList(localKey, []);

    return firestoreDb.collection("quizResults").where("uid", "==", uid).get().then(function (snapshot) {
        var batch = firestoreDb.batch();
        snapshot.forEach(function (doc) {
            batch.delete(doc.ref);
        });
        return batch.commit();
    }).catch(function (err) {
        console.log("Could not clear all quiz results from Firestore:", err);
    });
}

function loadTodosFromDb(uid) {
    var localKey = "todos_" + uid;

    return firestoreDb.collection("todos").where("uid", "==", uid).get().then(function (snapshot) {
        var todos = [];
        snapshot.forEach(function (doc) {
            var item = doc.data();
            item.id = doc.id;
            item.source = "firebase";
            todos.push(item);
        });

        todos.sort(function (a, b) {
            return (b.createdAtMs || 0) - (a.createdAtMs || 0);
        });

        writeLocalList(localKey, todos);
        return todos;
    }).catch(function (err) {
        console.log("Could not load Firestore todos, using localStorage:", err);
        return readLocalList(localKey);
    });
}

function addTodoToDb(uid, taskText, taskTag) {
    var localKey = "todos_" + uid;
    var nowMs = new Date().getTime();

    var newTodo = {
        uid: uid,
        text: taskText,
        tag: taskTag || "Study",
        completed: false,
        createdAtMs: nowMs
    };

    var cloudTodo = {
        uid: uid,
        text: taskText,
        tag: taskTag || "Study",
        completed: false,
        createdAtMs: nowMs,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    return firestoreDb.collection("todos").add(cloudTodo).then(function (docRef) {
        newTodo.id = docRef.id;
        newTodo.source = "firebase";

        var list = readLocalList(localKey);
        list.unshift(newTodo);
        writeLocalList(localKey, list);
        return newTodo;
    }).catch(function (err) {
        console.log("Could not save todo to Firestore, saved locally:", err);
        newTodo.id = "local_" + nowMs;
        newTodo.source = "local";

        var list = readLocalList(localKey);
        list.unshift(newTodo);
        writeLocalList(localKey, list);
        return newTodo;
    });
}

function toggleTodoInDb(uid, todoId, isCompleted) {
    var localKey = "todos_" + uid;
    var list = readLocalList(localKey);

    for (var i = 0; i < list.length; i++) {
        if (list[i].id === todoId) {
            list[i].completed = isCompleted;
        }
    }
    writeLocalList(localKey, list);

    if (String(todoId).indexOf("local_") === 0) {
        return Promise.resolve();
    }

    return firestoreDb.collection("todos").doc(todoId).update({
        completed: isCompleted
    }).catch(function (err) {
        console.log("Could not update todo in Firestore:", err);
    });
}

function deleteTodoFromDb(uid, todoId) {
    var localKey = "todos_" + uid;
    var list = readLocalList(localKey);
    var updated = [];

    for (var i = 0; i < list.length; i++) {
        if (list[i].id !== todoId) {
            updated.push(list[i]);
        }
    }
    writeLocalList(localKey, updated);

    if (String(todoId).indexOf("local_") === 0) {
        return Promise.resolve();
    }

    return firestoreDb.collection("todos").doc(todoId).delete().catch(function (err) {
        console.log("Could not delete todo from Firestore:", err);
    });
}
