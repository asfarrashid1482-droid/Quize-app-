// 15 English quiz questions (3 options each: A, B, C)
var quizQuestions = [
    {
        category: "Science",
        question: "Which planet in our solar system rotates on its side at an axial tilt of nearly 98 degrees?",
        options: ["Uranus", "Neptune", "Saturn"],
        correctIndex: 0,
        explanation: "Uranus has an extreme axial tilt of about 98 degrees, so it appears to roll around the Sun."
    },
    {
        category: "Technology",
        question: "What does HTTP stand for in web communications?",
        options: [
            "HyperText Transfer Protocol",
            "High Transmission Terminal Process",
            "Hyperlink Tracking Transport Path"
        ],
        correctIndex: 0,
        explanation: "HTTP stands for HyperText Transfer Protocol, which powers web data transfer."
    },
    {
        category: "Geography",
        question: "Which river is the longest in South America and carries the largest water volume on Earth?",
        options: ["Orinoco River", "Amazon River", "Parana River"],
        correctIndex: 1,
        explanation: "The Amazon River carries more water than any other river in the world."
    },
    {
        category: "Science",
        question: "Which gas makes up approximately 78% of Earth's atmosphere?",
        options: ["Oxygen", "Carbon Dioxide", "Nitrogen"],
        correctIndex: 2,
        explanation: "Earth's dry atmosphere is roughly 78% nitrogen and 21% oxygen."
    },
    {
        category: "History",
        question: "In which year did humans first land on the Moon during the Apollo 11 mission?",
        options: ["1965", "1969", "1972"],
        correctIndex: 1,
        explanation: "Apollo 11 landed on the Moon on July 20, 1969."
    },
    {
        category: "Technology",
        question: "Which data structure operates strictly on a Last-In, First-Out (LIFO) principle?",
        options: ["Queue", "Stack", "Linked List"],
        correctIndex: 1,
        explanation: "A stack removes the most recently added item first (LIFO)."
    },
    {
        category: "Literature",
        question: "Who wrote the classic dystopian novel '1984'?",
        options: ["George Orwell", "Aldous Huxley", "Ray Bradbury"],
        correctIndex: 0,
        explanation: "George Orwell published '1984' in 1949."
    },
    {
        category: "Biology",
        question: "Which organelle is known as the powerhouse of a eukaryotic cell because it generates ATP?",
        options: ["Ribosome", "Golgi Apparatus", "Mitochondrion"],
        correctIndex: 2,
        explanation: "Mitochondria produce ATP, the cell's main source of chemical energy."
    },
    {
        category: "Geography",
        question: "Mount Kilimanjaro, the highest free-standing mountain in the world, is located in which country?",
        options: ["Kenya", "Tanzania", "Ethiopia"],
        correctIndex: 1,
        explanation: "Mount Kilimanjaro is located in northeastern Tanzania."
    },
    {
        category: "Physics",
        question: "Approximately how fast does light travel in a vacuum?",
        options: ["300,000 km per second", "150,000 km per second", "30,000 km per second"],
        correctIndex: 0,
        explanation: "Light travels at nearly 300,000 kilometers per second in a vacuum."
    },
    {
        category: "Chemistry",
        question: "What is the chemical symbol for the element Gold?",
        options: ["Gd", "Ag", "Au"],
        correctIndex: 2,
        explanation: "Au comes from 'aurum', the Latin word for gold."
    },
    {
        category: "Technology",
        question: "Who is widely credited as the world's first computer programmer for her work on the Analytical Engine?",
        options: ["Grace Hopper", "Ada Lovelace", "Margaret Hamilton"],
        correctIndex: 1,
        explanation: "Ada Lovelace wrote the first algorithm intended for Babbage's Analytical Engine."
    },
    {
        category: "Logic & Math",
        question: "What is the sum of the interior angles of any triangle on a flat plane?",
        options: ["180 degrees", "270 degrees", "360 degrees"],
        correctIndex: 0,
        explanation: "The three interior angles of a flat triangle always add up to 180 degrees."
    },
    {
        category: "Culture & Arts",
        question: "Which famous Renaissance painting by Leonardo da Vinci is displayed in the Louvre Museum in Paris?",
        options: ["The Starry Night", "Mona Lisa", "The Birth of Venus"],
        correctIndex: 1,
        explanation: "Leonardo da Vinci's 'Mona Lisa' is displayed at the Louvre Museum."
    },
    {
        category: "General Knowledge",
        question: "Which ocean is the deepest and largest on Earth?",
        options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean"],
        correctIndex: 2,
        explanation: "The Pacific Ocean is both the largest and deepest ocean on Earth."
    }
];
