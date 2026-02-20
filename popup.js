const toggle = document.getElementById("toggle");
const threshold = document.getElementById("threshold");
const delay = document.getElementById("delay");
const thresholdValue = document.getElementById("thresholdValue");
const delayValue = document.getElementById("delayValue");
const onlyNotLiked = document.getElementById("onlyNotLiked");
const counter = document.getElementById("counter");

chrome.storage.sync.get(
    ["enabled", "threshold", "delay", "onlyNotLiked", "counter"],
    (result) => {
        toggle.checked = result.enabled ?? false;
        threshold.value = result.threshold ?? 95;
        delay.value = result.delay ?? 1000;
        onlyNotLiked.checked = result.onlyNotLiked ?? false;
        counter.textContent = result.counter ?? 0;

        thresholdValue.textContent = threshold.value + "%";
        delayValue.textContent = delay.value + "ms";
    }
);

toggle.addEventListener("change", () => {
    chrome.storage.sync.set({ enabled: toggle.checked });
});

threshold.addEventListener("input", () => {
    thresholdValue.textContent = threshold.value + "%";
    chrome.storage.sync.set({ threshold: parseInt(threshold.value) });
});

delay.addEventListener("input", () => {
    delayValue.textContent = delay.value + "ms";
    chrome.storage.sync.set({ delay: parseInt(delay.value) });
});

onlyNotLiked.addEventListener("change", () => {
    chrome.storage.sync.set({ onlyNotLiked: onlyNotLiked.checked });
});