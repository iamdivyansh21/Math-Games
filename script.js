// Game state variables
let currentGame = '';
let currentDifficulty = 'easy';
let currentQuestion = 1;
let totalQuestions = 10;
let score = 0;
let streak = 0;
let correctAnswers = 0;
let currentAnswer = 0;
let questions = [];
let storyMode = false;
let currentLanguage = 'english';

// Sound effects (using Web Audio API)
let audioContext;
try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
} catch (e) {
    console.log('Web Audio API not supported');
    audioContext = null;
}

// Difficulty settings
const difficultySettings = {
    easy: {
        addition: { min: 1, max: 10 },
        subtraction: { min: 1, max: 10 },
        multiplication: { min: 1, max: 5 }
    },
    medium: {
        addition: { min: 10, max: 50 },
        subtraction: { min: 10, max: 50 },
        multiplication: { min: 1, max: 10 }
    },
    hard: {
        addition: { min: 50, max: 100 },
        subtraction: { min: 50, max: 100 },
        multiplication: { min: 10, max: 15 }
    }
};

// Encouragement messages
const encouragementMessages = {
    correct: [
        "🎉 Amazing! You're so smart!",
        "⭐ Fantastic work!",
        "🌟 Brilliant! Keep it up!",
        "🎯 Perfect! You're on fire!",
        "🚀 Outstanding! Math superstar!",
        "💫 Excellent! You rock!",
        "🏆 Incredible! Well done!",
        "✨ Wonderful! You're awesome!"
    ],
    incorrect: [
        "🤔 Not quite, but you're learning!",
        "💪 Keep trying! You've got this!",
        "🎯 Close! Try again!",
        "🌟 Don't give up! You're doing great!",
        "💡 Almost there! Think again!",
        "🎮 Practice makes perfect!",
        "🚀 You're getting better each time!",
        "⭐ Every mistake helps you learn!"
    ]
};

// Story templates for gamified problems
const storyTemplates = {
    english: {
        addition: {
            themes: [
                {
                    character: '🦸‍♂️',
                    name: 'Captain Math',
                    scenarios: [
                        'found {num1} magic crystals and discovered {num2} more',
                        'rescued {num1} citizens and then saved {num2} more',
                        'collected {num1} power gems and found {num2} additional ones',
                        'defeated {num1} robots and then destroyed {num2} more'
                    ],
                    items: ['💎', '👥', '💎', '🤖'],
                    question: 'How many {item} does {name} have now?'
                },
                {
                    character: '🧙‍♀️',
                    name: 'Wizard Luna',
                    scenarios: [
                        'brewed {num1} magic potions and created {num2} more',
                        'cast {num1} spells and then performed {num2} additional spells',
                        'gathered {num1} magical herbs and picked {num2} more',
                        'summoned {num1} magical creatures and called {num2} more'
                    ],
                    items: ['🧪', '✨', '🌿', '🦋'],
                    question: 'How many {item} does {name} have in total?'
                },
                {
                    character: '🐻',
                    name: 'Honey Bear',
                    scenarios: [
                        'found {num1} honey pots and discovered {num2} more',
                        'caught {num1} fish and then caught {num2} more',
                        'picked {num1} berries and found {num2} additional berries',
                        'collected {num1} acorns and gathered {num2} more'
                    ],
                    items: ['🍯', '🐟', '🫐', '🌰'],
                    question: 'How many {item} does {name} have altogether?'
                }
            ]
        },
        subtraction: {
            themes: [
                {
                    character: '🦸‍♂️',
                    name: 'Captain Math',
                    scenarios: [
                        'had {num1} energy shields but {num2} were damaged in battle',
                        'collected {num1} coins but spent {num2} at the hero shop',
                        'had {num1} power crystals but used {num2} to defeat the villain',
                        'owned {num1} gadgets but gave {num2} to fellow heroes'
                    ],
                    items: ['🛡️', '🪙', '💎', '⚙️'],
                    question: 'How many {item} does {name} have left?'
                },
                {
                    character: '🧙‍♀️',
                    name: 'Wizard Luna',
                    scenarios: [
                        'had {num1} spell books but lent {num2} to apprentices',
                        'collected {num1} magic stars but used {num2} for a powerful spell',
                        'had {num1} magical flowers but {num2} wilted overnight',
                        'owned {num1} crystal balls but {num2} cracked during practice'
                    ],
                    items: ['📚', '⭐', '🌸', '🔮'],
                    question: 'How many {item} does {name} have remaining?'
                },
                {
                    character: '🐻',
                    name: 'Honey Bear',
                    scenarios: [
                        'had {num1} honey jars but ate {num2} for breakfast',
                        'collected {num1} berries but shared {num2} with friends',
                        'had {num1} fish but cooked {num2} for dinner',
                        'found {num1} nuts but buried {num2} for winter'
                    ],
                    items: ['🍯', '🫐', '🐟', '🥜'],
                    question: 'How many {item} does {name} have left?'
                }
            ]
        },
        multiplication: {
            themes: [
                {
                    character: '🦸‍♂️',
                    name: 'Captain Math',
                    scenarios: [
                        'has {num1} teams of heroes, with {num2} heroes in each team',
                        'collected {num1} boxes of power crystals, with {num2} crystals in each box',
                        'built {num1} rows of defense towers, with {num2} towers in each row',
                        'has {num1} groups of gadgets, with {num2} gadgets in each group'
                    ],
                    items: ['🦸‍♂️', '💎', '🗼', '⚙️'],
                    question: 'How many {item} does {name} have in total?'
                },
                {
                    character: '🧙‍♀️',
                    name: 'Wizard Luna',
                    scenarios: [
                        'has {num1} shelves of spell books, with {num2} books on each shelf',
                        'planted {num1} rows of magical flowers, with {num2} flowers in each row',
                        'has {num1} bags of magic dust, with {num2} pinches in each bag',
                        'created {num1} circles of power, with {num2} runes in each circle'
                    ],
                    items: ['📚', '🌸', '✨', '🔮'],
                    question: 'How many {item} does {name} have altogether?'
                },
                {
                    character: '🐻',
                    name: 'Honey Bear',
                    scenarios: [
                        'has {num1} hives, with {num2} honey combs in each hive',
                        'planted {num1} berry bushes, with {num2} berries on each bush',
                        'has {num1} fishing spots, catching {num2} fish at each spot',
                        'found {num1} trees, with {num2} acorns under each tree'
                    ],
                    items: ['🍯', '🫐', '🐟', '🌰'],
                    question: 'How many {item} does {name} have in total?'
                }
            ]
        }
    },
    hindi: {
        addition: {
            themes: [
                {
                    character: '🦸‍♂️',
                    name: 'कैप्टन मैथ',
                    scenarios: [
                        'को {num1} जादुई क्रिस्टल मिले और उसने {num2} और खोजे',
                        'ने {num1} नागरिकों को बचाया और फिर {num2} और को बचाया',
                        'ने {num1} पावर जेम्स इकट्ठे किए और {num2} और मिले',
                        'ने {num1} रोबोट्स को हराया और फिर {num2} और को नष्ट किया'
                    ],
                    items: ['💎', '👥', '💎', '🤖'],
                    question: '{name} के पास अब कुल कितने {item} हैं?'
                },
                {
                    character: '🧙‍♀️',
                    name: 'जादूगरनी लूना',
                    scenarios: [
                        'ने {num1} जादुई पोशन बनाए और {num2} और तैयार किए',
                        'ने {num1} जादू किए और फिर {num2} और जादू किए',
                        'ने {num1} जादुई जड़ी-बूटियां इकट्ठी कीं और {num2} और तोड़ीं',
                        'ने {num1} जादुई जीव बुलाए और {num2} और को बुलाया'
                    ],
                    items: ['🧪', '✨', '🌿', '🦋'],
                    question: '{name} के पास कुल कितने {item} हैं?'
                },
                {
                    character: '🐻',
                    name: 'शहद भालू',
                    scenarios: [
                        'को {num1} शहद के बर्तन मिले और उसने {num2} और खोजे',
                        'ने {num1} मछलियां पकड़ीं और फिर {num2} और पकड़ीं',
                        'ने {num1} बेरीज तोड़ीं और {num2} और मिलीं',
                        'ने {num1} बादाम इकट्ठे किए और {num2} और जमा किए'
                    ],
                    items: ['🍯', '🐟', '🫐', '🌰'],
                    question: '{name} के पास कुल कितने {item} हैं?'
                }
            ]
        },
        subtraction: {
            themes: [
                {
                    character: '🦸‍♂️',
                    name: 'कैप्टन मैथ',
                    scenarios: [
                        'के पास {num1} एनर्जी शील्ड थीं लेकिन लड़ाई में {num2} टूट गईं',
                        'के पास {num1} सिक्के थे लेकिन हीरो शॉप में {num2} खर्च किए',
                        'के पास {num1} पावर क्रिस्टल थे लेकिन खलनायक को हराने के लिए {num2} इस्तेमाल किए',
                        'के पास {num1} गैजेट्स थे लेकिन साथी हीरो को {num2} दे दिए'
                    ],
                    items: ['🛡️', '🪙', '💎', '⚙️'],
                    question: '{name} के पास अब कितने {item} बचे हैं?'
                },
                {
                    character: '🧙‍♀️',
                    name: 'जादूगरनी लूना',
                    scenarios: [
                        'के पास {num1} जादुई किताबें थीं लेकिन {num2} शिष्यों को दे दीं',
                        'के पास {num1} जादुई तारे थे लेकिन एक शक्तिशाली जादू के लिए {num2} इस्तेमाल किए',
                        'के पास {num1} जादुई फूल थे लेकिन रात में {num2} मुरझा गए',
                        'के पास {num1} क्रिस्टल बॉल्स थे लेकिन अभ्यास के दौरान {num2} टूट गए'
                    ],
                    items: ['📚', '⭐', '🌸', '🔮'],
                    question: '{name} के पास अब कितने {item} बचे हैं?'
                },
                {
                    character: '🐻',
                    name: 'शहद भालू',
                    scenarios: [
                        'के पास {num1} शहद के बर्तन थे लेकिन नाश्ते में {num2} खा गए',
                        'के पास {num1} बेरीज थीं लेकिन दोस्तों के साथ {num2} बांट दीं',
                        'के पास {num1} मछलियां थीं लेकिन रात के खाने के लिए {num2} पकाईं',
                        'के पास {num1} नट्स थे लेकिन सर्दी के लिए {num2} दबा दिए'
                    ],
                    items: ['🍯', '🫐', '🐟', '🥜'],
                    question: '{name} के पास अब कितने {item} बचे हैं?'
                }
            ]
        },
        multiplication: {
            themes: [
                {
                    character: '🦸‍♂️',
                    name: 'कैप्टन मैथ',
                    scenarios: [
                        'के पास {num1} हीरो टीमें हैं, हर टीम में {num2} हीरो हैं',
                        'के पास {num1} पावर क्रिस्टल के डिब्बे हैं, हर डिब्बे में {num2} क्रिस्टल हैं',
                        'ने {num1} पंक्तियों में रक्षा टावर बनाए, हर पंक्ति में {num2} टावर हैं',
                        'के पास {num1} गैजेट्स के समूह हैं, हर समूह में {num2} गैजेट्स हैं'
                    ],
                    items: ['🦸‍♂️', '💎', '🗼', '⚙️'],
                    question: '{name} के पास कुल कितने {item} हैं?'
                },
                {
                    character: '🧙‍♀️',
                    name: 'जादूगरनी लूना',
                    scenarios: [
                        'के पास {num1} जादुई किताबों की अलमारियां हैं, हर अलमारी में {num2} किताबें हैं',
                        'ने {num1} पंक्तियों में जादुई फूल लगाए, हर पंक्ति में {num2} फूल हैं',
                        'के पास {num1} जादुई धूल के थैले हैं, हर थैले में {num2} चुटकी धूल है',
                        'ने {num1} शक्ति के चक्र बनाए, हर चक्र में {num2} रून हैं'
                    ],
                    items: ['📚', '🌸', '✨', '🔮'],
                    question: '{name} के पास कुल कितने {item} हैं?'
                },
                {
                    character: '🐻',
                    name: 'शहद भालू',
                    scenarios: [
                        'के पास {num1} छत्ते हैं, हर छत्ते में {num2} शहद के कक्ष हैं',
                        'ने {num1} बेरी की झाड़ियां लगाईं, हर झाड़ी पर {num2} बेरीज हैं',
                        'के पास {num1} मछली पकड़ने की जगहें हैं, हर जगह {num2} मछलियां मिलती हैं',
                        'को {num1} पेड़ मिले, हर पेड़ के नीचे {num2} बादाम हैं'
                    ],
                    items: ['🍯', '🫐', '🐟', '🌰'],
                    question: '{name} के पास कुल कितने {item} हैं?'
                }
            ]
        }
    }
};

// Initialize the game
document.addEventListener('DOMContentLoaded', function() {
    setupDifficultyButtons();
    setupKeyboardEvents();
    createFloatingParticles();
    updateGameButtonLabels();
});

// Setup difficulty button events
function setupDifficultyButtons() {
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            difficultyButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentDifficulty = this.dataset.level;
            updateGameButtonLabels();
        });
    });
}

// Update game button labels based on difficulty
function updateGameButtonLabels() {
    const settings = difficultySettings[currentDifficulty];
    
    const additionBtn = document.querySelector('.addition-btn .difficulty');
    const subtractionBtn = document.querySelector('.subtraction-btn .difficulty');
    const multiplicationBtn = document.querySelector('.multiplication-btn .difficulty');
    
    if (additionBtn) additionBtn.textContent = `Numbers ${settings.addition.min}-${settings.addition.max}`;
    if (subtractionBtn) subtractionBtn.textContent = `Numbers ${settings.subtraction.min}-${settings.subtraction.max}`;
    if (multiplicationBtn) multiplicationBtn.textContent = `Tables ${settings.multiplication.min}-${settings.multiplication.max}`;
}

// Setup keyboard events
function setupKeyboardEvents() {
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && document.getElementById('gameArea').style.display !== 'none') {
            checkAnswer();
        }
    });
}

// Start a new game
function startGame(gameType) {
    currentGame = gameType;
    currentQuestion = 1;
    score = 0;
    streak = 0;
    correctAnswers = 0;
    questions = [];
    
    // Hide menu and show game area
    document.getElementById('gameMenu').style.display = 'none';
    document.getElementById('gameArea').style.display = 'block';
    document.getElementById('resultsScreen').style.display = 'none';
    
    // Update operator symbol
    const operators = { addition: '+', subtraction: '−', multiplication: '×' };
    document.getElementById('operator').textContent = operators[gameType];
    
    // Generate all questions for this game session
    generateAllQuestions();
    
    // Start first question
    displayCurrentQuestion();
    updateDisplay();
    
    // Focus on input
    document.getElementById('answerInput').focus();
    
    playSound('start');
}

// Generate all questions for the game session
function generateAllQuestions() {
    questions = [];
    const settings = difficultySettings[currentDifficulty][currentGame];
    
    for (let i = 0; i < totalQuestions; i++) {
        let num1, num2, answer;
        
        switch (currentGame) {
            case 'addition':
                num1 = getRandomNumber(settings.min, settings.max);
                num2 = getRandomNumber(settings.min, settings.max);
                answer = num1 + num2;
                break;
                
            case 'subtraction':
                // Ensure result is always positive
                num1 = getRandomNumber(settings.min, settings.max);
                num2 = getRandomNumber(settings.min, Math.min(num1, settings.max));
                answer = num1 - num2;
                break;
                
            case 'multiplication':
                num1 = getRandomNumber(settings.min, settings.max);
                num2 = getRandomNumber(settings.min, settings.max);
                answer = num1 * num2;
                break;
        }
        
        // Generate story data for each question
        let storyData = null;
        if (storyTemplates[currentLanguage] && storyTemplates[currentLanguage][currentGame]) {
            storyData = generateStoryData(currentGame, num1, num2);
        }
        
        questions.push({ num1, num2, answer, story: storyData });
    }
}

// Generate story data for a question
function generateStoryData(gameType, num1, num2) {
    const templates = storyTemplates[currentLanguage][gameType];
    const theme = templates.themes[Math.floor(Math.random() * templates.themes.length)];
    const scenarioIndex = Math.floor(Math.random() * theme.scenarios.length);
    const scenario = theme.scenarios[scenarioIndex];
    const item = theme.items[scenarioIndex];
    
    const storyText = theme.name + ' ' + scenario
        .replace('{num1}', num1)
        .replace('{num2}', num2) + '. ' + 
        theme.question
        .replace('{name}', theme.name)
        .replace('{item}', getItemName(item));
    
    return {
        character: theme.character,
        text: storyText,
        item: item,
        name: theme.name
    };
}

// Get readable name for items
function getItemName(emoji) {
    const itemNames = {
        english: {
            '💎': 'crystals', '👥': 'people', '🤖': 'robots', '🧪': 'potions',
            '✨': 'spells', '🌿': 'herbs', '🦋': 'creatures', '🍯': 'honey pots',
            '🐟': 'fish', '🫐': 'berries', '🌰': 'acorns', '🛡️': 'shields',
            '🪙': 'coins', '⚙️': 'gadgets', '📚': 'books', '⭐': 'stars',
            '🌸': 'flowers', '🔮': 'crystal balls', '🥜': 'nuts', '🦸‍♂️': 'heroes',
            '🗼': 'towers'
        },
        hindi: {
            '💎': 'क्रिस्टल', '👥': 'लोग', '🤖': 'रोबोट्स', '🧪': 'पोशन',
            '✨': 'जादू', '🌿': 'जड़ी-बूटियां', '🦋': 'जीव', '🍯': 'शहद के बर्तन',
            '🐟': 'मछलियां', '🫐': 'बेरीज', '🌰': 'बादाम', '🛡️': 'शील्ड',
            '🪙': 'सिक्के', '⚙️': 'गैजेट्स', '📚': 'किताबें', '⭐': 'तारे',
            '🌸': 'फूल', '🔮': 'क्रिस्टल बॉल्स', '🥜': 'नट्स', '🦸‍♂️': 'हीरो',
            '🗼': 'टावर'
        }
    };
    return itemNames[currentLanguage][emoji] || (currentLanguage === 'hindi' ? 'चीजें' : 'items');
}

// Display current question
function displayCurrentQuestion() {
    if (currentQuestion <= totalQuestions) {
        const question = questions[currentQuestion - 1];
        document.getElementById('num1').textContent = question.num1;
        document.getElementById('num2').textContent = question.num2;
        currentAnswer = question.answer;
        
        // Update story mode display
        if (storyMode && question.story) {
            displayStoryProblem(question);
        } else {
            displayNormalProblem();
        }
        
        // Clear previous answer and feedback
        document.getElementById('answerInput').value = '';
        const feedbackEl = document.getElementById('feedback');
        feedbackEl.textContent = '';
        feedbackEl.className = 'feedback';
        
        // Update progress
        updateProgress();
    }
}

// Display story problem
function displayStoryProblem(question) {
    const storyProblem = document.getElementById('storyProblem');
    const normalProblem = document.getElementById('problem');
    const storyCharacter = document.getElementById('storyCharacter');
    const storyText = document.getElementById('storyText');
    const visualItems = document.getElementById('visualItems');
    
    if (storyProblem) storyProblem.style.display = 'block';
    if (normalProblem) normalProblem.style.display = 'none';
    
    if (storyCharacter) storyCharacter.textContent = question.story.character;
    if (storyText) {
        storyText.textContent = question.story.text;
        
        // Add Hindi text styling if needed
        if (currentLanguage === 'hindi') {
            storyText.classList.add('hindi-text');
        } else {
            storyText.classList.remove('hindi-text');
        }
    }
    
    // Create visual representation
    if (visualItems) {
        createVisualItems(question, visualItems);
    }
}

// Display normal math problem
function displayNormalProblem() {
    const storyProblem = document.getElementById('storyProblem');
    const normalProblem = document.getElementById('problem');
    
    if (storyProblem) storyProblem.style.display = 'none';
    if (normalProblem) normalProblem.style.display = 'flex';
}

// Create visual items for the story
function createVisualItems(question, container) {
    container.innerHTML = '';
    
    const { num1, num2 } = question;
    const { item } = question.story;
    const operators = { addition: '+', subtraction: '−', multiplication: '×' };
    
    // Create first group of items
    const group1 = document.createElement('div');
    group1.className = 'visual-group';
    
    if (currentGame === 'multiplication') {
        // For multiplication, show groups
        for (let i = 0; i < num1; i++) {
            const subGroup = document.createElement('div');
            subGroup.style.display = 'flex';
            subGroup.style.flexDirection = 'column';
            subGroup.style.alignItems = 'center';
            subGroup.style.margin = '5px';
            subGroup.style.padding = '5px';
            subGroup.style.border = '2px dashed rgba(255,255,255,0.3)';
            subGroup.style.borderRadius = '8px';
            
            for (let j = 0; j < num2; j++) {
                const itemEl = document.createElement('span');
                itemEl.className = 'visual-item';
                itemEl.textContent = item;
                itemEl.style.animationDelay = `${(i * num2 + j) * 0.1}s`;
                subGroup.appendChild(itemEl);
            }
            group1.appendChild(subGroup);
        }
    } else {
        // For addition/subtraction, show individual items
        for (let i = 0; i < num1; i++) {
            const itemEl = document.createElement('span');
            itemEl.className = 'visual-item';
            itemEl.textContent = item;
            itemEl.style.animationDelay = `${i * 0.1}s`;
            group1.appendChild(itemEl);
        }
    }
    
    container.appendChild(group1);
    
    if (currentGame !== 'multiplication') {
        // Add operator
        const operatorEl = document.createElement('span');
        operatorEl.className = 'visual-operator';
        operatorEl.textContent = operators[currentGame];
        container.appendChild(operatorEl);
        
        // Create second group for addition/subtraction
        if (currentGame === 'addition') {
            const group2 = document.createElement('div');
            group2.className = 'visual-group';
            
            for (let i = 0; i < num2; i++) {
                const itemEl = document.createElement('span');
                itemEl.className = 'visual-item';
                itemEl.textContent = item;
                itemEl.style.animationDelay = `${(num1 + i) * 0.1}s`;
                group2.appendChild(itemEl);
            }
            container.appendChild(group2);
        } else if (currentGame === 'subtraction') {
            // For subtraction, show items being removed
            const group2 = document.createElement('div');
            group2.className = 'visual-group';
            group2.style.opacity = '0.5';
            group2.style.textDecoration = 'line-through';
            
            for (let i = 0; i < num2; i++) {
                const itemEl = document.createElement('span');
                itemEl.className = 'visual-item';
                itemEl.textContent = item;
                itemEl.style.animationDelay = `${(num1 + i) * 0.1}s`;
                group2.appendChild(itemEl);
            }
            container.appendChild(group2);
        }
    }
}

// Check the user's answer
function checkAnswer() {
    const userAnswer = parseInt(document.getElementById('answerInput').value);
    const feedbackEl = document.getElementById('feedback');
    
    if (isNaN(userAnswer)) {
        feedbackEl.textContent = '🤔 Please enter a number!';
        feedbackEl.className = 'feedback incorrect';
        return;
    }
    
    if (userAnswer === currentAnswer) {
        // Correct answer
        correctAnswers++;
        score += 10 * (streak + 1); // Bonus points for streaks
        streak++;
        
        feedbackEl.textContent = getRandomMessage('correct');
        feedbackEl.className = 'feedback correct';
        
        playSound('correct');
        createCelebrationEffect();
        
    } else {
        // Incorrect answer
        streak = 0;
        
        feedbackEl.textContent = getRandomMessage('incorrect') + ` The answer was ${currentAnswer}.`;
        feedbackEl.className = 'feedback incorrect';
        
        playSound('incorrect');
    }
    
    updateDisplay();
    
    // Move to next question after a delay
    setTimeout(() => {
        if (currentQuestion < totalQuestions) {
            currentQuestion++;
            displayCurrentQuestion();
        } else {
            endGame();
        }
    }, 2000);
}

// Update score and progress display
function updateDisplay() {
    document.getElementById('score').textContent = score;
    document.getElementById('streak').textContent = streak;
    document.getElementById('currentQuestion').textContent = currentQuestion;
    document.getElementById('totalQuestions').textContent = totalQuestions;
}

// Update progress bar
function updateProgress() {
    const progressFill = document.getElementById('progressFill');
    const percentage = ((currentQuestion - 1) / totalQuestions) * 100;
    progressFill.style.width = percentage + '%';
}

// End the game and show results
function endGame() {
    document.getElementById('gameArea').style.display = 'none';
    document.getElementById('resultsScreen').style.display = 'block';
    
    // Calculate percentage
    const percentage = Math.round((correctAnswers / totalQuestions) * 100);
    
    // Update results display
    document.getElementById('finalScore').textContent = score;
    document.getElementById('correctAnswers').textContent = correctAnswers;
    document.getElementById('totalAnswered').textContent = totalQuestions;
    document.getElementById('percentage').textContent = percentage;
    
    // Show celebration message and emoji
    const celebrationEl = document.getElementById('celebration');
    if (percentage >= 90) {
        celebrationEl.textContent = '🏆🎉🌟';
    } else if (percentage >= 70) {
        celebrationEl.textContent = '🎉⭐👏';
    } else if (percentage >= 50) {
        celebrationEl.textContent = '👍🌟💪';
    } else {
        celebrationEl.textContent = '🤗💫🎯';
    }
    
    playSound('complete');
    createFireworks();
}

// Go back to main menu
function backToMenu() {
    document.getElementById('gameArea').style.display = 'none';
    document.getElementById('resultsScreen').style.display = 'none';
    document.getElementById('gameMenu').style.display = 'block';
}

// Play the same game again
function playAgain() {
    startGame(currentGame);
}

// Toggle between normal and story problem modes
function toggleProblemMode(mode) {
    storyMode = (mode === 'story');
    
    // Update button states
    const normalBtn = document.getElementById('normalModeBtn');
    const storyBtn = document.getElementById('storyModeBtn');
    
    if (normalBtn) normalBtn.classList.toggle('active', !storyMode);
    if (storyBtn) storyBtn.classList.toggle('active', storyMode);
    
    // Update current display if in game
    if (currentQuestion > 0 && currentQuestion <= totalQuestions) {
        displayCurrentQuestion();
    }
    
    playSound('start');
}

// Toggle between English and Hindi languages
function toggleLanguage(language) {
    currentLanguage = language;
    
    // Update button states
    const englishBtn = document.getElementById('englishBtn');
    const hindiBtn = document.getElementById('hindiBtn');
    
    if (englishBtn) englishBtn.classList.toggle('active', language === 'english');
    if (hindiBtn) hindiBtn.classList.toggle('active', language === 'hindi');
    
    // Regenerate questions with new language if in story mode and game is active
    if (storyMode && currentQuestion > 0 && currentQuestion <= totalQuestions) {
        // Regenerate all questions with new language
        generateAllQuestions();
        // Display current question with new language
        displayCurrentQuestion();
    }
    
    playSound('start');
}

// Utility functions
function getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomMessage(type) {
    const messages = encouragementMessages[type];
    return messages[Math.floor(Math.random() * messages.length)];
}

// Visual effects
function createCelebrationEffect() {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f093fb', '#f1c40f'];
    
    for (let i = 0; i < 6; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-10px';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.borderRadius = '50%';
            confetti.style.zIndex = '1000';
            confetti.style.animation = 'fall 3s linear forwards';
            
            document.body.appendChild(confetti);
            
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.parentNode.removeChild(confetti);
                }
            }, 3000);
        }, i * 100);
    }
    
    // Add fall animation
    if (!document.getElementById('confetti-style')) {
        const style = document.createElement('style');
        style.id = 'confetti-style';
        style.textContent = `
            @keyframes fall {
                to {
                    transform: translateY(100vh) rotate(360deg);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function createFireworks() {
    const container = document.querySelector('.container');
    if (!container) return;
    
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            const firework = document.createElement('div');
            firework.style.position = 'absolute';
            firework.style.left = (20 + i * 30) + '%';
            firework.style.top = '20%';
            firework.style.fontSize = '3rem';
            firework.textContent = '🎆';
            firework.style.animation = 'firework 2s ease-out forwards';
            firework.style.zIndex = '1000';
            
            container.appendChild(firework);
            
            setTimeout(() => {
                if (firework.parentNode) {
                    firework.parentNode.removeChild(firework);
                }
            }, 2000);
        }, i * 500);
    }
    
    // Add firework animation
    if (!document.getElementById('firework-style')) {
        const style = document.createElement('style');
        style.id = 'firework-style';
        style.textContent = `
            @keyframes firework {
                0% {
                    transform: scale(0) rotate(0deg);
                    opacity: 1;
                }
                50% {
                    transform: scale(1.5) rotate(180deg);
                    opacity: 1;
                }
                100% {
                    transform: scale(0) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function createFloatingParticles() {
    const particles = document.querySelectorAll('.particle');
    particles.forEach((particle, index) => {
        // Set random initial position
        particle.style.top = Math.random() * 100 + 'vh';
        
        // Add random delay to animation
        particle.style.animationDelay = (Math.random() * 6) + 's';
    });
}

// Sound effects using Web Audio API
function playSound(type) {
    if (!audioContext) return;
    
    try {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different sounds for different events
        switch (type) {
            case 'correct':
                oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
                oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
                oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
                break;
            case 'incorrect':
                oscillator.frequency.setValueAtTime(220, audioContext.currentTime); // A3
                oscillator.frequency.setValueAtTime(196, audioContext.currentTime + 0.2); // G3
                break;
            case 'start':
                oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4
                oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime + 0.1); // C5
                break;
            case 'complete':
                // Victory fanfare
                oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
                oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.2); // E5
                oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.4); // G5
                oscillator.frequency.setValueAtTime(1046.50, audioContext.currentTime + 0.6); // C6
                break;
        }
        
        oscillator.type = 'triangle';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.8);
        
    } catch (error) {
        console.log('Audio not supported or disabled');
    }
} 