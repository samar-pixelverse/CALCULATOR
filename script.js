const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const themeToggle = document.getElementById("themeToggle");

let expression = "";
let justCalculated = false;

const displayOperators = {
  "*": "×",
  "/": "÷",
  "-": "−"
};

function formatExpression(value) {
  return value
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/-/g, "−");
}

function updateDisplay(preview) {
  expressionEl.textContent = expression ? formatExpression(expression) : "0";
  resultEl.textContent = preview || (expression ? formatExpression(expression) : "0");
}

function toEvaluatorExpression(value) {
  return value.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
}

function calculate() {
  if (!expression) return;

  const evaluatorExpression = toEvaluatorExpression(expression);
  if (!/^[0-9+\-*/().%\s]+$/.test(evaluatorExpression)) return;

  try {
    const result = Function(`"use strict"; return (${evaluatorExpression.replace(/%/g, "/100")})`)();
    if (!Number.isFinite(result)) throw new Error("Invalid calculation");

    const formatted = Number.parseFloat(result.toPrecision(12)).toString();
    expressionEl.textContent = `${formatExpression(expression)} =`;
    resultEl.textContent = formatted;
    expression = formatted;
    justCalculated = true;
  } catch {
    expressionEl.textContent = "Error";
    resultEl.textContent = "Try again";
    expression = "";
  }
}

function inputValue(value) {
  if (justCalculated) {
    if (["+", "-", "×", "÷"].includes(value)) {
      justCalculated = false;
    } else {
      expression = "";
      justCalculated = false;
    }
  }

  if (value === ".") {
    const currentNumber = expression.split(/[+\-×÷]/).pop();
    if (currentNumber.includes(".")) return;
  }

  const isOperator = ["+", "-", "×", "÷"].includes(value);
  if (isOperator && !expression) return;

  if (isOperator) {
    expression = expression.replace(/[+\-×÷]$/, "") + value;
  } else {
    expression += value;
  }

  updateDisplay();
}

document.querySelector(".keypad").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.value) {
    inputValue(button.dataset.value);
  } else if (button.dataset.action === "clear") {
    expression = "";
    justCalculated = false;
    updateDisplay();
  } else if (button.dataset.action === "sign") {
    if (!expression) return;
    if (expression.startsWith("-")) {
      expression = expression.slice(1);
    } else {
      expression = `-(${expression})`;
    }
    updateDisplay();
  } else if (button.dataset.action === "percent") {
    if (!expression) return;
    calculatePercent();
  } else if (button.dataset.action === "equals") {
    calculate();
  }
});

function calculatePercent() {
  try {
    const result = Function(`"use strict"; return (${toEvaluatorExpression(expression)})`)();
    if (!Number.isFinite(result)) throw new Error("Invalid calculation");
    expression = (result / 100).toString();
    updateDisplay();
  } catch {
    expression = "";
    expressionEl.textContent = "Error";
    resultEl.textContent = "Try again";
  }
}

document.addEventListener("keydown", (event) => {
  if (/^[0-9.]$/.test(event.key)) inputValue(event.key);
  if (["+", "-", "*", "/"].includes(event.key)) {
    inputValue(displayOperators[event.key] || event.key);
  }
  if (event.key === "Enter" || event.key === "=") calculate();
  if (event.key === "Backspace") {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
  }
  if (event.key === "Escape") {
    expression = "";
    justCalculated = false;
    updateDisplay();
  }
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
});