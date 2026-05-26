const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const numberButtons = document.querySelectorAll('.number');
const operatorButtons = document.querySelectorAll('.operator');
const clearButton = document.getElementById('clear');
const deleteButton = document.getElementById('delete');
const equalsButton = document.getElementById('equals');

let currentOperand = '0';
let previousOperand = '';
let operation = undefined;
let shouldResetScreen = false;

// Resets the calculator completely
function clear() {
    currentOperand = '0';
    previousOperand = '';
    operation = undefined;
}

// Deletes the last entered character
function deleteNumber() {
    if (currentOperand === 'Error') {
        clear();
        return;
    }
    if (currentOperand.length === 1 || (currentOperand.length === 2 && currentOperand.startsWith('-'))) {
        currentOperand = '0';
    } else {
        currentOperand = currentOperand.toString().slice(0, -1);
    }
}

// Appends numbers or decimal points to the current operand
function appendNumber(number) {
    if (currentOperand === 'Error') clear();
    if (number === '.' && currentOperand.includes('.')) return;
    
    if (shouldResetScreen) {
        currentOperand = number.toString();
        shouldResetScreen = false;
    } else {
        if (currentOperand === '0' && number !== '.') {
            currentOperand = number.toString();
        } else {
            currentOperand = currentOperand.toString() + number.toString();
        }
    }
}

// Selects the mathematical operation to perform
function chooseOperation(op) {
    if (currentOperand === 'Error') clear();
    
    // Support for negative numbers if starting fresh
    if (currentOperand === '0' && previousOperand === '' && op === 'subtract') {
        currentOperand = '-';
        return;
    }
    
    if (currentOperand === '' && previousOperand === '') return;
    
    // Switch operation if the user changes their mind before entering the second number
    if (previousOperand !== '' && (currentOperand === '' || currentOperand === '0')) {
        operation = op;
        return;
    }
    
    if (previousOperand !== '') {
        calculate();
    }
    
    operation = op;
    previousOperand = currentOperand;
    currentOperand = '';
}

// Performs the calculation based on operands and selected operator
function calculate() {
    let computation;
    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand);
    
    if (isNaN(prev) || isNaN(current)) return;
    
    switch (operation) {
        case 'add':
            computation = prev + current;
            break;
        case 'subtract':
            computation = prev - current;
            break;
        case 'multiply':
            computation = prev * current;
            break;
        case 'divide':
            if (current === 0) {
                currentOperand = 'Error';
                operation = undefined;
                previousOperand = '';
                return;
            }
            computation = prev / current;
            break;
        default:
            return;
    }
    
    // Fix common JavaScript float precision issues
    computation = Math.round(computation * 100000000) / 100000000;
    
    currentOperand = computation.toString();
    operation = undefined;
    previousOperand = '';
    shouldResetScreen = true;
}

// Formats the number for display (adding commas for thousands)
function getDisplayNumber(number) {
    if (number === 'Error' || number === '-') return number;
    
    const stringNumber = number.toString();
    const integerDigits = parseFloat(stringNumber.split('.')[0]);
    const decimalDigits = stringNumber.split('.')[1];
    
    let integerDisplay;
    if (isNaN(integerDigits)) {
        integerDisplay = '';
    } else {
        integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
    }
    
    if (decimalDigits != null) {
        return `${integerDisplay}.${decimalDigits}`;
    } else {
        return integerDisplay;
    }
}

// Updates the HTML text based on current state
function updateDisplay() {
    currentOperandElement.innerText = getDisplayNumber(currentOperand) || '0';
    
    if (operation != null) {
        let opSymbol = '';
        switch(operation) {
            case 'add': opSymbol = '+'; break;
            case 'subtract': opSymbol = '−'; break;
            case 'multiply': opSymbol = '×'; break;
            case 'divide': opSymbol = '÷'; break;
        }
        previousOperandElement.innerText = `${getDisplayNumber(previousOperand)} ${opSymbol}`;
    } else {
        previousOperandElement.innerText = '';
    }
}

// --- Event Listeners for UI Buttons ---

numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        appendNumber(button.dataset.number);
        updateDisplay();
    });
});

operatorButtons.forEach(button => {
    button.addEventListener('click', () => {
        chooseOperation(button.dataset.action);
        updateDisplay();
    });
});

equalsButton.addEventListener('click', () => {
    calculate();
    updateDisplay();
});

clearButton.addEventListener('click', () => {
    clear();
    updateDisplay();
});

deleteButton.addEventListener('click', () => {
    deleteNumber();
    updateDisplay();
});

// --- Keyboard Support ---

window.addEventListener('keydown', (e) => {
    // Prevent default actions for standard calculator keys (like scrolling with space, enter etc)
    if (['Enter', '=', '+', '-', '*', '/'].includes(e.key)) {
        e.preventDefault();
    }

    if ((e.key >= 0 && e.key <= 9) || e.key === '.') {
        appendNumber(e.key);
        updateDisplay();
    }
    
    if (e.key === '=' || e.key === 'Enter') {
        calculate();
        updateDisplay();
    }
    
    if (e.key === 'Backspace') {
        deleteNumber();
        updateDisplay();
    }
    
    if (e.key === 'Escape' || e.key === 'Delete') {
        clear();
        updateDisplay();
    }
    
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        let action;
        if (e.key === '+') action = 'add';
        if (e.key === '-') action = 'subtract';
        if (e.key === '*') action = 'multiply';
        if (e.key === '/') action = 'divide';
        
        chooseOperation(action);
        updateDisplay();
    }
});
