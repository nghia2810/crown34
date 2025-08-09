// API Configuration and Utilities
class API {
    constructor() {
        this.baseURL = '/api';
        this.token = localStorage.getItem('token');
        this.refreshToken = localStorage.getItem('refreshToken');
    }

    // Set authentication token
    setToken(token, refreshToken = null) {
        this.token = token;
        localStorage.setItem('token', token);
        if (refreshToken) {
            this.refreshToken = refreshToken;
            localStorage.setItem('refreshToken', refreshToken);
        }
    }

    // Remove authentication token
    removeToken() {
        this.token = null;
        this.refreshToken = null;
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
    }

    // Get authorization headers
    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (includeAuth && this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    // Make API request
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.getHeaders(options.auth !== false),
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                // Handle token expiration
                if (response.status === 401 && this.refreshToken) {
                    const refreshed = await this.refreshAccessToken();
                    if (refreshed) {
                        // Retry original request with new token
                        config.headers['Authorization'] = `Bearer ${this.token}`;
                        const retryResponse = await fetch(url, config);
                        return await retryResponse.json();
                    }
                }
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    }

    // Refresh access token
    async refreshAccessToken() {
        try {
            const response = await fetch(`${this.baseURL}/auth/refresh-token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    refreshToken: this.refreshToken
                })
            });

            if (response.ok) {
                const data = await response.json();
                this.setToken(data.data.token, data.data.refreshToken);
                return true;
            }
        } catch (error) {
            console.error('Token refresh failed:', error);
        }

        this.removeToken();
        window.location.href = '/login';
        return false;
    }

    // GET request
    async get(endpoint, options = {}) {
        return this.request(endpoint, { method: 'GET', ...options });
    }

    // POST request
    async post(endpoint, data = {}, options = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
            ...options
        });
    }

    // PUT request
    async put(endpoint, data = {}, options = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
            ...options
        });
    }

    // DELETE request
    async delete(endpoint, options = {}) {
        return this.request(endpoint, { method: 'DELETE', ...options });
    }

    // Upload file
    async uploadFile(endpoint, file, fieldName = 'file', additionalData = {}) {
        const formData = new FormData();
        formData.append(fieldName, file);

        Object.keys(additionalData).forEach(key => {
            formData.append(key, additionalData[key]);
        });

        const headers = {};
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'POST',
                headers,
                body: formData
            });

            return await response.json();
        } catch (error) {
            console.error('File upload error:', error);
            throw error;
        }
    }
}

// Authentication Service
class AuthService {
    constructor(api) {
        this.api = api;
    }

    async register(userData) {
        try {
            const response = await this.api.post('/auth/register', userData, { auth: false });
            if (response.success) {
                this.api.setToken(response.data.token, response.data.refreshToken);
            }
            return response;
        } catch (error) {
            throw error;
        }
    }

    async login(credentials) {
        try {
            const response = await this.api.post('/auth/login', credentials, { auth: false });
            if (response.success) {
                this.api.setToken(response.data.token, response.data.refreshToken);
            }
            return response;
        } catch (error) {
            throw error;
        }
    }

    async logout() {
        try {
            await this.api.post('/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.api.removeToken();
        }
    }

    async forgotPassword(email) {
        return await this.api.post('/auth/forgot-password', { email }, { auth: false });
    }

    async resetPassword(token, password) {
        return await this.api.post('/auth/reset-password', { token, password }, { auth: false });
    }

    async getMe() {
        return await this.api.get('/auth/me');
    }

    isLoggedIn() {
        return !!this.api.token;
    }
}

// User Service
class UserService {
    constructor(api) {
        this.api = api;
    }

    async getProfile(userId) {
        return await this.api.get(`/users/${userId}`);
    }

    async updateProfile(profileData) {
        return await this.api.put('/users/profile', profileData);
    }

    async uploadAvatar(file) {
        return await this.api.uploadFile('/users/upload-avatar', file, 'avatar');
    }

    async uploadCover(file) {
        return await this.api.uploadFile('/users/upload-cover', file, 'coverPhoto');
    }

    async searchUsers(query, page = 1) {
        return await this.api.get(`/users/search?q=${encodeURIComponent(query)}&page=${page}`);
    }

    async followUser(userId) {
        return await this.api.post(`/users/${userId}/follow`);
    }
}

// Post Service
class PostService {
    constructor(api) {
        this.api = api;
    }

    async getFeed(page = 1) {
        return await this.api.get(`/posts?page=${page}`);
    }

    async createPost(postData, images = []) {
        if (images.length > 0) {
            // Use FormData for posts with images
            const formData = new FormData();
            formData.append('content', postData.content);
            if (postData.visibility) formData.append('visibility', postData.visibility);
            if (postData.feeling) formData.append('feeling', postData.feeling);
            if (postData.activity) formData.append('activity', postData.activity);
            
            images.forEach((image, index) => {
                formData.append('images', image);
            });

            const headers = {};
            if (this.api.token) {
                headers['Authorization'] = `Bearer ${this.api.token}`;
            }

            const response = await fetch(`${this.api.baseURL}/posts`, {
                method: 'POST',
                headers,
                body: formData
            });

            return await response.json();
        } else {
            return await this.api.post('/posts', postData);
        }
    }

    async getPost(postId) {
        return await this.api.get(`/posts/${postId}`);
    }

    async updatePost(postId, postData) {
        return await this.api.put(`/posts/${postId}`, postData);
    }

    async deletePost(postId) {
        return await this.api.delete(`/posts/${postId}`);
    }

    async likePost(postId) {
        return await this.api.post(`/posts/${postId}/like`);
    }

    async addComment(postId, content) {
        return await this.api.post(`/posts/${postId}/comments`, { content });
    }

    async likeComment(postId, commentId) {
        return await this.api.post(`/posts/${postId}/comments/${commentId}/like`);
    }

    async sharePost(postId, content = '') {
        return await this.api.post(`/posts/${postId}/share`, { content });
    }

    async searchPosts(query, page = 1) {
        return await this.api.get(`/posts/search?q=${encodeURIComponent(query)}&page=${page}`);
    }
}

// Friend Service
class FriendService {
    constructor(api) {
        this.api = api;
    }

    async sendFriendRequest(userId) {
        return await this.api.post(`/friends/request/${userId}`);
    }

    async acceptFriendRequest(requesterId) {
        return await this.api.post(`/friends/accept/${requesterId}`);
    }

    async rejectFriendRequest(requesterId) {
        return await this.api.post(`/friends/reject/${requesterId}`);
    }

    async removeFriend(friendId) {
        return await this.api.delete(`/friends/remove/${friendId}`);
    }

    async getFriendRequests(page = 1) {
        return await this.api.get(`/friends/requests?page=${page}`);
    }

    async getFriendSuggestions() {
        return await this.api.get('/friends/suggestions');
    }

    async blockUser(userId) {
        return await this.api.post(`/friends/block/${userId}`);
    }

    async unblockUser(userId) {
        return await this.api.delete(`/friends/unblock/${userId}`);
    }
}

// Utility functions
class Utils {
    static formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        const diffMinutes = Math.floor(diffTime / (1000 * 60));

        if (diffMinutes < 1) return 'Vừa xong';
        if (diffMinutes < 60) return `${diffMinutes} phút trước`;
        if (diffHours < 24) return `${diffHours} giờ trước`;
        if (diffDays < 7) return `${diffDays} ngày trước`;
        
        return date.toLocaleDateString('vi-VN');
    }

    static formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    static showToast(message, type = 'info') {
        // Simple toast notification
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 p-4 rounded-lg text-white z-50 ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' :
            'bg-blue-500'
        }`;
        toast.textContent = message;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    static validatePassword(password) {
        // At least 6 characters with uppercase, lowercase, and number
        const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/;
        return re.test(password);
    }

    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static sanitizeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize services
const api = new API();
const authService = new AuthService(api);
const userService = new UserService(api);
const postService = new PostService(api);
const friendService = new FriendService(api);

// Export for global access
window.CosmicAPI = {
    api,
    authService,
    userService,
    postService,
    friendService,
    Utils
};
