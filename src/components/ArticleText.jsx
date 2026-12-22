import { createElement } from "react";

const allowedTags = new Set([
  "P", "BR", "STRONG", "EM", "B", "I", "U", "S", "UL", "OL", "LI",
  "BLOCKQUOTE", "H2", "H3", "H4", "A", "CODE", "PRE", "HR"
]);

function safeHref(value) {
  try {
    const url = new URL(value, window.location.origin);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function renderNode(node, key) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const tag = node.tagName;
  if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "SVG"].includes(tag)) return null;
  const children = Array.from(node.childNodes).map((child, index) =>
    renderNode(child, `${key}-${index}`)
  );
  if (!allowedTags.has(tag)) return children;

  const props = { key };
  if (tag === "A") {
    const href = safeHref(node.getAttribute("href") || "");
    if (href) {
      props.href = href;
      props.rel = "noopener noreferrer";
    }
  }
  return createElement(tag.toLowerCase(), props, ...children);
}

export default function ArticleText({ value, as: Tag = "div", className }) {
  const text = String(value || "");
  if (!/<\/?[a-z][^>]*>/i.test(text)) {
    return <Tag className={className}>{text}</Tag>;
  }

  const parsed = new DOMParser().parseFromString(text, "text/html");
  const children = Array.from(parsed.body.childNodes).map((node, index) =>
    renderNode(node, String(index))
  );
  return <Tag className={className}>{children}</Tag>;
}
