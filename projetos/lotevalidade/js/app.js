import {
  CODE_LENGTH,
  addCodes,
  createInventory,
  formatInventory,
  normalizeCodes,
  splitCodes,
  summarizeInventory,
} from "./domain.js";

const EXAMPLE_CODE = "160889971735420172512093050010028544549Z";

const elements = {
  form: document.querySelector("#codeForm"),
  input: document.querySelector("#codeBar"),
  charCount: document.querySelector("#charCount"),
  error: document.querySelector("#codeError"),
  result: document.querySelector("#resultado"),
  resultState: document.querySelector("#resultState"),
  copyButton: document.querySelector("#copyClipboard"),
  clearButton: document.querySelector("#clearClipboard"),
  exampleButton: document.querySelector("#exampleButton"),
  toast: document.querySelector("#toast"),
  themeButton: document.querySelector("#themeButton"),
  themeIcon: document.querySelector("#themeIcon"),
  themeLabel: document.querySelector("#themeLabel"),
  statCodes: document.querySelector("#statCodes"),
  statProducts: document.querySelector("#statProducts"),
  statUnits: document.querySelector("#statUnits"),
};

let inventory = createInventory();
let totalCodes = 0;
let toastTimer;

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("lote-validade-theme", theme);
  const isDark = theme === "dark";
  elements.themeIcon.textContent = isDark ? "☀" : "☾";
  elements.themeLabel.textContent = isDark ? "Tema claro" : "Tema escuro";
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#0b1220" : "#eef4fb";
}

function initializeTheme() {
  const savedTheme = localStorage.getItem("lote-validade-theme");
  const preferredTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  setTheme(savedTheme ?? preferredTheme);
}

function updateCharCount() {
  const length = normalizeCodes(elements.input.value).length;
  const currentBlock = length === 0 ? 0 : ((length - 1) % CODE_LENGTH) + 1;
  elements.charCount.textContent = `${currentBlock} / ${CODE_LENGTH}`;
}

function showError(message) {
  elements.error.textContent = message;
  elements.error.hidden = false;
  elements.input.setAttribute("aria-invalid", "true");
  elements.input.focus();
}

function clearError() {
  elements.error.textContent = "";
  elements.error.hidden = true;
  elements.input.removeAttribute("aria-invalid");
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    elements.toast.hidden = true;
  }, 2600);
}

function render() {
  const summary = summarizeInventory(inventory, totalCodes);
  const formatted = formatInventory(inventory);
  const hasResult = formatted.length > 0;

  elements.statCodes.textContent = summary.codes;
  elements.statProducts.textContent = summary.products;
  elements.statUnits.textContent = summary.units;
  elements.resultState.textContent = hasResult ? "Pronto para copiar" : "Aguardando leitura";
  elements.copyButton.disabled = !hasResult;
  elements.clearButton.disabled = !hasResult && !elements.input.value;

  if (hasResult) {
    elements.result.textContent = formatted;
  } else {
    const empty = document.createElement("span");
    empty.className = "empty-state";
    empty.textContent = "O resultado aparecerá aqui após a primeira leitura.";
    elements.result.replaceChildren(empty);
  }
}

function processCodes() {
  try {
    const codes = splitCodes(elements.input.value);
    addCodes(inventory, codes);
    totalCodes += codes.length;
    elements.input.value = "";
    clearError();
    updateCharCount();
    render();
    showToast(codes.length === 1 ? "Código processado com sucesso." : `${codes.length} códigos processados com sucesso.`);
    elements.input.focus();
  } catch (error) {
    showError(error.message);
    render();
  }
}

async function copyResult() {
  const text = formatInventory(inventory);
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    showToast("Resultado copiado para a área de transferência.");
  } catch {
    showError("Não foi possível copiar automaticamente. Selecione o resultado e copie manualmente.");
  }
}

function clearAll() {
  const hasData = totalCodes > 0 || elements.input.value.trim().length > 0;
  if (hasData && !window.confirm("Deseja limpar a leitura e resetar os dados?")) return;

  inventory = createInventory();
  totalCodes = 0;
  elements.input.value = "";
  clearError();
  updateCharCount();
  render();
  showToast("Tela limpa. Pronto para uma nova leitura.");
  elements.input.focus();
}

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  processCodes();
});

elements.input.addEventListener("input", () => {
  clearError();
  updateCharCount();
  render();
});

elements.exampleButton.addEventListener("click", () => {
  elements.input.value = EXAMPLE_CODE;
  clearError();
  updateCharCount();
  elements.input.focus();
});

elements.copyButton.addEventListener("click", copyResult);
elements.clearButton.addEventListener("click", clearAll);
elements.themeButton.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

initializeTheme();
updateCharCount();
render();

if (new URLSearchParams(window.location.search).has("demo")) {
  elements.input.value = EXAMPLE_CODE;
  processCodes();
}

elements.input.focus();
