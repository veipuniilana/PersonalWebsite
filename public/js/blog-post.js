// JavaScript for Individual Blog Post Page

let currentPost = null;

document.addEventListener('DOMContentLoaded', function () {
  loadBlogPost();
});

async function loadBlogPost() {
  const postId = getPostIdFromUrl();
  if (!postId) {
    document.getElementById('blog-post-content').innerHTML = `
            <div class="alert alert-danger" role="alert">
                Post ID not found in URL.
            </div>
        `;
    return;
  }

  try {
    const response = await fetch(`/api/posts/${postId}`);
    if (!response.ok) {
      throw new Error('Post not found');
    }

    currentPost = await response.json();
    displayBlogPost(currentPost);
  } catch (error) {
    console.error('Error loading blog post:', error);
    document.getElementById('blog-post-content').innerHTML = `
            <div class="alert alert-danger" role="alert">
                Error loading blog post. Please try again later.
            </div>
            <div class="text-center mt-4">
                <a href="/blog" class="btn btn-primary">Back to Blog</a>
            </div>
        `;
  }
}

function getPostIdFromUrl() {
  const path = window.location.pathname;
  const parts = path.split('/');
  return parts[parts.length - 1];
}

function displayBlogPost(post) {
  const content = document.getElementById('blog-post-content');

  content.innerHTML = `
        <div class="blog-post-header">
            <h1 class="blog-post-title">${escapeHtml(post.title)}</h1>
            <div class="blog-meta mb-3">
                <span><i class="bi bi-person"></i> ${escapeHtml(post.author || 'Admin')}</span>
                <span><i class="bi bi-calendar"></i> ${formatDate(post.createdAt)}</span>
                <span><i class="bi bi-eye"></i> ${post.views || 0} views</span>
            </div>
            ${post.tags && post.tags.length > 0 ? `
                <div class="blog-tags">
                    ${post.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
                </div>
            ` : ''}
        </div>
        <div class="blog-post-content">
            ${formatContent(post.content)}
        </div>
        <div class="mt-4">
            <a href="/blog" class="btn btn-outline-primary">
                <i class="bi bi-arrow-left"></i> Back to Blog
            </a>
        </div>
    `;
}

function formatContent(content) {
  // Convert line breaks to paragraphs
  const paragraphs = content.split('\n\n').filter(p => p.trim());
  return paragraphs.map(p => {
    const trimmed = p.trim();
    if (trimmed.startsWith('# ')) {
      return `<h2>${escapeHtml(trimmed.substring(2))}</h2>`;
    } else if (trimmed.startsWith('## ')) {
      return `<h3>${escapeHtml(trimmed.substring(3))}</h3>`;
    } else {
      return `<p>${escapeHtml(trimmed).replace(/\n/g, '<br>')}</p>`;
    }
  }).join('');
}

function shareOnTwitter() {
  if (!currentPost) return;
  const url = encodeURIComponent(window.location.href);
  const text = encodeURIComponent(currentPost.title);
  window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank');
}

function shareOnFacebook() {
  if (!currentPost) return;
  const url = encodeURIComponent(window.location.href);
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
}

function shareOnLinkedIn() {
  if (!currentPost) return;
  const url = encodeURIComponent(window.location.href);
  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
}

function copyLink() {
  const url = window.location.href;
  navigator.clipboard.writeText(url).then(() => {
    alert('Link copied to clipboard!');
  }).catch(err => {
    console.error('Failed to copy link:', err);
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = url;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    alert('Link copied to clipboard!');
  });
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

