const display = document.getElementById("display");
const expressionView = document.getElementById("expression");
const buttons = document.getElementById("buttons");
const historyList = document.getElementById("history");
const memoryStatus = document.getElementById("memory-status");

let expression = "";
let answer = 0;
let historyData = [];

const keyLayout = [
  { label: "sin", value: "sin(", type: "function" },
  { label: "cos", value: "cos(", type: "function" },
  { label: "tan", value: "tan(", type: "function" },
  { label: "log", value: "log(", type: "function" },
  { label: "ln", value: "ln(", type: "function" },
  { label: "(", value: "(", type: "function" },
  { label: ")", value: ")", type: "function" },
  { label: "√", value: "sqrt(", type: "function" },
  { label: "x²", value: "^2", type: "function" },
  { label: "⌫", action: "backspace", type: "function" },
  { label: "AC", action: "clear", type: "function" },
  { label: "π", value: "pi", type: "function" },
  { label: "e", value: "e", type: "function" },
  { label: "!", value: "!", type: "function" },
  { label: "÷", value: "/", type: "operator" },
  { label: "7", value: "7" },
  { label: "8", value: "8" },
  { label: "9", value: "9" },
  { label: "×", value: "*", type: "operator" },
  { label: "−", value: "-", type: "operator" },
  { label: "4", value: "4" },
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "+", value: "+", type: "operator" },
  { label: "%", value: "%", type: "operator" },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "0", value: "0", wide: true },
  { label: ".", value: "." },
  { label: "Ans", value: "ans", type: "function" },
  { label: "=", action: "calculate", type: "equals", wide: true }
];

keyLayout.forEach((key) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = ["key", key.type || "", key.wide ? "wide" : ""].filter(Boolean).join(" ");
  button.textContent = key.label;
  button.setAttribute("aria-label", key.label);
  button.addEventListener("click", () => {
    if (key.action === "clear") clear();
    else if (key.action === "backspace") backspace();
    else if (key.action === "calculate") calculate();
    else append(key.value);
  });
  buttons.appendChild(button);
});

function append(value) {
  if (display.value === "Error") expression = "";
  if (value === "ans" && !expression) expression = String(answer);
  else expression += value;
  render();
}
function render() {
  expressionView.textContent = expression.replaceAll("*", "×").replaceAll("/", "÷");
  display.value = expression || "0";
}
function clear() {
  expression = "";
  expressionView.textContent = "";
  display.value = "0";
  memoryStatus.textContent = "Ready";
}
function backspace() {
  expression = expression.slice(0, -1);
  render();
}
function addHistory(source, result) {
  historyData.unshift({ source, result });
  historyData = historyData.slice(0, 8);
  historyList.replaceChildren();
  historyData.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";
    const sourceSpan = document.createElement("span");
    sourceSpan.textContent = item.source.replaceAll("*", "×").replaceAll("/", "÷");
    const resultSpan = document.createElement("strong");
    resultSpan.textContent = item.result;
    li.append(sourceSpan, resultSpan);
    historyList.appendChild(li);
  });
  if (!historyData.length) showEmptyHistory();
}
function showEmptyHistory() {
  const li = document.createElement("li");
  li.className = "empty-history";
  li.textContent = "Your calculations will appear here.";
  historyList.replaceChildren(li);
}
document.getElementById("clear-history").addEventListener("click", () => {
  historyData = [];
  showEmptyHistory();
});

// A small recursive-descent parser: expressions are evaluated without eval() or Function().
function tokenize(input) {
  const tokens = [];
  const pattern = /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([a-zA-Z]+)|(π)|(.))/gy;
  let position = 0;
  while (position < input.length) {
    pattern.lastIndex = position;
    const match = pattern.exec(input);
    if (!match) throw new Error("Invalid expression");
    position = pattern.lastIndex;
    if (match[1]) tokens.push({ type: "number", value: Number(match[1]) });
    else if (match[2]) tokens.push({ type: "name", value: match[2].toLowerCase() });
    else if (match[3]) tokens.push({ type: "name", value: "pi" });
    else if ("+-*/^()%!".includes(match[4])) tokens.push({ type: match[4], value: match[4] });
    else throw new Error("Invalid character");
  }
  return tokens;
}
function evaluate(source) {
  const tokens = tokenize(source);
  let index = 0;
  const peek = () => tokens[index];
  const take = () => tokens[index++];
  const expect = (type) => {
    if (!peek() || peek().type !== type) throw new Error("Incomplete expression");
    return take();
  };
  const factorial = (n) => {
    if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error("Factorial needs an integer from 0 to 170");
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
  };
  function primary() {
    let token = peek();
    if (!token) throw new Error("Incomplete expression");
    if (token.type === "number") { take(); return token.value; }
    if (token.type === "(") {
      take();
      const value = addSub();
      expect(")");
      return value;
    }
    if (token.type === "name") {
      take();
      if (token.value === "pi") return Math.PI;
      if (token.value === "e") return Math.E;
      if (token.value === "ans") return answer;
      const functions = {
        sin: (x) => Math.sin(x * Math.PI / 180),
        cos: (x) => Math.cos(x * Math.PI / 180),
        tan: (x) => Math.tan(x * Math.PI / 180),
        log: (x) => Math.log10(x),
        ln: (x) => Math.log(x),
        sqrt: (x) => Math.sqrt(x)
      };
      if (!functions[token.value]) throw new Error("Unknown function");
      const argument = peek() && peek().type === "(" ? (take(), addSubAfterOpen()) : unary();
      return functions[token.value](argument);
    }
    throw new Error("Expected a number");
  }
  function addSubAfterOpen() { const value = addSub(); expect(")"); return value; }
  function unary() {
    if (peek() && peek().type === "+") { take(); return unary(); }
    if (peek() && peek().type === "-") { take(); return -unary(); }
    return primary();
  }
  function postfix() {
    let value = unary();
    while (peek() && (peek().type === "!" || peek().type === "%")) {
      const op = take().type;
      value = op === "!" ? factorial(value) : value / 100;
    }
    return value;
  }
  function power() {
    let value = postfix();
    if (peek() && peek().type === "^") { take(); value = Math.pow(value, unary()); }
    return value;
  }
  function multiplyDivide() {
    let value = power();
    while (peek() && (peek().type === "*" || peek().type === "/")) {
      const op = take().type;
      const right = power();
      value = op === "*" ? value * right : value / right;
    }
    return value;
  }
  function addSub() {
    let value = multiplyDivide();
    while (peek() && (peek().type === "+" || peek().type === "-")) {
      const op = take().type;
      const right = multiplyDivide();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }
  if (!tokens.length) throw new Error("Enter a calculation");
  const result = addSub();
  if (index !== tokens.length) throw new Error("Check your expression");
  if (!Number.isFinite(result)) throw new Error("Math error");
  return result;
}
function calculate() {
  if (!expression.trim()) return;
  const source = expression;
  try {
    const result = evaluate(source);
    answer = result;
    const formatted = Number(result.toPrecision(12)).toString();
    expressionView.textContent = source.replaceAll("*", "×").replaceAll("/", "÷") + " =";
    display.value = formatted;
    expression = formatted;
    memoryStatus.textContent = "Calculated";
    addHistory(source, formatted);
  } catch (error) {
    display.value = "Error";
    memoryStatus.textContent = error.message || "Invalid expression";
  }
}
document.addEventListener("keydown", (event) => {
  if (/^[0-9.+\-*/()%!]$/.test(event.key)) append(event.key);
  else if (event.key === "Enter" || event.key === "=") { event.preventDefault(); calculate(); }
  else if (event.key === "Backspace") backspace();
  else if (event.key === "Escape") clear();
  else if (event.key.toLowerCase() === "p" && event.ctrlKey) append("pi");
});
document.getElementById("theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("light");
});
showEmptyHistory();
render();