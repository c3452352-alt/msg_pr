let visitorName = "";
let visitorGender = "";

let answers = {};

let shayariIndex = 0;
let questionIndex = 0;

let giftOpened = false;
let responseSaved = false;


// SHAYARI

const shayaris = [

    "Teri muskurahat se din mera ban jaata hai, ❤️\nTera ek message dil ko sukoon de jaata hai.",

    "Kuch log zindagi mein khaas ban jaate hain, 🌸\nBina wajah hi chehre par muskaan laate hain.",

    "Na jaane kya baat hai tum mein, 💗\nHar baar tumse baat karne ka mann karta hai."

];


// QUESTIONS

const questions = [

    {
        question: "Do you like me? 💗",
        options: ["YES 💗", "NO 🙈"],
        type: "like"
    },

    {
        question: "How did you feel when you first met me? 🥹",

        options: [
            "I felt happy 😊",
            "I was nervous 🙈",
            "I felt comfortable 💗",
            "I didn't feel anything 😅"
        ]
    },

    {
        question: "How do you feel when we talk? 💌",

        options: [
            "Happy 😊",
            "Special 🥰",
            "I smile without reason ❤️",
            "Normal 😅"
        ]
    }

];


// PAGE NAVIGATION

function nextPage(id) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(id).classList.add("active");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// START

function startSurprise() {

    const name = document.getElementById("visitorName").value.trim();

    if (!name) {
        alert("Please enter your name first 💗");
        return;
    }

    visitorName = name;

    answers = {};

    answers["Visitor Name"] = visitorName;

    responseSaved = false;

    nextPage("gender");
}


// GENDER

function selectGender(gender) {

    visitorGender = gender;

    answers["Gender"] = gender;

    const giver = document.getElementById("giver");
    const receiver = document.getElementById("receiver");

    if (gender === "Girl") {

        giver.textContent = "👦🏻";
        receiver.textContent = "👧🏻";

        document.getElementById("flowerMessage").textContent =
            "A boy is giving flowers to you! 💐";

    } else {

        giver.textContent = "👧🏻";
        receiver.textContent = "👦🏻";

        document.getElementById("flowerMessage").textContent =
            "A girl has brought flowers for you! 🌹";
    }

    nextPage("flower");
}


// SHAYARI

function nextShayari() {

    if (shayariIndex < shayaris.length) {

        document.getElementById("shayariText").innerText =
            shayaris[shayariIndex];

        shayariIndex++;

    } else {

        shayariIndex = 0;

        questionIndex = 0;

        nextPage("questions");

        loadQuestion();
    }
}


// LOAD QUESTION

function loadQuestion() {

    const area = document.getElementById("questionArea");

    const current = questions[questionIndex];

    area.innerHTML = `
        <div class="question-box">

            <h2>${current.question}</h2>

            ${current.options.map((option, index) => `
                <button onclick="selectAnswer(${index})">
                    ${option}
                </button>
            `).join("")}

        </div>
    `;
}


// SELECT ANSWER

function selectAnswer(index) {

    const current = questions[questionIndex];

    const answer = current.options[index];

    answers[current.question] = answer;

    // IF NO, ASK CRUSH NAME

    if (current.type === "like" && answer.startsWith("NO")) {

        document.getElementById("questionArea").innerHTML = `

            <h2>Ohhh! 😭💔</h2>

            <h2>Then tell me, whose name do you like? 👀❤️</h2>

            <input
                type="text"
                id="crushName"
                placeholder="Enter their name..."
                maxlength="80"
            >

            <br>

            <button onclick="saveCrushName()">
                Submit 💗
            </button>

        `;

        return;
    }

    nextQuestion();
}


// SAVE CRUSH NAME

function saveCrushName() {

    const name = document.getElementById("crushName").value.trim();

    if (!name) {

        alert("Please enter a name! 😂");

        return;
    }

    answers["Name of the person they like"] = name;

    document.getElementById("questionArea").innerHTML = `

        <h2>Ohhh! So that's the name! 👀😂</h2>

        <button onclick="nextQuestion()">
            Continue 💗
        </button>

    `;
}


// NEXT QUESTION

function nextQuestion() {

    questionIndex++;

    if (questionIndex < questions.length) {

        loadQuestion();

    } else {

        nextPage("flowers");
    }
}


// FLOWER CHOICE

function chooseFlower(flower) {

    answers["Favourite flower"] = flower;

    nextPage("gift");
}


// OPEN GIFT

function openGift() {

    if (giftOpened) {
        return;
    }

    giftOpened = true;

    document.getElementById("giftBox").style.display = "none";

    document.getElementById("giftSurprise").style.display = "block";

    document.getElementById("giftNext").style.display = "inline-block";

    answers["Mystery gift"] =
        "Opened - Teddy, Hearts and Roses 💗";
}


// SAVE RESPONSE

async function saveResponse() {

    try {

        const response = await fetch("/save-response", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                name: visitorName,

                answers: answers

            })

        });

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message || "Response could not be saved"
            );

        }

        responseSaved = true;

        return true;

    } catch (error) {

        console.error("Saving error:", error);

        alert(
            "Your response could not be saved. Please try again."
        );

        return false;
    }
}


// FINAL ANSWER

async function finish(answer) {

    if (responseSaved) {
        return;
    }

    answers["Would you like to meet me again?"] = answer;

    const buttons = document.querySelectorAll("#final button");

    buttons.forEach(button => {
        button.disabled = true;
    });

    document.getElementById("finalMessage").textContent =
        answer === "Yes"
        ? "Yayyy! Looking forward to it! 🥰💗"
        : "That's okay! Thank you for being honest. ❤️";

    const saved = await saveResponse();

    if (saved) {

        document.getElementById("savedMessage").textContent =
            "Your answers have been saved successfully! 💗";

        nextPage("complete");

    } else {

        buttons.forEach(button => {
            button.disabled = false;
        });

        document.getElementById("finalMessage").textContent =
            "Something went wrong. Please try again!";

    }
}