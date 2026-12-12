
# Connectly – Social Media Platform

Connectly is a mini social media web application developed as part of the CodeAlpha Internship Task. It allows users to connect with others, share posts, interact with posts, and manage their profiles.

## Features

- User Registration and Login
- Create Text Posts
- Upload Photos and Videos
- View All Posts in Home Feed
- Like Posts
- Add and View Comments
- Search for Other Users
- Follow and Unfollow Users
- View User Profiles
- Edit Profile Name and Bio
- View Followers and Following

## Technologies Used

### Frontend
- React.js
- Vite
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Multer
- bcryptjs

## Project Structure

```text
CONNECTLY/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── .env
│   └── server.js
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── screenshots/
│   └── home.png
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CONNECTLY
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/connectly
JWT_SECRET=your_private_secret
```

Start the backend server:

```bash
node server.js
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL provided by Vite, usually:

`http://localhost:5173`

## Screenshot

### Home Page

![Connectly Home Page](screenshots/home.png)

## Developer Information

**Developer:** Priyanka Naskar

**Internship:** CodeAlpha Internship

**Project Name:** Connectly – Social Media Platform

## Conclusion

Connectly is a mini social media platform that demonstrates full-stack web development using React, Node.js, Express.js, and MongoDB. It provides basic social networking features such as posting, liking, commenting, searching, and following users.
