import usePublishedPosts from "../hooks/usePublishedPosts.js";
import BlogPostCard from "../components/BlogPostCard.jsx";

export default function BlogPage() {
  const { posts, status } = usePublishedPosts();
  return (
    <div className="blog-shell">
      <header className="blog-header">
        <div className="brand">
          <span className="brand-mark">A</span>
          <span>Anas Blog</span>
        </div>
        <nav className="nav" aria-label="Main navigation">
          <a href="index.html#home">Home</a>
          <a href="index.html#about">About</a>
          <a href="index.html#blog">Blog</a>
          <a href="index.html#contact">Contact</a>
        </nav>
      </header>

      <main className="page-body">
        <section className="hero">
          <h1 className="page-title">My Blog</h1>
          <p className="subtitle">Ideas, Thoughts &amp; Technology</p>
          <a href="#posts" className="explore-btn">
            <span>Explore Articles</span>
            <span className="arrow"><i className="fa-solid fa-arrow-right" /></span>
          </a>
        </section>
        <h2 className="section-head" id="posts">Latest Posts</h2>
        <div className="post-grid" aria-live="polite">
          {status === "loading" && <p className="feed-empty">Loading articles...</p>}
          {status === "error" && (
            <p className="feed-empty">Articles could not be loaded from Firebase. Please try again later.</p>
          )}
          {status === "loaded" && posts.length === 0 && (
            <p className="feed-empty">No published articles yet.</p>
          )}
          {posts.map((post) => <BlogPostCard key={post.id} post={post} />)}
        </div>
      </main>

      <footer className="blog-footer">
        <div className="footer-brand">
          <span className="brand-mark">A</span>
          <span>Anas Blog</span>
        </div>
        <div className="footer-note">Better ideas. Bigger Dreams</div>
        <div className="socials" aria-label="Social links">
          <a href="https://github.com/anas585216-cmd" aria-label="GitHub" target="_blank" rel="noopener noreferrer">
            <i className="fa-brands fa-github" />
          </a>
          <a href="mailto:anas585216@gmail.com" aria-label="Email Anas">
            <i className="fa-solid fa-envelope" />
          </a>
        </div>
      </footer>
    </div>
  );
}
