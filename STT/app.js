const modelOptions = [
  { value: "stt_en_conformer_ctc_large", label: "English - Conformer CTC Large", type: "EncDecCTCModelBPE" },
  { value: "stt_en_fastconformer_transducer_xlarge", label: "English - FastConformer Transducer XLarge", type: "EncDecRNNTBPEModel" },
  { value: "stt_en_citrinet_1024", label: "English - Citrinet 1024", type: "EncDecCTCModelBPE" },
  { value: "stt_fr_conformer_transducer_large", label: "French - Conformer Transducer Large", type: "EncDecRNNTBPEModel" },
  { value: "stt_es_citrinet_512", label: "Spanish - Citrinet 512", type: "EncDecCTCModelBPE" },
  { value: "stt_de_conformer_transducer_large", label: "German - Conformer Transducer Large", type: "EncDecRNNTBPEModel" },
  { value: "stt_zh_conformer_transducer_large", label: "Mandarin - Conformer Transducer Large", type: "EncDecCTCModel" },
  { value: "stt_rw_conformer_transducer_large", label: "Kinyarwanda - Conformer Transducer Large", type: "EncDecRNNTBPEModel" },
];

const maxSeconds = 25;
const silenceSeconds = 3;
const modelSelect = document.getElementById("modelSelect");
const languageSelect = document.getElementById("languageSelect");
const toggleButton = document.getElementById("toggleButton");
const clearButton = document.getElementById("clearButton");
const statusText = document.getElementById("statusText");
const timeLeft = document.getElementById("timeLeft");
const transcriptOutput = document.getElementById("transcriptOutput");
const selectedModelPill = document.getElementById("selectedModelPill");
const meterFill = document.getElementById("meterFill");
const supportNotice = document.getElementById("supportNotice");
const shell = document.querySelector(".shell");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let recording = false;
let startTime = 0;
let lastSpeechAt = 0;
let timeoutId = null;
let animationFrameId = null;
let finalTranscript = "";
let interimTranscript = "";

function populateModels() {
  for (const model of modelOptions) {
    const option = document.createElement("option");
    option.value = model.value;
    option.textContent = model.label;
    modelSelect.appendChild(option);
  }
  modelSelect.value = modelOptions[0].value;
  updateSelectedModelPill();
}

function updateSelectedModelPill() {
  const selected = modelOptions.find((model) => model.value === modelSelect.value);
  if (!selected) {
    selectedModelPill.textContent = "No model selected";
    return;
  }
  selectedModelPill.textContent = selected.label;
}

function setStatus(message) {
  statusText.textContent = message;
}

function formatSeconds(value) {
  return `${value.toFixed(1)}s`;
}

function updateTimingUI() {
  if (!recording) {
    timeLeft.textContent = formatSeconds(maxSeconds);
    meterFill.style.width = "0%";
    return;
  }

  const elapsed = (Date.now() - startTime) / 1000;
  const remaining = Math.max(0, maxSeconds - elapsed);
  const silenceElapsed = (Date.now() - lastSpeechAt) / 1000;
  const silenceRemaining = Math.max(0, silenceSeconds - silenceElapsed);
  const progress = Math.min(100, (elapsed / maxSeconds) * 100);

  timeLeft.textContent = formatSeconds(remaining);
  meterFill.style.width = `${progress}%`;

  if (remaining <= 0) {
    stopRecognition("25-second limit reached.");
    return;
  }

  if (silenceElapsed >= silenceSeconds && `${finalTranscript}${interimTranscript}`.trim()) {
    stopRecognition("Stopped after 3 seconds of silence.");
    return;
  }

  animationFrameId = window.requestAnimationFrame(updateTimingUI);
}

function renderTranscript() {
  const combined = `${finalTranscript}${interimTranscript}`.trim();
  transcriptOutput.textContent = combined || "Start speaking to see your transcript here.";
  transcriptOutput.setAttribute("aria-busy", recording ? "true" : "false");
}

function resetSessionState() {
  recording = false;
  startTime = 0;
  lastSpeechAt = 0;
  finalTranscript = "";
  interimTranscript = "";
  window.cancelAnimationFrame(animationFrameId);
  clearTimeout(timeoutId);
  shell.classList.remove("is-recording");
  toggleButton.textContent = "Start listening";
  setStatus("Idle");
  updateTimingUI();
  renderTranscript();
}

function stopRecognition(message) {
  if (recognition && recording) {
    recognition.stop();
  }
  recording = false;
  recognition = null;
  window.cancelAnimationFrame(animationFrameId);
  clearTimeout(timeoutId);
  shell.classList.remove("is-recording");
  toggleButton.textContent = "Start listening";
  setStatus(message || "Idle");
  updateTimingUI();
  renderTranscript();
}

function startRecognition() {
  if (!SpeechRecognition) {
    supportNotice.hidden = false;
    supportNotice.textContent = "This browser does not support the Web Speech API. Use a Chromium-based browser for live speech recognition.";
    setStatus("Unsupported");
    return;
  }

  supportNotice.hidden = true;
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = languageSelect.value;
  recognition.maxAlternatives = 1;

  recording = true;
  startTime = Date.now();
  lastSpeechAt = Date.now();
  finalTranscript = "";
  interimTranscript = "";
  toggleButton.textContent = "Stop listening";
  setStatus("Listening");
  shell.classList.add("is-recording");
  transcriptOutput.textContent = "Listening...";
  transcriptOutput.setAttribute("aria-busy", "true");

  recognition.onresult = (event) => {
    interimTranscript = "";
    let latestSpeech = false;

    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index];
      const transcript = result[0].transcript;
      if (result.isFinal) {
        finalTranscript += `${transcript} `;
        latestSpeech = true;
      } else {
        interimTranscript += transcript;
        latestSpeech = true;
      }
    }

    if (latestSpeech) {
      lastSpeechAt = Date.now();
    }

    renderTranscript();
  };

  recognition.onerror = (event) => {
    stopRecognition(`Recognition error: ${event.error}`);
  };

  recognition.onend = () => {
    if (recording) {
      stopRecognition("Recognition ended.");
      return;
    }
    renderTranscript();
  };

  recognition.start();
  updateTimingUI();
}

function toggleRecognition() {
  if (recording) {
    stopRecognition("Stopped by user.");
    return;
  }
  startRecognition();
}

populateModels();
renderTranscript();
updateTimingUI();

modelSelect.addEventListener("change", updateSelectedModelPill);
languageSelect.addEventListener("change", () => {
  if (recording && recognition) {
    recognition.stop();
    stopRecognition("Language changed.");
  }
});
toggleButton.addEventListener("click", toggleRecognition);
clearButton.addEventListener("click", () => {
  finalTranscript = "";
  interimTranscript = "";
  renderTranscript();
});
