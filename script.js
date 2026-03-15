const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");
const listenInputBtn = document.getElementById("listenInputBtn");
const listenOutputBtn = document.getElementById("listenOutputBtn");
const copyInputBtn = document.getElementById("copyInputBtn");
const copyOutputBtn = document.getElementById("copyOutputBtn");
const charCount = document.getElementById("charCount");
const translationMeta = document.getElementById("translationMeta");
const statusMessage = document.getElementById("statusMessage");
const themeToggle = document.getElementById("themeToggle");

const DEFAULT_TEXT = "Hello, how are you";
const MAX_CHARS = 500;
const STORAGE_KEY = "translation-app-theme";

function setStatus(message, type = "") {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`.trim();
}

function updateCharCount() {
  charCount.textContent = `${inputText.value.length}/${MAX_CHARS}`;
}

function getVoiceLocale(langCode) {
  const locales = {
    auto: "en-US",
    en: "en-US",
    fr: "fr-FR",
    es: "es-ES",
    de: "de-DE",
    it: "it-IT",
    pt: "pt-PT"
  };

  return locales[langCode] || "en-US";
}

async function translateText() {
  const text = inputText.value.trim();
  const from = sourceLang.value;
  const to = targetLang.value;

  if (!text) {
    outputText.value = "";
    translationMeta.textContent = "No output";
    setStatus("Enter text before translating.", "error");
    return;
  }

  if (from === to && from !== "auto") {
    outputText.value = text;
    translationMeta.textContent = `${to.toUpperCase()} • same language`;
    setStatus("Source and target languages are the same.", "error");
    return;
  }

  translateBtn.disabled = true;
  translateBtn.textContent = "Translating...";
  translationMeta.textContent = "Loading...";
  setStatus("Contacting translation service...");

  try {
    const params = new URLSearchParams({
      q: text,
      langpair: `${from}|${to}`
    });

    const response = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    const translated = data?.responseData?.translatedText?.trim();

    if (!translated) {
      throw new Error("No translated text returned by the API.");
    }

    outputText.value = translated;
    translationMeta.textContent = `${to.toUpperCase()} • ${translated.length} chars`;
    setStatus("Translation complete.", "success");
  } catch (error) {
    outputText.value = "";
    translationMeta.textContent = "Failed";
    setStatus("Translation failed. Check your connection and try again.", "error");
    console.error(error);
  } finally {
    translateBtn.disabled = false;
    translateBtn.textContent = "Translate";
  }
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const debouncedTranslate = debounce(() => {
  if (inputText.value.trim()) {
    translateText();
  }
}, 700);

function speakText(text, langCode) {
  if (!("speechSynthesis" in window)) {
    setStatus("Text-to-speech is not supported in this browser.", "error");
    return;
  }

  if (!text.trim()) {
    setStatus("No text available to read aloud.", "error");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = getVoiceLocale(langCode);
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  setStatus("Reading text aloud.", "success");
}

async function copyToClipboard(text, successMessage) {
  if (!text.trim()) {
    setStatus("There is no text to copy.", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    setStatus(successMessage, "success");
  } catch (error) {
    setStatus("Copy failed in this browser.", "error");
    console.error(error);
  }
}

function applyTheme(theme) {
  const darkMode = theme === "dark";
  document.body.classList.toggle("dark", darkMode);
  themeToggle.textContent = darkMode ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-label", darkMode ? "Switch to light mode" : "Switch to dark mode");
  localStorage.setItem(STORAGE_KEY, theme);
}

inputText.addEventListener("input", () => {
  updateCharCount();
  debouncedTranslate();
});

translateBtn.addEventListener("click", translateText);

swapBtn.addEventListener("click", () => {
  if (sourceLang.value === "auto") {
    setStatus("Choose a specific source language before swapping.", "error");
    return;
  }

  const currentSource = sourceLang.value;
  sourceLang.value = targetLang.value;
  targetLang.value = currentSource;

  const currentInput = inputText.value;
  inputText.value = outputText.value || currentInput;
  outputText.value = currentInput;
  translationMeta.textContent = "Swapped";
  updateCharCount();
  setStatus("Languages swapped.", "success");
});

listenInputBtn.addEventListener("click", () => {
  speakText(inputText.value, sourceLang.value === "auto" ? "en" : sourceLang.value);
});

listenOutputBtn.addEventListener("click", () => {
  speakText(outputText.value, targetLang.value);
});

copyInputBtn.addEventListener("click", () => {
  copyToClipboard(inputText.value, "Input text copied.");
});

copyOutputBtn.addEventListener("click", () => {
  copyToClipboard(outputText.value, "Translated text copied.");
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(nextTheme);
});

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem(STORAGE_KEY) || "light";
  applyTheme(savedTheme);

  sourceLang.value = "en";
  targetLang.value = "fr";
  inputText.value = DEFAULT_TEXT;
  updateCharCount();
  translateText();
});
