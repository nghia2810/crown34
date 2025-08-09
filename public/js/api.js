class ApiClient {
    constructor() {
        this.baseURL = window.location.origin + '/api';
        this.token = this.getToken();
    }

    // Get token from localStorage
    getToken() {
        return localStorage.getItem('token');
    }

    // Set token to localStorage
    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    // Remove token from localStorage
    removeToken() {
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    }

    // Get user data from localStorage
    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    // Set user data to localStorage
    setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    }

    // Make API request
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Add token to headers if available
        if (this.token) {
            config.headers.Authorization = `Bearer ${this.token}`;
        }

        // Handle FormData
        if (options.body instanceof FormData) {
            delete config.headers['Content-Type'];
        } else if (options.body && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            // Handle token refresh
            if (response.status === 401 && data.message === 'Token expired') {
                const refreshSuccess = await this.refreshToken();
                if (refreshSuccess) {
                    // Retry the original request with new token
                    config.headers.Authorization = `Bearer ${this.token}`;
                    const retryResponse = await fetch(url, config);
                    return await retryResponse.json();
                } else {
                    this.logout();
                    throw new Error('Session expired. Please login again.');
                }
            }

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    }

    // Authentication methods
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: { email, password }
        });

        if (data.success) {
            this.setToken(data.data.token);
            this.setUser(data.data.user);
            localStorage.setItem('refreshToken', data.data.refreshToken);
        }

        return data;
    }

    async register(userData) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: userData
        });

        if (data.success) {
            this.setToken(data.data.token);
            this.setUser(data.data.user);
            localStorage.setItem('refreshToken', data.data.refreshToken);
        }

        return data;
    }

    async logout() {
        try {
            await this.request('/auth/logout', {
                method: 'POST'
            });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.removeToken();
            window.location.href = '/login.html';
        }
    }

    async refreshToken() {
        try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) {
                return false;
            }

            const data = await this.request('/auth/refresh', {
                method: 'POST',
                body: { refreshToken }
            });

            if (data.success) {
                this.setToken(data.data.token);
                localStorage.setItem('refreshToken', data.data.refreshToken);
                return true;
            }

            return false;
        } catch (error) {
            console.error('Token refresh error:', error);
            return false;
        }
    }

    async forgotPassword(email) {
        return await this.request('/auth/forgot-password', {
            method: 'POST',
            body: { email }
        });
    }

    async resetPassword(token, password) {
        return await this.request('/auth/reset-password', {
            method: 'POST',
            body: { token, password }
        });
    }

    async changePassword(currentPassword, newPassword) {
        return await this.request('/auth/change-password', {
            method: 'PUT',
            body: { currentPassword, newPassword }
        });
    }

    // User methods
    async getProfile() {
        return await this.request('/auth/me');
    }

    async updateProfile(userData) {
        return await this.request('/users/profile', {
            method: 'PUT',
            body: userData
        });
    }

    async uploadAvatar(file) {
        const formData = new FormData();
        formData.append('avatar', file);

        return await this.request('/users/avatar', {
            method: 'POST',
            body: formData
        });
    }

    // Posts methods
    async getPosts(page = 1, limit = 10) {
        return await this.request(`/posts?page=${page}&limit=${limit}`);
    }

    async getUserPosts(userId, page = 1, limit = 10) {
        return await this.request(`/posts/user/${userId}?page=${page}&limit=${limit}`);
    }

    async createPost(postData) {
        return await this.request('/posts', {
            method: 'POST',
            body: postData
        });
    }

    async updatePost(postId, postData) {
        return await this.request(`/posts/${postId}`, {
            method: 'PUT',
            body: postData
        });
    }

    async deletePost(postId) {
        return await this.request(`/posts/${postId}`, {
            method: 'DELETE'
        });
    }

    async likePost(postId) {
        return await this.request(`/posts/${postId}/like`, {
            method: 'POST'
        });
    }

    async commentPost(postId, content) {
        return await this.request(`/posts/${postId}/comment`, {
            method: 'POST',
            body: { content }
        });
    }

    async sharePost(postId, content = '') {
        return await this.request(`/posts/${postId}/share`, {
            method: 'POST',
            body: { content }
        });
    }

    // Friends methods
    async getFriends(userId = null) {
        const url = userId ? `/friends/${userId}` : '/friends';
        return await this.request(url);
    }

    async sendFriendRequest(userId) {
        return await this.request('/friends/request', {
            method: 'POST',
            body: { userId }
        });
    }

    async acceptFriendRequest(requestId) {
        return await this.request(`/friends/accept/${requestId}`, {
            method: 'POST'
        });
    }

    async rejectFriendRequest(requestId) {
        return await this.request(`/friends/reject/${requestId}`, {
            method: 'POST'
        });
    }

    async removeFriend(userId) {
        return await this.request(`/friends/remove/${userId}`, {
            method: 'DELETE'
        });
    }

    // Search methods
    async searchUsers(query, page = 1, limit = 10) {
        return await this.request(`/users/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`);
    }

    async searchPosts(query, page = 1, limit = 10) {
        return await this.request(`/posts/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`);
    }

    // Check if user is logged in
    isLoggedIn() {
        return !!this.token && !!this.getUser();
    }

    // Redirect if not logged in
    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = '/login.html';
            return false;
        }
        return true;
    }

    // Redirect if logged in
    redirectIfLoggedIn() {
        if (this.isLoggedIn()) {
            window.location.href = '/home.html';
            return true;
        }
        return false;
    }
}

// Create global API client instance
window.api = new ApiClient();

// Utility functions for UI feedback
window.showMessage = function(message, type = 'info') {
    // Remove existing message
    const existingMessage = document.querySelector('.message-toast');
    if (existingMessage) {
        existingMessage.remove();
    }

    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message-toast message-${type}`;
    messageDiv.innerHTML = `
        <div class="message-content">
            <span class="message-text">${message}</span>
            <button class="message-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;

    // Add to page
    document.body.appendChild(messageDiv);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
};

window.showError = function(message) {
    showMessage(message, 'error');
};

window.showSuccess = function(message) {
    showMessage(message, 'success');
};

window.showLoading = function(show = true) {
    let loader = document.querySelector('.loading-overlay');
    
    if (show) {
        if (!loader) {
            loader = document.createElement('div');
            loader.className = 'loading-overlay';
            loader.innerHTML = `
                <div class="loading-spinner">
                    <div class="spinner"></div>
                    <p>Đang tải...</p>
                </div>
            `;
            document.body.appendChild(loader);
        }
        loader.style.display = 'flex';
    } else {
        if (loader) {
            loader.style.display = 'none';
        }
    }
};

// Add CSS for messages and loading
const style = document.createElement('style');
style.textContent = `
    .message-toast {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        max-width: 400px;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease-out;
    }

    .message-info { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
    .message-success { background: linear-gradient(135deg, #00b09b 0%, #96c93d 100%); color: white; }
    .message-error { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; }

    .message-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 15px 20px;
    }

    .message-close {
        background: none;
        border: none;
        color: white;
        font-size: 20px;
        cursor: pointer;
        margin-left: 15px;
        padding: 0;
        width: 20px;
        height: 20px;
    }

    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 10000;
    }

    .loading-spinner {
        text-align: center;
        color: white;
    }

    .spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(255,255,255,0.3);
        border-top: 3px solid white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto 15px;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;
document.head.appendChild(style);
