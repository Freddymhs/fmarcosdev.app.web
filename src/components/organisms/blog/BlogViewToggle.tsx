import { tv } from "tailwind-variants";
import { BLOG_VIEW, type BlogView } from "../../../constants/ui";

const toggleStyles = tv({
  base: "rounded-full border border-footer-dark bg-card-background px-4 py-2 font-mono text-sm text-footer-dark hover:bg-highlight-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-footer-dark",
});

interface BlogViewToggleProps {
  view: BlogView;
  onChange: (view: BlogView) => void;
}

const BlogViewToggle = ({ view, onChange }: BlogViewToggleProps) => {
  const isList = view === BLOG_VIEW.LIST;
  const nextView = isList ? BLOG_VIEW.HELIX : BLOG_VIEW.LIST;

  return (
    <div className="flex justify-end px-4 py-2">
      <button
        type="button"
        className={toggleStyles()}
        onClick={() => onChange(nextView)}
        data-testid="blog-view-toggle"
      >
        {isList ? "Ver en 3D" : "Ver como lista"}
      </button>
    </div>
  );
};

export default BlogViewToggle;
