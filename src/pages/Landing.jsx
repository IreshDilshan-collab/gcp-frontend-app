import React, { useState } from "react";
import Navbar from "../components/Navbar";
import AuthModal from "../components/AuthModal";

export default function Landing() {

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  // Open Login modal
  const openLogin = () => {
    setAuthMode("login");
    setIsAuthOpen(true);
  };

  // Open Register modal
  const openRegister = () => {
    setAuthMode("register");
    setIsAuthOpen(true);
  };

  // Close modal
  const closeAuth = () => {
    setIsAuthOpen(false);
  };

  return (
    <div className="gabarito-font min-h-screen bg-white text-black">

      {/* ================= NAVBAR ================= */}

      <Navbar
        onLogin={openLogin}
        onRegister={openRegister}
      />


      {/* ================= HOME / HERO ================= */}

      <section
        id="home"
        className="scroll-mt-24"
      >
        <div className="flex min-h-[750px] flex-col items-center justify-center px-6 text-center">

          <span className="mb-6 rounded-full border border-black px-4 py-2 text-xs font-medium">
            ARTICLEHUB
          </span>

          <h1 className="max-w-5xl text-6xl font-medium tracking-tighter sm:text-7xl lg:text-8xl">
            Ideas worth reading.
          </h1>

          <p className="mt-6 max-w-2xl text-center text-lg font-normal leading-8 text-neutral-500">
            Discover perspectives, stories, and expertise from writers on any
            topic.
            <br />
            Publish your own high-quality articles to a growing audience.
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">

            <button
              onClick={openRegister}
              className="cursor-pointer rounded bg-black px-10 py-3 font-medium text-white transition-opacity hover:opacity-80"
            >
              Get Started
            </button>

            <a
              href="#explore"
              className="rounded border border-black bg-white px-10 py-3 font-medium text-black transition-all hover:cursor-pointer"
            >
              Explore More
            </a>

          </div>

        </div>
      </section>


      {/* ================= EXPLORE ================= */}

      <section
        id="explore"
        className="scroll-mt-24 border-t border-neutral-200 bg-neutral-50 px-6 py-24 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">

            <div>

              <p className="text-sm font-medium">
                01 / EXPLORE
              </p>

              <h2 className="mt-3 text-5xl font-medium tracking-tighter">
                Explore stories.
              </h2>

            </div>

            <p className="max-w-md text-neutral-500">
              Discover articles written by creators, developers, designers,
              entrepreneurs, and thinkers from around the world.
            </p>

          </div>


          {/* ================= ARTICLE GRID ================= */}

          <div className="grid gap-6 md:grid-cols-3">

            {/* Article 1 */}

            <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1">

              <div className="h-60 overflow-hidden">

                <img
                  src="https://amjadshahrour.com/content/images/size/w1200/2024/09/AI-evolution.png"
                  alt="The Future of Technology"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />

              </div>

              <div className="p-7">

                <span className="text-xs font-medium">
                  TECHNOLOGY
                </span>

                <h3 className="mt-4 text-2xl font-medium tracking-tight">
                  The Future of Technology
                </h3>

                <p className="mt-4 text-sm leading-6 text-neutral-500">
                  Explore how modern technology is changing the way we work,
                  communicate, and build products.
                </p>

                <button className="mt-6 cursor-pointer rounded bg-black px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80">
                  Read Article ↗
                </button>

              </div>

            </article>


            {/* Article 2 */}

            <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1">

              <div className="h-60 overflow-hidden">

                <img
                  src="https://golfstrz.com/cdn/shop/collections/0_1_7.webp?v=1711424461"
                  alt="Designing Better Experiences"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />

              </div>

              <div className="p-7">

                <span className="text-xs font-medium">
                  DESIGN
                </span>

                <h3 className="mt-4 text-2xl font-medium tracking-tight">
                  Designing Better Experiences
                </h3>

                <p className="mt-4 text-sm leading-6 text-neutral-500">
                  Learn how thoughtful design and simplicity can create better
                  digital experiences.
                </p>

                <button className="mt-6 cursor-pointer rounded bg-black px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80">
                  Read Article ↗
                </button>

              </div>

            </article>


            {/* Article 3 */}

            <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1">

              <div className="h-60 overflow-hidden">

                <img
                  src="https://substackcdn.com/image/fetch/%24s_%21KySG%21%2Cf_auto%2Cq_auto%3Agood%2Cfl_progressive%3Asteep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fc946dc5d-a04e-4a0b-a587-82a6d07a6b33_1936x1549.jpeg"
                  alt="Building Something Meaningful"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />

              </div>

              <div className="p-7">

                <span className="text-xs font-medium">
                  BUSINESS
                </span>

                <h3 className="mt-4 text-2xl font-medium tracking-tight">
                  Building Something Meaningful
                </h3>

                <p className="mt-4 text-sm leading-6 text-neutral-500">
                  Stories and lessons from people building companies,
                  communities, and meaningful products.
                </p>

                <button className="mt-6 cursor-pointer rounded bg-black px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80">
                  Read Article ↗
                </button>

              </div>

            </article>

          </div>

        </div>

      </section>


      {/* ================= WRITE ================= */}

      <section
        id="write"
        className="scroll-mt-24 border-t border-neutral-200 bg-white px-6 py-28 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="grid overflow-hidden rounded-2xl border border-neutral-200 lg:grid-cols-2">

            <div className="flex flex-col justify-center p-10 sm:p-14 lg:p-20">

              <p className="text-sm font-medium">
                02 / FOR WRITERS
              </p>

              <h2 className="mt-6 text-5xl font-medium leading-tight tracking-tighter lg:text-6xl">
                Your ideas deserve a place to live.
              </h2>

              <p className="mt-6 max-w-xl leading-7 text-neutral-500">
                Share your knowledge, experiences, and perspectives with a
                growing community of readers.
              </p>

              <button
                onClick={openRegister}
                className="mt-8 w-fit cursor-pointer rounded bg-black px-8 py-3 font-medium text-white transition-all duration-300 hover:translate-x-1 hover:opacity-80"
              >
                Start Writing ↗
              </button>

            </div>


            <div className="group relative min-h-[400px] cursor-pointer overflow-hidden bg-black">

              <img
                src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85"
                alt="Writer working on an article"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-black/40 transition-all duration-300 group-hover:bg-black/20" />

              <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white sm:p-14 lg:p-16">

                <span className="text-8xl font-medium tracking-tighter text-white">
                  24
                </span>

                <div>

                  <p className="text-sm font-medium text-white">
                    NEW ARTICLES
                  </p>

                  <p className="mt-3 max-w-sm leading-7 text-white">
                    Published by independent creators this month.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ================= ABOUT ================= */}

      <section
        id="about"
        className="scroll-mt-24 border-t border-neutral-200 bg-neutral-50 px-6 py-28 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="grid gap-12 lg:grid-cols-12">

            <div className="lg:col-span-7">

              <p className="text-sm font-medium">
                03 / ABOUT US
              </p>

              <h2 className="mt-6 text-5xl font-medium tracking-tighter lg:text-7xl">
                Less noise.
                <br />
                More ideas.
              </h2>

            </div>

            <div className="flex items-center lg:col-span-5">

              <div>

                <p className="text-lg leading-8 text-neutral-500">
                  ArticleHub is a modern publishing platform built for people
                  who have something meaningful to say.
                </p>

                <p className="mt-6 leading-7 text-neutral-500">
                  Whether you're a developer sharing technical knowledge, a
                  designer discussing creativity, or simply someone with a
                  unique perspective, ArticleHub gives your ideas a place to
                  reach readers.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ================= CONTACT ================= */}

      <section
        id="contact"
        className="scroll-mt-24 border-t border-neutral-200 bg-white px-6 py-28 lg:px-8"
      >

        <div className="mx-auto max-w-4xl text-center">

          <p className="text-sm font-medium">
            04 / CONTACT US
          </p>

          <h2 className="mt-5 text-5xl font-medium tracking-tighter sm:text-6xl">
            Let's talk.
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-7 text-neutral-500">
            Have a question, suggestion, or idea? We'd love to hear from you.
          </p>

          <form className="mx-auto mt-10 max-w-2xl text-left">

            <div className="grid gap-5 sm:grid-cols-2">

              <input
                type="text"
                placeholder="Your Name"
                className="rounded-lg border border-neutral-300 px-5 py-4 outline-none transition-colors placeholder:text-neutral-400 focus:border-black"
              />

              <input
                type="email"
                placeholder="Your Email"
                className="rounded-lg border border-neutral-300 px-5 py-4 outline-none transition-colors placeholder:text-neutral-400 focus:border-black"
              />

            </div>

            <input
              type="text"
              placeholder="Subject"
              className="mt-5 w-full rounded-lg border border-neutral-300 px-5 py-4 outline-none transition-colors placeholder:text-neutral-400 focus:border-black"
            />

            <textarea
              rows="6"
              placeholder="Your Message"
              className="mt-5 w-full resize-none rounded-lg border border-neutral-300 px-5 py-4 outline-none transition-colors placeholder:text-neutral-400 focus:border-black"
            />

            <button
              type="submit"
              className="mt-5 cursor-pointer rounded-lg bg-black px-8 py-4 font-medium text-white transition-opacity hover:opacity-80"
            >
              Send Message ↗
            </button>

          </form>

        </div>

      </section>


      {/* ================= FOOTER ================= */}

      <footer className="border-t border-neutral-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-6 py-8 sm:flex-row lg:px-8">

          <div className="text-xl font-medium tracking-tighter">
            ArticleHub.
          </div>

          <p className="text-sm text-neutral-500">
            © 2026 ArticleHub. All rights reserved.
          </p>

        </div>

      </footer>


      {/* ================= AUTH MODAL ================= */}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={closeAuth}
        mode={authMode}
        setMode={setAuthMode}
      />

    </div>
  );
}