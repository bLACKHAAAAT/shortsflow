let settings = {
    enabled: false,
    threshold: 95,
    delay: 1000,
    onlyNotLiked: false,
    counter: 0
};

let currentVideo = null;
let observer = null;
let checkInterval = null;
let triggered = false;

/* LOAD SETTINGS */
chrome.storage.sync.get(
    ["enabled", "threshold", "delay", "onlyNotLiked", "counter"],
    (result) => {
        Object.assign(settings, result);
        if (settings.enabled) init();
    }
);

chrome.storage.onChanged.addListener((changes) => {
    for (let key in changes) {
        settings[key] = changes[key].newValue;
    }

    if (settings.enabled) init();
    else cleanup();
});

/* KEYBOARD SHORTCUT LISTENER */
chrome.runtime.onMessage.addListener((msg) => {
    if (msg === "toggle") {
        settings.enabled = !settings.enabled;
        chrome.storage.sync.set({ enabled: settings.enabled });
    }
});

/* INIT */
function init() {
    observePageChanges();
    attachToVideo();
}

function cleanup() {
    if (observer) observer.disconnect();
    if (checkInterval) clearInterval(checkInterval);
}

/* OBSERVE PAGE */
function observePageChanges() {
    if (observer) return;

    observer = new MutationObserver(() => {
        const video = document.querySelector("video");
        if (video && video !== currentVideo) {
            attachToVideo();
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

/* ATTACH TO VIDEO */
function attachToVideo() {
    const video = document.querySelector("video");
    if (!video) return;

    currentVideo = video;
    triggered = false;

    if (checkInterval) clearInterval(checkInterval);

    checkInterval = setInterval(() => {
        if (!video.duration) return;

        const progress = (video.currentTime / video.duration) * 100;

        if (progress >= settings.threshold && !triggered) {
            triggered = true;

            setTimeout(() => {
                if (settings.onlyNotLiked && isLiked()) {
                    triggered = false;
                    return;
                }

                goToNextShort();
            }, settings.delay);
        }
    }, 400);
}

/* CHECK IF VIDEO IS LIKED */
function isLiked() {
    const likeButton = document.querySelector('ytd-toggle-button-renderer button[aria-pressed="true"]');
    return !!likeButton;
}

/* GO NEXT */
function goToNextShort() {
    settings.counter++;
    chrome.storage.sync.set({ counter: settings.counter });

    document.dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "ArrowDown",
            code: "ArrowDown",
            keyCode: 40,
            bubbles: true
        })
    );
}