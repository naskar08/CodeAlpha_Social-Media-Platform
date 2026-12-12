
import { useState, useEffect } from 'react';
import './App.css';

import Login from './pages/login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';

function App() {
    const [page, setPage] = useState('home');

    const [currentUser, setCurrentUser] = useState(() => {
        const savedUser = localStorage.getItem('currentUser');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [posts, setPosts] = useState([]);
    const [followingUsers, setFollowingUsers] = useState([]);
    const [followersUsers, setFollowersUsers] = useState([]);
    const [comments, setComments] = useState({});
    const [commentInputs, setCommentInputs] = useState({});
    const [postContent, setPostContent] = useState('');

    // Photo and video states
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [mediaPreview, setMediaPreview] = useState('');

    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);

    // Clean up temporary preview URL
    useEffect(() => {
        return () => {
            if (mediaPreview) {
                URL.revokeObjectURL(mediaPreview);
            }
        };
    }, [mediaPreview]);

    // Fetch comments
    const fetchComments = async (postList) => {
        try {
            const commentData = {};

            for (const post of postList) {
                const response = await fetch(
                    `http://localhost:5000/api/comments/${post._id}/all`
                );

                const data = await response.json();
                commentData[post._id] = Array.isArray(data) ? data : [];
            }

            setComments(commentData);
        } catch (error) {
            console.log('Comment Fetch Error:', error);
        }
    };

    // Fetch all posts
    const fetchPosts = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                'http://localhost:5000/api/posts/all'
            );

            const data = await response.json();
            const postList = Array.isArray(data) ? data : [];

            setPosts(postList);
            await fetchComments(postList);
        } catch (error) {
            console.log('Post Fetch Error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch following users
    const fetchFollowing = async (userId) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/follows/following/${userId}`
            );

            const data = await response.json();
            setFollowingUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.log('Following Fetch Error:', error);
        }
    };

    // Fetch followers
    const fetchFollowers = async (userId) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/follows/followers/${userId}`
            );

            const data = await response.json();
            setFollowersUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.log('Followers Fetch Error:', error);
        }
    };

    // Refresh profile-related data
    const refreshUserData = async () => {
        if (!currentUser?.id) return;

        await Promise.all([
            fetchPosts(),
            fetchFollowing(currentUser.id),
            fetchFollowers(currentUser.id)
        ]);
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    useEffect(() => {
        if (currentUser?.id) {
            fetchFollowing(currentUser.id);
            fetchFollowers(currentUser.id);
        } else {
            setFollowingUsers([]);
            setFollowersUsers([]);
        }
    }, [currentUser]);

    // Login
    const handleLoginSuccess = (user) => {
        setCurrentUser(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('connectlyUser', JSON.stringify(user));
        setPage('home');
        setMessage('');
    };

    // Update profile
    const handleProfileUpdate = (updatedUser) => {
        setCurrentUser(updatedUser);
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        localStorage.setItem('connectlyUser', JSON.stringify(updatedUser));
    };

    // Logout
    const handleLogout = () => {
        setCurrentUser(null);
        localStorage.removeItem('currentUser');
        localStorage.removeItem('connectlyUser');

        setFollowingUsers([]);
        setFollowersUsers([]);
        setSearchResults([]);
        setSearchQuery('');
        setPage('home');
    };

    // Create text, photo or video post
    const handleCreatePost = async () => {
        if (!currentUser) {
            setMessage('Please login first!');
            return;
        }

        if (!postContent.trim() && !selectedMedia) {
            setMessage('Write something or select a photo/video!');
            return;
        }

        try {
            const formData = new FormData();

            formData.append('userId', currentUser.id);
            formData.append('content', postContent);

            if (selectedMedia) {
                formData.append('media', selectedMedia);
            }

            const response = await fetch(
                'http://localhost:5000/api/posts/create',
                {
                    method: 'POST',
                    body: formData
                }
            );

            const data = await response.json();

            if (response.ok) {
                setPostContent('');
                setSelectedMedia(null);
                setMediaPreview('');
                setMessage('Post created successfully!');
                await fetchPosts();
            } else {
                setMessage(data.message || 'Could not create post.');
            }
        } catch (error) {
            console.log('Create Post Error:', error);
            setMessage('Server error while creating post.');
        }
    };

    // Like post
    const handleLike = async (postId) => {
        if (!currentUser) {
            setMessage('Please login to like a post!');
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/likes/${postId}/like`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: currentUser.id
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                await fetchPosts();
            } else {
                setMessage(data.message || 'Could not like this post.');
            }
        } catch (error) {
            console.log(error);
        }
    };

    // Add comment
    const handleAddComment = async (postId) => {
        if (!currentUser) {
            setMessage('Please login to comment!');
            return;
        }

        const text = commentInputs[postId];

        if (!text || !text.trim()) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/comments/${postId}/add`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: currentUser.id,
                        text
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setCommentInputs(previous => ({
                    ...previous,
                    [postId]: ''
                }));

                const updatedResponse = await fetch(
                    `http://localhost:5000/api/comments/${postId}/all`
                );

                const updatedComments = await updatedResponse.json();

                setComments(previous => ({
                    ...previous,
                    [postId]: Array.isArray(updatedComments)
                        ? updatedComments
                        : []
                }));
            } else {
                setMessage(data.message || 'Could not add comment.');
            }
        } catch (error) {
            console.log(error);
        }
    };

    // Follow user
    const handleFollow = async (targetUserId) => {
        if (!currentUser) {
            setMessage('Please login first!');
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/follows/${targetUserId}/follow`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        currentUserId: currentUser.id
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                await refreshUserData();
                if (searchQuery.trim()) await handleSearch(searchQuery);
            } else {
                setMessage(data.message || 'Could not follow user.');
            }
        } catch (error) {
            console.log(error);
        }
    };

    // Unfollow user
    const handleUnfollow = async (targetUserId) => {
        if (!currentUser) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/follows/${targetUserId}/unfollow`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        currentUserId: currentUser.id
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                await refreshUserData();
                if (searchQuery.trim()) await handleSearch(searchQuery);
            } else {
                setMessage(data.message || 'Could not unfollow user.');
            }
        } catch (error) {
            console.log(error);
        }
    };

    // Search users
    const handleSearch = async (value) => {
        setSearchQuery(value);

        if (!value.trim()) {
            setSearchResults([]);
            return;
        }

        try {
            setSearchLoading(true);

            const response = await fetch(
                `http://localhost:5000/api/follows/search?q=${encodeURIComponent(value)}`
            );

            const data = await response.json();

            if (!response.ok) {
                setSearchResults([]);
                return;
            }

            const filteredUsers = data.filter(
                user => String(user._id) !== String(currentUser?.id)
            );

            setSearchResults(filteredUsers);
        } catch (error) {
            console.log('Search Error:', error);
            setSearchResults([]);
        } finally {
            setSearchLoading(false);
        }
    };

    const getPostUserId = (post) => {
        return post.user?._id || post.user;
    };

    const isFollowing = (userId) => {
        return followingUsers.some(
            user => String(user._id) === String(userId)
        );
    };

    const isLikedByMe = (post) => {
        return post.likes?.some(
            id => String(id?._id || id) === String(currentUser?.id)
        );
    };

    const myPosts = posts.filter(
        post => String(getPostUserId(post)) === String(currentUser?.id)
    );

    const likedPosts = posts.filter(post => isLikedByMe(post));

    const friendPosts = posts.filter(post =>
        followingUsers.some(
            user => String(user._id) === String(getPostUserId(post))
        )
    );

    // Render post
    const renderPost = (post) => {
        const userId = getPostUserId(post);
        const postUser = post.user || {};
        const postComments = comments[post._id] || [];

        return (
            <div className="post-card" key={post._id}>
                <div className="post-user">
                    <h3>{postUser.name || 'Unknown User'}</h3>

                    {currentUser &&
                        String(userId) !== String(currentUser.id) &&
                        (
                            isFollowing(userId) ? (
                                <button onClick={() => handleUnfollow(userId)}>
                                    Unfollow
                                </button>
                            ) : (
                                <button onClick={() => handleFollow(userId)}>
                                    Follow
                                </button>
                            )
                        )
                    }
                </div>

                {post.content && <p>{post.content}</p>}

                {post.mediaUrl && (
                    <div className="post-media">
                        {post.mediaType === 'image' ? (
                            <img
                                src={`http://localhost:5000${post.mediaUrl}`}
                                alt="Post"
                            />
                        ) : post.mediaType === 'video' ? (
                            <video controls>
                                <source
                                    src={`http://localhost:5000${post.mediaUrl}`}
                                />
                                Your browser does not support video playback.
                            </video>
                        ) : null}
                    </div>
                )}

                <small>
                    {post.createdAt
                        ? new Date(post.createdAt).toLocaleString()
                        : ''}
                </small>

                <div className="post-actions">
                    <button onClick={() => handleLike(post._id)}>
                        {isLikedByMe(post) ? '❤️ Liked' : '🤍 Like'}
                        {' '}({post.likes?.length || 0})
                    </button>
                </div>

                <div className="comments-section">
                    <h4>Comments</h4>

                    {postComments.map(comment => (
                        <p key={comment._id}>
                            <strong>{comment.user?.name || 'User'}:</strong>{' '}
                            {comment.text}
                        </p>
                    ))}

                    {currentUser && (
                        <div className="comment-input">
                            <input
                                type="text"
                                placeholder="Write a comment..."
                                value={commentInputs[post._id] || ''}
                                onChange={e =>
                                    setCommentInputs(previous => ({
                                        ...previous,
                                        [post._id]: e.target.value
                                    }))
                                }
                            />

                            <button onClick={() => handleAddComment(post._id)}>
                                Comment
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="app-container">

            {/* Navbar */}
            <nav className="navbar">
                <h2 onClick={() => setPage('home')}>Connectly</h2>

                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search friends..."
                        value={searchQuery}
                        onChange={e => handleSearch(e.target.value)}
                    />

                    {searchQuery.trim() && (
                        <div className="search-results">
                            {searchLoading ? (
                                <p>Searching...</p>
                            ) : searchResults.length > 0 ? (
                                searchResults.map(user => (
                                    <div className="search-result-item" key={user._id}>
                                        <div>
                                            <strong>{user.name}</strong>
                                            <p>{user.email}</p>
                                        </div>

                                        {isFollowing(user._id) ? (
                                            <button onClick={() => handleUnfollow(user._id)}>
                                                Unfollow
                                            </button>
                                        ) : (
                                            <button onClick={() => handleFollow(user._id)}>
                                                Follow
                                            </button>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p>No users found.</p>
                            )}
                        </div>
                    )}
                </div>

                
{currentUser ? (
    <div className="navbar-user">
        <span>Hi, {currentUser.name}</span>
        <button onClick={handleLogout}>Logout</button>
    </div>
) : (
    <div className="navbar-auth">
        <button onClick={() => setPage('login')}>
            Login
        </button>

        <button onClick={() => setPage('register')}>
            Sign Up
        </button>
    </div>
)}

            </nav>

            {message && (
                <div className="message">
                    {message}
                    <button onClick={() => setMessage('')}>×</button>
                </div>
            )}

            <div className="main-layout">

                {/* Sidebar */}
<aside className="sidebar">

    <button
        className={page === 'home' ? 'active' : ''}
        onClick={() => setPage('home')}
    >
        🏠 Home
    </button>

    <button
        className={page === 'profile' ? 'active' : ''}
        onClick={() => setPage('profile')}
    >
        👤 Profile
    </button>

    <button
        className={page === 'likes' ? 'active' : ''}
        onClick={() => setPage('likes')}
    >
        ❤️ Likes
    </button>

    <button
        className={page === 'friends' ? 'active' : ''}
        onClick={() => setPage('friends')}
    >
        👥 Friends
    </button>

    <button
        className={page === 'settings' ? 'active' : ''}
        onClick={() => setPage('settings')}
    >
        ⚙️ Settings
    </button>

</aside>
                <main className="main-content">

                    {/* Home */}
                    {page === 'home' && (
                        <>
                            <h2>Home Feed</h2>

                            {currentUser && (
                                <div className="create-post">
                                    <textarea
                                        placeholder="What's on your mind?"
                                        value={postContent}
                                        onChange={e => setPostContent(e.target.value)}
                                    />

                                    <label className="media-upload-btn">
                                        📷 Photo / Video
                                        <input
                                            type="file"
                                            accept="image/*,video/*"
                                            hidden
                                            onChange={e => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;

                                                const isImage = file.type.startsWith('image/');
                                                const isVideo = file.type.startsWith('video/');

                                                if (!isImage && !isVideo) {
                                                    setMessage('Please select an image or video.');
                                                    e.target.value = '';
                                                    return;
                                                }

                                                if (file.size > 50 * 1024 * 1024) {
                                                    setMessage('File size must be below 50 MB.');
                                                    e.target.value = '';
                                                    return;
                                                }

                                                if (mediaPreview) {
                                                    URL.revokeObjectURL(mediaPreview);
                                                }

                                                setSelectedMedia(file);
                                                setMediaPreview(URL.createObjectURL(file));
                                            }}
                                        />
                                    </label>

                                    {mediaPreview && (
                                        <div className="media-preview">
                                            {selectedMedia?.type.startsWith('image/') ? (
                                                <img src={mediaPreview} alt="Selected media preview" />
                                            ) : (
                                                <video src={mediaPreview} controls />
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    URL.revokeObjectURL(mediaPreview);
                                                    setSelectedMedia(null);
                                                    setMediaPreview('');
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    )}

                                    <button onClick={handleCreatePost}>
                                        Create Post
                                    </button>
                                </div>
                            )}

                            {loading ? (
                                <p>Loading posts...</p>
                            ) : posts.length > 0 ? (
                                posts.map(post => renderPost(post))
                            ) : (
                                <p>No posts available.</p>
                            )}
                        </>
                    )}

                    {/* Profile */}
                    {page === 'profile' && (
                        currentUser ? (
                            <Profile
                                currentUser={currentUser}
                                posts={myPosts}
                                followers={followersUsers}
                                following={followingUsers}
                                onProfileUpdate={handleProfileUpdate}
                            />
                        ) : (
                            <>
                                <p>Please login to view your profile.</p>
                                <button onClick={() => setPage('login')}>
                                    Login
                                </button>
                            </>
                        )
                    )}

                    {/* Likes */}
                    {page === 'likes' && (
                        <>
                            <h2>Liked Posts</h2>

                            {likedPosts.length > 0 ? (
                                likedPosts.map(post => renderPost(post))
                            ) : (
                                <p>You haven't liked any posts yet.</p>
                            )}
                        </>
                    )}

                    {/* Friends */}
                    {page === 'friends' && (
                        <>
                            <h2>Friends</h2>
                            <h3>Following List</h3>

                            {followingUsers.length > 0 ? (
                                followingUsers.map(user => (
                                    <div className="friend-card" key={user._id}>
                                        <div>
                                            <h3>{user.name}</h3>
                                            <p>{user.email}</p>
                                            <p>{user.bio}</p>
                                        </div>

                                        <button onClick={() => handleUnfollow(user._id)}>
                                            Unfollow
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <p>You are not following anyone yet.</p>
                            )}

                            <h3>Friends' Posts</h3>

                            {friendPosts.length > 0 ? (
                                friendPosts.map(post => renderPost(post))
                            ) : (
                                <p>No friends' posts available.</p>
                            )}
                        </>
                    )}

                    {/* Settings */}
                    {page === 'settings' && (
                        <>
                            <h2>Settings</h2>

                            {currentUser ? (
                                <>
                                    <p><strong>Name:</strong> {currentUser.name}</p>
                                    <p><strong>Email:</strong> {currentUser.email}</p>
                                    <button onClick={handleLogout}>Logout</button>
                                </>
                            ) : (
                                <p>Please login to view settings.</p>
                            )}
                        </>
                    )}

                    {/* Login */}
                    {page === 'login' && (
                        <Login
                            onLoginSuccess={handleLoginSuccess}
                            onSwitchToRegister={() => setPage('register')}
                        />
                    )}

                    {/* Register */}
                    {page === 'register' && (
                        <Register
                            onSwitchToLogin={() => setPage('login')}
                        />
                    )}

                </main>
            </div>
        </div>
    );
}

export default App;
