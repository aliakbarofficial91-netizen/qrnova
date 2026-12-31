import {Link, useParams} from 'react-router-dom';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {BLOG_POSTS, getBlogPostBySlug} from '../data/blogPosts';
import {SafeImage} from '../components/SafeImage';
import {AdSlot} from '../components/AdSlot';
import {useSEO} from '../hooks/useSEO';
import {useMemo} from 'react';

export function BlogArticlePage() {
  const {slug = ''} = useParams();
  const post = getBlogPostBySlug(slug);

  const jsonLd = useMemo(() => {
    if (!post) return undefined;
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.metaDescription,
      datePublished: post.publishedDate,
      publisher: {
        '@type': 'Organization',
        name: 'QRNOVA',
      },
    };
  }, [post]);

  useSEO({
    title: post ? post.seoTitle : 'Article Not Found | QRNOVA',
    description: post ? post.metaDescription : 'The requested article could not be found on QRNOVA.',
    path: `/blog/${slug}`,
    type: 'article',
    jsonLd,
  });

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Article not found</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          This guide may have been moved or renamed. Browse all QRNOVA guides below.
        </p>
        <Link
          to="/blog"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Blog
        </Link>
      </div>
    );
  }

  const related = BLOG_POSTS.filter((p) => post.relatedSlugs.includes(p.slug));

  return (
    <article className="animate-panel mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all articles
      </Link>

      <header className="mt-6">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {post.category} · Published {post.publishedDate} · {post.readTime}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {post.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
          {post.excerpt}
        </p>
      </header>

      <div className="mt-8 aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
        <SafeImage src={post.image} alt={post.imageAlt} className="h-full w-full object-cover" />
      </div>

      <AdSlot slotId="article-top" format="in-article" className="my-6" />

      <div className="mt-10 space-y-10">
        {post.sections.map((section) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {section.heading}
            </h2>
            {section.paragraphs.map((para, i) => (
              <p key={i} className="max-w-[68ch] text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {para}
              </p>
            ))}
            {section.list && (
              <ul className="max-w-[68ch] list-disc space-y-2.5 pl-6 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {section.link && (
              <p className="pt-1">
                <Link
                  to={section.link.to}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  <span>{section.link.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </p>
            )}
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Put this guide into practice
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Create customized static QR codes, test images with the scanner, or export print-ready PDF sheets right in your browser.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/generator"
            className="rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Open QR Generator
          </Link>
          <Link
            to="/scanner"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            Open QR Scanner
          </Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Related articles</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={`/blog/${item.slug}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.category} · {item.readTime}
                </p>
                <h3 className="mt-2 text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{item.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
