import { lazy, Suspense } from "react";

const Home = lazy(() => import("./pages/Home.jsx"));
const AuthPage = lazy(() => import("./pages/AuthPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const BlogPage = lazy(() => import("./pages/BlogPage.jsx"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage.jsx"));

function Page() {
  const page = window.location.pathname.split("/").pop();

  if (page === "login.html") return <AuthPage mode="login" />;
  if (page === "signup.html") return <AuthPage mode="signup" />;
  if (page === "admin.html") return <AdminPage />;
  if (page === "blog.html") return <BlogPage />;
  if (page === "blog-post.html") return <BlogPostPage />;
  return <Home />;
}

export default function App() {
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}
