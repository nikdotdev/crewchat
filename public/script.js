let socket;
let currentUsername = "";
let currentSocketId = "";
let typingTimeout;
let isTyping = false;

const usernameModal = document.getElementById("username-modal");
const usernameInput = document.getElementById("username-input");
const joinBtn = document.getElementById("join-btn");
const chatContainer = document.getElementById("chat-container");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const messagesContainer = document.querySelector(".messages-container");
const messagesList = document.querySelector(".messages-list");
const typingIndicator = document.getElementById("typing-indicator");
const typingUsersText = document.getElementById("typing-users-text");
const usersList = document.querySelector(".users-list");
const userCount = document.getElementById("user-count");
const leaveBtn = document.getElementById("leave-btn");
const darkModeToggle = document.getElementById("dark-mode-toggle");
const emojiBtn = document.getElementById("emoji-btn");
const emojiPicker = document.getElementById("emoji-picker");
const toggleSidebar = document.getElementById("toggle-sidebar");
const toggleSidebarMobile = document.getElementById("toggle-sidebar-mobile");
const sidebar = document.querySelector(".sidebar");
const charCount = document.getElementById("char-count");

document.addEventListener("DOMContentLoaded", () => {
  initializeSocket();
  setupEventListeners();
  loadDarkModePreference();
  focusUsernameInput();
});

function initializeSocket() {
  socket = io();

  socket.on("connect", () => {
    console.log("[SOCKET] Connected to server");
  });

  socket.on("disconnect", () => {
    console.log("[SOCKET] Disconnected from server");
  });

  socket.on("error", (error) => {
    console.error("[SOCKET ERROR]", error);
    alert(error);
  });

  socket.on("receive-message", (messageData) => {
    displayMessage(messageData);
    clearTypingIndicator();
  });

  socket.on("user-joined", (data) => {
    displaySystemMessage(`${data.username} joined the chat`, "join");
    updateUserCount(data.totalUsers);
  });

  socket.on("user-left", (data) => {
    displaySystemMessage(`${data.username} left the chat`, "leave");
    updateUserCount(data.totalUsers);
  });

  socket.on("update-user-list", (userList) => {
    updateUsersList(userList);
  });

  socket.on("user-typing", (data) => {
    if (data.usernames.length > 0) {
      showTypingIndicator(data.usernames);
    } else {
      clearTypingIndicator();
    }
  });
}

function setupEventListeners() {
  joinBtn.addEventListener("click", handleJoinChat);
  usernameInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleJoinChat();
  });

  sendBtn.addEventListener("click", handleSendMessage);
  messageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleSendMessage();
  });

  messageInput.addEventListener("input", () => {
    handleTypingIndicator();
    updateCharCount();
  });

  leaveBtn.addEventListener("click", handleLeaveChat);

  darkModeToggle.addEventListener("click", toggleDarkMode);

  emojiBtn.addEventListener("click", toggleEmojiPicker);
  document.querySelectorAll(".emoji").forEach((emoji) => {
    emoji.addEventListener("click", (e) => {
      const emojiChar = e.currentTarget.getAttribute("data-emoji");
      messageInput.value += emojiChar;
      messageInput.focus();
      updateCharCount();
      toggleEmojiPicker();
    });
  });

  document.addEventListener("click", (e) => {
    if (!emojiPicker.contains(e.target) && !emojiBtn.contains(e.target)) {
      emojiPicker.classList.add("hidden");
    }
  });

  toggleSidebar.addEventListener("click", openSidebar);
  toggleSidebarMobile.addEventListener("click", closeSidebar);

  document.addEventListener("click", (e) => {
    if (
      window.innerWidth <= 768 &&
      !sidebar.contains(e.target) &&
      !toggleSidebar.contains(e.target)
    ) {
      closeSidebar();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      sidebar.classList.remove("open");
    }
  });
}

function handleJoinChat() {
  const username = usernameInput.value.trim();

  if (!username) {
    alert("Please enter a username");
    focusUsernameInput();
    return;
  }

  if (username.length > 20) {
    alert("Username must be 20 characters or less");
    focusUsernameInput();
    return;
  }

  currentUsername = username;
  socket.emit("user-join", username);

  usernameModal.classList.add("hidden");
  chatContainer.classList.remove("hidden");

  socket.emit("request-user-list");

  messageInput.focus();

  console.log(`[JOIN] Joined as ${username}`);
}

function handleSendMessage() {
  const message = messageInput.value.trim();

  if (!message) {
    return;
  }

  if (message.length > 500) {
    alert("Message must be 500 characters or less");
    return;
  }

  socket.emit("send-message", {
    text: message,
    timestamp: new Date().toLocaleTimeString(),
  });

  messageInput.value = "";
  updateCharCount();
  socket.emit("typing", false);
  isTyping = false;
  clearTimeout(typingTimeout);
  messageInput.focus();
}

function displayMessage(messageData) {
  const messageDiv = document.createElement("div");
  messageDiv.classList.add("message");

  if (messageData.userSocketId === socket.id) {
    messageDiv.classList.add("sent");
  } else {
    messageDiv.classList.add("received");
  }

  const headerDiv = document.createElement("div");
  headerDiv.classList.add("message-header");

  const usernameSpan = document.createElement("span");
  usernameSpan.classList.add("message-username");
  usernameSpan.textContent = messageData.username;
  headerDiv.appendChild(usernameSpan);

  const timestampSpan = document.createElement("span");
  timestampSpan.classList.add("message-timestamp");
  timestampSpan.textContent = messageData.timestamp;
  headerDiv.appendChild(timestampSpan);

  const contentDiv = document.createElement("div");
  contentDiv.classList.add("message-content");

  contentDiv.textContent = messageData.message;

  messageDiv.appendChild(headerDiv);
  messageDiv.appendChild(contentDiv);

  messagesList.appendChild(messageDiv);

  scrollToBottom();
}

function displaySystemMessage(text, type = "system") {
  const messageDiv = document.createElement("div");
  messageDiv.classList.add("system-message");

  let icon = "fa-info-circle";
  if (type === "join") {
    icon = "fa-arrow-right-to-bracket";
  } else if (type === "leave") {
    icon = "fa-arrow-right-from-bracket";
  }

  messageDiv.innerHTML = `<i class="fas ${icon}"></i><span>${text}</span>`;

  messagesList.appendChild(messageDiv);

  scrollToBottom();
}

function updateCharCount() {
  const count = messageInput.value.length;
  charCount.textContent = count;

  if (count > 450) {
    charCount.style.color = "#ff6b6b";
  } else if (count > 350) {
    charCount.style.color = "#ffa94d";
  } else {
    charCount.style.color = "var(--text-light)";
  }
}

function handleTypingIndicator() {
  if (!isTyping && messageInput.value.length > 0) {
    isTyping = true;
    socket.emit("typing", true);
  } else if (isTyping && messageInput.value.length === 0) {
    isTyping = false;
    socket.emit("typing", false);
  }

  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    if (isTyping) {
      isTyping = false;
      socket.emit("typing", false);
    }
  }, 3000);
}

function showTypingIndicator(usernames) {
  typingIndicator.classList.remove("hidden");

  if (usernames.length === 1) {
    typingUsersText.textContent = `${usernames[0]} is typing...`;
  } else if (usernames.length === 2) {
    typingUsersText.textContent = `${usernames[0]} and ${usernames[1]} are typing...`;
  } else {
    typingUsersText.textContent = `${usernames.length} users are typing...`;
  }

  scrollToBottom();
}

function clearTypingIndicator() {
  typingIndicator.classList.add("hidden");
}

function updateUsersList(userList) {
  usersList.innerHTML = "";

  if (userList.length === 0) {
    usersList.innerHTML = '<div class="empty-users">No users yet</div>';
    return;
  }

  userList.forEach((user) => {
    const userItem = document.createElement("div");
    userItem.classList.add("user-item");

    if (user.socketId === socket.id) {
      userItem.classList.add("active");
    }

    userItem.innerHTML = `
      <div class="user-item-dot"></div>
      <span>${user.username}</span>
    `;

    usersList.appendChild(userItem);
  });
}

function updateUserCount(count) {
  userCount.textContent = `${count} ${count === 1 ? "Online" : "Online"}`;
}

function handleLeaveChat() {
  const confirmLeave = confirm("Are you sure you want to leave the chat?");

  if (confirmLeave) {
    socket.disconnect();
    currentUsername = "";
    currentSocketId = "";
    messageInput.value = "";
    messagesList.innerHTML = "";

    usernameModal.classList.remove("hidden");
    chatContainer.classList.add("hidden");
    focusUsernameInput();

    socket.connect();
  }
}

function scrollToBottom() {
  setTimeout(() => {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }, 0);
}


function focusUsernameInput() {
  usernameInput.focus();
  usernameInput.select();
}

function toggleDarkMode() {
  const html = document.documentElement;
  const isDarkMode = html.classList.toggle("dark-mode");

  localStorage.setItem("darkMode", isDarkMode);

  const icon = darkModeToggle.querySelector("i");
  if (isDarkMode) {
    icon.classList.remove("fa-moon");
    icon.classList.add("fa-sun");
  } else {
    icon.classList.remove("fa-sun");
    icon.classList.add("fa-moon");
  }
}

function loadDarkModePreference() {
  const darkMode = localStorage.getItem("darkMode") === "true";

  if (darkMode) {
    document.documentElement.classList.add("dark-mode");
    const icon = darkModeToggle.querySelector("i");
    icon.classList.remove("fa-moon");
    icon.classList.add("fa-sun");
  }
}

function toggleEmojiPicker() {
  emojiPicker.classList.toggle("hidden");
}

function openSidebar() {
  sidebar.classList.add("open");
}

function closeSidebar() {
  sidebar.classList.remove("open");
}

function formatTime(date) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function sanitizeText(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

console.log("[APP] Chat application initialized");
