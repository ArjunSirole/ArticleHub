// src/App.tsx
import React from "react";
import ErrorBoundary from './components/Common/ErrorBoundary';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./components/Home/Home";
import Login from "./components/Auth/Login";
import SignUp from "./components/Auth/SignUp";
import Dashboard from "./components/Dashboard/Dashboard";
import Articles from "./components/Articles/Articles";
import Library from "./components/Library/Library";
import Profile from "./components/Profile/Profile";
import ViewArticle from "./components/Articles/ViewArticle";
import "./App.css";
import WriteArticle from "./components/Articles/WriteArticle";
import MyArticles from "./components/Articles/MyArticles";
import EditArticle from "./components/Articles/EditArticle";

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:id" element={<ViewArticle />} />
          <Route path="/write-article" element={<WriteArticle />} />
          <Route path="/my-articles" element={<MyArticles />} />
          <Route path="/edit-article/:id" element={<EditArticle />} />
          <Route path="/library" element={<Library />} />
          <Route path="/profile" element={<Profile />} />
          {/* Add more routes as needed */}
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
