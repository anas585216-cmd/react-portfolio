import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../lib/firestore.js";

export default function usePublishedPosts() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;

    async function loadPosts() {
      try {
        const snapshot = await getDocs(
          query(collection(db, "posts"), where("published", "==", true))
        );
        const loadedPosts = snapshot.docs
          .map((postDocument) => ({ ...postDocument.data(), id: postDocument.id }))
          .sort((first, second) => {
            const firstTime = first.createdAt?.toMillis?.() || 0;
            const secondTime = second.createdAt?.toMillis?.() || 0;
            return secondTime - firstTime;
          });
        if (active) {
          setPosts(loadedPosts);
          setStatus("loaded");
        }
      } catch {
        if (active) setStatus("error");
      }
    }

    loadPosts();
    return () => {
      active = false;
    };
  }, []);

  return { posts, status };
}
