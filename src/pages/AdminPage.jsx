import { useCallback, useEffect, useRef, useState } from "react";
import {
  onAuthStateChanged,
  sendEmailVerification,
  signOut
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";
import { auth } from "../lib/auth.js";
import { db } from "../lib/firestore.js";

const adminEmailAddress = "anas585216@gmail.com";
const emptyPost = { title: "", category: "", imageUrl: "", excerpt: "", content: "" };

function formatTimestamp(timestamp) {
  if (!timestamp || typeof timestamp.toDate !== "function") return "Just now";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(timestamp.toDate());
}

function AdminAction({ children, className = "", onClick }) {
  return (
    <button className={`small-button ${className}`.trim()} type="button" onClick={onClick}>
      {children}
    </button>
  );
}

function EmptyState({ children }) {
  return <p className="empty-state">{children}</p>;
}

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [accessMessage, setAccessMessage] = useState("Checking your administrator access...");
  const [checking, setChecking] = useState(true);
  const [verificationVisible, setVerificationVisible] = useState(false);
  const [activePanel, setActivePanel] = useState("overviewPanel");
  const [posts, setPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [adminNotice, setAdminNotice] = useState({ text: "", success: false });
  const [postNotice, setPostNotice] = useState({ text: "", success: false });
  const [postValues, setPostValues] = useState(emptyPost);
  const [editingPostId, setEditingPostId] = useState(null);
  const [postBusy, setPostBusy] = useState(false);
  const formRef = useRef(null);

  const authorized = Boolean(
    user
    && (user.email || "").toLowerCase() === adminEmailAddress
    && user.emailVerified
  );

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const [postsSnapshot, messagesSnapshot] = await Promise.all([
        getDocs(query(collection(db, "posts"), orderBy("createdAt", "desc"))),
        getDocs(query(collection(db, "contacts"), orderBy("createdAt", "desc")))
      ]);
      setPosts(postsSnapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setMessages(messagesSnapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setDashboardError("");
    } catch {
      setDashboardError("Dashboard data could not load. Check Firestore setup and security rules.");
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser);
    setChecking(false);
    setVerificationVisible(false);
    if (!currentUser) {
      setAccessMessage("Sign in with the administrator account to manage articles and messages.");
    } else if ((currentUser.email || "").toLowerCase() !== adminEmailAddress) {
      setAccessMessage("This account does not have administrator access.");
    } else if (!currentUser.emailVerified) {
      setAccessMessage("Verify this email address before opening the dashboard. Check your inbox or resend the verification email.");
      setVerificationVisible(true);
    }
  }), []);

  useEffect(() => {
    if (authorized) loadDashboard();
  }, [authorized, loadDashboard]);

  const unreadCount = messages.filter((message) => message.status !== "read").length;

  function setPostField(event) {
    setPostValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function editPost(post) {
    setActivePanel("postsPanel");
    setEditingPostId(post.id);
    setPostValues({
      title: post.title || "",
      category: post.category || "",
      imageUrl: post.imageUrl || "",
      excerpt: post.excerpt || "",
      content: post.content || ""
    });
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      formRef.current?.elements.namedItem("title")?.focus();
    }, 0);
  }

  function resetPostForm() {
    setEditingPostId(null);
    setPostValues(emptyPost);
  }

  async function submitPost(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const post = {
      title: postValues.title.trim(),
      category: postValues.category.trim(),
      imageUrl: postValues.imageUrl.trim(),
      excerpt: postValues.excerpt.trim(),
      content: postValues.content.trim(),
      updatedAt: serverTimestamp()
    };
    if (!editingPostId) {
      post.published = true;
      post.createdAt = serverTimestamp();
    }

    setPostBusy(true);
    try {
      if (editingPostId) {
        await updateDoc(doc(db, "posts", editingPostId), post);
        resetPostForm();
        setPostNotice({ text: "Article updated.", success: true });
      } else {
        await addDoc(collection(db, "posts"), post);
        form.reset();
        setPostValues(emptyPost);
        setPostNotice({ text: "Article published on your blog.", success: true });
      }
      await loadDashboard();
    } catch {
      setPostNotice({
        text: editingPostId
          ? "Could not update the article. Check Firestore setup and security rules."
          : "Could not publish. Check that Firestore is enabled and its rules are deployed.",
        success: false
      });
    } finally {
      setPostBusy(false);
    }
  }

  async function deletePost(post) {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    try {
      await deleteDoc(doc(db, "posts", post.id));
      await loadDashboard();
      setAdminNotice({ text: "Article deleted.", success: true });
    } catch {
      setAdminNotice({ text: "The article could not be deleted.", success: false });
    }
  }

  async function markMessageRead(message) {
    try {
      await updateDoc(doc(db, "contacts", message.id), { status: "read" });
      await loadDashboard();
    } catch {
      setAdminNotice({ text: "The message could not be updated.", success: false });
    }
  }

  async function deleteMessage(message) {
    if (!window.confirm("Delete this contact message?")) return;
    try {
      await deleteDoc(doc(db, "contacts", message.id));
      await loadDashboard();
      setAdminNotice({ text: "Message deleted.", success: true });
    } catch {
      setAdminNotice({ text: "The message could not be deleted.", success: false });
    }
  }

  async function resendVerification() {
    try {
      await sendEmailVerification(auth.currentUser);
      setAccessMessage("Verification email sent. Verify your address, then reload this page.");
    } catch {
      setAccessMessage("Could not send the verification email. Sign in again and retry.");
    }
  }

  async function signOutAdmin() {
    try {
      await signOut(auth);
    } catch {
      setAdminNotice({ text: "Could not sign out. Please try again.", success: false });
    }
  }

  function activatePanel(panelId) {
    setActivePanel(panelId);
  }

  function renderPostRow(post) {
    return (
      <article className="entry-row" key={post.id}>
        <div className="entry-copy">
          <h3>{post.title || "Untitled article"}</h3>
          <span className="entry-meta">{post.category || "Article"} | {formatTimestamp(post.createdAt)}</span>
          <p>{post.excerpt || ""}</p>
        </div>
        <div className="entry-actions">
          <AdminAction onClick={() => editPost(post)}>Edit</AdminAction>
          <AdminAction className="danger" onClick={() => deletePost(post)}>Delete</AdminAction>
        </div>
      </article>
    );
  }

  function renderMessageRow(message, compact = false) {
    return (
      <article className="entry-row" key={message.id}>
        <div className="entry-copy">
          <h3>
            {message.status !== "read" && <span className="unread-dot" aria-label="Unread" />}
            {message.name || "Unknown sender"}
          </h3>
          <a className="entry-meta" href={`mailto:${encodeURIComponent(message.email || "")}`}>
            {message.email || "No email provided"}
          </a>
          <p className="entry-meta">{formatTimestamp(message.createdAt)}</p>
          <p>{message.message || ""}</p>
        </div>
        <div className="entry-actions">
          {message.status !== "read" && (
            <AdminAction onClick={() => markMessageRead(message)}>Mark read</AdminAction>
          )}
          {!compact && (
            <AdminAction className="danger" onClick={() => deleteMessage(message)}>Delete</AdminAction>
          )}
        </div>
      </article>
    );
  }

  function renderList(items, emptyMessage, renderItem, take = items.length) {
    if (!items.length) return <EmptyState>{emptyMessage}</EmptyState>;
    return items.slice(0, take).map(renderItem);
  }

  return (
    <>
      {!authorized && (
        <section className="access-gate" id="accessGate" aria-labelledby="gateTitle">
          <a className="admin-brand" href="index.html"><span className="brand-mark">A</span> ANAS / CONTROL</a>
          <div className="gate-content">
            <span className="eyebrow">PRIVATE WORKSPACE</span>
            <h1 id="gateTitle">Sign in to continue</h1>
            <p id="accessMessage" role="status">
              {checking ? "Checking your administrator access..." : accessMessage}
            </p>
            <a className="button-link" id="adminLoginLink" href="login.html?next=admin.html">Go to login</a>
            {verificationVisible && (
              <button className="button-link secondary" id="sendVerification" type="button" onClick={resendVerification}>
                Resend verification email
              </button>
            )}
          </div>
        </section>
      )}

      <main className="admin-app" id="adminApp" hidden={!authorized}>
        <header className="topbar">
          <a className="admin-brand" href="index.html"><span className="brand-mark">A</span> ANAS / CONTROL</a>
          <div className="account-actions">
            <span id="adminEmail">{user?.email}</span>
            <button className="icon-button" id="signOutButton" type="button" aria-label="Sign out" title="Sign out" onClick={signOutAdmin}>
              <i className="fa-solid fa-arrow-right-from-bracket" />
            </button>
          </div>
        </header>

        <div className="workspace">
          <div className="page-heading">
            <div><span className="eyebrow">PORTFOLIO MANAGEMENT</span><h1>Dashboard</h1></div>
            <a className="visit-site" href="index.html" target="_blank" rel="noopener">
              View portfolio <i className="fa-solid fa-arrow-up-right-from-square" />
            </a>
          </div>

          <section className="metrics" aria-label="Portfolio overview">
            <article className="metric"><span>Published articles</span><strong id="postCount">{posts.length}</strong></article>
            <article className="metric"><span>Messages received</span><strong id="messageCount">{messages.length}</strong></article>
            <article className="metric"><span>Unread messages</span><strong id="unreadCount">{unreadCount}</strong></article>
          </section>

          <nav className="tabs" aria-label="Admin sections" role="tablist">
            <button
              className={`tab${activePanel === "overviewPanel" ? " active" : ""}`}
              type="button"
              role="tab"
              aria-selected={activePanel === "overviewPanel"}
              data-panel="overviewPanel"
              onClick={() => activatePanel("overviewPanel")}
            >
              <i className="fa-solid fa-chart-line" /> Overview
            </button>
            <button
              className={`tab${activePanel === "postsPanel" ? " active" : ""}`}
              type="button"
              role="tab"
              aria-selected={activePanel === "postsPanel"}
              data-panel="postsPanel"
              onClick={() => activatePanel("postsPanel")}
            >
              <i className="fa-solid fa-pen-to-square" /> Blog posts
            </button>
            <button
              className={`tab${activePanel === "inboxPanel" ? " active" : ""}`}
              type="button"
              role="tab"
              aria-selected={activePanel === "inboxPanel"}
              data-panel="inboxPanel"
              onClick={() => activatePanel("inboxPanel")}
            >
              <i className="fa-solid fa-inbox" /> Contact inbox <span className="tab-count" id="unreadBadge">{unreadCount}</span>
            </button>
          </nav>

          <section className={`admin-panel${activePanel === "overviewPanel" ? " active" : ""}`} id="overviewPanel" role="tabpanel" hidden={activePanel !== "overviewPanel"}>
            <div className="panel-heading">
              <div><span className="eyebrow">RECENT ACTIVITY</span><h2>Latest posts</h2></div>
              <button className="text-button" type="button" data-open-panel="postsPanel" onClick={() => activatePanel("postsPanel")}>
                Manage posts <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
            <div className="entry-list">{dashboardLoading ? <EmptyState>Loading posts...</EmptyState> : dashboardError ? <EmptyState>{dashboardError}</EmptyState> : renderList(posts, "No articles published yet.", renderPostRow, 4)}</div>
            <div className="panel-heading inbox-heading">
              <div><span className="eyebrow">YOUR INBOX</span><h2>Recent messages</h2></div>
              <button className="text-button" type="button" data-open-panel="inboxPanel" onClick={() => activatePanel("inboxPanel")}>
                Open inbox <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
            <div className="entry-list">{dashboardLoading ? <EmptyState>Loading messages...</EmptyState> : dashboardError ? <EmptyState>{dashboardError}</EmptyState> : renderList(messages, "No messages yet.", (message) => renderMessageRow(message, true), 4)}</div>
          </section>

          <section className={`admin-panel${activePanel === "postsPanel" ? " active" : ""}`} id="postsPanel" role="tabpanel" hidden={activePanel !== "postsPanel"}>
            <div className="panel-heading">
              <div><span className="eyebrow">PUBLISH</span><h2 id="postFormHeading">{editingPostId ? "Edit article" : "Write an article"}</h2></div>
            </div>
            <form className="editor-form" id="postForm" ref={formRef} onSubmit={submitPost}>
              <label>Title<input name="title" type="text" maxLength="120" required value={postValues.title} onChange={setPostField} /></label>
              <div className="form-row">
                <label>Category<input name="category" type="text" maxLength="50" placeholder="Web development" required value={postValues.category} onChange={setPostField} /></label>
                <label>Cover image URL<input name="imageUrl" type="url" maxLength="1200" placeholder="https://... (optional)" value={postValues.imageUrl} onChange={setPostField} /></label>
              </div>
              <label>Short introduction<textarea name="excerpt" rows="3" maxLength="400" required value={postValues.excerpt} onChange={setPostField} /></label>
              <label>Article content<textarea name="content" rows="10" maxLength="15000" required value={postValues.content} onChange={setPostField} /></label>
              <div className="form-footer">
                <p id="postNotice" className={`form-notice${postNotice.success ? " is-success" : ""}`} role="status">{postNotice.text}</p>
                <div className="form-actions">
                  {editingPostId && (
                    <button className="small-button" id="cancelPostEdit" type="button" onClick={() => { resetPostForm(); setPostNotice({ text: "", success: false }); }}>
                      Cancel edit
                    </button>
                  )}
                  <button className="primary-button" id="postSubmitButton" type="submit" disabled={postBusy}>
                    <i className={`fa-solid ${editingPostId ? "fa-floppy-disk" : "fa-paper-plane"}`} />
                    {editingPostId ? "Save changes" : "Publish article"}
                  </button>
                </div>
              </div>
            </form>
            <div className="panel-heading list-heading"><div><span className="eyebrow">LIVE ON YOUR SITE</span><h2>Published articles</h2></div></div>
            <div className="entry-list">{dashboardLoading ? <EmptyState>Loading posts...</EmptyState> : dashboardError ? <EmptyState>{dashboardError}</EmptyState> : renderList(posts, "Publish your first article above.", renderPostRow)}</div>
          </section>

          <section className={`admin-panel${activePanel === "inboxPanel" ? " active" : ""}`} id="inboxPanel" role="tabpanel" hidden={activePanel !== "inboxPanel"}>
            <div className="panel-heading"><div><span className="eyebrow">CONTACT FORM</span><h2>Messages</h2></div></div>
            <div className="entry-list message-list">
              {dashboardLoading ? <EmptyState>Loading messages...</EmptyState> : dashboardError ? <EmptyState>{dashboardError}</EmptyState> : renderList(messages, "Your inbox is empty.", (message) => renderMessageRow(message))}
            </div>
          </section>
          <p className={`admin-notice${adminNotice.success ? " is-success" : ""}`} id="adminNotice" role="status" aria-live="polite">
            {adminNotice.text}
          </p>
        </div>
      </main>
    </>
  );
}
