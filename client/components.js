function createCourseCard(course, showEnrollButton = true) {
  const cid = course._id || course.id;
  const isEnrolledCourse = LMS.isEnrolled(cid);
  const instructorName = course.instructorName || (course.instructor ? (course.instructor.name || course.instructor) : 'Unknown');

  return `
    <div class="card course-card animate-slide-up">
      <div class="course-thumbnail">
        <img src="${course.thumbnail}" alt="${course.title}" />
        <span class="badge badge-primary course-level">${course.level}</span>
      </div>
      <div class="course-content">
        <h3 class="course-title">${course.title}</h3>
        <p class="course-instructor">By ${instructorName}</p>
        <p class="course-description">${course.description}</p>
        
        <div class="course-meta">
          <div class="meta-item">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
              <path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5z"/>
            </svg>
            <span>${course.duration}</span>
          </div>
          <div class="meta-item">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>
            </svg>
            <span>${course.rating || 0}</span>
          </div>
          <div class="meta-item">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
              <path fill-rule="evenodd" d="M5.216 14A2.238 2.238 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1h4.216z"/>
              <path d="M4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/>
            </svg>
            <span>${(course.enrolled || 0).toLocaleString()}</span>
          </div>
        </div>
        
        <div class="course-footer">
          <div class="course-price">${LMS.formatCurrency(course.price)}</div>
          ${showEnrollButton ? `
            <button class="btn ${isEnrolledCourse ? 'btn-secondary' : 'btn-primary'}" 
                    onclick="handleCourseAction('${cid}')">
              ${isEnrolledCourse ? 'View Course' : 'Enroll Now'}
            </button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

// Component: Material Item
function createMaterialItem(material, index) {
  const icons = {
    video: `<svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
      <path d="M6.79 5.093A.5.5 0 0 0 6 5.5v5a.5.5 0 0 0 .79.407l3.5-2.5a.5.5 0 0 0 0-.814l-3.5-2.5z"/>
      <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4zm15 0a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z"/>
    </svg>`,
    text: `<svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
      <path d="M5 4a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm-.5 2.5A.5.5 0 0 1 5 6h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5zM5 8a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm0 2a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1H5z"/>
      <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2zm10-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1z"/>
    </svg>`,
    audio: `<svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
      <path d="M11.536 14.01A8.473 8.473 0 0 0 14.026 8a8.473 8.473 0 0 0-2.49-6.01l-.708.707A7.476 7.476 0 0 1 13.025 8c0 2.071-.84 3.946-2.197 5.303l.708.707z"/>
      <path d="M10.121 12.596A6.48 6.48 0 0 0 12.025 8a6.48 6.48 0 0 0-1.904-4.596l-.707.707A5.483 5.483 0 0 1 11.025 8a5.483 5.483 0 0 1-1.61 3.89l.706.706z"/>
      <path d="M8.707 11.182A4.486 4.486 0 0 0 10.025 8a4.486 4.486 0 0 0-1.318-3.182L8 5.525A3.489 3.489 0 0 1 9.025 8 3.49 3.49 0 0 1 8 10.475l.707.707zM6.717 3.55A.5.5 0 0 1 7 4v8a.5.5 0 0 1-.812.39L3.825 10.5H1.5A.5.5 0 0 1 1 10V6a.5.5 0 0 1 .5-.5h2.325l2.363-1.89a.5.5 0 0 1 .529-.06z"/>
    </svg>`,
    mcq: `<svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
      <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z"/>
      <path d="M10.97 4.97a.75.75 0 0 1 1.071 1.05l-3.992 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.235.235 0 0 1 .02-.022z"/>
    </svg>`
  };

  return `
    <div class="material-item">
      <div class="material-icon ${material.type}">
        ${icons[material.type]}
      </div>
      <div class="material-info">
        <h4>${material.title}</h4>
        <p>${material.duration || material.questions ?
      (material.duration || `${material.questions} questions`) :
      'Read article'}</p>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="openMaterial('${material.type}', ${index})">
        ${material.type === 'mcq' ? 'Start Quiz' : material.type === 'video' ? 'Watch' : 'Open'}
      </button>
    </div>
  `;
}

// Component: Progress Card
function createProgressCard(course) {
  const cid = course._id || course.id;
  return `
    <div class="card progress-card">
      <div class="flex-between mb-md">
        <h4>${course.title}</h4>
        <span class="badge badge-primary">${course.progress || 0}%</span>
      </div>
      <div class="progress">
        <div class="progress-bar" style="width: ${course.progress || 0}%"></div>
      </div>
      <div class="flex-between mt-md">
        <span class="text-secondary">${(course.materials || []).length} materials</span>
        <a href="course-detail.html?id=${cid}" class="btn btn-sm btn-ghost">Continue</a>
      </div>
    </div>
  `;
}

// Component: Certificate Card
function createCertificateCard(certificate) {
  const cid = certificate._id || certificate.id;
  const courseName = certificate.courseName || (certificate.course ? certificate.course.title : 'Unknown Course');
  const userName = certificate.userName || 'Student';

  return `
    <div class="card certificate-card">
      <div class="certificate-header">
        <svg width="48" height="48" fill="var(--accent)" viewBox="0 0 16 16">
          <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>
        </svg>
      </div>
      <h3>${courseName}</h3>
      <p class="text-secondary">Issued to ${userName}</p>
      <p class="text-tertiary">Date: ${new Date(certificate.issueDate || Date.now()).toLocaleDateString()}</p>
      <p class="text-tertiary">Certificate #: ${certificate.certificateNumber || 'CERT-' + Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
      <button class="btn btn-primary btn-sm mt-md" onclick="downloadCertificate('${cid}')">
        Download Certificate
      </button>
    </div>
  `;
}

// Component: Transaction Item
function createTransactionItem(transaction) {
  return `
    <div class="transaction-item">
      <div class="transaction-icon ${transaction.type}">
        ${transaction.type === 'payment' ? '💳' : '💰'}
      </div>
      <div class="transaction-info">
        <h4>${transaction.description}</h4>
        <p>${new Date(transaction.date).toLocaleDateString()}</p>
      </div>
      <div class="transaction-amount ${transaction.type}">
        ${transaction.type === 'payment' ? '-' : '+'}${LMS.formatCurrency(transaction.amount)}
      </div>
    </div>
  `;
}

// Add component styles
const componentStyles = `
<style>
  /* Course Card Styles */
  .course-card {
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .course-thumbnail {
    position: relative;
    width: 100%;
    height: 200px;
    overflow: hidden;
    border-radius: var(--radius-md);
    margin-bottom: var(--space-lg);
  }
  
  .course-thumbnail img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--transition-slow);
  }
  
  .course-card:hover .course-thumbnail img {
    transform: scale(1.05);
  }
  
  .course-level {
    position: absolute;
    top: var(--space-md);
    right: var(--space-md);
  }
  
  .course-content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  
  .course-title {
    font-size: var(--font-size-lg);
    margin-bottom: var(--space-sm);
  }
  
  .course-instructor {
    font-size: var(--font-size-sm);
    color: var(--text-tertiary);
    margin-bottom: var(--space-md);
  }
  
  .course-description {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    margin-bottom: var(--space-lg);
    flex: 1;
  }
  
  .course-meta {
    display: flex;
    gap: var(--space-lg);
    margin-bottom: var(--space-lg);
    padding-bottom: var(--space-lg);
    border-bottom: 1px solid var(--glass-border);
  }
  
  .meta-item {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  
  .course-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  .course-price {
    font-size: var(--font-size-2xl);
    font-weight: 700;
    background: linear-gradient(135deg, var(--primary), var(--secondary));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  /* Material Item Styles */
  .material-item {
    display: flex;
    align-items: center;
    gap: var(--space-lg);
    padding: var(--space-lg);
    background: var(--surface-light);
    border-radius: var(--radius-md);
    margin-bottom: var(--space-md);
    transition: all var(--transition-base);
  }
  
  .material-item:hover {
    background: var(--surface-lighter);
    transform: translateX(4px);
  }
  
  .material-icon {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-md);
    flex-shrink: 0;
  }
  
  .material-icon.video {
    background: rgba(160, 100, 255, 0.2);
    color: var(--primary);
  }
  
  .material-icon.text {
    background: rgba(100, 200, 255, 0.2);
    color: var(--secondary);
  }
  
  .material-icon.audio {
    background: rgba(255, 100, 200, 0.2);
    color: var(--accent);
  }
  
  .material-icon.mcq {
    background: rgba(72, 187, 120, 0.2);
    color: var(--success);
  }
  
  .material-info {
    flex: 1;
  }
  
  .material-info h4 {
    font-size: var(--font-size-base);
    margin-bottom: var(--space-xs);
  }
  
  .material-info p {
    font-size: var(--font-size-sm);
    color: var(--text-tertiary);
    margin: 0;
  }
  
  /* Transaction Item Styles */
  .transaction-item {
    display: flex;
    align-items: center;
    gap: var(--space-lg);
    padding: var(--space-lg);
    background: var(--surface-light);
    border-radius: var(--radius-md);
    margin-bottom: var(--space-md);
  }
  
  .transaction-icon {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--font-size-2xl);
    border-radius: var(--radius-full);
    background: var(--surface-lighter);
  }
  
  .transaction-info {
    flex: 1;
  }
  
  .transaction-info h4 {
    font-size: var(--font-size-base);
    margin-bottom: var(--space-xs);
  }
  
  .transaction-info p {
    font-size: var(--font-size-sm);
    color: var(--text-tertiary);
    margin: 0;
  }
  
  .transaction-amount {
    font-size: var(--font-size-xl);
    font-weight: 700;
  }
  
  .transaction-amount.payment {
    color: var(--error);
  }
  
  .transaction-amount.credit {
    color: var(--success);
  }
  
  /* Certificate Card Styles */
  .certificate-card {
    text-align: center;
  }
  
  .certificate-header {
    margin-bottom: var(--space-lg);
  }
  
  .certificate-card h3 {
    margin-bottom: var(--space-sm);
  }
</style>
`;

// Inject component styles
document.head.insertAdjacentHTML('beforeend', componentStyles);
