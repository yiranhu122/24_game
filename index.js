// ================================
// 24 Card Game - Main JavaScript
// ================================

// Card definitions
const CARD_NAMES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const CARD_VALUES = {
    'A': [1, 14],  // Ace can be 1 or 14
    '2': [2],
    '3': [3],
    '4': [4],
    '5': [5],
    '6': [6],
    '7': [7],
    '8': [8],
    '9': [9],
    '10': [10],
    'J': [11],
    'Q': [12],
    'K': [13]
};

const SUITS = ['♠', '♥', '♦', '♣'];
const RED_SUITS = ['♥', '♦'];
const OPERATORS = ['+', '-', '*', '/'];

// Game state
let currentCards = [];
let allSolutions = [];

// DOM Elements
const cardsContainer = document.getElementById('cardsContainer');
const solutionInput = document.getElementById('solutionInput');
const checkBtn = document.getElementById('checkBtn');
const newDealBtn = document.getElementById('newDealBtn');
const showSolutionsBtn = document.getElementById('showSolutionsBtn');
const solutionsSection = document.getElementById('solutionsSection');
const solutionsList = document.getElementById('solutionsList');
const feedback = document.getElementById('feedback');
const autoRedealCheckbox = document.getElementById('autoRedeal');
const customCardsToggle = document.getElementById('customCardsToggle');
const customCardsContainer = document.getElementById('customCardsContainer');
const setCustomCardsBtn = document.getElementById('setCustomCardsBtn');

// Initialize the game
function init() {
    setupEventListeners();
    populateCardSelects();
    dealNewCards();
}

function setupEventListeners() {
    newDealBtn.addEventListener('click', dealNewCards);
    checkBtn.addEventListener('click', checkSolution);
    showSolutionsBtn.addEventListener('click', toggleSolutions);
    customCardsToggle.addEventListener('change', toggleCustomCardsMode);
    setCustomCardsBtn.addEventListener('click', setCustomCards);
    
    solutionInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkSolution();
        }
    });
}

function populateCardSelects() {
    const selects = document.querySelectorAll('.card-select');
    selects.forEach(select => {
        CARD_NAMES.forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            select.appendChild(option);
        });
    });
}

// ================================
// Card Dealing
// ================================

function createDeck() {
    const deck = [];
    for (const name of CARD_NAMES) {
        for (const suit of SUITS) {
            deck.push({ name, suit });
        }
    }
    return deck;
}

function shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function dealNewCards() {
    const autoRedeal = autoRedealCheckbox.checked;
    let attempts = 0;
    const maxAttempts = 1000;
    
    do {
        const deck = shuffleDeck(createDeck());
        currentCards = deck.slice(0, 4);
        allSolutions = findAllSolutions(currentCards);
        attempts++;
    } while (autoRedeal && allSolutions.length === 0 && attempts < maxAttempts);
    
    renderCards();
    clearFeedback();
    hideSolutions();
    solutionInput.value = '';
    solutionInput.focus();
}

function renderCards() {
    const cardElements = cardsContainer.querySelectorAll('.card');
    
    cardElements.forEach((cardEl, index) => {
        const card = currentCards[index];
        const isRed = RED_SUITS.includes(card.suit);
        
        // Reset animation
        cardEl.style.animation = 'none';
        cardEl.offsetHeight; // Trigger reflow
        cardEl.style.animation = `dealCard 0.5s ease-out ${0.1 * (index + 1)}s backwards`;
        
        // Set card appearance
        cardEl.className = `card ${isRed ? 'red' : 'black'}`;
        cardEl.setAttribute('data-value', card.name);
        cardEl.setAttribute('data-suit', card.suit);
        cardEl.querySelector('.card-value').textContent = card.name;
    });
}

// ================================
// Solution Finding (Exhaustive Search)
// ================================

function findAllSolutions(cards) {
    const solutions = new Set();
    const cardNames = cards.map(c => c.name);
    
    // Get all possible value combinations (for Aces)
    const valueCombinations = getValueCombinations(cardNames);
    
    for (const values of valueCombinations) {
        // Get all permutations of the 4 values and corresponding names
        const permutations = getPermutations([0, 1, 2, 3]);
        
        for (const perm of permutations) {
            const permValues = perm.map(i => values[i]);
            const permNames = perm.map(i => cardNames[i]);
            
            // Try all operator combinations
            for (const op1 of OPERATORS) {
                for (const op2 of OPERATORS) {
                    for (const op3 of OPERATORS) {
                        // Try all 5 parenthesization patterns
                        const expressions = generateExpressions(permNames, permValues, [op1, op2, op3]);
                        
                        for (const expr of expressions) {
                            if (Math.abs(expr.value - 24) < 0.0001) {
                                solutions.add(expr.display);
                            }
                        }
                    }
                }
            }
        }
    }
    
    return Array.from(solutions).sort();
}

function getValueCombinations(cardNames) {
    // For cards with multiple possible values (Ace), generate all combinations
    const combinations = [[]];
    
    for (const name of cardNames) {
        const values = CARD_VALUES[name];
        const newCombinations = [];
        
        for (const combo of combinations) {
            for (const value of values) {
                newCombinations.push([...combo, value]);
            }
        }
        
        combinations.length = 0;
        combinations.push(...newCombinations);
    }
    
    return combinations;
}

function getPermutations(arr) {
    if (arr.length <= 1) return [arr];
    
    const result = [];
    for (let i = 0; i < arr.length; i++) {
        const current = arr[i];
        const remaining = [...arr.slice(0, i), ...arr.slice(i + 1)];
        const perms = getPermutations(remaining);
        
        for (const perm of perms) {
            result.push([current, ...perm]);
        }
    }
    
    return result;
}

function generateExpressions(names, values, ops) {
    const [a, b, c, d] = names;
    const [va, vb, vc, vd] = values;
    const [op1, op2, op3] = ops;
    
    const results = [];
    
    // Pattern 1: ((a op1 b) op2 c) op3 d
    try {
        const r1 = applyOp(applyOp(applyOp(va, vb, op1), vc, op2), vd, op3);
        if (r1 !== null) {
            results.push({
                value: r1,
                display: `((${a}${op1}${b})${op2}${c})${op3}${d}`
            });
        }
    } catch {}
    
    // Pattern 2: (a op1 (b op2 c)) op3 d
    try {
        const r2 = applyOp(applyOp(va, applyOp(vb, vc, op2), op1), vd, op3);
        if (r2 !== null) {
            results.push({
                value: r2,
                display: `(${a}${op1}(${b}${op2}${c}))${op3}${d}`
            });
        }
    } catch {}
    
    // Pattern 3: (a op1 b) op2 (c op3 d)
    try {
        const r3 = applyOp(applyOp(va, vb, op1), applyOp(vc, vd, op3), op2);
        if (r3 !== null) {
            results.push({
                value: r3,
                display: `(${a}${op1}${b})${op2}(${c}${op3}${d})`
            });
        }
    } catch {}
    
    // Pattern 4: a op1 ((b op2 c) op3 d)
    try {
        const r4 = applyOp(va, applyOp(applyOp(vb, vc, op2), vd, op3), op1);
        if (r4 !== null) {
            results.push({
                value: r4,
                display: `${a}${op1}((${b}${op2}${c})${op3}${d})`
            });
        }
    } catch {}
    
    // Pattern 5: a op1 (b op2 (c op3 d))
    try {
        const r5 = applyOp(va, applyOp(vb, applyOp(vc, vd, op3), op2), op1);
        if (r5 !== null) {
            results.push({
                value: r5,
                display: `${a}${op1}(${b}${op2}(${c}${op3}${d}))`
            });
        }
    } catch {}
    
    return results;
}

function applyOp(a, b, op) {
    if (a === null || b === null) return null;
    
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': 
            if (b === 0) return null;
            return a / b;
        default: return null;
    }
}

// ================================
// Solution Validation
// ================================

function checkSolution() {
    const input = solutionInput.value.trim();
    
    if (!input) {
        showFeedback('Please enter a solution', 'error');
        return;
    }
    
    const result = validateSolution(input);
    
    if (result.valid) {
        showFeedback(`✓ Correct! ${result.expression} = 24`, 'success');
    } else {
        showFeedback(`✗ ${result.error}`, 'error');
    }
}

function validateSolution(input) {
    // Normalize input
    let expression = input
        .toUpperCase()
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/\s+/g, '');
    
    // Extract cards used in the expression
    const usedCards = extractCards(expression);
    
    if (!usedCards) {
        return { valid: false, error: 'Invalid expression format' };
    }
    
    // Check if all 4 cards are used exactly once
    const requiredCards = currentCards.map(c => c.name).sort();
    const sortedUsed = [...usedCards].sort();
    
    if (usedCards.length !== 4) {
        return { valid: false, error: `Must use exactly 4 cards (found ${usedCards.length})` };
    }
    
    // Check if the cards match
    const isMatch = requiredCards.every((card, i) => card === sortedUsed[i]);
    if (!isMatch) {
        return { valid: false, error: 'Cards used do not match the dealt cards' };
    }
    
    // Evaluate the expression
    const evalResult = evaluateExpression(expression);
    
    if (evalResult.error) {
        return { valid: false, error: evalResult.error };
    }
    
    // Check if result is 24
    if (Math.abs(evalResult.value - 24) < 0.0001) {
        return { valid: true, expression: formatExpression(expression) };
    } else {
        return { valid: false, error: `Expression equals ${evalResult.value.toFixed(2)}, not 24` };
    }
}

function extractCards(expression) {
    const cards = [];
    let i = 0;
    
    while (i < expression.length) {
        const char = expression[i];
        
        // Check for card names
        if (char === 'A' || char === 'J' || char === 'Q' || char === 'K') {
            cards.push(char);
            i++;
        } else if (char === '1' && expression[i + 1] === '0') {
            cards.push('10');
            i += 2;
        } else if (char >= '2' && char <= '9') {
            cards.push(char);
            i++;
        } else if ('+-*/()'.includes(char)) {
            i++;
        } else {
            // Invalid character
            return null;
        }
    }
    
    return cards;
}

function evaluateExpression(expression) {
    // Replace card names with their values (trying both Ace values)
    const cardNames = currentCards.map(c => c.name);
    
    // Get all possible value assignments for Aces
    const aceIndices = [];
    cardNames.forEach((name, i) => {
        if (name === 'A') aceIndices.push(i);
    });
    
    // Try evaluating with each Ace value combination
    const aceComboCount = Math.pow(2, aceIndices.length);
    
    for (let combo = 0; combo < aceComboCount; combo++) {
        let evalExpr = expression;
        let aceIdx = 0;
        
        // Create a mapping for this combination
        const valueMap = {};
        cardNames.forEach((name, i) => {
            if (name === 'A') {
                const useHigh = (combo >> aceIdx) & 1;
                valueMap[name] = useHigh ? 14 : 1;
                aceIdx++;
            } else {
                valueMap[name] = CARD_VALUES[name][0];
            }
        });
        
        // Replace card names with values
        evalExpr = evalExpr
            .replace(/10/g, '10')  // Protect 10
            .replace(/A/g, valueMap['A'] || '1')
            .replace(/K/g, '13')
            .replace(/Q/g, '12')
            .replace(/J/g, '11');
        
        // Safe evaluation
        try {
            const value = safeEval(evalExpr);
            if (value !== null && Math.abs(value - 24) < 0.0001) {
                return { value };
            }
        } catch (e) {
            continue;
        }
    }
    
    // If no Ace combination worked, evaluate normally
    let evalExpr = expression
        .replace(/A/g, '1')
        .replace(/K/g, '13')
        .replace(/Q/g, '12')
        .replace(/J/g, '11');
    
    try {
        const value = safeEval(evalExpr);
        if (value !== null) {
            return { value };
        }
        return { error: 'Invalid expression' };
    } catch (e) {
        return { error: 'Invalid expression syntax' };
    }
}

function safeEval(expr) {
    // Only allow numbers, operators, parentheses, and spaces
    if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
        return null;
    }
    
    // Check for balanced parentheses
    let depth = 0;
    for (const char of expr) {
        if (char === '(') depth++;
        if (char === ')') depth--;
        if (depth < 0) return null;
    }
    if (depth !== 0) return null;
    
    try {
        // Use Function constructor for safer eval
        const result = new Function(`return (${expr})`)();
        if (typeof result !== 'number' || !isFinite(result)) {
            return null;
        }
        return result;
    } catch (e) {
        return null;
    }
}

function formatExpression(expr) {
    return expr
        .replace(/\*/g, '×')
        .replace(/\//g, '÷');
}

// ================================
// UI Functions
// ================================

function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `feedback ${type}`;
}

function clearFeedback() {
    feedback.textContent = '';
    feedback.className = 'feedback';
}

function toggleSolutions() {
    if (solutionsSection.classList.contains('hidden')) {
        showSolutions();
    } else {
        hideSolutions();
    }
}

function showSolutions() {
    solutionsSection.classList.remove('hidden');
    showSolutionsBtn.textContent = '🙈 Hide Solutions';
    
    solutionsList.innerHTML = '';
    
    if (allSolutions.length === 0) {
        const noSol = document.createElement('div');
        noSol.className = 'no-solutions';
        noSol.textContent = 'No solutions exist for these cards';
        solutionsList.appendChild(noSol);
    } else {
        // Show unique solutions (limit display to prevent overwhelming)
        const displayLimit = 50;
        const toShow = allSolutions.slice(0, displayLimit);
        
        for (const solution of toShow) {
            const item = document.createElement('div');
            item.className = 'solution-item';
            item.textContent = formatExpression(solution);
            solutionsList.appendChild(item);
        }
        
        if (allSolutions.length > displayLimit) {
            const more = document.createElement('div');
            more.className = 'solution-item';
            more.textContent = `... and ${allSolutions.length - displayLimit} more`;
            more.style.fontStyle = 'italic';
            more.style.color = 'var(--text-secondary)';
            solutionsList.appendChild(more);
        }
    }
}

function hideSolutions() {
    solutionsSection.classList.add('hidden');
    showSolutionsBtn.textContent = '💡 Show Solutions';
}

function toggleCustomCardsMode() {
    if (customCardsToggle.checked) {
        customCardsContainer.classList.remove('hidden');
    } else {
        customCardsContainer.classList.add('hidden');
    }
}

function setCustomCards() {
    const selects = [
        document.getElementById('customCard1'),
        document.getElementById('customCard2'),
        document.getElementById('customCard3'),
        document.getElementById('customCard4')
    ];
    
    const cards = selects.map(s => s.value);
    
    // Validate all cards are selected
    if (cards.some(c => !c)) {
        showFeedback('Please select all 4 cards', 'error');
        return;
    }
    
    // Create card objects with random suits
    currentCards = cards.map(name => ({
        name,
        suit: SUITS[Math.floor(Math.random() * SUITS.length)]
    }));
    
    allSolutions = findAllSolutions(currentCards);
    
    renderCards();
    clearFeedback();
    hideSolutions();
    solutionInput.value = '';
    solutionInput.focus();
    
    const solutionCount = allSolutions.length;
    if (solutionCount === 0) {
        showFeedback('No solutions exist for these cards!', 'info');
    } else {
        showFeedback(`${solutionCount} solution(s) found`, 'info');
    }
}

// Start the game
init();
