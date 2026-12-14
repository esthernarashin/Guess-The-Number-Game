
let previousGuesses = [];
let history = [];

let secretNumber;
let computerGuess;

let userGuesses = 0;
let computerGuesses = 0;

let currentPhase = "player";
let userWon = false;
let computerWon = false;


// start a new game
function startGame() {

    previousGuesses = [];
    history = [];

    userGuesses = 0;
    computerGuesses = 0;

    userWon = false;
    computerWon = false;

    secretNumber = generateNumber();
    currentPhase = "player";

    document.getElementById("guessHistory").textContent = "No guesses yet.";
    document.getElementById("feedback").textContent = "Enter your first guess!";
    document.getElementById("guessCount").textContent = "0";
    document.getElementById("gameStatus").textContent = "Your turn";

    document.getElementById("guessLabel").textContent = "Enter Your Guess";
    document.getElementById("guessInput").placeholder = "Enter a 3-digit number";
    document.getElementById("guessInput").value = "";

    document.getElementById("inputHelp").textContent =
        "Enter 3 different digits from 1 to 9.";

    document.getElementById("submitButton").disabled = false;
    document.getElementById("guessInput").disabled = false;
    document.getElementById("submitButton").textContent = "SUBMIT GUESS";
}


// decides what to do with the input based on whose turn it is
function handleSubmit() {

    let input = document.getElementById("guessInput").value.trim();

    if (currentPhase == "player") {
        handlePlayerGuess(input);

    } else if (currentPhase == "chooseNumber") {
        handleSecretNumber(input);

    } else if (currentPhase == "computer") {
        handleComputerFeedback(input);
    }
}


// handles player's guess and gives feedback
function handlePlayerGuess(guess) {

    if (!isValidNumber(guess)) {
        showFeedback("Enter 3 different digits from 1 to 9.");
        return;
    }

    userGuesses++;

    let feedback = provideFeedback(secretNumber, guess);

    addHistory("You: " + guess + " → " + (feedback || "No match"));

    document.getElementById("guessCount").textContent = userGuesses;
    document.getElementById("guessInput").value = "";

    if (guess == secretNumber) {

        userWon = true;
        showFeedback("You got it! The number was " + secretNumber + ".");
        beginComputerTurn();
        return;
    }

    showFeedback("Your feedback: " + (feedback || "No match"));

    if (userGuesses >= 7) {

        showFeedback("You've run out of guesses! The number was " + secretNumber + ".");
        beginComputerTurn();
        return;
    }

    document.getElementById("inputHelp").textContent =
        "You have " + (7 - userGuesses) + " guesses remaining.";
}


// prompt the player to guess a 3 digit number with values 1-9 
function beginComputerTurn() {

    currentPhase = "chooseNumber";

    document.getElementById("gameStatus").textContent = "Computer's turn";
    document.getElementById("guessLabel").textContent = "Choose Your Secret Number";

    document.getElementById("guessInput").placeholder = "Enter your secret number";

    document.getElementById("inputHelp").textContent =
        "Choose 3 different digits from 1 to 9.";

    document.getElementById("feedback").textContent =
        "Now it's the computer's turn!";

    document.getElementById("guessCount").textContent = "0";
    document.getElementById("guessInput").value = "";
}


// receives the player's secret number.
function handleSecretNumber(number) {

    if (!isValidNumber(number)) {
        showFeedback("Enter 3 different digits from 1 to 9.");
        return;
    }

    previousGuesses = [];
    history = [];
    computerGuesses = 0;

    currentPhase = "computer";

    computerGuess = generateNumber();
    previousGuesses.push(computerGuess);

    showComputerGuess();
}


// display the computer's guess.
function showComputerGuess() {

    document.getElementById("gameStatus").textContent =
        "Computer's turn - Guess " + (computerGuesses + 1) + " of 7";

    document.getElementById("guessLabel").textContent =
        "Enter Feedback for the Computer";

    document.getElementById("guessInput").placeholder =
        "Enter + and - feedback";

    document.getElementById("inputHelp").textContent =
        "+ = correct position | - = wrong position | 0 = no match";

    document.getElementById("feedback").textContent =
        "Computer guesses: " + computerGuess;

    document.getElementById("guessCount").textContent =
        computerGuesses;

    document.getElementById("guessInput").value = "";
}


// recieves feedback for the computer's guess.
function handleComputerFeedback(feedback) {

    feedback = feedback.trim();

    if (feedback == "0" || feedback.toLowerCase() == "none") {
        feedback = "";
    }

    if (!isValidFeedback(feedback)) {
        showFeedback("Invalid feedback. Use +, -, or 0.");
        return;
    }

    feedback = normalizeFeedback(feedback);

    if (feedback == "+++") {

        computerGuesses++;
        computerWon = true;

        addHistory("Computer: " + computerGuess + " → +++");

        showFeedback("Computer guessed your number correctly!");
        endGame();
        return;
    }

    let updatedHistory = history.concat([
        {
            guess: computerGuess,
            feedback: feedback
        }
    ]);

    let workingGuesses = receiveFeedback(
        computerGuess,
        feedback,
        updatedHistory
    );

    if (workingGuesses.length == 0) {
        showFeedback("This feedback is inconsistent. Try again.");
        return;
    }

    computerGuesses++;

    history.push({
        guess: computerGuess,
        feedback: feedback
    });

    addHistory(
        "Computer: " + computerGuess + " → " + (feedback || "No match")
    );

    document.getElementById("guessCount").textContent = computerGuesses;

    if (computerGuesses >= 7) {
        showFeedback("Computer ran out of guesses!");
        endGame();
        return;
    }

    let nextGuess = makeGuess(workingGuesses);

    if (nextGuess == null) {
        showFeedback("No possible guesses remain.");
        endGame();
        return;
    }

    computerGuess = nextGuess;

    showComputerGuess();
}


// determines who wins
function endGame() {

    currentPhase = "finished";

    let result = "";

    if (userWon && computerWon) {

        if (userGuesses < computerGuesses) {
            result = "You won!";

        } else if (computerGuesses < userGuesses) {
            result = "Computer won!";

        } else {
            result = "It's a tie!";
        }

    } else if (userWon) {
        result = "You won!";

    } else if (computerWon) {
        result = "Computer won!";

    } else if (computerGuesses > userGuesses) {
        result = "You won!";

    } else if (computerGuesses < userGuesses) {
        result = "Computer won!";

    } else {
        result = "It's a tie!";
    }

    showFeedback(result);

    document.getElementById("gameStatus").textContent = "Game Over";
    document.getElementById("inputHelp").textContent = "Click Restart Game to play again.";

    document.getElementById("submitButton").disabled = true;
    document.getElementById("guessInput").disabled = true;
}


// validates a three-digit number.
function isValidNumber(number) {

    if (!/^[1-9]{3}$/.test(number)) {
        return false;
    }

    return new Set(number).size == 3;
}


// generate a random number 
function generateNumber() {

    let raw = [];

    while (raw.length < 3) {

        let digit = Math.floor(Math.random() * 9) + 1;

        if (!raw.includes(digit)) {
            raw.push(digit);
        }
    }

    return raw.join("");
}


// provides feedback for guess
function provideFeedback(number, guess) {

    let plus = 0;
    let minus = 0;

    for (let i = 0; i < guess.length; i++) {

        if (guess[i] == number[i]) {
            plus++;

        } else if (number.includes(guess[i])) {
            minus++;
        }
    }

    return "+".repeat(plus) + "-".repeat(minus);
}


// check if feedback is valid 
function isValidFeedback(feedback) {

    if (feedback.length > 3) {
        return false;
    }

    for (let symbol of feedback) {

        if (symbol != "+" && symbol != "-") {
            return false;
        }
    }

    return true;
}


// sorts feedback so +'s come first
function normalizeFeedback(feedback) {

    let plus = 0;
    let minus = 0;

    for (let symbol of feedback) {

        if (symbol == "+") {
            plus++;

        } else if (symbol == "-") {
            minus++;
        }
    }

    return "+".repeat(plus) + "-".repeat(minus);
}


// Generates possible Patterns.
function generatePatterns(guess, plusCount) {

    let patterns = [];

    function buildPatterns(start, selected) {

        if (selected.length == plusCount) {

            let pattern = ["_", "_", "_"];

            for (let position of selected) {
                pattern[position] = guess[position];
            }

            patterns.push(pattern.join(""));
            return;
        }

        for (let i = start; i < 3; i++) {

            selected.push(i);
            buildPatterns(i + 1, selected);
            selected.pop();
        }
    }

    buildPatterns(0, []);

    return patterns;
}


// generate all valid 3 digit numbers with digits from 1-9
function generateAllNumbers() {

    let numbers = [];

    for (let a = 1; a <= 9; a++) {

        for (let b = 1; b <= 9; b++) {

            for (let c = 1; c <= 9; c++) {

                if (a != b && a != c && b != c) {
                    numbers.push("" + a + b + c);
                }
            }
        }
    }

    return numbers;
}


// check whether a number matches a pattern
function matchesPattern(number, pattern) {

    for (let i = 0; i < 3; i++) {

        if (pattern[i] != "_" && number[i] != pattern[i]) {
            return false;
        }
    }

    return true;
}


// uses feedback to narrow down potential guesses
function receiveFeedback(guess, userFeedback, history) {

    let plusCount = 0;

    for (let symbol of userFeedback) {

        if (symbol == "+") {
            plusCount++;
        }
    }

    let patterns = generatePatterns(guess, plusCount);
    let allNumbers = generateAllNumbers();

    let workingGuesses = [];

    for (let number of allNumbers) {

        let patternMatch = false;

        for (let pattern of patterns) {

            if (matchesPattern(number, pattern)) {
                patternMatch = true;
                break;
            }
        }

        if (!patternMatch) {
            continue;
        }

        let consistent = true;

        for (let previous of history) {

            let result = provideFeedback(number, previous.guess);

            if (result != previous.feedback) {
                consistent = false;
                break;
            }
        }

        if (consistent) {
            workingGuesses.push(number);
        }
    }

    return workingGuesses;
}


// chooses the computer's next guess
function makeGuess(workingGuesses) {

    let availableGuesses = [];

    for (let number of workingGuesses) {

        if (!previousGuesses.includes(number)) {
            availableGuesses.push(number);
        }
    }

    if (availableGuesses.length == 0) {
        return null;
    }

    let random = Math.floor(Math.random() * availableGuesses.length);

    let guess = availableGuesses[random];

    previousGuesses.push(guess);

    return guess;
}


// displays feedback
function showFeedback(message) {
    document.getElementById("feedback").textContent = message;
}


// compute guess in history
function addHistory(message) {

    let entry = document.createElement("p");
    entry.textContent = message;

    document.getElementById("guessHistory").appendChild(entry);
}


// Connects buttons.
document.getElementById("submitButton").addEventListener("click", handleSubmit);

document.getElementById("restartButton").addEventListener("click", startGame);

document.getElementById("guessInput").addEventListener("keydown", function(event) {

    if (event.key == "Enter") {
        handleSubmit();
    }
});

startGame();
