import ArticleText from "./ArticleText.jsx";

function formattedDate(timestamp) {
  if (!timestamp || typeof timestamp.toDate !== "function") return "Recently published";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(timestamp.toDate());
}

export default function BlogPostCard({ post }) {
  const imageUrl = safeImageUrl(post.imageUrl)
    || "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80";
  const publishedDate = formattedDate(post.createdAt);
  const postUrl = `blog-post.html?id=${encodeURIComponent(post.id)}`;

  return (
    <article className="card">
      <div className="card-image" style={{ backgroundImage: `url("${imageUrl}")` }} />
      <div className="card-body">
        <span className="card-tag">{post.category || "Article"}</span>
        <h3><a href={postUrl}>{post.title || "Untitled post"}</a></h3>
        <div className="meta">
          <div className="author-wrap">
            <span className="avatar"><i className="fa-solid fa-user" /></span>
            <span>Anas</span>
          </div>
          <time
            className="card-date"
            dateTime={post.createdAt?.toDate?.().toISOString()}
          >
            <i className="fa-solid fa-calendar-days" /> Posted {publishedDate}
          </time>
        </div>
        {post.excerpt && <ArticleText className="post-excerpt" value={post.excerpt} />}
        <a className="read-more" href={postUrl}>
          Read article <i className="fa-solid fa-arrow-right" />
        </a>
      </div>
    </article>
  );
}

function safeImageUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
