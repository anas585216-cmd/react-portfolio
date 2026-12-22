import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firestore.js";
import ArticleText from "../components/ArticleText.jsx";

function safeImageUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function formatDate(timestamp) {
  if (!timestamp || typeof timestamp.toDate !== "function") return "Recently published";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(timestamp.toDate());
}

export default function BlogPostPage() {
  const [post, setPost] = useState(null);
  const [status, setStatus] = useState("loading");
  const postId = new URLSearchParams(window.location.search).get("id");

  useEffect(() => {
    let active = true;
    async function loadPost() {
      if (!postId) {
        setStatus("missing-id");
        return;
      }
      try {
        const snapshot = await getDoc(doc(db, "posts", postId));
        if (!active) return;
        if (!snapshot.exists() || snapshot.data().published !== true) {
          setStatus("unpublished");
          return;
        }
        setPost(snapshot.data());
        setStatus("loaded");
      } catch {
        if (active) setStatus("error");
      }
    }
    loadPost();
    return () => {
      active = false;
    };
  }, [postId]);

  return (
    <main className="blog-post-shell">
      <a className="blog-post-back" href="blog.html">
        <i className="fa-solid fa-arrow-left" aria-hidden="true" /> All articles
      </a>
      {status === "loading" && <p className="blog-post-state">Loading article...</p>}
      {status === "missing-id" && (
        <p className="blog-post-state">Article not found. Choose a post from the blog list.</p>
      )}
      {status === "unpublished" && (
        <p className="blog-post-state">Article not found or no longer published.</p>
      )}
      {status === "error" && (
        <p className="blog-post-state">This article could not be loaded. Please try again later.</p>
      )}
      {status === "loaded" && post && (
        <article aria-live="polite">
          <header className="blog-post-heading">
            <p className="blog-post-category">{post.category || "Article"}</p>
            <h1>{post.title || "Untitled article"}</h1>
            <time className="blog-post-date" dateTime={post.createdAt?.toDate?.().toISOString()}>
              {formatDate(post.createdAt)}
            </time>
          </header>
          {safeImageUrl(post.imageUrl) && (
            <img
              className="blog-post-image"
              src={safeImageUrl(post.imageUrl)}
              alt={post.title ? `Cover image for ${post.title}` : "Article cover image"}
            />
          )}
          {post.excerpt && <ArticleText as="p" className="blog-post-excerpt" value={post.excerpt} />}
          <ArticleText className="blog-post-content" value={post.content || ""} />
        </article>
      )}
    </main>
  );
}
