// Login functionality
function loginAsAnonymous() {
  // Store anonymous login in sessionStorage
  sessionStorage.setItem('userType', 'anonymous');
  sessionStorage.setItem('userName', 'Anonymous');
  sessionStorage.setItem('userAvatar', 'A');
  
  // Redirect to chat page
  window.location.href = 'index.html';
}

function showUserLogin() {
  document.getElementById('userLoginForm').style.display = 'block';
  document.querySelector('.login-options').style.display = 'none';
}

function hideUserLogin() {
  document.getElementById('userLoginForm').style.display = 'none';
  document.querySelector('.login-options').style.display = 'block';
}

function loginAsUser() {
  const username = document.getElementById('username').value.trim();
  const avatarFile = document.getElementById('userAvatar').files[0];
  
  if (!username) {
    alert('Please enter your name');
    return;
  }
  
  // Store user login in sessionStorage
  sessionStorage.setItem('userType', 'user');
  sessionStorage.setItem('userName', username);
  
  // Handle avatar
  if (avatarFile) {
    const reader = new FileReader();
    reader.onload = function(e) {
      sessionStorage.setItem('userAvatar', e.target.result);
      sessionStorage.setItem('userAvatarType', 'image');
      redirectToChat();
    };
    reader.readAsDataURL(avatarFile);
  } else {
    // Use initials as avatar
    const initials = username.split(' ').map(n => n[0]).join('').toUpperCase();
    sessionStorage.setItem('userAvatar', initials);
    sessionStorage.setItem('userAvatarType', 'text');
    redirectToChat();
  }
}

function redirectToChat() {
  window.location.href = 'index.html';
}

// Preview avatar when file is selected
document.getElementById('userAvatar').addEventListener('change', function(e) {
  const file = e.target.files[0];
  const preview = document.getElementById('avatarPreview');
  
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      preview.innerHTML = `<img src="${e.target.result}" alt="Avatar Preview" />`;
    };
    reader.readAsDataURL(file);
  } else {
    preview.innerHTML = '';
  }
});

// Multi-user functionality
let userAccounts = [];

function showMultiUserLogin() {
  document.getElementById('multiUserForm').style.display = 'block';
  document.querySelector('.login-options').style.display = 'none';
  updateUserAccountsDisplay();
}

function hideMultiUserLogin() {
  document.getElementById('multiUserForm').style.display = 'none';
  document.querySelector('.login-options').style.display = 'block';
}

function addUser() {
  const userName = document.getElementById('newUserName').value.trim();
  const avatarFile = document.getElementById('newUserAvatar').files[0];
  
  if (!userName) {
    alert('Please enter a user name');
    return;
  }
  
  const user = {
    id: Date.now(),
    name: userName,
    avatar: null,
    avatarType: 'text'
  };
  
  if (avatarFile) {
    const reader = new FileReader();
    reader.onload = function(e) {
      user.avatar = e.target.result;
      user.avatarType = 'image';
      userAccounts.push(user);
      updateUserAccountsDisplay();
      clearAddUserForm();
    };
    reader.readAsDataURL(avatarFile);
  } else {
    // Use initials as avatar
    user.avatar = userName.split(' ').map(n => n[0]).join('').toUpperCase();
    userAccounts.push(user);
    updateUserAccountsDisplay();
    clearAddUserForm();
  }
}

function clearAddUserForm() {
  document.getElementById('newUserName').value = '';
  document.getElementById('newUserAvatar').value = '';
  document.getElementById('newAvatarPreview').innerHTML = '';
}

function updateUserAccountsDisplay() {
  const container = document.getElementById('userAccounts');
  const startBtn = document.getElementById('startChatBtn');
  
  if (userAccounts.length === 0) {
    container.innerHTML = '<p class="no-users">No users added yet. Add at least 2 users to start chatting.</p>';
    startBtn.disabled = true;
    return;
  }
  
  container.innerHTML = userAccounts.map(user => `
    <div class="user-account">
      <div class="user-avatar">
        ${user.avatarType === 'image' ? 
          `<img src="${user.avatar}" alt="${user.name}" />` : 
          `<span>${user.avatar}</span>`
        }
      </div>
      <div class="user-info">
        <h4>${user.name}</h4>
        <p>User ID: ${user.id}</p>
      </div>
      <button class="remove-user-btn" onclick="removeUser(${user.id})">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `).join('');
  
  startBtn.disabled = userAccounts.length < 2;
  startBtn.textContent = userAccounts.length < 2 ? 
    `Start Chat (Add at least 2 users)` : 
    `Start Chat with ${userAccounts.length} users`;
}

function removeUser(userId) {
  userAccounts = userAccounts.filter(user => user.id !== userId);
  updateUserAccountsDisplay();
}

function startMultiUserChat() {
  if (userAccounts.length < 2) {
    alert('Please add at least 2 users to start chatting');
    return;
  }
  
  // Store multi-user data
  sessionStorage.setItem('userType', 'multi-user');
  sessionStorage.setItem('userAccounts', JSON.stringify(userAccounts));
  sessionStorage.setItem('currentUserIndex', '0'); // Start with first user
  
  // Redirect to chat
  window.location.href = 'index.html';
}

// Preview avatar when file is selected for new user
document.getElementById('newUserAvatar').addEventListener('change', function(e) {
  const file = e.target.files[0];
  const preview = document.getElementById('newAvatarPreview');
  
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      preview.innerHTML = `<img src="${e.target.result}" alt="Avatar Preview" />`;
    };
    reader.readAsDataURL(file);
  } else {
    preview.innerHTML = '';
  }
});

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', function() {
  const userType = sessionStorage.getItem('userType');
  if (userType && userType !== 'multi-user') {
    // User is already logged in, redirect to chat
    window.location.href = 'index.html';
  }
});
