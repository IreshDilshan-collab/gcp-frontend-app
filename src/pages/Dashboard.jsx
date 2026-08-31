import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const ARTICLE_API = "/api/articles";
const MEDIA_API = "/api/media";

const categories = [
  "ALL",
  "TECHNOLOGY",
  "DESIGN",
  "BUSINESS",
  "LIFESTYLE",
];

export default function Dashboard() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("LATEST");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================================
  // MODAL
  // =========================================================

  const [selectedArticle, setSelectedArticle] = useState(null);

  // =========================================================
  // AUTH
  // =========================================================

  const getUserId = () => {
    return (
      localStorage.getItem("userId") ||
      localStorage.getItem("user_id") ||
      localStorage.getItem("id") ||
      ""
    );
  };

  const getUserName = () => {
    return (
      localStorage.getItem("userName") ||
      localStorage.getItem("user_name") ||
      localStorage.getItem("name") ||
      ""
    );
  };

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("access_token") ||
      ""
    );
  };

  const getHeaders = () => {
    const headers = {
      Accept: "application/json",
    };

    const token = getToken();
    const userId = getUserId();
    const userName = getUserName();

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    if (userId) {
      headers["X-User-Id"] = userId;
    }

    if (userName) {
      headers["X-User-Name"] = userName;
    }

    return headers;
  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  // =========================================================
  // READ TIME
  // =========================================================

  const calculateReadTime = (content) => {
    if (!content) {
      return "1 min read";
    }

    const words = String(content)
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    const minutes = Math.max(1, Math.ceil(words / 200));

    return `${minutes} min read`;
  };

  // =========================================================
  // IMAGE URL
  // =========================================================

  const getImageUrl = (article) => {
    const imageName =
      article.imageName ||
      article.imageUrl ||
      article.image ||
      article.coverImage ||
      article.mediaUrl;

    if (!imageName) {
      return null;
    }

    // Backend already returned complete URL
    if (
      imageName.startsWith("http://") ||
      imageName.startsWith("https://")
    ) {
      return imageName;
    }

    // Media service
    return `${MEDIA_API}/${encodeURIComponent(imageName)}`;
  };

  // =========================================================
  // FETCH ALL ARTICLES
  // =========================================================

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(ARTICLE_API, {
        method: "GET",
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to load articles. Status: ${response.status}`
        );
      }

      const data = await response.json();

      console.log("Articles API response:", data);

      let articleList = [];

      if (Array.isArray(data)) {
        articleList = data;
      } else if (Array.isArray(data.content)) {
        articleList = data.content;
      } else if (Array.isArray(data.data)) {
        articleList = data.data;
      }

      // Only published articles
      const publishedArticles = articleList.filter(
        (article) =>
          String(article.status || "").toUpperCase() === "PUBLISHED"
      );

      setArticles(publishedArticles);
    } catch (err) {
      console.error("Fetch articles error:", err);

      setError(err.message || "Unable to load articles.");

      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // LOAD ARTICLES
  // =========================================================

  useEffect(() => {
    fetchArticles();
  }, []);

  // =========================================================
  // CLOSE MODAL WITH ESC
  // =========================================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedArticle(null);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // =========================================================
  // PREVENT BODY SCROLL WHEN MODAL OPEN
  // =========================================================

  useEffect(() => {
    if (selectedArticle) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedArticle]);

  // =========================================================
  // FILTER + SEARCH + SORT
  // =========================================================

  const filteredArticles = useMemo(() => {
    let result = [...articles];

    // CATEGORY
    if (activeCategory !== "ALL") {
      result = result.filter(
        (article) =>
          String(article.category || "").toUpperCase() ===
          activeCategory
      );
    }

    // SEARCH
    const searchValue = search.toLowerCase().trim();

    if (searchValue) {
      result = result.filter((article) => {
        const title = String(
          article.title || ""
        ).toLowerCase();

        const description = String(
          article.description || ""
        ).toLowerCase();

        const author = String(
          article.authorName || ""
        ).toLowerCase();

        const category = String(
          article.category || ""
        ).toLowerCase();

        const content = String(
          article.content || ""
        ).toLowerCase();

        return (
          title.includes(searchValue) ||
          description.includes(searchValue) ||
          author.includes(searchValue) ||
          category.includes(searchValue) ||
          content.includes(searchValue)
        );
      });
    }

    // LATEST
    if (sortBy === "LATEST") {
      result.sort((a, b) => {
        const dateA = new Date(
          a.createdAt || a.updatedAt || 0
        ).getTime();

        const dateB = new Date(
          b.createdAt || b.updatedAt || 0
        ).getTime();

        return dateB - dateA;
      });
    }

    return result;
  }, [
    articles,
    activeCategory,
    search,
    sortBy,
  ]);

  // =========================================================
  // OPEN ARTICLE MODAL
  // =========================================================

  const handleReadArticle = (article) => {
    setSelectedArticle(article);
  };

  // =========================================================
  // CLOSE ARTICLE MODAL
  // =========================================================

  const closeArticleModal = () => {
    setSelectedArticle(null);
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="gabarito-font min-h-screen bg-white text-black">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white">

        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">

          {/* LOGO */}

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-2xl font-medium tracking-tighter text-black"
          >
            ArticleHub
          </button>

          {/* DESKTOP NAV */}

          <nav className="hidden items-center gap-8 md:flex">

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="text-sm font-medium text-black"
            >
              Explore
            </button>

            <button
              type="button"
              onClick={() => navigate("/my-articles")}
              className="cursor-pointer text-sm font-medium text-neutral-500 transition hover:text-black"
            >
              My Articles
            </button>

            <button
              type="button"
              onClick={() => navigate("/create-article")}
              className="cursor-pointer text-sm font-medium text-neutral-500 transition hover:text-black"
            >
              Write
            </button>

          </nav>

          {/* RIGHT */}

          <div className="flex items-center gap-3">

            {/* SEARCH */}

            <div className="relative hidden lg:block">

              <svg
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search articles..."
                className="w-56 rounded-lg border border-neutral-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-black"
              />

            </div>

            {/* MOBILE MENU */}

            <button
              type="button"
              onClick={() =>
                setMobileMenu(!mobileMenu)
              }
              className="rounded-lg border border-neutral-200 p-2 md:hidden"
              aria-label="Toggle menu"
            >

              {mobileMenu ? (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}

            </button>

          </div>

        </div>

        {/* MOBILE MENU */}

        {mobileMenu && (
          <div className="border-t border-neutral-200 bg-white px-6 py-5 md:hidden">

            <div className="flex flex-col gap-2">

              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  navigate("/dashboard");
                }}
                className="rounded-lg bg-neutral-100 px-4 py-3 text-left text-sm font-medium"
              >
                Explore
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  navigate("/my-articles");
                }}
                className="rounded-lg px-4 py-3 text-left text-sm font-medium hover:bg-neutral-100"
              >
                My Articles
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  navigate("/create-article");
                }}
                className="rounded-lg px-4 py-3 text-left text-sm font-medium hover:bg-neutral-100"
              >
                Write
              </button>

              {/* MOBILE SEARCH */}

              <div className="relative mt-3">

                <svg
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>

                <input
                  type="text"
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search articles..."
                  className="w-full rounded-lg border border-neutral-200 bg-white py-3 pl-9 pr-4 text-sm outline-none focus:border-black"
                />

              </div>

            </div>

          </div>
        )}

      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main>

        {/* HERO */}

        <section className="border-b border-neutral-200 bg-white px-6 py-20 lg:px-8 lg:py-28">

          <div className="mx-auto max-w-7xl">

            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

              <div className="lg:col-span-8">

                <p className="text-sm font-medium">
                  01 / EXPLORE
                </p>

                <h1 className="mt-5 text-5xl font-medium tracking-tighter sm:text-6xl lg:text-8xl">
                  Explore
                  <br />
                  <span className="text-neutral-400">
                    articles.
                  </span>
                </h1>

              </div>

              <div className="lg:col-span-4">

                <p className="text-base leading-7 text-neutral-500 lg:text-lg">
                  Discover perspectives, stories, and
                  expertise from independent writers,
                  creators, designers, developers,
                  entrepreneurs, and thinkers.
                </p>

              </div>

            </div>

          </div>

        </section>

        {/* ===================================================
            FILTER BAR
        =================================================== */}

        <section className="border-b border-neutral-200 bg-neutral-50 px-6 py-5 lg:px-8">

          <div className="mx-auto flex max-w-7xl flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

            {/* CATEGORIES */}

            <div className="flex flex-wrap gap-2">

              {categories.map((category) => {

                const isActive =
                  activeCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      setActiveCategory(category)
                    }
                    className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                      isActive
                        ? "border-black bg-black text-white"
                        : "border-neutral-300 bg-white text-black hover:border-black"
                    }`}
                  >
                    {category}
                  </button>
                );

              })}

            </div>

            {/* SORT */}

            <div className="flex items-center gap-3">

              <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                Sort
              </span>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-black"
              >

                <option value="LATEST">
                  Latest
                </option>

                <option value="POPULAR">
                  Popular
                </option>

              </select>

            </div>

          </div>

        </section>

        {/* ===================================================
            ARTICLES
        =================================================== */}

        <section className="bg-white px-6 py-20 lg:px-8">

          <div className="mx-auto max-w-7xl">

            {/* SECTION HEADING */}

            <div className="mb-10 flex items-end justify-between">

              <div>

                <p className="text-sm font-medium">
                  {activeCategory === "ALL"
                    ? "ALL ARTICLES"
                    : activeCategory}
                </p>

                <h2 className="mt-2 text-3xl font-medium tracking-tighter sm:text-4xl">
                  Latest stories.
                </h2>

              </div>

              {!loading && (
                <span className="hidden text-sm text-neutral-500 sm:block">
                  {filteredArticles.length} articles
                </span>
              )}

            </div>

            {/* ERROR */}

            {error && (
              <div className="mb-8 flex items-center justify-between border border-red-200 bg-red-50 px-5 py-4">

                <p className="text-sm text-red-700">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={fetchArticles}
                  className="bg-black px-4 py-2 text-xs font-medium text-white"
                >
                  Retry
                </button>

              </div>
            )}

            {/* LOADING */}

            {loading ? (

              <div className="flex flex-col items-center justify-center py-24">

                <div className="h-10 w-10 animate-spin rounded-full border-2 border-neutral-200 border-t-black" />

                <p className="mt-5 text-sm text-neutral-500">
                  Loading articles...
                </p>

              </div>

            ) : filteredArticles.length > 0 ? (

              /* ARTICLE GRID */

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

                {filteredArticles.map((article) => {

                  const imageUrl =
                    getImageUrl(article);

                  const authorName =
                    article.authorName ||
                    "Unknown Author";

                  const date =
                    formatDate(
                      article.createdAt ||
                      article.updatedAt
                    );

                  const readTime =
                    calculateReadTime(
                      article.content
                    );

                  return (

                    <article
                      key={article.id}
                      className="group overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >

                      {/* IMAGE */}

                      <div className="relative h-64 overflow-hidden bg-neutral-100">

                        {imageUrl ? (

                          <img
                            src={imageUrl}
                            alt={
                              article.title ||
                              "Article"
                            }
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            onError={(e) => {
                              e.currentTarget.style.display =
                                "none";
                            }}
                          />

                        ) : (

                          <div className="flex h-full w-full items-center justify-center bg-neutral-100">

                            <svg
                              className="h-12 w-12 text-neutral-300"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                            >

                              <rect
                                x="3"
                                y="3"
                                width="18"
                                height="18"
                                rx="2"
                              />

                              <circle
                                cx="8.5"
                                cy="8.5"
                                r="1.5"
                              />

                              <path d="m21 15-5-5L5 21" />

                            </svg>

                          </div>

                        )}

                        {/* CATEGORY */}

                        <div className="absolute left-4 top-4">

                          <span className="rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[10px] font-medium tracking-wider">

                            {String(
                              article.category ||
                              "GENERAL"
                            ).toUpperCase()}

                          </span>

                        </div>

                      </div>

                      {/* CONTENT */}

                      <div className="p-7">

                        <div className="flex min-h-[255px] flex-col">

                          {/* TITLE */}

                          <h3 className="text-2xl font-medium leading-tight tracking-tight transition group-hover:underline group-hover:underline-offset-4">

                            {article.title ||
                              "Untitled Article"}

                          </h3>

                          {/* DESCRIPTION */}

                          <p className="mt-4 line-clamp-3 text-sm leading-6 text-neutral-500">

                            {article.description ||
                              article.content ||
                              "No description available."}

                          </p>

                          {/* AUTHOR */}

                          <div className="mt-auto border-t border-neutral-200 pt-5">

                            <div className="flex items-center justify-between gap-3">

                              <div className="flex min-w-0 items-center gap-3">

                                {/* AVATAR */}

                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black text-xs font-medium text-white">

                                  {authorName
                                    .charAt(0)
                                    .toUpperCase()}

                                </div>

                                <div className="min-w-0">

                                  <p className="truncate text-sm font-medium">
                                    {authorName}
                                  </p>

                                  <p className="mt-0.5 text-xs text-neutral-500">
                                    {date}
                                  </p>

                                </div>

                              </div>

                              <span className="whitespace-nowrap text-xs text-neutral-500">
                                {readTime}
                              </span>

                            </div>

                          </div>

                          {/* READ BUTTON */}

                          <button
                            type="button"
                            onClick={() =>
                              handleReadArticle(
                                article
                              )
                            }
                            className="mt-6 flex w-fit items-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:translate-x-1 hover:opacity-80"
                          >
                            Read Article
                            <span>↗</span>
                          </button>

                        </div>

                      </div>

                    </article>

                  );
                })}

              </div>

            ) : (

              /* EMPTY STATE */

              <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-6 py-20 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-neutral-300 bg-white">

                  <svg
                    className="h-6 w-6 text-neutral-500"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >

                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                    />

                    <path d="m20 20-4-4" />

                  </svg>

                </div>

                <h3 className="mt-5 text-2xl font-medium tracking-tight">
                  No articles found.
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-500">
                  We couldn't find any articles
                  matching your current search
                  or category.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("ALL");
                  }}
                  className="mt-6 rounded-lg bg-black px-6 py-3 text-sm font-medium text-white transition hover:opacity-80"
                >
                  Clear Filters
                </button>

              </div>

            )}

          </div>

        </section>

      </main>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="border-t border-neutral-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-6 py-10 sm:flex-row sm:items-center lg:px-8">

          <div>

            <div className="text-xl font-medium tracking-tighter">
              ArticleHub.
            </div>

            <p className="mt-1 text-xs text-neutral-500">
              Ideas worth reading.
            </p>

          </div>

          <div className="flex flex-wrap gap-6">

            <button
              type="button"
              onClick={() => navigate("/about")}
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              About
            </button>

            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Contact
            </button>

            <button
              type="button"
              onClick={() => navigate("/privacy")}
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Privacy
            </button>

            <button
              type="button"
              onClick={() => navigate("/terms")}
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Terms
            </button>

          </div>

          <p className="text-sm text-neutral-500">
            © 2026 ArticleHub.
          </p>

        </div>

      </footer>

      {/* =====================================================
          ARTICLE READING MODAL
      ===================================================== */}

      {selectedArticle && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {

            // Close only when clicking the background
            if (e.target === e.currentTarget) {
              closeArticleModal();
            }

          }}
        >

          {/* =================================================
              MODAL
          ================================================= */}

          <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* =================================================
                CLOSE BUTTON
            ================================================= */}

            <button
              type="button"
              onClick={closeArticleModal}
              className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-black shadow-md transition hover:bg-black hover:text-white"
              aria-label="Close article"
            >

              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >

                <path d="M6 6l12 12" />

                <path d="M18 6 6 18" />

              </svg>

            </button>

            {/* =================================================
                MODAL SCROLL AREA
            ================================================= */}

            <div className="overflow-y-auto">

              {/* =================================================
                  IMAGE
              ================================================= */}

              <div className="relative h-64 w-full bg-neutral-100 sm:h-80">

                {getImageUrl(selectedArticle) ? (

                  <img
                    src={getImageUrl(selectedArticle)}
                    alt={
                      selectedArticle.title ||
                      "Article"
                    }
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display =
                        "none";
                    }}
                  />

                ) : (

                  <div className="flex h-full w-full items-center justify-center">

                    <svg
                      className="h-16 w-16 text-neutral-300"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >

                      <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        rx="2"
                      />

                      <circle
                        cx="8.5"
                        cy="8.5"
                        r="1.5"
                      />

                      <path d="m21 15-5-5L5 21" />

                    </svg>

                  </div>

                )}

                {/* CATEGORY */}

                <div className="absolute bottom-5 left-6">

                  <span className="rounded-full bg-white px-4 py-2 text-xs font-medium tracking-wider shadow-md">

                    {String(
                      selectedArticle.category ||
                      "GENERAL"
                    ).toUpperCase()}

                  </span>

                </div>

              </div>

              {/* =================================================
                  ARTICLE INFORMATION
              ================================================= */}

              <div className="px-6 py-8 sm:px-10 sm:py-10">

                {/* TITLE */}

                <h2 className="max-w-3xl text-3xl font-medium leading-tight tracking-tight sm:text-5xl">

                  {selectedArticle.title ||
                    "Untitled Article"}

                </h2>

                {/* DESCRIPTION */}

                {selectedArticle.description && (

                  <p className="mt-5 max-w-3xl text-base leading-7 text-neutral-500 sm:text-lg">

                    {selectedArticle.description}

                  </p>

                )}

                {/* =================================================
                    META
                ================================================= */}

                <div className="mt-8 border-y border-neutral-200 py-5">

                  <div className="flex flex-wrap items-center gap-x-8 gap-y-4">

                    {/* AUTHOR */}

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-medium text-white">

                        {(
                          selectedArticle.authorName ||
                          "U"
                        )
                          .charAt(0)
                          .toUpperCase()}

                      </div>

                      <div>

                        <p className="text-sm font-medium">
                          {selectedArticle.authorName ||
                            "Unknown Author"}
                        </p>

                        <p className="text-xs text-neutral-500">
                          Author
                        </p>

                      </div>

                    </div>

                    {/* DATE */}

                    <div>

                      <p className="text-xs uppercase tracking-wider text-neutral-400">
                        Published
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {formatDate(
                          selectedArticle.createdAt ||
                          selectedArticle.updatedAt
                        )}
                      </p>

                    </div>

                    {/* READ TIME */}

                    <div>

                      <p className="text-xs uppercase tracking-wider text-neutral-400">
                        Reading time
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {calculateReadTime(
                          selectedArticle.content
                        )}
                      </p>

                    </div>

                    {/* CATEGORY */}

                    <div>

                      <p className="text-xs uppercase tracking-wider text-neutral-400">
                        Category
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {String(
                          selectedArticle.category ||
                          "GENERAL"
                        ).toUpperCase()}
                      </p>

                    </div>

                  </div>

                </div>

                {/* =================================================
                    CONTENT
                ================================================= */}

                <div className="mt-8">

                  <div className="whitespace-pre-wrap text-base leading-8 text-neutral-800 sm:text-lg">

                    {selectedArticle.content ||
                      "No article content available."}

                  </div>

                </div>

                {/* =================================================
                    UPDATED
                ================================================= */}

                {selectedArticle.updatedAt && (

                  <div className="mt-10 border-t border-neutral-200 pt-5">

                    <p className="text-xs text-neutral-400">

                      Last updated{" "}

                      {formatDate(
                        selectedArticle.updatedAt
                      )}

                    </p>

                  </div>

                )}

                {/* =================================================
                    CLOSE BUTTON
                ================================================= */}

                <div className="mt-8 flex justify-end">

                  <button
                    type="button"
                    onClick={closeArticleModal}
                    className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white transition hover:opacity-80"
                  >
                    Close Article
                  </button>

                </div>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}