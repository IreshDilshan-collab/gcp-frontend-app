import React from "react";

export default function Navbar({ onLogin, onRegister }) {
  return (
    <div className="sticky top-0 z-50 bg-white">

      <nav className="mx-auto flex max-w-7xl items-center justify-between border-b border-neutral-200 px-6 py-5 lg:px-8">

        {/* Logo */}

        <a
          href="#home"
          className="text-2xl font-medium tracking-tighter"
        >
          ArticleHub
        </a>


        {/* Main Navigation */}

        <div className="hidden items-center gap-8 md:flex">

          <a
            href="#home"
            className="transition-opacity hover:opacity-50"
          >
            Home
          </a>

          <a
            href="#explore"
            className="transition-opacity hover:opacity-50"
          >
            Explore
          </a>

          <a
            href="#write"
            className="transition-opacity hover:opacity-50"
          >
            Write
          </a>

          <a
            href="#about"
            className="transition-opacity hover:opacity-50"
          >
            About Us
          </a>

          <a
            href="#contact"
            className="transition-opacity hover:opacity-50"
          >
            Contact Us
          </a>

        </div>


        {/* Auth */}

        <div className="flex items-center gap-3">

          {/* Sign In */}

          <button
            type="button"
            onClick={onLogin}
            className="
              cursor-pointer
              rounded
              border
              border-black
              bg-white
              px-5
              py-2.5
              text-sm
              font-medium
              text-black
              transition-all
            "
          >
            Sign In
          </button>


          {/* Get Started */}

          <button
            type="button"
            onClick={onRegister}
            className="
              cursor-pointer
              rounded
              bg-black
              px-5
              py-2.5
              text-sm
              font-medium
              text-white
              transition-opacity
              hover:opacity-80
            "
          >
            Get Started
          </button>

        </div>

      </nav>

    </div>
  );
}