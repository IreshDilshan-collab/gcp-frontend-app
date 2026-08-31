import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const ARTICLE_API = "/api/articles";
const MEDIA_API = "/api/media";

const tabs = ["All", "Published", "Drafts"];

export default function MyArticles() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  // Selected article for View modal
  const [selectedArticle, setSelectedArticle] = useState(null);

  // =========================================================
  // GET USER DETAILS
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

  // =========================================================
  // COMMON HEADERS
  // =========================================================

  const getHeaders = () => {
    const headers = {
      Accept: "application/json",
    };

    const userId = getUserId();
    const userName = getUserName();

    if (userId) {
      headers["X-User-Id"] = userId;
    }

    if (userName) {
      headers["X-User-Name"] = userName;
    }

    return headers;
  };

  // =========================================================
  // FETCH ARTICLES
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

      setArticles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch articles error:", err);

      setError(err.message || "Unable to load articles.");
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
  // ESC KEY - CLOSE MODAL
  // =========================================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedArticle(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (dateValue, status) => {
    if (!dateValue) {
      return "N/A";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "N/A";
    }

    if (status === "DRAFT") {
      return `Last edited ${date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })}`;
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  // =========================================================
  // FULL DATE FORMAT FOR MODAL
  // =========================================================

  const formatFullDate = (dateValue) => {
    if (!dateValue) {
      return "N/A";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "N/A";
    }

    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =========================================================
  // STATUS
  // =========================================================

  const getDisplayStatus = (status) => {
    if (!status) {
      return "Draft";
    }

    return status.toUpperCase() === "PUBLISHED"
      ? "Published"
      : "Draft";
  };

  // =========================================================
  // FILTER ARTICLES
  // =========================================================

  const filteredArticles = useMemo(() => {
    let result = [...articles];

    if (activeTab === "Published") {
      result = result.filter(
        (article) =>
          String(article.status).toUpperCase() === "PUBLISHED"
      );
    }

    if (activeTab === "Drafts") {
      result = result.filter(
        (article) =>
          String(article.status).toUpperCase() === "DRAFT"
      );
    }

    const searchValue = search.toLowerCase().trim();

    if (searchValue) {
      result = result.filter((article) => {
        const title = String(article.title || "").toLowerCase();

        const category = String(
          article.category || ""
        ).toLowerCase();

        const authorName = String(
          article.authorName || ""
        ).toLowerCase();

        return (
          title.includes(searchValue) ||
          category.includes(searchValue) ||
          authorName.includes(searchValue)
        );
      });
    }

    return result;
  }, [articles, activeTab, search]);

  // =========================================================
  // STATS
  // =========================================================

  const totalArticles = articles.length;

  const publishedCount = articles.filter(
    (article) =>
      String(article.status).toUpperCase() === "PUBLISHED"
  ).length;

  const draftCount = articles.filter(
    (article) =>
      String(article.status).toUpperCase() === "DRAFT"
  ).length;

  // =========================================================
  // DELETE ARTICLE
  // =========================================================

  const handleDelete = async (article) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${article.title}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(article.id);
      setError("");

      const response = await fetch(
        `${ARTICLE_API}/${encodeURIComponent(article.id)}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Article not found.");
        }

        throw new Error(
          `Failed to delete article. Status: ${response.status}`
        );
      }

      setArticles((previousArticles) =>
        previousArticles.filter(
          (item) => item.id !== article.id
        )
      );

      // If deleted article is currently open in modal
      if (selectedArticle?.id === article.id) {
        setSelectedArticle(null);
      }
    } catch (err) {
      console.error("Delete article error:", err);

      setError(
        err.message || "Unable to delete the article."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =========================================================
  // IMAGE URL
  // =========================================================

  const getImageUrl = (article) => {
    const image =
      article.imageUrl ||
      article.image ||
      article.coverImage ||
      article.mediaUrl;

    if (!image) {
      return null;
    }

    // Already complete URL
    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    /*
     * If your backend returns only a filename,
     * you need a GET endpoint in media-service.
     *
     * For now return image directly.
     */
    return image;
  };

  // =========================================================
  // OPEN VIEW MODAL
  // =========================================================

  const handleViewArticle = (article) => {
    setSelectedArticle(article);
  };

  // =========================================================
  // CLOSE VIEW MODAL
  // =========================================================

  const closeArticleModal = () => {
    setSelectedArticle(null);
  };

  return (
    <div className="min-h-screen bg-white text-black">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white">

        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">

          {/* Logo */}

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-2xl font-medium tracking-tighter text-black"
          >
            ArticleHub
          </button>

          {/* Desktop Navigation */}

          <nav className="hidden items-center gap-8 md:flex">

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="text-sm font-medium text-neutral-500 transition hover:text-black"
            >
              Explore
            </button>

            <button
              type="button"
              onClick={() => navigate("/my-articles")}
              className="text-sm font-medium text-black"
            >
              My Articles
            </button>

            <button
              type="button"
              onClick={() => navigate("/create-article")}
              className="text-sm font-medium text-neutral-500 transition hover:text-black"
            >
              Write
            </button>

          </nav>

          {/* Right Actions */}

          <div className="flex items-center gap-3">

            {/* Desktop Search */}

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

            {/* Mobile Menu */}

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

        {/* Mobile Navigation */}

        {mobileMenu && (
          <div className="border-t border-neutral-200 bg-white px-6 py-5 md:hidden">

            <div className="flex flex-col gap-2">

              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  navigate("/dashboard");
                }}
                className="rounded-lg px-4 py-3 text-left text-sm font-medium hover:bg-neutral-100"
              >
                Explore
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  navigate("/my-articles");
                }}
                className="rounded-lg bg-neutral-100 px-4 py-3 text-left text-sm font-medium"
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

              {/* Mobile Search */}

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

      <main className="mx-auto w-full max-w-7xl px-6 py-12 lg:px-8 lg:py-16">

        {/* Page Header */}

        <header className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">

          <div>

            <p className="text-sm font-medium uppercase tracking-wider">
              02 / CREATOR
            </p>

            <h1 className="mt-4 text-5xl font-medium tracking-tighter sm:text-6xl lg:text-7xl">
              My Articles
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-neutral-500">
              Overview of your editorial content.
            </p>

          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/create-article")
            }
            className="flex w-fit items-center gap-2 bg-black px-6 py-3 text-sm font-medium text-white transition hover:opacity-80"
          >
            <span className="text-lg leading-none">
              +
            </span>

            New Article
          </button>

        </header>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="mb-8 flex items-center justify-between gap-4 border border-red-200 bg-red-50 px-5 py-4">

            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchArticles}
              className="shrink-0 bg-black px-4 py-2 text-xs font-medium text-white"
            >
              Retry
            </button>

          </div>
        )}

        {/* =====================================================
            STATS
        ===================================================== */}

        <section className="mb-12 grid grid-cols-1 gap-3 sm:grid-cols-3">

          {/* Total */}

          <div className="flex min-h-[140px] flex-col justify-between border border-neutral-200 bg-white p-6">

            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Total Articles
            </span>

            <span className="text-4xl font-medium tracking-tight">
              {loading ? "—" : totalArticles}
            </span>

          </div>

          {/* Published */}

          <div className="flex min-h-[140px] flex-col justify-between border border-neutral-200 bg-white p-6">

            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Published
            </span>

            <span className="text-4xl font-medium tracking-tight">
              {loading ? "—" : publishedCount}
            </span>

          </div>

          {/* Drafts */}

          <div className="flex min-h-[140px] flex-col justify-between border border-neutral-200 bg-white p-6">

            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Drafts
            </span>

            <span className="text-4xl font-medium tracking-tight">
              {loading ? "—" : draftCount}
            </span>

          </div>

        </section>

        {/* =====================================================
            ARTICLES
        ===================================================== */}

        <section className="overflow-hidden border border-neutral-200 bg-white">

          {/* Tabs */}

          <div className="flex border-b border-neutral-200">

            {tabs.map((tab) => {

              const active = activeTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() =>
                    setActiveTab(tab)
                  }
                  className={`border-b-2 px-6 py-4 text-xs font-semibold uppercase tracking-wider transition ${
                    active
                      ? "border-black text-black"
                      : "border-transparent text-neutral-500 hover:text-black"
                  }`}
                >
                  {tab}
                </button>
              );

            })}

          </div>

          {/* Table Header */}

          <div className="hidden grid-cols-12 gap-4 border-b border-neutral-200 bg-neutral-50 px-6 py-4 md:grid">

            <div className="col-span-7 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Article
            </div>

            <div className="col-span-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Status
            </div>

            <div className="col-span-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Date
            </div>

            <div className="col-span-1 text-right text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Actions
            </div>

          </div>

          {/* Loading */}

          {loading ? (

            <div className="px-6 py-20 text-center">

              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-black" />

              <p className="mt-5 text-sm text-neutral-500">
                Loading your articles...
              </p>

            </div>

          ) : filteredArticles.length > 0 ? (

            <div>

              {filteredArticles.map(
                (article, index) => {

                  const imageUrl =
                    getImageUrl(article);

                  const displayStatus =
                    getDisplayStatus(
                      article.status
                    );

                  return (

                    <div
                      key={article.id}
                      className={`grid grid-cols-1 items-center gap-5 px-6 py-5 transition hover:bg-neutral-50 md:grid-cols-12 md:gap-4 ${
                        index !==
                        filteredArticles.length - 1
                          ? "border-b border-neutral-200"
                          : ""
                      }`}
                    >

                      {/* Article */}

                      <div className="col-span-1 flex items-center gap-4 md:col-span-7">

                        {imageUrl ? (

                          <img
                            src={imageUrl}
                            alt={
                              article.title ||
                              "Article"
                            }
                            className="h-16 w-16 shrink-0 object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display =
                                "none";
                            }}
                          />

                        ) : (

                          <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-neutral-100">

                            <svg
                              className="h-6 w-6 text-neutral-400"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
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

                        <div className="min-w-0">

                          <h3 className="text-lg font-medium leading-tight tracking-tight md:text-xl">
                            {article.title ||
                              "Untitled Article"}
                          </h3>

                          {article.category && (
                            <p className="mt-1 text-xs uppercase tracking-wider text-neutral-400">
                              {article.category}
                            </p>
                          )}

                        </div>

                      </div>

                      {/* Status */}

                      <div className="col-span-1 md:col-span-2">

                        <span
                          className={`inline-block border px-2 py-1 text-xs font-semibold uppercase tracking-wide ${
                            displayStatus ===
                            "Published"
                              ? "border-neutral-300 bg-neutral-100 text-black"
                              : "border-neutral-300 bg-white text-neutral-500"
                          }`}
                        >
                          {displayStatus}
                        </span>

                      </div>

                      {/* Date */}

                      <div className="col-span-1 text-sm text-neutral-500 md:col-span-2">

                        <span className="mr-2 text-xs font-semibold uppercase text-neutral-400 md:hidden">
                          Date:
                        </span>

                        {formatDate(
                          article.updatedAt ||
                            article.createdAt,
                          String(
                            article.status
                          ).toUpperCase()
                        )}

                      </div>

                      {/* Actions */}

                      <div className="col-span-1 flex justify-start gap-2 md:col-span-1 md:justify-end">

                        {/* EDIT */}

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/edit-article/${article.id}`
                            )
                          }
                          className="p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-black"
                          title="Edit"
                        >

                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M12 20h9" />

                            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>

                        </button>

                        {/* =================================================
                            VIEW
                        ================================================= */}

                        <button
                          type="button"
                          onClick={() =>
                            handleViewArticle(
                              article
                            )
                          }
                          className="p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-black"
                          title="View Article"
                        >

                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />

                            <circle
                              cx="12"
                              cy="12"
                              r="3"
                            />
                          </svg>

                        </button>

                        {/* DELETE */}

                        <button
                          type="button"
                          disabled={
                            deletingId ===
                            article.id
                          }
                          onClick={() =>
                            handleDelete(article)
                          }
                          className="p-2 text-neutral-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                          title="Delete"
                        >

                          {deletingId ===
                          article.id ? (

                            <svg
                              className="h-4 w-4 animate-spin"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <circle
                                cx="12"
                                cy="12"
                                r="9"
                              />
                            </svg>

                          ) : (

                            <svg
                              className="h-4 w-4"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M3 6h18" />

                              <path d="M8 6V4h8v2" />

                              <path d="M19 6l-1 15H6L5 6" />

                              <path d="M10 11v6M14 11v6" />
                            </svg>

                          )}

                        </button>

                      </div>

                    </div>

                  );

                }
              )}

            </div>

          ) : (

            /* EMPTY STATE */

            <div className="px-6 py-20 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center border border-neutral-200 bg-neutral-50">

                <svg
                  className="h-6 w-6 text-neutral-400"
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
                or filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveTab("All");
                }}
                className="mt-6 bg-black px-6 py-3 text-sm font-medium text-white transition hover:opacity-80"
              >
                Clear Filters
              </button>

            </div>

          )}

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
              onClick={() =>
                navigate("/contact")
              }
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Contact
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/privacy")
              }
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Privacy
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/terms")
              }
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
          ARTICLE VIEW MODAL
      ===================================================== */}

      {selectedArticle && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {

            if (
              event.target === event.currentTarget
            ) {
              closeArticleModal();
            }

          }}
        >

          {/* =================================================
              MODAL
          ================================================= */}

          <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden bg-white shadow-2xl">

            {/* =================================================
                MODAL HEADER
            ================================================= */}

            <div className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-6 py-5 sm:px-8">

              <div>

                <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                  Article Preview
                </p>

                <h2 className="mt-1 text-xl font-medium tracking-tight sm:text-2xl">
                  Article Details
                </h2>

              </div>

              {/* Close */}

              <button
                type="button"
                onClick={closeArticleModal}
                className="flex h-10 w-10 items-center justify-center border border-neutral-200 text-neutral-500 transition hover:bg-black hover:text-white"
                title="Close"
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

            </div>

            {/* =================================================
                MODAL CONTENT
            ================================================= */}

            <div className="overflow-y-auto">

              {/* Cover Image */}

              {getImageUrl(selectedArticle) && (

                <div className="border-b border-neutral-200 bg-neutral-100">

                  <img
                    src={getImageUrl(
                      selectedArticle
                    )}
                    alt={
                      selectedArticle.title ||
                      "Article"
                    }
                    className="max-h-[380px] w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display =
                        "none";
                    }}
                  />

                </div>

              )}

              <div className="px-6 py-8 sm:px-8">

                {/* =================================================
                    STATUS + CATEGORY
                ================================================= */}

                <div className="mb-5 flex flex-wrap items-center gap-3">

                  <span
                    className={`border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${
                      String(
                        selectedArticle.status
                      ).toUpperCase() ===
                      "PUBLISHED"
                        ? "border-neutral-300 bg-neutral-100 text-black"
                        : "border-neutral-300 bg-white text-neutral-500"
                    }`}
                  >
                    {getDisplayStatus(
                      selectedArticle.status
                    )}
                  </span>

                  {selectedArticle.category && (
                    <span className="border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      {selectedArticle.category}
                    </span>
                  )}

                </div>

                {/* =================================================
                    TITLE
                ================================================= */}

                <h1 className="max-w-3xl text-3xl font-medium leading-tight tracking-tighter sm:text-4xl lg:text-5xl">
                  {selectedArticle.title ||
                    "Untitled Article"}
                </h1>

                {/* =================================================
                    AUTHOR
                ================================================= */}

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-neutral-200 pb-6">

                  <div>

                    <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                      Author
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {selectedArticle.authorName ||
                        "Unknown Author"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                      Published
                    </p>

                    <p className="mt-1 text-sm text-neutral-600">
                      {formatFullDate(
                        selectedArticle.createdAt
                      )}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                      Updated
                    </p>

                    <p className="mt-1 text-sm text-neutral-600">
                      {formatFullDate(
                        selectedArticle.updatedAt
                      )}
                    </p>

                  </div>

                </div>

                {/* =================================================
                    ARTICLE INFORMATION
                ================================================= */}

                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">

                  {/* Article ID */}

                  <div className="border border-neutral-200 bg-neutral-50 p-4">

                    <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                      Article ID
                    </p>

                    <p className="mt-2 break-all text-sm text-neutral-700">
                      {selectedArticle.id ||
                        "N/A"}
                    </p>

                  </div>

                  {/* Author ID */}

                  <div className="border border-neutral-200 bg-neutral-50 p-4">

                    <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                      Author ID
                    </p>

                    <p className="mt-2 break-all text-sm text-neutral-700">
                      {selectedArticle.authorId ||
                        "N/A"}
                    </p>

                  </div>

                </div>

                {/* =================================================
                    ARTICLE CONTENT
                ================================================= */}

                <div className="mt-10">

                  <div className="mb-4 flex items-center justify-between">

                    <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                      Article Content
                    </h3>

                  </div>

                  <div className="border border-neutral-200 bg-white p-5 sm:p-7">

                    {selectedArticle.content ? (

                      <div className="whitespace-pre-wrap text-base leading-8 text-neutral-700">
                        {selectedArticle.content}
                      </div>

                    ) : (

                      <p className="text-sm italic text-neutral-400">
                        No content available.
                      </p>

                    )}

                  </div>

                </div>

              </div>

            </div>

            {/* =================================================
                MODAL FOOTER
            ================================================= */}

            <div className="flex shrink-0 flex-col justify-between gap-3 border-t border-neutral-200 bg-neutral-50 px-6 py-4 sm:flex-row sm:items-center sm:px-8">

              <p className="text-xs text-neutral-400">
                Press ESC or click outside to close.
              </p>

              <div className="flex gap-2">

                <button
                  type="button"
                  onClick={closeArticleModal}
                  className="border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium transition hover:bg-neutral-100"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeArticleModal();

                    navigate(
                      `/edit-article/${selectedArticle.id}`
                    );
                  }}
                  className="bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-80"
                >
                  Edit Article
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}