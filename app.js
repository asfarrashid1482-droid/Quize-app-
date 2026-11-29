// Main app script written in simple ES5 JavaScript

var QUESTION_TIME = 30;
var RING_CIRCUMFERENCE = 2 * Math.PI * 27;
var OPTION_LETTERS = ["A", "B", "C"];

// App state variables
var authMode = "login";
var currentUser = null;

var currentQuestionIndex = 0;
var score = 0;
var correctCount = 0;
var wrongCount = 0;
var timedOutCount = 0;
var timeLeft = QUESTION_TIME;
var totalTimeSpent = 0;
var timerInterval = null;
var autoNextTimeout = null;
var questionLocked = false;
var userAnswers = [];

var todoItems = [];
var currentTodoFilter = "all";
var quizHistory = [];

// Page elements
var userControls = document.getElementById("userControls");
var userAvatar = document.getElementById("userAvatar");
var userNameDisplay = document.getElementById("userNameDisplay");
var userEmailDisplay = document.getElementById("userEmailDisplay");
var logoutBtn = document.getElementById("logoutBtn");

var authSection = document.getElementById("authSection");
var tabLogin = document.getElementById("tabLogin");
var tabSignup = document.getElementById("tabSignup");
var authForm = document.getElementById("authForm");
var nameFieldGroup = document.getElementById("nameFieldGroup");
var authName = document.getElementById("authName");
var authEmail = document.getElementById("authEmail");
var authPassword = document.getElementById("authPassword");
var authError = document.getElementById("authError");
var authSubmitBtn = document.getElementById("authSubmitBtn");

var dashboardSection = document.getElementById("dashboardSection");
var navPills = document.querySelectorAll(".nav-pill");
var todoCountBadge = document.getElementById("todoCountBadge");
var historyCountBadge = document.getElementById("historyCountBadge");

var quizView = document.getElementById("quizView");
var todoView = document.getElementById("todoView");
var historyView = document.getElementById("historyView");

var quizStartPanel = document.getElementById("quizStartPanel");
var startQuizBtn = document.getElementById("startQuizBtn");
var quizActivePanel = document.getElementById("quizActivePanel");
var questionCategory = document.getElementById("questionCategory");
var questionNumber = document.getElementById("questionNumber");
var questionTotal = document.getElementById("questionTotal");
var timerBox = document.getElementById("timerBox");
var timerProgress = document.getElementById("timerProgress");
var timerSeconds = document.getElementById("timerSeconds");
var quizProgressBar = document.getElementById("quizProgressBar");
var questionText = document.getElementById("questionText");
var optionsContainer = document.getElementById("optionsContainer");
var questionFeedback = document.getElementById("questionFeedback");
var feedbackBadge = document.getElementById("feedbackBadge");
var feedbackExplanation = document.getElementById("feedbackExplanation");
var liveScore = document.getElementById("liveScore");
var nextQuestionBtn = document.getElementById("nextQuestionBtn");

var quizResultPanel = document.getElementById("quizResultPanel");
var resultPercent = document.getElementById("resultPercent");
var resultFraction = document.getElementById("resultFraction");
var resultBadge = document.getElementById("resultBadge");
var resultHeadline = document.getElementById("resultHeadline");
var saveStatusText = document.getElementById("saveStatusText");
var statCorrect = document.getElementById("statCorrect");
var statWrong = document.getElementById("statWrong");
var statTimeout = document.getElementById("statTimeout");
var statTimeSpent = document.getElementById("statTimeSpent");
var retakeQuizBtn = document.getElementById("retakeQuizBtn");
var viewHistoryBtn = document.getElementById("viewHistoryBtn");
var answerReviewList = document.getElementById("answerReviewList");

var todoForm = document.getElementById("todoForm");
var todoInput = document.getElementById("todoInput");
var todoTag = document.getElementById("todoTag");
var todoList = document.getElementById("todoList");
var filterChips = document.querySelectorAll(".filter-chip");

var historyList = document.getElementById("historyList");
var refreshHistoryBtn = document.getElementById("refreshHistoryBtn");
var clearAllHistoryBtn = document.getElementById("clearAllHistoryBtn");

// -------------------------
// Login & Signup functions
// -------------------------

function switchAuthMode(mode) {
    authMode = mode;

    if (mode === "signup") {
        tabLogin.classList.remove("active");
        tabSignup.classList.add("active");
        nameFieldGroup.classList.remove("hidden");
        authSubmitBtn.textContent = "Create Account & Start";
    } else {
        tabLogin.classList.add("active");
        tabSignup.classList.remove("active");
        nameFieldGroup.classList.add("hidden");
        authSubmitBtn.textContent = "Sign In to Dashboard";
    }

    hideAuthError();
}

function showAuthError(message) {
    authError.textContent = message;
    authError.classList.remove("hidden");
}

function hideAuthError() {
    authError.textContent = "";
    authError.classList.add("hidden");
}

function handleAuthSubmit(event) {
    event.preventDefault();
    hideAuthError();

    var name = authName.value.trim();
    var email = authEmail.value.trim();
    var password = authPassword.value;

    if (authMode === "signup" && name.length < 2) {
        showAuthError("Please enter your full name (at least 2 characters).");
        return;
    }
    if (!email || email.indexOf("@") === -1) {
        showAuthError("Please enter a valid email address.");
        return;
    }
    if (password.length < 6) {
        showAuthError("Password must be at least 6 characters long.");
        return;
    }

    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = authMode === "signup" ? "Creating account..." : "Signing in...";

    var authPromise;
    if (authMode === "signup") {
        authPromise = registerUser(name, email, password);
    } else {
        authPromise = loginUser(email, password);
    }

    authPromise.then(function () {
        authForm.reset();
    }).catch(function (error) {
        showAuthError(getFriendlyAuthError(error));
    }).then(function () {
        authSubmitBtn.disabled = false;
        authSubmitBtn.textContent = authMode === "signup" ? "Create Account & Start" : "Sign In to Dashboard";
    });
}

function updateHeaderForUser(user) {
    if (!user) {
        userControls.classList.add("hidden");
        authSection.classList.remove("hidden");
        dashboardSection.classList.add("hidden");
        return;
    }

    var displayName = user.displayName;
    if (!displayName && user.email) {
        displayName = user.email.split("@")[0];
    }
    if (!displayName) {
        displayName = "Learner";
    }

    userNameDisplay.textContent = displayName;
    userEmailDisplay.textContent = user.email || "";
    userAvatar.textContent = displayName.charAt(0).toUpperCase();

    userControls.classList.remove("hidden");
    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
}

// -------------------------
// Navigation tabs
// -------------------------

function openSection(sectionName) {
    for (var i = 0; i < navPills.length; i++) {
        var pill = navPills[i];
        if (pill.getAttribute("data-view") === sectionName) {
            pill.classList.add("active");
        } else {
            pill.classList.remove("active");
        }
    }

    quizView.classList.add("hidden");
    todoView.classList.add("hidden");
    historyView.classList.add("hidden");

    if (sectionName === "quiz") {
        quizView.classList.remove("hidden");
    } else if (sectionName === "todo") {
        todoView.classList.remove("hidden");
    } else if (sectionName === "history") {
        historyView.classList.remove("hidden");
    }
}

// -------------------------
// Quiz & 30-second timer
// -------------------------

function stopAllTimers() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    if (autoNextTimeout) {
        clearTimeout(autoNextTimeout);
        autoNextTimeout = null;
    }
}

function startQuiz() {
    stopAllTimers();

    currentQuestionIndex = 0;
    score = 0;
    correctCount = 0;
    wrongCount = 0;
    timedOutCount = 0;
    timeLeft = QUESTION_TIME;
    totalTimeSpent = 0;
    questionLocked = false;
    userAnswers = [];

    quizStartPanel.classList.add("hidden");
    quizResultPanel.classList.add("hidden");
    quizActivePanel.classList.remove("hidden");

    showCurrentQuestion();
}

function updateTimerDisplay() {
    timerSeconds.textContent = String(timeLeft);

    var ratio = timeLeft / QUESTION_TIME;
    var offset = RING_CIRCUMFERENCE * (1 - ratio);
    timerProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    timerProgress.style.strokeDashoffset = String(offset);

    timerBox.classList.remove("warning");
    timerBox.classList.remove("danger");

    if (timeLeft <= 5) {
        timerBox.classList.add("danger");
    } else if (timeLeft <= 10) {
        timerBox.classList.add("warning");
    }
}

function startQuestionTimer() {
    stopAllTimers();
    timeLeft = QUESTION_TIME;
    updateTimerDisplay();

    timerInterval = setInterval(function () {
        if (questionLocked) {
            return;
        }
        timeLeft = timeLeft - 1;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            handleQuestionTimeout();
        }
    }, 1000);
}

function showCurrentQuestion() {
    var q = quizQuestions[currentQuestionIndex];
    var totalQuestions = quizQuestions.length;

    questionLocked = false;
    questionCategory.textContent = q.category;
    questionNumber.textContent = String(currentQuestionIndex + 1);
    questionTotal.textContent = String(totalQuestions);
    liveScore.textContent = String(score);

    var progressPercent = ((currentQuestionIndex + 1) / totalQuestions) * 100;
    quizProgressBar.style.width = progressPercent + "%";
    questionText.textContent = q.question;

    questionFeedback.classList.add("hidden");
    nextQuestionBtn.classList.add("hidden");

    if (currentQuestionIndex === totalQuestions - 1) {
        nextQuestionBtn.textContent = "See Final Results ->";
    } else {
        nextQuestionBtn.textContent = "Next Question ->";
    }

    // Render 3 option buttons (A, B, C)
    optionsContainer.innerHTML = "";
    for (var i = 0; i < 3; i++) {
        (function (optionIdx) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "option-btn";

            var letterSpan = document.createElement("span");
            letterSpan.className = "option-letter";
            letterSpan.textContent = OPTION_LETTERS[optionIdx];

            var textSpan = document.createElement("span");
            textSpan.textContent = q.options[optionIdx];

            btn.appendChild(letterSpan);
            btn.appendChild(textSpan);

            btn.addEventListener("click", function () {
                selectOption(optionIdx);
            });

            optionsContainer.appendChild(btn);
        })(i);
    }

    startQuestionTimer();
}

function lockQuestion(selectedIndex, timedOut) {
    questionLocked = true;
    stopAllTimers();

    var q = quizQuestions[currentQuestionIndex];
    var spent = QUESTION_TIME - timeLeft;
    if (spent < 1) {
        spent = 1;
    }
    totalTimeSpent = totalTimeSpent + spent;

    var isCorrect = !timedOut && selectedIndex === q.correctIndex;
    if (timedOut) {
        timedOutCount = timedOutCount + 1;
    } else if (isCorrect) {
        score = score + 1;
        correctCount = correctCount + 1;
    } else {
        wrongCount = wrongCount + 1;
    }

    userAnswers.push({
        question: q.question,
        options: q.options,
        selectedIndex: selectedIndex,
        correctIndex: q.correctIndex,
        timedOut: timedOut,
        isCorrect: isCorrect
    });

    var buttons = optionsContainer.querySelectorAll(".option-btn");
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].disabled = true;
        if (i === q.correctIndex) {
            buttons[i].classList.add("correct");
        } else if (!timedOut && i === selectedIndex && !isCorrect) {
            buttons[i].classList.add("wrong");
        }
    }

    liveScore.textContent = String(score);
    questionFeedback.classList.remove("hidden");
    feedbackBadge.className = "feedback-badge";

    if (timedOut) {
        feedbackBadge.classList.add("is-timeout");
        feedbackBadge.textContent = "Time's Up! (30 seconds finished)";
    } else if (isCorrect) {
        feedbackBadge.classList.add("is-correct");
        feedbackBadge.textContent = "Correct Answer!";
    } else {
        feedbackBadge.classList.add("is-wrong");
        feedbackBadge.textContent = "Incorrect - Correct option is " + OPTION_LETTERS[q.correctIndex];
    }

    feedbackExplanation.textContent = q.explanation;
    nextQuestionBtn.classList.remove("hidden");
}

function selectOption(optionIndex) {
    if (questionLocked) {
        return;
    }
    lockQuestion(optionIndex, false);
}

function handleQuestionTimeout() {
    if (questionLocked) {
        return;
    }
    lockQuestion(null, true);
    autoNextTimeout = setTimeout(function () {
        goToNextQuestion();
    }, 1600);
}

function goToNextQuestion() {
    stopAllTimers();
    if (currentQuestionIndex + 1 < quizQuestions.length) {
        currentQuestionIndex = currentQuestionIndex + 1;
        showCurrentQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    stopAllTimers();
    quizActivePanel.classList.add("hidden");
    quizResultPanel.classList.remove("hidden");

    var total = quizQuestions.length;
    var percentage = Math.round((score / total) * 100);

    var badgeText = "Keep Going";
    var headlineText = "Practice Makes Progress!";
    if (percentage >= 90) {
        badgeText = "Mastermind";
        headlineText = "Outstanding Mastery!";
    } else if (percentage >= 70) {
        badgeText = "Great Job";
        headlineText = "Strong Performance!";
    } else if (percentage >= 50) {
        badgeText = "Good Effort";
        headlineText = "Solid Progress!";
    }

    resultPercent.textContent = percentage + "%";
    resultFraction.textContent = score + " / " + total;
    resultBadge.textContent = badgeText;
    resultHeadline.textContent = headlineText;

    statCorrect.textContent = String(correctCount);
    statWrong.textContent = String(wrongCount);
    statTimeout.textContent = String(timedOutCount);
    statTimeSpent.textContent = totalTimeSpent + "s";

    showAnswerReview();

    if (currentUser) {
        saveStatusText.textContent = "Saving result to Firebase Database...";

        var payload = {
            uid: currentUser.uid,
            userName: currentUser.displayName || currentUser.email,
            userEmail: currentUser.email,
            score: score,
            totalQuestions: total,
            percentage: percentage,
            correctCount: correctCount,
            wrongCount: wrongCount,
            timedOutCount: timedOutCount,
            timeSpentSeconds: totalTimeSpent
        };

        saveQuizResultToDb(payload).then(function (saveStatus) {
            if (saveStatus.savedToCloud) {
                saveStatusText.textContent = "Saved to Firebase Cloud Database!";
            } else {
                saveStatusText.textContent = "Saved locally on this device (check Firestore rules for cloud sync).";
            }
            refreshQuizHistory();
        });
    }
}

function showAnswerReview() {
    answerReviewList.innerHTML = "";

    for (var i = 0; i < userAnswers.length; i++) {
        var item = userAnswers[i];
        var card = document.createElement("div");
        card.className = "review-item";

        if (item.timedOut) {
            card.classList.add("is-timeout");
        } else if (item.isCorrect) {
            card.classList.add("is-correct");
        } else {
            card.classList.add("is-wrong");
        }

        var qTitle = document.createElement("div");
        qTitle.className = "review-q";
        qTitle.textContent = (i + 1) + ". " + item.question;

        var meta = document.createElement("div");
        meta.className = "review-meta";

        var userPick = document.createElement("span");
        if (item.timedOut) {
            userPick.textContent = "Your answer: Timed out";
        } else {
            userPick.textContent = "Your answer: " + OPTION_LETTERS[item.selectedIndex] + ". " + item.options[item.selectedIndex];
        }

        var rightPick = document.createElement("span");
        rightPick.textContent = "Correct: " + OPTION_LETTERS[item.correctIndex] + ". " + item.options[item.correctIndex];

        meta.appendChild(userPick);
        meta.appendChild(rightPick);
        card.appendChild(qTitle);
        card.appendChild(meta);
        answerReviewList.appendChild(card);
    }
}

// -------------------------
// Study To-Do List
// -------------------------

function refreshTodos() {
    if (!currentUser) {
        return;
    }
    loadTodosFromDb(currentUser.uid).then(function (items) {
        todoItems = items || [];
        renderTodos();
    });
}

function renderTodos() {
    var pendingCount = 0;
    for (var i = 0; i < todoItems.length; i++) {
        if (!todoItems[i].completed) {
            pendingCount = pendingCount + 1;
        }
    }
    todoCountBadge.textContent = String(pendingCount);

    var filtered = [];
    for (var j = 0; j < todoItems.length; j++) {
        var todo = todoItems[j];
        if (currentTodoFilter === "active" && !todo.completed) {
            filtered.push(todo);
        } else if (currentTodoFilter === "completed" && todo.completed) {
            filtered.push(todo);
        } else if (currentTodoFilter === "all") {
            filtered.push(todo);
        }
    }

    todoList.innerHTML = "";
    if (filtered.length === 0) {
        var empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "No tasks in this view yet. Add a study goal above!";
        todoList.appendChild(empty);
        return;
    }

    for (var k = 0; k < filtered.length; k++) {
        (function (item) {
            var row = document.createElement("div");
            row.className = item.completed ? "todo-item completed" : "todo-item";

            var left = document.createElement("div");
            left.className = "todo-left";

            var checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "todo-check";
            checkbox.checked = !!item.completed;
            checkbox.addEventListener("change", function () {
                handleToggleTodo(item.id, checkbox.checked);
            });

            var textSpan = document.createElement("span");
            textSpan.className = "todo-text";
            textSpan.textContent = item.text;

            left.appendChild(checkbox);
            left.appendChild(textSpan);

            var right = document.createElement("div");
            right.className = "todo-right";

            var tagSpan = document.createElement("span");
            tagSpan.className = "tag-pill";
            tagSpan.textContent = item.tag || "Study";

            var delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "btn-delete";
            delBtn.textContent = "Delete";
            delBtn.addEventListener("click", function () {
                handleDeleteTodo(item.id);
            });

            right.appendChild(tagSpan);
            right.appendChild(delBtn);

            row.appendChild(left);
            row.appendChild(right);
            todoList.appendChild(row);
        })(filtered[k]);
    }
}

function handleAddTodo(event) {
    event.preventDefault();
    if (!currentUser) {
        return;
    }

    var text = todoInput.value.trim();
    if (!text) {
        return;
    }

    var tag = todoTag.value;
    todoInput.value = "";

    addTodoToDb(currentUser.uid, text, tag).then(function (createdTodo) {
        todoItems.unshift(createdTodo);
        renderTodos();
    });
}

function handleToggleTodo(todoId, isCompleted) {
    if (!currentUser) {
        return;
    }

    for (var i = 0; i < todoItems.length; i++) {
        if (todoItems[i].id === todoId) {
            todoItems[i].completed = isCompleted;
        }
    }
    renderTodos();
    toggleTodoInDb(currentUser.uid, todoId, isCompleted);
}

function handleDeleteTodo(todoId) {
    if (!currentUser) {
        return;
    }

    var remaining = [];
    for (var i = 0; i < todoItems.length; i++) {
        if (todoItems[i].id !== todoId) {
            remaining.push(todoItems[i]);
        }
    }
    todoItems = remaining;
    renderTodos();
    deleteTodoFromDb(currentUser.uid, todoId);
}

// -------------------------
// Saved Quiz History
// -------------------------

function refreshQuizHistory() {
    if (!currentUser) {
        return;
    }
    loadQuizResultsFromDb(currentUser.uid).then(function (results) {
        quizHistory = results || [];
        renderQuizHistory();
    });
}

function renderQuizHistory() {
    historyCountBadge.textContent = String(quizHistory.length);
    historyList.innerHTML = "";

    if (quizHistory.length === 0) {
        var empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "No saved quiz attempts yet. Complete the 15-question quiz to see your scores here!";
        historyList.appendChild(empty);
        return;
    }

    for (var i = 0; i < quizHistory.length; i++) {
        var entry = quizHistory[i];
        var card = document.createElement("div");
        card.className = "history-item";

        var left = document.createElement("div");
        var scoreEl = document.createElement("div");
        scoreEl.className = "history-score";
        scoreEl.textContent = entry.score + " / " + entry.totalQuestions + " (" + entry.percentage + "%)";

        var dateEl = document.createElement("div");
        dateEl.className = "history-meta";
        dateEl.textContent = entry.createdAtMs ? new Date(entry.createdAtMs).toLocaleString() : "Recent attempt";

        left.appendChild(scoreEl);
        left.appendChild(dateEl);

        var right = document.createElement("div");
        right.className = "history-right";

        var statsSpan = document.createElement("span");
        statsSpan.className = "history-meta";
        statsSpan.textContent = "Correct: " + entry.correctCount + " | Wrong: " + entry.wrongCount + " | Timed out: " + entry.timedOutCount + " | " + entry.timeSpentSeconds + "s";

        var rightBottom = document.createElement("div");
        rightBottom.className = "history-right-bottom";

        var sourceSpan = document.createElement("span");
        sourceSpan.className = "tag-pill";
        sourceSpan.textContent = entry.source === "firebase" ? "Firebase Cloud" : "Local Cache";

        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-delete";
        delBtn.innerHTML = "🗑️ Delete";
        var targetId = entry.id || entry.createdAtMs;
        (function (idToDelete) {
            delBtn.addEventListener("click", function (evt) {
                evt.stopPropagation();
                handleDeleteResult(idToDelete);
            });
        })(targetId);

        rightBottom.appendChild(sourceSpan);
        rightBottom.appendChild(delBtn);

        right.appendChild(statsSpan);
        right.appendChild(rightBottom);

        card.appendChild(left);
        card.appendChild(right);
        historyList.appendChild(card);
    }
}

function handleDeleteResult(resultId) {
    if (!currentUser) {
        return;
    }
    if (!confirm("Are you sure you want to delete this quiz result?")) {
        return;
    }

    var remaining = [];
    for (var i = 0; i < quizHistory.length; i++) {
        var currId = quizHistory[i].id || quizHistory[i].createdAtMs;
        if (currId !== resultId && quizHistory[i].id !== resultId) {
            remaining.push(quizHistory[i]);
        }
    }
    quizHistory = remaining;
    renderQuizHistory();
    deleteQuizResultFromDb(currentUser.uid, resultId);
}

function handleClearAllHistory() {
    if (!currentUser) {
        return;
    }
    if (!quizHistory || quizHistory.length === 0) {
        alert("No saved results to delete.");
        return;
    }
    if (confirm("Are you sure you want to delete all saved quiz results?")) {
        quizHistory = [];
        renderQuizHistory();
        clearAllQuizResultsFromDb(currentUser.uid);
    }
}

// -------------------------
// Setup button events & start app
// -------------------------

function setupApp() {
    tabLogin.addEventListener("click", function () {
        switchAuthMode("login");
    });
    tabSignup.addEventListener("click", function () {
        switchAuthMode("signup");
    });
    authForm.addEventListener("submit", handleAuthSubmit);

    logoutBtn.addEventListener("click", function () {
        stopAllTimers();
        logoutUser();
    });

    for (var i = 0; i < navPills.length; i++) {
        (function (pill) {
            pill.addEventListener("click", function () {
                openSection(pill.getAttribute("data-view"));
            });
        })(navPills[i]);
    }

    startQuizBtn.addEventListener("click", startQuiz);
    nextQuestionBtn.addEventListener("click", goToNextQuestion);
    retakeQuizBtn.addEventListener("click", startQuiz);
    viewHistoryBtn.addEventListener("click", function () {
        openSection("history");
    });

    todoForm.addEventListener("submit", handleAddTodo);
    for (var j = 0; j < filterChips.length; j++) {
        (function (chip) {
            chip.addEventListener("click", function () {
                currentTodoFilter = chip.getAttribute("data-filter");
                for (var k = 0; k < filterChips.length; k++) {
                    filterChips[k].classList.remove("active");
                }
                chip.classList.add("active");
                renderTodos();
            });
        })(filterChips[j]);
    }

    refreshHistoryBtn.addEventListener("click", refreshQuizHistory);
    if (clearAllHistoryBtn) {
        clearAllHistoryBtn.addEventListener("click", handleClearAllHistory);
    }

    switchAuthMode("login");

    watchAuthUser(function (user) {
        currentUser = user;
        stopAllTimers();
        updateHeaderForUser(user);

        if (user) {
            openSection("quiz");
            quizStartPanel.classList.remove("hidden");
            quizActivePanel.classList.add("hidden");
            quizResultPanel.classList.add("hidden");
            refreshTodos();
            refreshQuizHistory();
        } else {
            todoItems = [];
            quizHistory = [];
        }
    });
}

document.addEventListener("DOMContentLoaded", setupApp);
