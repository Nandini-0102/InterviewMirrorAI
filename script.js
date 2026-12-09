
// ===============================
// InterviewMirror AI
// ===============================


// ===============================
// Interview Questions
// ===============================

const questions = {

    "Software Developer": [
        "Tell me about yourself.",
        "Explain a project you worked on.",
        "What is the difference between let, const and var?",
        "What is object-oriented programming?",
        "What is the difference between an array and a linked list?"
    ],

    "Data Analyst": [
        "What is data cleaning?",
        "How do you handle missing data?",
        "What is the difference between mean and median?",
        "What is data visualization?",
        "Tell me about yourself."
    ],

    "Cybersecurity Analyst": [
        "What is phishing?",
        "How would you secure a website?",
        "What is the CIA triad?",
        "What is the difference between authentication and authorization?",
        "Tell me about yourself."
    ]

};


// ===============================
// Current Question
// ===============================

let currentQuestion = "";


// ===============================
// Generate Question
// ===============================

function generateQuestion() {

    const role = document.getElementById("role").value;

    const roleQuestions = questions[role];

    if (!roleQuestions) {

        document.getElementById("question").innerText =
            "Please select a role.";

        return;
    }

    const randomIndex =
        Math.floor(Math.random() * roleQuestions.length);

    currentQuestion = roleQuestions[randomIndex];

    document.getElementById("question").innerText =
        currentQuestion;

    // Clear previous answer
    document.getElementById("answer").value = "";

    // Clear previous feedback
    document.getElementById("result").innerText =
        "Your feedback will appear here.";

    // Clear voice status
    document.getElementById("voiceStatus").innerText = "";
}


// ===============================
// SPEECH RECOGNITION
// ===============================

let recognition = null;

let finalTranscript = "";


function startListening() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;


    // Check browser support
    if (!SpeechRecognition) {

        document.getElementById("voiceStatus").innerText =
            "❌ Speech recognition is not supported in this browser.";

        return;
    }


    // Create speech recognition
    recognition = new SpeechRecognition();


    // Settings
    recognition.continuous = true;

    recognition.interimResults = true;

    recognition.lang = "en-IN";


    // Start with empty answer
    finalTranscript = "";

    document.getElementById("answer").value = "";


    // When listening starts
    recognition.onstart = function () {

        document.getElementById("voiceStatus").innerText =
            "🎙️ Listening... Speak your answer.";
    };


    // When speech is detected
    recognition.onresult = function (event) {

        let currentTranscript = "";


        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {

            const transcript =
                event.results[i][0].transcript;


            if (event.results[i].isFinal) {

                finalTranscript += transcript + " ";

            } else {

                currentTranscript += transcript;
            }
        }


        // Put speech into answer box
        document.getElementById("answer").value =
            finalTranscript + currentTranscript;
    };


    // Voice error
    recognition.onerror = function (event) {

        document.getElementById("voiceStatus").innerText =
            "❌ Voice error: " + event.error;

        console.error(
            "Speech recognition error:",
            event.error
        );
    };


    // Listening stopped
    recognition.onend = function () {

        document.getElementById("answer").value =
            finalTranscript.trim();


        if (finalTranscript.trim() !== "") {

            document.getElementById("voiceStatus").innerText =
                "✅ Speech captured.";

        } else {

            document.getElementById("voiceStatus").innerText =
                "⚠️ No speech was detected. Please try again.";
        }
    };


    // Start microphone
    try {

        recognition.start();

    } catch (error) {

        document.getElementById("voiceStatus").innerText =
            "❌ Unable to start microphone. Please try again.";

        console.error(error);
    }
}


// ===============================
// STOP LISTENING
// ===============================

function stopListening() {

    if (recognition) {

        recognition.stop();

        document.getElementById("voiceStatus").innerText =
            "⏹️ Recording stopped.";
    }
}


// ===============================
// ANALYZE ANSWER
// ===============================

async function analyzeAnswer() {

    const answer =
        document.getElementById("answer").value.trim();

    const result =
        document.getElementById("result");


    // Check question
    if (currentQuestion === "") {

        result.innerText =
            "Please generate an interview question first.";

        return;
    }


    // Check answer
    if (answer === "") {

        result.innerText =
            "Please speak or type your answer.";

        return;
    }


    // Show loading message
    result.innerText =
        "🤖 Analyzing your answer...";


    try {

        const role =
            document.getElementById("role").value;


        // AI Prompt
        const prompt = `

You are a professional interview coach.

Candidate Role:
${role}

Interview Question:
${currentQuestion}

Candidate Answer:
${answer}

Analyze the candidate's interview answer.

Give the result in this format:

Confidence Score: __/100

Communication Score: __/100

Technical Score: __/100

Strengths:
- 
- 

Weaknesses:
- 
- 

Improved Answer:
Write a better version of the candidate's answer.

Final Feedback:
Give short, clear and beginner-friendly advice.

Be supportive and constructive.
Do not be harsh.

`;


        // Send request to backend
        const response = await fetch(
            "https://interviewmirrorai.onrender.com/api/analyze",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    prompt: prompt
                })
            }
        );


        // Convert response to JSON
        const data =
            await response.json();


        // Check backend error
        if (!response.ok) {

            throw new Error(
                data.error || "Analysis failed."
            );
        }


        // Display AI feedback
        result.innerText =
            data.feedback || "No feedback generated.";


    } catch (error) {

        console.error(
            "Error:",
            error
        );

        result.innerText =
            "❌ Error: " + error.message;
    }
}
