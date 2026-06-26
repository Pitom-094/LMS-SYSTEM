const AppState = {
  currentUser: null,
  userRole: null, // 'learner', 'instructor', 'admin'
  isAuthenticated: false,
  courses: [],
  bankInfo: null
};

// ============================================
// DATA PERSISTENCE HELPERS
// ============================================

// Get a user-specific storage key
function getUserKey(key) {
  if (!AppState.currentUser) return key;
  return `${AppState.currentUser.username}_${key}`;
}

// ============================================
// AUTHENTICATION
// ============================================

// Login function
async function login(username, password, role) {
  try {
    const result = await API.auth.login(username, password, role);

    if (result.success) {
      const user = result.data;
      AppState.currentUser = user;
      AppState.userRole = user.role;
      AppState.isAuthenticated = true;

      // Store session
      localStorage.setItem('lms_token', user.token);
      localStorage.setItem('lms_user', JSON.stringify(user));
      localStorage.setItem('lms_role', user.role);

      return { success: true, user, role: user.role };
    }
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Register function
async function register(userData) {
  try {
    const result = await API.auth.register(userData);

    if (result.success) {
      const user = result.data;

      // Auto login
      AppState.currentUser = user;
      AppState.userRole = user.role;
      AppState.isAuthenticated = true;

      localStorage.setItem('lms_token', user.token);
      localStorage.setItem('lms_user', JSON.stringify(user));
      localStorage.setItem('lms_role', user.role);

      return { success: true, user };
    }
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Logout function
function logout() {
  AppState.currentUser = null;
  AppState.userRole = null;
  AppState.isAuthenticated = false;

  localStorage.removeItem('lms_token');
  localStorage.removeItem('lms_user');
  localStorage.removeItem('lms_role');

  window.location.href = 'index.html';
}

// Check authentication on page load
async function checkAuth() {
  const token = localStorage.getItem('lms_token');
  const user = localStorage.getItem('lms_user');

  if (token && user) {
    try {
      // Verify token with backend
      const result = await API.auth.getMe();
      if (result.success) {
        AppState.currentUser = result.data;
        AppState.userRole = result.data.role;
        AppState.isAuthenticated = true;
        // Update stored user data
        localStorage.setItem('lms_user', JSON.stringify(result.data));
        return true;
      }
    } catch (error) {
      // Token invalid or expired
      logout();
      return false;
    }
  }
  return false;
}

// Kurses are now fetched from the API. No mock data needed.

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Show toast notification
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    background: ${type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--error)' : 'var(--info)'};
    color: white;
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-lg);
    z-index: 10000;
    animation: slideInRight 0.3s ease;
  `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Format currency
function formatCurrency(amount) {
  return `৳${amount.toLocaleString('en-BD')}`;
}

// Format duration
function formatDuration(duration) {
  return duration;
}

// Get course by ID - async
async function getCourseById(id) {
  try {
    const result = await API.courses.getOne(id);
    return result.data;
  } catch (error) {
    console.error('Failed to get course:', error);
    return null;
  }
}

// Get enrolled courses for current user
async function getEnrolledCourses() {
  try {
    const result = await API.users.getEnrolled();
    const enrolled = result.data || [];

    // Sync with AppState and LocalStorage
    if (AppState.currentUser) {
      AppState.currentUser.enrolledCourses = enrolled;
      localStorage.setItem('lms_user', JSON.stringify(AppState.currentUser));
    }

    return enrolled;
  } catch (error) {
    console.error('Failed to get enrolled courses:', error);
    return [];
  }
}

// Enroll in course
async function enrollInCourse(courseId) {
  if (!AppState.isAuthenticated) return false;

  try {
    const result = await API.courses.enroll(courseId);
    return result.success;
  } catch (error) {
    console.error('Enrollment error:', error);
    return false;
  }
}

// Check if user is enrolled in course
function isEnrolled(courseId) {
  if (!AppState.isAuthenticated || !AppState.currentUser) return false;

  // Handle both ID being an object or a string
  const enrolledIds = AppState.currentUser.enrolledCourses || [];
  return enrolledIds.some(c => {
    const cId = c._id || c;
    return cId.toString() === courseId.toString();
  });
}

// ============================================
// MODAL FUNCTIONS
// ============================================

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// ============================================
// BANK FUNCTIONS
// ============================================

async function setupBankAccount(accountNumber, secret) {
  try {
    const result = await API.users.setupBank({ accountNumber, secret });
    if (result.success) {
      AppState.bankInfo = result.data;
      return { success: true, message: 'Bank account setup successful' };
    }
  } catch (error) {
    return { success: false, message: error.message };
  }
}

async function getBankInfo() {
  try {
    const result = await API.users.getBank();
    if (result.success) {
      AppState.bankInfo = result.data;
      return result.data;
    }
  } catch (error) {
    console.error('Failed to get bank info:', error);
    return null;
  }
}

async function processPayment(courseId, secret) {
  try {
    const result = await API.payments.process(courseId, secret);
    if (result.success) {
      // Update local state
      if (AppState.bankInfo) {
        AppState.bankInfo.balance = result.data.newBalance;
      }

      // CRITICAL: Refresh user enrollment state
      await getEnrolledCourses();

      return { success: true, message: 'Payment successful', newBalance: result.data.newBalance };
    }
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// ============================================
// CERTIFICATE FUNCTIONS
// ============================================

async function generateCertificate(courseId) {
  LMS.showToast('Certificate generated successfully!', 'success');
  return { success: true };
}

async function getCertificates() {
  try {
    const result = await API.users.getCertificates();
    return result.data || [];
  } catch (error) {
    console.error('Failed to get certificates:', error);
    return [];
  }
}

// ============================================
// EXPORT FOR USE IN OTHER FILES
// ============================================

// Make functions globally available
window.LMS = {
  login,
  register,
  logout,
  checkAuth,
  showToast,
  formatCurrency,
  formatDuration,
  getCourseById,
  getEnrolledCourses,
  enrollInCourse,
  isEnrolled,
  openModal,
  closeModal,
  setupBankAccount,
  getBankInfo,
  processPayment,
  // UI/UX Enhancements
  toggleTheme: () => {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    // Update icon if exists
    const icon = document.getElementById('themeIcon');
    if (icon) {
      icon.innerHTML = newTheme === 'dark' ?
        '<svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16"><path d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 1a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0zm0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8zm10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0zm-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0zm9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707zM4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708z"/></svg>' :
        '<svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16"><path d="M6 .278a.768.768 0 0 1 .08.858 7.208 7.208 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277.527 0 1.04-.055 1.533-.16a.787.787 0 0 1 .81.316.733.733 0 0 1-.031.893A8.349 8.349 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.752.752 0 0 1 6 .278z"/></svg>';
    }
  },

  initTheme: () => {
    const savedTheme = localStorage.getItem('theme') || 'dark'; // Default to dark for premium feel
    document.body.setAttribute('data-theme', savedTheme);
    LMS.toggleTheme(); // Update icon, double toggle cancels out to correct state
    LMS.toggleTheme();
  },

  toggleNotifications: () => {
    const dropdown = document.querySelector('.notification-dropdown');
    if (dropdown) dropdown.classList.toggle('active');
  },

  initAnimations: () => {
    // Scroll Observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal, .animate-slide-up').forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });

    // 3D Tilt Effect
    document.addEventListener('mousemove', (e) => {
      document.querySelectorAll('.card, .course-card, .stat-card').forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          const rotateX = ((y - centerY) / centerY) * -2; // Max 2deg rotation
          const rotateY = ((x - centerX) / centerX) * 2;

          card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        } else {
          card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        }
      });
    });
  },
  generateCertificate,
  getCertificates,
  getOneCertificate: (id) => API.users.getOneCertificate(id),
  AppState
};

// Initialize UI features on load
window.addEventListener('DOMContentLoaded', () => {
  LMS.initTheme();
  LMS.initAnimations();

  // Close notifications on click outside
  document.addEventListener('click', (e) => {
    const wrapper = document.querySelector('.notification-wrapper');
    if (wrapper && !wrapper.contains(e.target)) {
      document.querySelector('.notification-dropdown')?.classList.remove('active');
    }
  });
});
