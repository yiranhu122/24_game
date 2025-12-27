# 🃏 24 Card Game

A web-based implementation of the classic **24 Game** puzzle where players use arithmetic operations on four dealt cards to reach the number 24.

## 🎯 How to Play

1. **Open the game**: Open `index.html` in any modern web browser
2. **View your cards**: Four cards are automatically dealt from a shuffled deck
3. **Find a solution**: Use all four cards with mathematical operations to make 24
4. **Enter your answer**: Type your solution in the input field (e.g., `(3+5)*(10-7)`)
5. **Check your answer**: Click "Check" to verify your solution
6. **Get help**: Click "Show Solutions" to reveal all possible solutions

## 📜 Game Rules

### Card Values

| Card | Value |
|------|-------|
| 2-10 | Face value (2-10) |
| Ace (A) | **1** or **14** (your choice) |
| Jack (J) | 11 |
| Queen (Q) | 12 |
| King (K) | 13 |

### Operations

You can use the following mathematical operations:
- **Addition**: `+`
- **Subtraction**: `-`
- **Multiplication**: `*` or `×`
- **Division**: `/` or `÷`

### Rules

1. **Use all four cards** exactly once
2. **Use any operations** in any combination
3. **Use parentheses** to control order of operations
4. **Result must equal exactly 24**

## 💡 Examples

| Cards Dealt | Solution | Explanation |
|-------------|----------|-------------|
| 8, 3, 8, 3 | `8÷(3-8÷3)` | = 8÷(3-2.67) = 8÷0.33 = 24 |
| 10, 10, J, K | `(J+K)×(10÷10)` | = (11+13)×1 = 24 |
| 8, 7, A, 4 | `4×8-7-A` | = 32-7-1 = 24 (Ace as 1) |
| 6, 6, 6, 6 | `6+6+6+6` | = 24 |

## ⚙️ Features

### Auto-Redeal
When enabled (default), the game automatically redeals if the current cards have no valid solution. Disable this to practice with challenging (or impossible) hands.

### Custom Cards Mode
Enable "Custom cards mode" to:
1. Select any 4 cards manually
2. Check if solutions exist for your chosen cards
3. Practice specific card combinations

### Solution Finder
The game includes an exhaustive solver that finds **all possible solutions** by testing:
- All 24 permutations of the 4 cards
- All 64 operator combinations
- All 5 valid parenthesization patterns
- Both Ace values (1 and 14) when applicable

## 🖥️ Technical Details

### File Structure

```
24/
├── index.html   # Main HTML structure
├── index.css    # Styling and animations
├── index.js     # Game logic
└── README.md    # This documentation
```

### Browser Compatibility

Works in all modern browsers:
- Chrome (recommended)
- Firefox
- Safari
- Edge

### No Dependencies

This game runs entirely client-side with vanilla HTML, CSS, and JavaScript. No frameworks, libraries, or internet connection required.

## 🎨 Design

- **Dark theme** with gradient backgrounds
- **Glassmorphism** effects on panels
- **Card animations** when dealing
- **Responsive design** for mobile and desktop
- **Accessible** color contrast and focus states

## 📝 Input Format

When entering solutions, you can use:

| You type | Card value |
|----------|------------|
| `A` | Ace (1 or 14) |
| `2`-`10` | Number cards |
| `J` | Jack (11) |
| `Q` | Queen (12) |
| `K` | King (13) |

**Examples of valid input:**
- `(3+5)*(10-7)`
- `A+J+Q+K` (where A=1, gives 1+11+12=24... wait, that's 24+K, so not valid unless K=0)
- `8/(3-8/3)`
- `(K+J)*(10/10)`

## 🚀 Getting Started

Simply open the `index.html` file in your browser:

**Windows:**
```
Double-click index.html
```

**Or from command line:**
```bash
start index.html    # Windows
open index.html     # macOS
xdg-open index.html # Linux
```

## 📄 License

This project is open source and available for personal and educational use.

---

Made with ♠️♥️♦️♣️ | Happy puzzling!
