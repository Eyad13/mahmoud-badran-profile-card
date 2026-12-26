// Get the HTML elements used by the card.
const profileModal = document.getElementById('profileModal');
const messageModal = document.getElementById('messageModal');
const messageForm = document.getElementById('messageForm');
const messageStatus = document.getElementById('messageStatus');
const messageHistory = document.getElementById('messageHistory');
const messageList = document.getElementById('messageList');
const photo = document.getElementById('profilePhoto');
const initials = document.getElementById('initials');
const photoInput = document.getElementById('photoInput');
const photoHelp = document.getElementById('photoHelp');

const messageKey = 'mahmoud-badran-messages';
const photoKey = 'mahmoud-badran-photo';

// Local storage keeps demo messages and a chosen photo after refreshing.
function readStorage(key) {
    try { return localStorage.getItem(key); }
    catch (error) { return null; }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (error) {
        return false;
    }
}

let messages = [];
try {
    const saved = JSON.parse(readStorage(messageKey) || '[]');
    if (Array.isArray(saved)) messages = saved;
} catch (error) { messages = []; }

// View Profile opens the full profile dialog.
document.getElementById('viewProfile').addEventListener('click', function () {
    profileModal.showModal();
});

// Message opens the message form.
function openMessage() {
    messageStatus.textContent = '';
    displayMessages();
    messageModal.showModal();
}

document.getElementById('messageButton').addEventListener('click', openMessage);
document.getElementById('profileMessage').addEventListener('click', function () {
    profileModal.close();
    openMessage();
});

// Both dialogs have a close button and support Escape.
document.querySelectorAll('[data-close]').forEach(function (button) {
    button.addEventListener('click', function () {
        button.closest('dialog').close();
    });
});

function displayMessages() {
    messageList.innerHTML = '';
    messageHistory.hidden = messages.length === 0;
    messages.slice(-5).reverse().forEach(function (message) {
        const item = document.createElement('li');
        const name = document.createElement('strong');
        const text = document.createElement('span');
        name.textContent = message.name;
        text.textContent = message.text;
        item.append(name, text);
        messageList.appendChild(item);
    });
}

// Validate the form, save the message locally, and update the history.
messageForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const name = document.getElementById('senderName').value.trim();
    const text = document.getElementById('messageText').value.trim();

    if (!name || !text) {
        messageStatus.textContent = 'Please fill in both fields.';
        return;
    }

    messages.push({ name: name, text: text });
    const saved = writeStorage(messageKey, JSON.stringify(messages));
    messageForm.reset();
    messageStatus.textContent = saved
        ? 'Message saved successfully!'
        : 'Message saved for this session only.';
    displayMessages();
});

// Load the supplied portrait if profile.webp is placed next to index.html.
// The plus button also lets the user choose an image directly from their device.
photo.addEventListener('load', function () {
    photo.classList.toggle('vertical-photo', photo.naturalHeight / photo.naturalWidth > 1.5);
    photo.hidden = false;
    initials.hidden = true;
    photoHelp.hidden = true;
});

photo.addEventListener('error', function () {
    photo.hidden = true;
    initials.hidden = false;
    photoHelp.hidden = false;
});

photo.src = readStorage(photoKey) || 'profile.webp';

document.getElementById('photoButton').addEventListener('click', function () {
    photoInput.click();
});

photoInput.addEventListener('change', function () {
    const file = photoInput.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        photoHelp.hidden = false;
        photoHelp.textContent = 'Please choose an image file.';
        return;
    }

    const reader = new FileReader();
    reader.onload = function () {
        photo.src = reader.result;
        writeStorage(photoKey, reader.result);
    };
    reader.readAsDataURL(file);
    photoInput.value = '';
});
