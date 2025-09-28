const socket = io('http://localhost:3000');
const groupId = 1;
const userId = 2; // Anonymous user

// Get user info from session storage
const userType = sessionStorage.getItem('userType') || 'anonymous';
let userName, userAvatar, userAvatarType, isAnonymous, currentUser;

if (userType === 'multi-user') {
  const userAccounts = JSON.parse(sessionStorage.getItem('userAccounts') || '[]');
  const currentUserIndex = parseInt(sessionStorage.getItem('currentUserIndex') || '0');
  const currentUserData = userAccounts[currentUserIndex];
  
  userName = currentUserData?.name || 'User';
  userAvatar = currentUserData?.avatar || 'U';
  userAvatarType = currentUserData?.avatarType || 'text';
  isAnonymous = false;
  currentUser = userName;
} else {
  userName = sessionStorage.getItem('userName') || 'Anonymous';
  userAvatar = sessionStorage.getItem('userAvatar') || 'A';
  userAvatarType = sessionStorage.getItem('userAvatarType') || 'text';
  isAnonymous = userType === 'anonymous';
  currentUser = userName;
}

// Check if user is logged in, redirect to login if not
if (!sessionStorage.getItem('userType')) {
  window.location.href = 'login.html';
}

socket.emit('joinGroup', groupId);

// Sample messages for demonstration
const sampleMessages = [
  {
    id: 1,
    sender: 'Anonymous',
    content: 'Someone order Bornvita!!',
    timestamp: new Date('2024-01-01T11:35:00'),
    isOutgoing: false,
    avatar: 'A'
  },
  {
    id: 2,
    sender: 'Anonymous',
    content: 'hahahahah!!',
    timestamp: new Date('2024-01-01T11:38:00'),
    isOutgoing: false,
    avatar: 'A'
  },
  {
    id: 3,
    sender: 'Anonymous',
    content: "I'm Excited For this Event! Ho-Ho",
    timestamp: new Date('2024-01-01T11:56:00'),
    isOutgoing: false,
    avatar: 'A'
  },
  {
    id: 4,
    sender: 'Abhay Shukla',
    content: 'We have Surprise For you!!',
    timestamp: new Date('2024-01-01T11:35:00'),
    isOutgoing: false,
    avatar: 'AS'
  },
  {
    id: 5,
    sender: currentUser,
    content: 'Hi Guysss 👋',
    timestamp: new Date('2024-01-01T12:31:00'),
    isOutgoing: true,
    avatar: 'Y'
  },
  {
    id: 6,
    sender: 'Anonymous',
    content: 'Hello!',
    timestamp: new Date('2024-01-01T12:35:00'),
    isOutgoing: false,
    avatar: 'A',
    isOnline: true
  },
  {
    id: 7,
    sender: 'Anonymous',
    content: 'Yessss!!!!!!!',
    timestamp: new Date('2024-01-01T12:42:00'),
    isOutgoing: false,
    avatar: 'A'
  },
  {
    id: 8,
    sender: currentUser,
    content: "Maybe I am not attending this event!",
    timestamp: new Date('2024-01-01T13:36:00'),
    isOutgoing: true,
    avatar: 'Y'
  }
];

// Load sample messages
function loadSampleMessages() {
  const chatWindow = document.getElementById('chat-window');
  sampleMessages.forEach(msg => {
    addMessageToChat(msg);
  });
}

// Add message to chat
function addMessageToChat(msg) {
  const chatWindow = document.getElementById('chat-window');
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${msg.isOutgoing ? 'outgoing' : 'incoming'}`;
  
  const time = msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const ampm = msg.timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).includes('AM') ? 'AM' : 'PM';
  const timeFormatted = time.replace(/(\d+):(\d+)/, (match, hour, minute) => {
    const h = parseInt(hour);
    const m = parseInt(minute);
    return `${h}:${m.toString().padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  });

  let avatarContent = msg.avatar;
  if (msg.isOutgoing) {
    avatarContent = 'Y';
  } else if (msg.sender === 'Anonymous') {
    avatarContent = 'A';
  } else {
    avatarContent = msg.sender.split(' ').map(n => n[0]).join('');
  }

  let onlineIndicator = '';
  if (msg.isOnline) {
    onlineIndicator = '<div class="online-indicator"></div>';
  }

  let readReceipts = '';
  if (msg.isOutgoing) {
    readReceipts = `
      <div class="message-status">
        <i class="fas fa-check"></i>
        <i class="fas fa-check"></i>
      </div>
    `;
  }

  let messageContent = '';
  if (msg.type === 'image' && msg.imageData) {
    messageContent = `<img src="${msg.imageData}" alt="Image" class="message-image" />`;
  } else if (msg.type === 'file' && msg.fileName) {
    messageContent = `
      <div class="file-message">
        <i class="fas fa-file"></i>
        <span>${msg.content}</span>
      </div>
    `;
  } else {
    messageContent = msg.content;
  }

  messageDiv.innerHTML = `
    <div class="message-avatar" style="position: relative;">
      ${userAvatarType === 'image' && !msg.isOutgoing ? `<img src="${userAvatar}" alt="Avatar" class="avatar-image" />` : avatarContent}
      ${onlineIndicator}
    </div>
    <div class="message-content">
      ${!msg.isOutgoing ? `<div class="message-sender">${msg.sender}</div>` : ''}
      <div class="message-bubble">
        ${messageContent}
      </div>
      <div class="message-time">
        ${timeFormatted}
        ${readReceipts}
      </div>
    </div>
  `;

  chatWindow.appendChild(messageDiv);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Send message functionality
document.getElementById('sendBtn').onclick = async () => {
  const content = document.getElementById('messageInput').value.trim();
  if (!content) return;

  const msg = {
    id: Date.now(),
    group_id: groupId,
    user_id: userId,
    content,
    sender: currentUser,
    timestamp: new Date(),
    isOutgoing: true,
    avatar: 'Y'
  };

  // Send to server first
  await fetch('http://localhost:3000/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      group_id: msg.group_id,
      user_id: msg.user_id,
      content: msg.content
    })
  });
  
  // Then emit to socket (this will trigger the message to appear for all users)
  socket.emit('sendMessage', {
    group_id: msg.group_id,
    user_id: msg.user_id,
    content: msg.content
  });
  
  document.getElementById('messageInput').value = '';
};

// Handle Enter key press
document.getElementById('messageInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    document.getElementById('sendBtn').click();
  }
});

// Socket event handlers
socket.on('newMessage', (msg) => {
  const isFromCurrentUser = msg.user_id === userId;
  
  const messageObj = {
    id: Date.now(),
    sender: msg.sender || 'Anonymous',
    content: msg.content,
    timestamp: new Date(msg.timestamp || Date.now()),
    isOutgoing: isFromCurrentUser,
    avatar: isFromCurrentUser ? userAvatar : (msg.sender === 'Anonymous' ? 'A' : msg.sender.split(' ').map(n => n[0]).join(''))
  };
  
  addMessageToChat(messageObj);
});

// Navigation functions
function goToLogin() {
  // Clear session storage
  sessionStorage.clear();
  // Redirect to login page
  window.location.href = 'login.html';
}

function showUserSwitcher() {
  if (userType === 'multi-user') {
    showMultiUserSwitcher();
  } else {
    showUserInfo();
  }
}

function showUserInfo() {
  const userInfo = `
    User Type: ${userType}
    Name: ${userName}
    Avatar: ${userAvatar}
  `;
  alert(userInfo);
}

function showMultiUserSwitcher() {
  const userAccounts = JSON.parse(sessionStorage.getItem('userAccounts') || '[]');
  const currentUserIndex = parseInt(sessionStorage.getItem('currentUserIndex') || '0');
  
  let userList = 'Switch to a different user:\n\n';
  userAccounts.forEach((user, index) => {
    const isCurrent = index === currentUserIndex;
    userList += `${index + 1}. ${user.name} ${isCurrent ? '(Current)' : ''}\n`;
  });
  
  const choice = prompt(userList + '\nEnter user number (1-' + userAccounts.length + '):');
  const userIndex = parseInt(choice) - 1;
  
  if (userIndex >= 0 && userIndex < userAccounts.length) {
    sessionStorage.setItem('currentUserIndex', userIndex.toString());
    // Reload the page to switch users
    window.location.reload();
  }
}

// File upload functions
function triggerPhotoUpload() {
  document.getElementById('photoInput').click();
}

function triggerFileUpload() {
  document.getElementById('fileInput').click();
}

// Handle photo upload
document.getElementById('photoInput').addEventListener('change', function(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      // Create image message
      const msg = {
        id: Date.now(),
        group_id: groupId,
        user_id: userId,
        content: '',
        sender: currentUser,
        timestamp: new Date(),
        isOutgoing: true,
        avatar: userAvatar,
        type: 'image',
        imageData: e.target.result
      };
      
      addMessageToChat(msg);
      
      // Send to server
      sendMessageToServer(msg);
    };
    reader.readAsDataURL(file);
  }
});

// Handle file upload
document.getElementById('fileInput').addEventListener('change', function(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      // Create file message
      const msg = {
        id: Date.now(),
        group_id: groupId,
        user_id: userId,
        content: `📎 ${file.name}`,
        sender: currentUser,
        timestamp: new Date(),
        isOutgoing: true,
        avatar: userAvatar,
        type: 'file',
        fileName: file.name,
        fileData: e.target.result
      };
      
      addMessageToChat(msg);
      
      // Send to server
      sendMessageToServer(msg);
    };
    reader.readAsDataURL(file);
  }
});

// Send message to server
async function sendMessageToServer(msg) {
  try {
    await fetch('http://localhost:3000/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        group_id: msg.group_id,
        user_id: msg.user_id,
        content: msg.content,
        type: msg.type,
        imageData: msg.imageData,
        fileName: msg.fileName,
        fileData: msg.fileData
      })
    });
    
    socket.emit('sendMessage', {
      group_id: msg.group_id,
      user_id: msg.user_id,
      content: msg.content,
      type: msg.type,
      imageData: msg.imageData,
      fileName: msg.fileName,
      fileData: msg.fileData
    });
  } catch (error) {
    console.error('Error sending message:', error);
  }
}

// Update anonymous banner based on user type
function updateAnonymousBanner() {
  const banner = document.querySelector('.anonymous-banner');
  if (banner) {
    if (isAnonymous) {
      banner.style.display = 'flex';
      banner.innerHTML = `
        <i class="fas fa-user-secret"></i>
        <span>Now you're appearing as Anonymous!</span>
        <i class="fas fa-user-secret"></i>
      `;
    } else if (userType === 'multi-user') {
      banner.style.display = 'flex';
      banner.style.background = '#34c759';
      banner.innerHTML = `
        <i class="fas fa-user"></i>
        <span>Currently chatting as: ${userName}</span>
        <i class="fas fa-user"></i>
      `;
    } else {
      banner.style.display = 'none';
    }
  }
}

// Load sample messages when page loads
document.addEventListener('DOMContentLoaded', () => {
  loadSampleMessages();
  updateAnonymousBanner();
});
