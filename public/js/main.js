// Main JavaScript for Home Page

// Authentication state
let isAuthenticated = false;

// Load recent blog posts on home page
document.addEventListener('DOMContentLoaded', function () {
  checkAuthStatus();

  // Only load these if the elements exist (home page only)
  if (document.getElementById('recent-posts')) {
    loadRecentPosts();
  }
  if (document.getElementById('photo-gallery')) {
    loadPhotos();
  }
  if (document.getElementById('projects-container')) {
    loadProjects();
  }

  // Photo preview functionality
  const photoFileInput = document.getElementById('photoFile');
  if (photoFileInput) {
    photoFileInput.addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
          const preview = document.getElementById('photoPreview');
          const previewImage = document.getElementById('previewImage');
          if (preview && previewImage) {
            previewImage.src = e.target.result;
            preview.style.display = 'block';
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }
});

// Check authentication status
async function checkAuthStatus() {
  try {
    const response = await fetch('/api/auth/status', {
      credentials: 'include'
    });
    const data = await response.json();
    isAuthenticated = data.isAuthenticated;
    updateUIForAuth(isAuthenticated);
  } catch (error) {
    console.error('Error checking auth status:', error);
    updateUIForAuth(false);
  }
}

// Update UI based on authentication status
function updateUIForAuth(authenticated) {
  const loginNavItem = document.getElementById('loginNavItem');
  const logoutNavItem = document.getElementById('logoutNavItem');
  const addPhotoButton = document.getElementById('addPhotoButtonContainer');
  const addPostButton = document.getElementById('addPostButtonContainer');
  const addProjectButton = document.getElementById('addProjectButtonContainer');

  if (authenticated) {
    if (loginNavItem) loginNavItem.classList.add('d-none');
    if (logoutNavItem) logoutNavItem.classList.remove('d-none');
    if (addPhotoButton) addPhotoButton.style.display = 'block';
    if (addPostButton) addPostButton.style.display = 'block';
    if (addProjectButton) addProjectButton.style.display = 'block';
  } else {
    if (loginNavItem) loginNavItem.classList.remove('d-none');
    if (logoutNavItem) logoutNavItem.classList.add('d-none');
    if (addPhotoButton) addPhotoButton.style.display = 'none';
    if (addPostButton) addPostButton.style.display = 'none';
    if (addProjectButton) addProjectButton.style.display = 'none';
  }
}

// Handle login - redirects to login page
// Login is now handled on the /login page

// Handle logout
async function logout() {
  try {
    const response = await fetch('/api/logout', {
      method: 'POST',
      credentials: 'include'
    });

    if (response.ok) {
      isAuthenticated = false;
      updateUIForAuth(false);
    }
  } catch (error) {
    console.error('Error logging out:', error);
  }
}

async function loadRecentPosts() {
  const recentPostsContainer = document.getElementById('recent-posts');
  if (!recentPostsContainer) return; // Exit if element doesn't exist

  try {
    const response = await fetch('/api/posts');
    const posts = await response.json();

    if (posts.length === 0) {
      recentPostsContainer.innerHTML = `
                <div class="col-12">
                    <div class="empty-state">
                        <i class="bi bi-journal-text"></i>
                        <p>No blog posts yet. Check back soon!</p>
                    </div>
                </div>
            `;
      return;
    }

    // Show only the 3 most recent posts
    const recentPosts = posts.slice(0, 3);

    recentPostsContainer.innerHTML = recentPosts.map(post => `
            <div class="col-md-4 mb-4">
                <div class="card blog-card h-100">
                    <div class="card-body">
                        <h5 class="card-title">${escapeHtml(post.title)}</h5>
                        <p class="card-text">${escapeHtml(post.excerpt || post.content.substring(0, 150) + '...')}</p>
                        ${post.tags && post.tags.length > 0 ? `
                            <div class="blog-tags">
                                ${post.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
                            </div>
                        ` : ''}
                    </div>
                    <div class="card-footer">
                        <div class="blog-meta">
                            <span><i class="bi bi-calendar"></i> ${formatDate(post.createdAt)}</span>
                            <span><i class="bi bi-eye"></i> ${post.views || 0}</span>
                        </div>
                        <a href="/blog/${post._id}" class="btn btn-sm btn-primary">Read More</a>
                    </div>
                </div>
            </div>
        `).join('');
  } catch (error) {
    console.error('Error loading recent posts:', error);
    if (recentPostsContainer) {
      recentPostsContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger" role="alert">
                    Error loading blog posts. Please try again later.
                </div>
            </div>
        `;
    }
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Photo Gallery Functions
async function loadPhotos() {
  const photoGallery = document.getElementById('photo-gallery');
  if (!photoGallery) return; // Exit if element doesn't exist

  try {
    const response = await fetch('/api/photos');
    const photos = await response.json();

    if (photos.length === 0) {
      photoGallery.innerHTML = `
        <div class="col-12">
          <div class="empty-state">
            <i class="bi bi-images"></i>
            <h4>No photos yet</h4>
            <p>Click the "Add Photo" button to upload your first photo!</p>
          </div>
        </div>
      `;
      return;
    }

    photoGallery.innerHTML = photos.map(photo => `
      <div class="col-md-6 col-lg-4">
        <div class="photo-item">
          <div class="photo-wrapper">
            <img src="${escapeHtml(photo.imagePath)}" alt="Photo" class="photo-image" onerror="this.src='/images/placeholder.jpg'">
            <div class="photo-overlay">
              <div class="photo-caption">
                <p class="mb-0">${escapeHtml(photo.caption || 'No caption')}</p>
              </div>
              ${isAuthenticated ? `
              <button class="btn btn-sm btn-danger photo-delete-btn" onclick="deletePhoto('${photo._id}')" title="Delete photo">
                <i class="bi bi-trash"></i>
              </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading photos:', error);
    if (photoGallery) {
      photoGallery.innerHTML = `
        <div class="col-12">
          <div class="alert alert-danger" role="alert">
            Error loading photos. Please try again later.
          </div>
        </div>
      `;
    }
  }
}

async function uploadPhoto() {
  const form = document.getElementById('addPhotoForm');
  const formData = new FormData(form);
  const fileInput = document.getElementById('photoFile');
  const captionInput = document.getElementById('photoCaption');

  if (!fileInput.files[0]) {
    alert('Please select a photo to upload');
    return;
  }

  try {
    const response = await fetch('/api/photos', {
      method: 'POST',
      credentials: 'include',
      body: formData
    });

    if (response.ok) {
      const modal = bootstrap.Modal.getInstance(document.getElementById('addPhotoModal'));
      modal.hide();
      form.reset();
      document.getElementById('photoPreview').style.display = 'none';
      loadPhotos();
    } else {
      const error = await response.json();
      alert('Error: ' + error.error);
    }
  } catch (error) {
    console.error('Error uploading photo:', error);
    alert('Error uploading photo. Please try again.');
  }
}

async function deletePhoto(photoId) {
  if (!confirm('Are you sure you want to delete this photo?')) {
    return;
  }

  try {
    const response = await fetch(`/api/photos/${photoId}`, {
      method: 'DELETE',
      credentials: 'include'
    });

    if (response.ok) {
      loadPhotos();
    } else {
      const error = await response.json();
      alert('Error: ' + error.error);
    }
  } catch (error) {
    console.error('Error deleting photo:', error);
    alert('Error deleting photo. Please try again.');
  }
}

// Blog Post Functions
async function addBlogPost() {
  const title = document.getElementById('postTitle').value;
  const content = document.getElementById('postContent').value;
  const excerpt = document.getElementById('postExcerpt').value;
  const author = document.getElementById('postAuthor').value;
  const tags = document.getElementById('postTags').value.split(',').map(t => t.trim()).filter(t => t);

  if (!title || !content) {
    alert('Please fill in title and content');
    return;
  }

  try {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ title, content, excerpt, author, tags })
    });

    if (response.ok) {
      const modal = bootstrap.Modal.getInstance(document.getElementById('addPostModal'));
      modal.hide();
      document.getElementById('addPostForm').reset();
      loadRecentPosts(); // Reload recent posts
      // Redirect to blog page to see the new post
      window.location.href = '/blog';
    } else {
      const error = await response.json();
      if (response.status === 401) {
        alert('You must be logged in to add posts. Please log in first.');
        isAuthenticated = false;
        updateUIForAuth(false);
      } else {
        alert('Error: ' + error.error);
      }
    }
  } catch (error) {
    console.error('Error adding post:', error);
    alert('Error adding post. Please try again.');
  }
}

// Project Functions
async function loadProjects() {
  const projectsContainer = document.getElementById('projects-container');
  if (!projectsContainer) return; // Exit if element doesn't exist

  try {
    const response = await fetch('/api/projects');
    const projects = await response.json();

    if (projects.length === 0) {
      projectsContainer.innerHTML = '';
      return;
    }

    projectsContainer.innerHTML = projects.map(project => {
      const layout = project.layout || '1';
      const iconClass = project.icon || 'bi-code-slash';

      if (layout === '1') {
        // Layout 1: Horizontal with Left Icon
        return `
          <div class="col-md-6 col-lg-4 mb-4">
            <div class="project-card project-card-1 card h-100">
              <div class="card-body d-flex align-items-start p-4">
                <div class="project-icon project-icon-1 me-3 flex-shrink-0">
                  <i class="bi ${escapeHtml(iconClass)}"></i>
                </div>
                <div class="flex-grow-1">
                  <h5 class="card-title mb-2">${escapeHtml(project.name)}</h5>
                  <p class="card-text mb-3">${escapeHtml(project.description)}</p>
                  ${project.technologies && project.technologies.length > 0 ? `
                    <div class="mb-2">
                      <small class="text-muted">${project.technologies.map(t => escapeHtml(t)).join(', ')}</small>
                    </div>
                  ` : ''}
                  <div class="d-flex gap-2 flex-wrap">
                    ${project.githubUrl ? `
                      <a href="${escapeHtml(project.githubUrl)}" target="_blank" class="btn btn-outline-primary btn-sm">
                        <i class="bi bi-github"></i> Code
                      </a>
                    ` : ''}
                    ${project.demoUrl ? `
                      <a href="${escapeHtml(project.demoUrl)}" target="_blank" class="btn btn-primary btn-sm">
                        <i class="bi bi-box-arrow-up-right"></i> Demo
                      </a>
                    ` : ''}
                    ${isAuthenticated ? `
                      <button class="btn btn-sm btn-outline-danger" onclick="deleteProject('${project._id}')" title="Delete project">
                        <i class="bi bi-trash"></i>
                      </button>
                    ` : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      } else if (layout === '2') {
        // Layout 2: Vertical with Colored Header
        return `
          <div class="col-md-6 col-lg-4 mb-4">
            <div class="project-card project-card-2 card h-100">
              <div class="project-header-2">
                <div class="project-icon project-icon-2">
                  <i class="bi ${escapeHtml(iconClass)}"></i>
                </div>
              </div>
              <div class="card-body text-center">
                <h5 class="card-title">${escapeHtml(project.name)}</h5>
                <p class="card-text">${escapeHtml(project.description)}</p>
                ${project.technologies && project.technologies.length > 0 ? `
                  <div class="mb-2">
                    <small class="text-muted">${project.technologies.map(t => escapeHtml(t)).join(', ')}</small>
                  </div>
                ` : ''}
              </div>
              <div class="card-footer bg-transparent border-top-0 text-center">
                ${project.githubUrl ? `
                  <a href="${escapeHtml(project.githubUrl)}" target="_blank" class="btn btn-outline-primary btn-sm me-2">
                    <i class="bi bi-github"></i> View Code
                  </a>
                ` : ''}
                ${project.demoUrl ? `
                  <a href="${escapeHtml(project.demoUrl)}" target="_blank" class="btn btn-primary btn-sm">
                    <i class="bi bi-box-arrow-up-right"></i> Live Demo
                  </a>
                ` : ''}
                ${isAuthenticated ? `
                  <button class="btn btn-sm btn-outline-danger mt-2" onclick="deleteProject('${project._id}')" title="Delete project">
                    <i class="bi bi-trash"></i> Delete
                  </button>
                ` : ''}
              </div>
            </div>
          </div>
        `;
      } else {
        // Layout 3: Vertical with Right Aligned Icon
        return `
          <div class="col-md-6 col-lg-4 mb-4">
            <div class="project-card project-card-3 card h-100">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-3">
                  <div class="flex-grow-1">
                    <h5 class="card-title mb-2">${escapeHtml(project.name)}</h5>
                  </div>
                  <div class="project-icon project-icon-3 ms-3 flex-shrink-0">
                    <i class="bi ${escapeHtml(iconClass)}"></i>
                  </div>
                </div>
                <p class="card-text mb-3">${escapeHtml(project.description)}</p>
                ${project.technologies && project.technologies.length > 0 ? `
                  <div class="mb-2">
                    <small class="text-muted">${project.technologies.map(t => escapeHtml(t)).join(', ')}</small>
                  </div>
                ` : ''}
                <div class="d-flex gap-2">
                  ${project.githubUrl ? `
                    <a href="${escapeHtml(project.githubUrl)}" target="_blank" class="btn btn-outline-primary btn-sm flex-fill">
                      <i class="bi bi-github"></i> View Code
                    </a>
                  ` : ''}
                  ${project.demoUrl ? `
                    <a href="${escapeHtml(project.demoUrl)}" target="_blank" class="btn btn-primary btn-sm flex-fill">
                      <i class="bi bi-box-arrow-up-right"></i> Live Demo
                    </a>
                  ` : ''}
                </div>
                ${isAuthenticated ? `
                  <button class="btn btn-sm btn-outline-danger mt-2 w-100" onclick="deleteProject('${project._id}')" title="Delete project">
                    <i class="bi bi-trash"></i> Delete
                  </button>
                ` : ''}
              </div>
            </div>
          </div>
        `;
      }
    }).join('');
  } catch (error) {
    console.error('Error loading projects:', error);
    if (projectsContainer) {
      projectsContainer.innerHTML = `
        <div class="col-12">
          <div class="alert alert-danger" role="alert">
            Error loading projects. Please try again later.
          </div>
        </div>
      `;
    }
  }
}

async function addProject() {
  const name = document.getElementById('projectName').value;
  const description = document.getElementById('projectDescription').value;
  const githubUrl = document.getElementById('projectGithubUrl').value;
  const demoUrl = document.getElementById('projectDemoUrl').value;
  const icon = document.getElementById('projectIcon').value;
  const layout = document.getElementById('projectLayout').value;
  const technologies = document.getElementById('projectTechnologies').value.split(',').map(t => t.trim()).filter(t => t);

  if (!name || !description) {
    alert('Please fill in project name and description');
    return;
  }

  try {
    const response = await fetch('/api/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ name, description, githubUrl, demoUrl, icon, layout, technologies })
    });

    if (response.ok) {
      const modal = bootstrap.Modal.getInstance(document.getElementById('addProjectModal'));
      modal.hide();
      document.getElementById('addProjectForm').reset();
      loadProjects(); // Reload projects
    } else {
      const error = await response.json();
      if (response.status === 401) {
        alert('You must be logged in to add projects. Please log in first.');
        isAuthenticated = false;
        updateUIForAuth(false);
      } else {
        alert('Error: ' + error.error);
      }
    }
  } catch (error) {
    console.error('Error adding project:', error);
    alert('Error adding project. Please try again.');
  }
}

async function deleteProject(projectId) {
  if (!confirm('Are you sure you want to delete this project?')) {
    return;
  }

  try {
    const response = await fetch(`/api/projects/${projectId}`, {
      method: 'DELETE',
      credentials: 'include'
    });

    if (response.ok) {
      loadProjects();
    } else {
      const error = await response.json();
      if (response.status === 401) {
        alert('You must be logged in to delete projects. Please log in first.');
        isAuthenticated = false;
        updateUIForAuth(false);
        loadProjects();
      } else {
        alert('Error: ' + error.error);
      }
    }
  } catch (error) {
    console.error('Error deleting project:', error);
    alert('Error deleting project. Please try again.');
  }
}
