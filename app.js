const form = document.querySelector("#calculator-form");
const operation = document.querySelector("#operation");
const numberFields = document.querySelector("#number-fields");
const firstField = document.querySelector("#first-field");
const secondField = document.querySelector("#second-field");
const firstNumber = document.querySelector("#first-number");
const secondNumber = document.querySelector("#second-number");
const resultPanel = document.querySelector("#result-panel");
const resultOutput = document.querySelector("#result");
const resultDetail = document.querySelector("#result-detail");

const binaryOperations = new Set(["add", "subtract", "multiply", "divide", "power"]);
const unaryOperations = new Set(["sqrt", "ln", "log10", "sin", "cos", "tan", "asin", "acos", "atan"]);

function formatNumber(value) {
  if (Object.is(value, -0)) return "0";
  return Number.isInteger(value) ? value.toLocaleString("en-US") : Number(value.toPrecision(12)).toString();
}

function updateFields() {
  const selected = operation.value;
  const isBinary = binaryOperations.has(selected);
  const isUnary = unaryOperations.has(selected);
  numberFields.classList.toggle("hidden", !isBinary && !isUnary);
  numberFields.classList.toggle("single", isUnary);
  secondField.hidden = !isBinary;
  firstField.hidden = !isBinary && !isUnary;
  firstNumber.required = isBinary || isUnary;
  secondNumber.required = isBinary;
  firstNumber.labels[0].textContent = isBinary ? "First number" : "Number";

  resultPanel.classList.remove("error");
  resultOutput.textContent = "Awaiting calculation";
  resultDetail.textContent = isBinary || isUnary
    ? "Enter a value above to see your answer."
    : "A mathematical constant, ready when you are.";
}

function calculate(name, x, y) {
  switch (name) {
    case "add": return x + y;
    case "subtract": return x - y;
    case "multiply": return x * y;
    case "divide":
      if (y === 0) throw new Error("Cannot divide by zero.");
      return x / y;
    case "power": return x ** y;
    case "sqrt":
      if (x < 0) throw new Error("Square root needs a number greater than or equal to 0.");
      return Math.sqrt(x);
    case "ln":
    case "log10":
      if (x <= 0) throw new Error("Logarithms need a number greater than 0.");
      return name === "ln" ? Math.log(x) : Math.log10(x);
    case "sin": return Math.sin(x * Math.PI / 180);
    case "cos": return Math.cos(x * Math.PI / 180);
    case "tan": return Math.tan(x * Math.PI / 180);
    case "asin":
    case "acos":
      if (x < -1 || x > 1) throw new Error("Inverse sine and cosine need a value from −1 to 1.");
      return (name === "asin" ? Math.asin(x) : Math.acos(x)) * 180 / Math.PI;
    case "atan": return Math.atan(x) * 180 / Math.PI;
    case "e": return Math.E;
    case "pi": return Math.PI;
    default: throw new Error("Choose a valid function.");
  }
}

operation.addEventListener("change", updateFields);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = operation.value;
  const needsFirst = binaryOperations.has(name) || unaryOperations.has(name);
  const needsSecond = binaryOperations.has(name);

  if (needsFirst && firstNumber.value.trim() === "") {
    showError("Enter a number to continue.");
    firstNumber.focus();
    return;
  }
  if (needsSecond && secondNumber.value.trim() === "") {
    showError("Enter a second number to continue.");
    secondNumber.focus();
    return;
  }

  const x = needsFirst ? firstNumber.valueAsNumber : undefined;
  const y = needsSecond ? secondNumber.valueAsNumber : undefined;
  if ((needsFirst && !Number.isFinite(x)) || (needsSecond && !Number.isFinite(y))) {
    showError("Enter a valid, finite number.");
    return;
  }

  try {
    const answer = calculate(name, x, y);
    if (!Number.isFinite(answer)) throw new Error("The result is too large to display.");
    resultPanel.classList.remove("error");
    resultOutput.textContent = formatNumber(answer);
    resultDetail.textContent = name === "asin" || name === "acos" || name === "atan"
      ? "Answer in degrees"
      : name === "sin" || name === "cos" || name === "tan"
        ? "Angle entered in degrees"
        : "Calculation complete";
  } catch (error) {
    showError(error.message);
  }
});

function showError(message) {
  resultPanel.classList.add("error");
  resultOutput.textContent = "Check your input";
  resultDetail.textContent = message;
}

updateFields();
