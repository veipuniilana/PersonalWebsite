// JavaScript for Blog Listing Page

let allPosts = [];
let isAuthenticated = false;

document.addEventListener('DOMContentLoaded', function () {
  checkAuthStatus();
  loadBlogPosts();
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
  const addPostButton = document.getElementById('addPostButtonContainer');

  if (authenticated) {
    if (loginNavItem) loginNavItem.classList.add('d-none');
    if (logoutNavItem) logoutNavItem.classList.remove('d-none');
    if (addPostButton) addPostButton.style.display = 'block';
  } else {
    if (loginNavItem) loginNavItem.classList.remove('d-none');
    if (logoutNavItem) logoutNavItem.classList.add('d-none');
    if (addPostButton) addPostButton.style.display = 'none';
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
      loadBlogPosts(); // Reload to hide edit/delete buttons
    }
  } catch (error) {
    console.error('Error logging out:', error);
  }
}

async function loadBlogPosts() {
  try {
    const response = await fetch('/api/posts');
    allPosts = await response.json();

    const blogPostsContainer = document.getElementById('blog-posts');

    if (allPosts.length === 0) {
      blogPostsContainer.innerHTML = `
                <div class="col-12">
                    <div class="empty-state">
                        <i class="bi bi-journal-text"></i>
                        <h4>No blog posts yet</h4>
                        <p>Click the "Add New Post" button to create your first blog post!</p>
                    </div>
                </div>
            `;
      return;
    }

    blogPostsContainer.innerHTML = allPosts.map(post => `
            <div class="col-md-6 col-lg-4 mb-4">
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
                        <div class="d-flex gap-2">
                            <a href="/blog/${post._id}" class="btn btn-sm btn-primary">Read</a>
                            ${isAuthenticated ? `
                            <button class="btn btn-sm btn-outline-secondary" onclick="editPost('${post._id}')">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="deletePost('${post._id}')">
                                <i class="bi bi-trash"></i>
                            </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
  } catch (error) {
    console.error('Error loading blog posts:', error);
    document.getElementById('blog-posts').innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger" role="alert">
                    Error loading blog posts. Please try again later.
                </div>
            </div>
        `;
  }
}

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
      loadBlogPosts();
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

function editPost(postId) {
  const post = allPosts.find(p => p._id === postId);
  if (!post) return;

  document.getElementById('editPostId').value = post._id;
  document.getElementById('editPostTitle').value = post.title;
  document.getElementById('editPostContent').value = post.content;
  document.getElementById('editPostExcerpt').value = post.excerpt || '';
  document.getElementById('editPostTags').value = post.tags ? post.tags.join(', ') : '';

  const modal = new bootstrap.Modal(document.getElementById('editPostModal'));
  modal.show();
}

async function updateBlogPost() {
  const postId = document.getElementById('editPostId').value;
  const title = document.getElementById('editPostTitle').value;
  const content = document.getElementById('editPostContent').value;
  const excerpt = document.getElementById('editPostExcerpt').value;
  const tags = document.getElementById('editPostTags').value.split(',').map(t => t.trim()).filter(t => t);

  if (!title || !content) {
    alert('Please fill in title and content');
    return;
  }

  try {
    const response = await fetch(`/api/posts/${postId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ title, content, excerpt, tags })
    });

    if (response.ok) {
      const modal = bootstrap.Modal.getInstance(document.getElementById('editPostModal'));
      modal.hide();
      loadBlogPosts();
    } else {
      const error = await response.json();
      if (response.status === 401) {
        alert('You must be logged in to edit posts. Please log in first.');
        isAuthenticated = false;
        updateUIForAuth(false);
        loadBlogPosts();
      } else {
        alert('Error: ' + error.error);
      }
    }
  } catch (error) {
    console.error('Error updating post:', error);
    alert('Error updating post. Please try again.');
  }
}

async function deletePost(postId) {
  if (!confirm('Are you sure you want to delete this post?')) {
    return;
  }

  try {
    const response = await fetch(`/api/posts/${postId}`, {
      method: 'DELETE',
      credentials: 'include'
    });

    if (response.ok) {
      loadBlogPosts();
    } else {
      const error = await response.json();
      if (response.status === 401) {
        alert('You must be logged in to delete posts. Please log in first.');
        isAuthenticated = false;
        updateUIForAuth(false);
        loadBlogPosts();
      } else {
        alert('Error: ' + error.error);
      }
    }
  } catch (error) {
    console.error('Error deleting post:', error);
    alert('Error deleting post. Please try again.');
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

