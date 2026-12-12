import { evaluate } from "@mdx-js/mdx";
import Link from "next/link";
import type { ComponentProps } from "react";
import * as runtime from "react/jsx-runtime";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { Callout } from "./callout";

function MdxLink({ href = "", ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  if (href.startsWith("#")) return <a href={href} {...props} />;
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
}

const components = { a: MdxLink, Callout };

/** Compiles and renders MDX at build time (Server Component). */
export async function Mdx({ source }: { source: string }) {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug],
  });
  return (
    <div className="prose prose-neutral prose-lg max-w-none prose-headings:scroll-mt-24 prose-headings:font-semibold prose-h2:mb-4 prose-h2:mt-16 prose-h2:text-[length:var(--fs-h2)] prose-h3:text-[length:var(--fs-h3)] prose-a:font-medium prose-a:text-primary prose-a:underline prose-a:underline-offset-3 prose-blockquote:rounded-r-md prose-blockquote:border-l-4 prose-blockquote:border-accent prose-blockquote:bg-card prose-blockquote:px-5 prose-blockquote:py-1 prose-blockquote:not-italic prose-th:bg-muted prose-th:px-3.5 prose-th:py-3 prose-td:px-3.5 prose-td:py-3 prose-p:max-w-[68ch] prose-li:max-w-[68ch] [&_table]:block [&_table]:overflow-x-auto [&_table]:text-[0.9375rem]">
      <Content components={components} />
    </div>
  );
}
