
import { useState, useEffect } from 'react';
import './Profile.css';

function Profile({
    currentUser,
    posts = [],
    followers = [],
    following = [],
    onProfileUpdate
}) {
    const [isEditing, setIsEditing] = useState(false);

    const [name, setName] = useState(currentUser?.name || '');
    const [bio, setBio] = useState(currentUser?.bio || '');

    useEffect(() => {
        setName(currentUser?.name || '');
        setBio(currentUser?.bio || '');
    }, [currentUser]);

    const handleSave = () => {
        if (!name.trim()) {
            alert('Name cannot be empty!');
            return;
        }

        const updatedUser = {
            ...currentUser,
            name: name.trim(),
            bio: bio.trim()
        };

        localStorage.setItem(
            'currentUser',
            JSON.stringify(updatedUser)
        );

        localStorage.setItem(
            'connectlyUser',
            JSON.stringify(updatedUser)
        );

        if (onProfileUpdate) {
            onProfileUpdate(updatedUser);
        }

        setIsEditing(false);
        alert('Profile updated successfully! ❤️');
    };

    if (!currentUser) {
        return <h2>Please login to view your profile.</h2>;
    }

    return (
        <div className="profile-container">

            <div className="profile-card">

                {/* Profile Cover */}
                <div className="profile-cover">

                    {/* Fixed Gender-Neutral Avatar */}
                    <div className="profile-avatar">
                        <svg
                            viewBox="0 0 100 100"
                            className="avatar-icon"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <circle
                                cx="50"
                                cy="50"
                                r="50"
                                fill="#eee7ff"
                            />

                            <circle
                                cx="50"
                                cy="36"
                                r="17"
                                fill="#7950d8"
                            />

                            <path
                                d="M18 88 C20 65 34 55 50 55 C66 55 80 65 82 88 Z"
                                fill="#7950d8"
                            />
                        </svg>
                    </div>

                </div>

                {/* Profile Information */}
                <div className="profile-info">

                    <h2>{name || currentUser.name}</h2>

                    <p className="profile-email">
                        ✉️ {currentUser.email}
                    </p>

                    <p className="profile-bio">
                        {bio || 'Welcome to my Connectly profile! ❤️'}
                    </p>

                    <button
                        className="edit-profile-btn"
                        onClick={() => setIsEditing(!isEditing)}
                    >
                        {isEditing ? 'Cancel' : '✏️ Edit Profile'}
                    </button>

                </div>

                {/* Edit Profile Form */}
                {isEditing && (
                    <div className="edit-profile-form">

                        <h3>Edit Your Profile ✨</h3>

                        <label>Name</label>

                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Enter your name"
                        />

                        <label>Bio</label>

                        <textarea
                            value={bio}
                            onChange={e => setBio(e.target.value)}
                            placeholder="Write something about yourself..."
                        />

                        <button
                            className="save-profile-btn"
                            onClick={handleSave}
                        >
                            💾 Save Changes
                        </button>

                    </div>
                )}

                {/* Profile Statistics */}
                <div className="profile-stats">

                    <div className="stat-item">
                        <h3>{posts.length}</h3>
                        <p>Posts</p>
                    </div>

                    <div className="stat-item">
                        <h3>{followers.length}</h3>
                        <p>Followers</p>
                    </div>

                    <div className="stat-item">
                        <h3>{following.length}</h3>
                        <p>Following</p>
                    </div>

                </div>

                {/* My Posts */}
                <div className="profile-posts">

                    <h3>My Posts 📸</h3>

                    {posts.length > 0 ? (

                        posts.map(post => (

                            <div
                                className="profile-post"
                                key={post._id}
                            >

                                <div className="profile-post-header">
                                    <strong>
                                        {name || currentUser.name}
                                    </strong>

                                    <span>💜</span>
                                </div>

                                {post.content && (
                                    <p>{post.content}</p>
                                )}

                                {post.mediaUrl && (
                                    <div className="profile-post-media">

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

                                <div className="profile-post-footer">

                                    <span>
                                        ❤️ {post.likes?.length || 0} Likes
                                    </span>

                                    <small>
                                        {post.createdAt
                                            ? new Date(post.createdAt).toLocaleString()
                                            : ''}
                                    </small>

                                </div>

                            </div>

                        ))

                    ) : (

                        <p className="no-profile-posts">
                            You haven't created any posts yet. 💜
                        </p>

                    )}

                </div>

            </div>

        </div>
    );
}

export default Profile;
