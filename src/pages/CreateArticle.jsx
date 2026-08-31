// import React, { useMemo, useState } from "react";
// import {
//   Image as ImageIcon,
//   Upload,
//   X,
//   Eye,
//   Send,
//   ChevronDown,
//   Bold,
//   Italic,
//   Underline,
//   Link,
//   List,
//   ListOrdered,
//   Quote,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";

// export default function CreateArticle() {
//   const navigate = useNavigate();

//   // =========================================================
//   // API
//   // =========================================================

//   const API_URL = "http://localhost:8082/api/articles";

//   // =========================================================
//   // STATES
//   // =========================================================

//   const [title, setTitle] = useState("");

//   const [description, setDescription] = useState("");

//   const [content, setContent] = useState("");

//   const [category, setCategory] = useState("TECHNOLOGY");

//   const [image, setImage] = useState(null);

//   const [preview, setPreview] = useState(false);

//   const [loading, setLoading] = useState(false);

//   const [error, setError] = useState("");

//   const [success, setSuccess] = useState("");

//   // =========================================================
//   // IMAGE UPLOAD
//   // =========================================================

//   const handleImageUpload = (e) => {
//     const file = e.target.files?.[0];

//     if (!file) {
//       return;
//     }

//     // Maximum 8MB
//     if (file.size > 8 * 1024 * 1024) {
//       setError("Image size must be less than 8MB.");

//       return;
//     }

//     setError("");

//     const imageUrl = URL.createObjectURL(file);

//     setImage(imageUrl);
//   };

//   // =========================================================
//   // REMOVE IMAGE
//   // =========================================================

//   const removeImage = () => {
//     if (image) {
//       URL.revokeObjectURL(image);
//     }

//     setImage(null);
//   };

//   // =========================================================
//   // WORD COUNT
//   // =========================================================

//   const wordCount = useMemo(() => {
//     if (!content.trim()) {
//       return 0;
//     }

//     return content.trim().split(/\s+/).length;
//   }, [content]);

//   // =========================================================
//   // READ TIME
//   // =========================================================

//   const readTime = useMemo(() => {
//     if (wordCount === 0) {
//       return 1;
//     }

//     return Math.max(1, Math.ceil(wordCount / 200));
//   }, [wordCount]);

//   // =========================================================
//   // CREATE ARTICLE
//   // =========================================================

//   const handleCreateArticle = async () => {
//     setError("");
//     setSuccess("");

//     // =======================================================
//     // VALIDATION
//     // =======================================================

//     if (!title.trim()) {
//       setError("Please enter an article title.");
//       return;
//     }

//     if (!description.trim()) {
//       setError("Please enter an article description.");
//       return;
//     }

//     if (!content.trim()) {
//       setError("Please write some article content.");
//       return;
//     }

//     if (!category) {
//       setError("Please select a category.");
//       return;
//     }

//     // =======================================================
//     // GET LOGIN INFORMATION
//     // =======================================================

//     const token = localStorage.getItem("token");

//     const userId = localStorage.getItem("userId");

//     const userName = localStorage.getItem("userName");

//     const userEmail = localStorage.getItem("userEmail");

//     // =======================================================
//     // DEBUG
//     // =======================================================

//     console.log("=================================");
//     console.log("CREATE ARTICLE USER DATA");
//     console.log("Token:", token);
//     console.log("User ID:", userId);
//     console.log("User Name:", userName);
//     console.log("User Email:", userEmail);
//     console.log("=================================");

//     // =======================================================
//     // CHECK AUTHENTICATION
//     // =======================================================

//     if (!token) {
//       setError("You are not logged in. Please sign in first.");
//       return;
//     }

//     if (!userId) {
//       setError("User ID is missing. Please logout and login again.");
//       return;
//     }

//     if (!userEmail) {
//       setError("User email is missing. Please logout and login again.");
//       return;
//     }

//     try {
//       setLoading(true);

//       // =====================================================
//       // API URL
//       // =====================================================

//       const url = `${API_URL}?category=${encodeURIComponent(category)}`;

//       // =====================================================
//       // REQUEST
//       // =====================================================

//       const response = await fetch(url, {
//         method: "POST",

//         headers: {
//           "Content-Type": "application/json",

//           // JWT
//           Authorization: `Bearer ${token}`,

//           // USER INFORMATION
//           "X-User-Id": userId,

//           "X-User-Name": userEmail || "",

//           "X-User-Email": userEmail,
//         },

//         body: JSON.stringify({
//           title: title.trim(),

//           description: description.trim(),

//           content: content.trim(),
//         }),
//       });

//       // =====================================================
//       // RESPONSE
//       // =====================================================

//       let data = {};

//       try {
//         data = await response.json();
//       } catch {
//         data = {};
//       }

//       console.log("Create article response:", data);

//       // =====================================================
//       // ERROR
//       // =====================================================

//       if (!response.ok) {
//         const errorMessage =
//           data?.message || data?.error || "Failed to create article.";

//         throw new Error(errorMessage);
//       }

//       // =====================================================
//       // SUCCESS
//       // =====================================================

//       console.log("Article created successfully:", data);

//       setSuccess("Article published successfully!");

//       // =====================================================
//       // CLEAR FORM
//       // =====================================================

//       setTitle("");
//       setDescription("");
//       setContent("");
//       setCategory("TECHNOLOGY");

//       removeImage();

//       // =====================================================
//       // NAVIGATE
//       // =====================================================

//       setTimeout(() => {
//         navigate("/dashboard");
//       }, 1500);
//     } catch (error) {
//       console.error("Create article error:", error);

//       setError(
//         error.message || "Something went wrong while creating the article.",
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // =========================================================
//   // RETURN
//   // =========================================================

//   return (
//     <div className="min-h-screen bg-white text-black [font-family:'Gabarito',sans-serif]">
//       {/* =====================================================
//           NAVBAR
//       ===================================================== */}

//       <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white">
//         <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
//           <div>
//             <button
//               onClick={() => navigate("/dashboard")}
//               className="text-2xl font-medium tracking-tighter text-black hover:cursor-pointer"
//             >
//               ArticleHub
//             </button>
//           </div>

//           <div className="flex items-center gap-3">
//             <button
//               onClick={handleCreateArticle}
//               disabled={loading}
//               className="
//                 flex
//                 items-center
//                 gap-2
//                 rounded-lg
//                 bg-black
//                 px-5
//                 py-2.5
//                 text-sm
//                 font-medium
//                 text-white
//                 transition
//                 hover:opacity-80
//                 disabled:cursor-not-allowed
//                 disabled:opacity-50
//               "
//             >
//               <Send className="h-4 w-4" />

//               {loading ? "Publishing..." : "Publish"}
//             </button>
//           </div>
//         </div>
//       </header>

//       {/* =====================================================
//           HERO
//       ===================================================== */}

//       <section className="border-b border-neutral-200 bg-white px-6 py-20 lg:px-8 lg:py-28">
//         <div className="mx-auto max-w-7xl">
//           <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
//             <div className="lg:col-span-8">
//               <p className="text-sm font-medium">02 / WRITE</p>

//               <h1 className="mt-5 text-5xl font-medium leading-[0.95] tracking-tighter sm:text-6xl lg:text-8xl">
//                 Create
//                 <br />
//                 <span className="text-neutral-400">article.</span>
//               </h1>
//             </div>

//             <div className="lg:col-span-4">
//               <p className="text-base leading-7 text-neutral-500 lg:text-lg">
//                 Share your ideas, perspectives, stories, and expertise with the
//                 ArticleHub community.
//               </p>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* =====================================================
//           ERROR / SUCCESS MESSAGE
//       ===================================================== */}

//       {(error || success) && (
//         <section className="bg-neutral-50 px-6 pt-8 lg:px-8">
//           <div className="mx-auto max-w-7xl">
//             {error && (
//               <div className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
//                 {error}
//               </div>
//             )}

//             {success && (
//               <div className="rounded-lg border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-600">
//                 {success}
//               </div>
//             )}
//           </div>
//         </section>
//       )}

//       {/* =====================================================
//           MAIN EDITOR
//       ===================================================== */}

//       <section className="bg-neutral-50 px-6 py-12 lg:px-8 lg:py-20">
//         <div className="mx-auto max-w-7xl">
//           <div className="grid gap-8 lg:grid-cols-12">
//             {/* =================================================
//                 LEFT EDITOR
//             ================================================= */}

//             <div className="lg:col-span-8">
//               <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
//                 {/* EDITOR HEADER */}

//                 <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
//                   <div>
//                     <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
//                       Article Editor
//                     </p>

//                     <h2 className="mt-1 text-lg font-medium">New article</h2>
//                   </div>

//                   <button
//                     onClick={() => setPreview(true)}
//                     className="
//                       hidden
//                       items-center
//                       gap-2
//                       rounded-lg
//                       border
//                       border-neutral-200
//                       px-4
//                       py-2
//                       text-xs
//                       font-medium
//                       transition
//                       hover:border-black
//                       sm:flex
//                     "
//                   >
//                     <Eye className="h-4 w-4" />
//                     Preview
//                   </button>
//                 </div>

//                 {/* EDITOR */}

//                 <div className="p-6 sm:p-8">
//                   {/* CATEGORY */}

//                   <div className="mb-8">
//                     <div className="relative inline-block">
//                       <select
//                         value={category}
//                         onChange={(e) => setCategory(e.target.value)}
//                         className="
//                           appearance-none
//                           rounded-full
//                           border
//                           border-neutral-300
//                           bg-white
//                           py-2
//                           pl-4
//                           pr-10
//                           text-xs
//                           font-medium
//                           outline-none
//                           transition
//                           focus:border-black
//                         "
//                       >
//                         <option value="TECHNOLOGY">TECHNOLOGY</option>

//                         <option value="DESIGN">DESIGN</option>

//                         <option value="BUSINESS">BUSINESS</option>

//                         <option value="LIFESTYLE">LIFESTYLE</option>
//                       </select>

//                       <ChevronDown
//                         className="
//                           pointer-events-none
//                           absolute
//                           right-3
//                           top-1/2
//                           h-3.5
//                           w-3.5
//                           -translate-y-1/2
//                         "
//                       />
//                     </div>
//                   </div>

//                   {/* TITLE */}

//                   <input
//                     type="text"
//                     value={title}
//                     onChange={(e) => setTitle(e.target.value)}
//                     placeholder="Article title..."
//                     className="
//                       w-full
//                       border-0
//                       bg-transparent
//                       text-4xl
//                       font-medium
//                       leading-tight
//                       tracking-tighter
//                       outline-none
//                       placeholder:text-neutral-300
//                       sm:text-5xl
//                       lg:text-6xl
//                     "
//                   />

//                   {/* DESCRIPTION */}

//                   <textarea
//                     rows={3}
//                     value={description}
//                     onChange={(e) => setDescription(e.target.value)}
//                     placeholder="Write a short description for your article..."
//                     className="
//                       mt-7
//                       w-full
//                       resize-none
//                       border-0
//                       bg-transparent
//                       text-lg
//                       leading-7
//                       text-neutral-500
//                       outline-none
//                       placeholder:text-neutral-300
//                     "
//                   />

//                   {/* TOOLBAR */}

//                   <div className="mt-8 flex flex-wrap items-center gap-1 border-y border-neutral-200 py-3">
//                     <button
//                       type="button"
//                       className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
//                     >
//                       <Bold className="h-4 w-4" />
//                     </button>

//                     <button
//                       type="button"
//                       className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
//                     >
//                       <Italic className="h-4 w-4" />
//                     </button>

//                     <button
//                       type="button"
//                       className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
//                     >
//                       <Underline className="h-4 w-4" />
//                     </button>

//                     <div className="mx-2 h-5 w-px bg-neutral-200" />

//                     <button
//                       type="button"
//                       className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
//                     >
//                       <Link className="h-4 w-4" />
//                     </button>

//                     <button
//                       type="button"
//                       className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
//                     >
//                       <List className="h-4 w-4" />
//                     </button>

//                     <button
//                       type="button"
//                       className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
//                     >
//                       <ListOrdered className="h-4 w-4" />
//                     </button>

//                     <button
//                       type="button"
//                       className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
//                     >
//                       <Quote className="h-4 w-4" />
//                     </button>
//                   </div>

//                   {/* CONTENT */}

//                   <textarea
//                     value={content}
//                     onChange={(e) => setContent(e.target.value)}
//                     placeholder="Start writing your story..."
//                     className="
//                       mt-8
//                       min-h-[550px]
//                       w-full
//                       resize-none
//                       border-0
//                       bg-transparent
//                       text-base
//                       leading-8
//                       outline-none
//                       placeholder:text-neutral-300
//                     "
//                   />

//                   {/* BOTTOM */}

//                   <div className="mt-8 flex items-center justify-between border-t border-neutral-200 pt-5">
//                     <span className="text-xs text-neutral-400">
//                       {wordCount} words · {readTime} min read
//                     </span>

//                     <span className="text-xs text-neutral-400">
//                       {loading ? "Publishing..." : "Ready to publish"}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* =================================================
//                 RIGHT SIDEBAR
//             ================================================= */}

//             <aside className="space-y-6 lg:col-span-4">
//               {/* =================================================
//                   COVER IMAGE
//               ================================================= */}

//               <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
//                 <div className="border-b border-neutral-200 px-5 py-4">
//                   <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
//                     Cover Image
//                   </p>
//                 </div>

//                 <div className="p-5">
//                   {image ? (
//                     <div className="relative overflow-hidden rounded-lg">
//                       <img
//                         src={image}
//                         alt="Article cover"
//                         className="aspect-[4/3] w-full object-cover"
//                       />

//                       <button
//                         onClick={removeImage}
//                         className="
//                           absolute
//                           right-3
//                           top-3
//                           flex
//                           h-9
//                           w-9
//                           items-center
//                           justify-center
//                           rounded-full
//                           bg-black/80
//                           text-white
//                           transition
//                           hover:bg-black
//                         "
//                       >
//                         <X className="h-4 w-4" />
//                       </button>

//                       <div
//                         className="
//                           absolute
//                           bottom-0
//                           left-0
//                           right-0
//                           bg-gradient-to-t
//                           from-black/70
//                           to-transparent
//                           px-4
//                           pb-4
//                           pt-12
//                           text-xs
//                           text-white
//                         "
//                       >
//                         Cover image preview
//                       </div>
//                     </div>
//                   ) : (
//                     <label
//                       className="
//                         group
//                         flex
//                         cursor-pointer
//                         flex-col
//                         items-center
//                         justify-center
//                         rounded-lg
//                         border
//                         border-dashed
//                         border-neutral-300
//                         bg-neutral-50
//                         px-6
//                         py-14
//                         text-center
//                         transition
//                         hover:border-black
//                         hover:bg-white
//                       "
//                     >
//                       <div
//                         className="
//                           flex
//                           h-14
//                           w-14
//                           items-center
//                           justify-center
//                           rounded-full
//                           border
//                           border-neutral-200
//                           bg-white
//                           transition
//                           group-hover:border-black
//                         "
//                       >
//                         <Upload className="h-5 w-5" />
//                       </div>

//                       <p className="mt-5 text-sm font-medium">
//                         Upload cover image
//                       </p>

//                       <p className="mt-2 text-xs leading-5 text-neutral-400">
//                         Drag and drop or click to browse
//                         <br />
//                         PNG, JPG or WEBP · Max 8MB
//                       </p>

//                       <input
//                         type="file"
//                         accept="image/png,image/jpeg,image/webp"
//                         onChange={handleImageUpload}
//                         className="hidden"
//                       />
//                     </label>
//                   )}
//                 </div>
//               </div>

//               {/* =================================================
//                   ARTICLE SETTINGS
//               ================================================= */}

//               <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
//                 <div className="border-b border-neutral-200 px-5 py-4">
//                   <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
//                     Article Settings
//                   </p>
//                 </div>

//                 <div className="space-y-6 p-5">
//                   {/* CATEGORY */}

//                   <div>
//                     <label className="mb-2 block text-sm font-medium">
//                       Category
//                     </label>

//                     <div className="relative">
//                       <select
//                         value={category}
//                         onChange={(e) => setCategory(e.target.value)}
//                         className="
//                           w-full
//                           appearance-none
//                           rounded-lg
//                           border
//                           border-neutral-200
//                           bg-white
//                           px-4
//                           py-3
//                           text-sm
//                           outline-none
//                           transition
//                           focus:border-black
//                         "
//                       >
//                         <option value="TECHNOLOGY">Technology</option>

//                         <option value="DESIGN">Design</option>

//                         <option value="BUSINESS">Business</option>

//                         <option value="LIFESTYLE">Lifestyle</option>
//                       </select>

//                       <ChevronDown
//                         className="
//                           pointer-events-none
//                           absolute
//                           right-4
//                           top-1/2
//                           h-4
//                           w-4
//                           -translate-y-1/2
//                           text-neutral-400
//                         "
//                       />
//                     </div>
//                   </div>

//                   {/* PUBLISH BUTTON */}

//                   <button
//                     onClick={handleCreateArticle}
//                     disabled={loading}
//                     className="
//                       flex
//                       w-full
//                       items-center
//                       justify-center
//                       gap-2
//                       rounded-lg
//                       bg-black
//                       px-5
//                       py-3
//                       text-sm
//                       font-medium
//                       text-white
//                       transition
//                       hover:opacity-80
//                       disabled:cursor-not-allowed
//                       disabled:opacity-50
//                     "
//                   >
//                     <Send className="h-4 w-4" />

//                     {loading ? "Publishing..." : "Publish Article"}
//                   </button>

//                   {/* PREVIEW */}

//                   <button
//                     onClick={() => setPreview(true)}
//                     className="
//                       flex
//                       w-full
//                       items-center
//                       justify-center
//                       gap-2
//                       rounded-lg
//                       border
//                       border-neutral-200
//                       px-5
//                       py-3
//                       text-sm
//                       font-medium
//                       transition
//                       hover:border-black
//                     "
//                   >
//                     <Eye className="h-4 w-4" />
//                     Preview Article
//                   </button>
//                 </div>
//               </div>
//             </aside>
//           </div>
//         </div>
//       </section>

//       {/* =====================================================
//           LIVE PREVIEW
//       ===================================================== */}

//       <section className="border-t border-neutral-200 bg-white px-6 py-20 lg:px-8">
//         <div className="mx-auto max-w-5xl">
//           <div className="mb-10">
//             <p className="text-sm font-medium">LIVE PREVIEW</p>

//             <h2 className="mt-2 text-3xl font-medium tracking-tighter sm:text-4xl">
//               Your article preview.
//             </h2>
//           </div>

//           <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
//             {/* IMAGE */}

//             {image ? (
//               <img
//                 src={image}
//                 alt=""
//                 className="aspect-[21/9] w-full object-cover"
//               />
//             ) : (
//               <div
//                 className="
//                   flex
//                   aspect-[21/9]
//                   items-center
//                   justify-center
//                   bg-neutral-50
//                 "
//               >
//                 <div className="text-center">
//                   <ImageIcon className="mx-auto h-8 w-8 text-neutral-300" />

//                   <p className="mt-3 text-sm text-neutral-400">
//                     Cover image preview
//                   </p>
//                 </div>
//               </div>
//             )}

//             {/* ARTICLE */}

//             <div className="p-7 sm:p-10">
//               <span
//                 className="
//                   rounded-full
//                   border
//                   border-neutral-300
//                   px-3
//                   py-1.5
//                   text-[10px]
//                   font-medium
//                   tracking-wider
//                 "
//               >
//                 {category}
//               </span>

//               {/* TITLE */}

//               <h3
//                 className="
//                   mt-6
//                   text-4xl
//                   font-medium
//                   leading-tight
//                   tracking-tighter
//                   sm:text-6xl
//                 "
//               >
//                 {title || "Your article title"}
//               </h3>

//               {/* DESCRIPTION */}

//               <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-500">
//                 {description || "Your article description will appear here."}
//               </p>

//               {/* AUTHOR */}

//               <div className="mt-8 border-t border-neutral-200 pt-6">
//                 <div className="flex items-center gap-3">
//                   <div
//                     className="
//                       h-9
//                       w-9
//                       rounded-full
//                       bg-neutral-200
//                     "
//                   />

//                   <div>
//                     <p className="text-sm font-medium">
//                       {localStorage.getItem("userName") || "Your Name"}
//                     </p>

//                     <p className="text-xs text-neutral-400">
//                       Just now · {readTime} min read
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               {/* CONTENT PREVIEW */}

//               {content && (
//                 <div className="mt-10 whitespace-pre-wrap text-base leading-8 text-neutral-700">
//                   {content}
//                 </div>
//               )}
//             </div>
//           </article>
//         </div>
//       </section>

//       {/* =====================================================
//           FOOTER
//       ===================================================== */}

//       <footer className="border-t border-neutral-200 bg-white">
//         <div
//           className="
//             mx-auto
//             flex
//             max-w-7xl
//             flex-col
//             justify-between
//             gap-5
//             px-6
//             py-10
//             sm:flex-row
//             sm:items-center
//             lg:px-8
//           "
//         >
//           <div>
//             <div className="text-xl font-medium tracking-tighter">
//               ArticleHub.
//             </div>

//             <p className="mt-1 text-xs text-neutral-500">
//               Ideas worth reading.
//             </p>
//           </div>

//           <div className="flex flex-wrap gap-6">
//             <a
//               href="/about"
//               className="text-sm text-neutral-500 transition hover:text-black"
//             >
//               About
//             </a>

//             <a
//               href="/contact"
//               className="text-sm text-neutral-500 transition hover:text-black"
//             >
//               Contact
//             </a>

//             <a
//               href="/privacy"
//               className="text-sm text-neutral-500 transition hover:text-black"
//             >
//               Privacy
//             </a>

//             <a
//               href="/terms"
//               className="text-sm text-neutral-500 transition hover:text-black"
//             >
//               Terms
//             </a>
//           </div>

//           <p className="text-sm text-neutral-500">© 2026 ArticleHub.</p>
//         </div>
//       </footer>

//       {/* =====================================================
//           PREVIEW MODAL
//       ===================================================== */}

//       {preview && (
//         <div
//           className="
//             fixed
//             inset-0
//             z-[100]
//             flex
//             items-center
//             justify-center
//             bg-black/60
//             p-4
//             backdrop-blur-sm
//           "
//           onClick={() => setPreview(false)}
//         >
//           <div
//             className="
//               max-h-[90vh]
//               w-full
//               max-w-4xl
//               overflow-y-auto
//               rounded-xl
//               bg-white
//             "
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* MODAL HEADER */}

//             <div
//               className="
//                 sticky
//                 top-0
//                 z-10
//                 flex
//                 items-center
//                 justify-between
//                 border-b
//                 border-neutral-200
//                 bg-white
//                 px-6
//                 py-4
//               "
//             >
//               <p className="text-sm font-medium">Article Preview</p>

//               <button
//                 onClick={() => setPreview(false)}
//                 className="
//                   flex
//                   h-9
//                   w-9
//                   items-center
//                   justify-center
//                   rounded-lg
//                   border
//                   border-neutral-200
//                   transition
//                   hover:border-black
//                 "
//               >
//                 <X className="h-4 w-4" />
//               </button>
//             </div>

//             {/* IMAGE */}

//             {image && (
//               <img
//                 src={image}
//                 alt=""
//                 className="aspect-[21/9] w-full object-cover"
//               />
//             )}

//             {/* CONTENT */}

//             <div className="p-8 sm:p-12">
//               <span
//                 className="
//                   rounded-full
//                   border
//                   border-neutral-300
//                   px-3
//                   py-1.5
//                   text-[10px]
//                   font-medium
//                   tracking-wider
//                 "
//               >
//                 {category}
//               </span>

//               <h2
//                 className="
//                   mt-6
//                   text-4xl
//                   font-medium
//                   leading-tight
//                   tracking-tighter
//                   sm:text-6xl
//                 "
//               >
//                 {title || "Your article title"}
//               </h2>

//               <p className="mt-6 text-lg leading-8 text-neutral-500">
//                 {description || "Your article description will appear here."}
//               </p>

//               <div className="mt-8 border-t border-neutral-200 pt-6">
//                 <div className="flex items-center gap-3">
//                   <div className="h-10 w-10 rounded-full bg-neutral-200" />

//                   <div>
//                     <p className="text-sm font-medium">
//                       {localStorage.getItem("userName") || "Your Name"}
//                     </p>

//                     <p className="text-xs text-neutral-400">
//                       Just now · {readTime} min read
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               <div className="mt-10 whitespace-pre-wrap text-base leading-8 text-neutral-700">
//                 {content ||
//                   "Your article content will appear here once you start writing."}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useMemo, useState } from "react";
import {
  Image as ImageIcon,
  Upload,
  X,
  Eye,
  Send,
  ChevronDown,
  Bold,
  Italic,
  Underline,
  Link,
  List,
  ListOrdered,
  Quote,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CreateArticle() {
  const navigate = useNavigate();

  // =========================================================
  // API
  // =========================================================

  const ARTICLE_API_URL = "/api/articles";

  const MEDIA_API_URL = "/api/media/upload";

  // =========================================================
  // STATES
  // =========================================================

  const [title, setTitle] = useState("");

  const [description, setDescription] = useState("");

  const [content, setContent] = useState("");

  const [category, setCategory] = useState("TECHNOLOGY");

  // Selected actual File
  const [imageFile, setImageFile] = useState(null);

  // Browser preview URL
  const [imagePreview, setImagePreview] = useState(null);

  // Uploaded Google Cloud Storage file name
  const [uploadedImageFileName, setUploadedImageFileName] =
    useState(null);

  const [preview, setPreview] = useState(false);

  const [loading, setLoading] = useState(false);

  const [uploadingImage, setUploadingImage] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // =========================================================
  // IMAGE UPLOAD / SELECT
  // =========================================================

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    // =======================================================
    // VALIDATE FILE TYPE
    // =======================================================

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PNG, JPG and WEBP images are allowed.");
      return;
    }

    // =======================================================
    // MAX 8MB
    // =======================================================

    if (file.size > 8 * 1024 * 1024) {
      setError("Image size must be less than 8MB.");
      return;
    }

    // =======================================================
    // CLEAR OLD ERROR
    // =======================================================

    setError("");

    // =======================================================
    // REMOVE OLD PREVIEW
    // =======================================================

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    // =======================================================
    // CREATE LOCAL PREVIEW
    // =======================================================

    const previewUrl = URL.createObjectURL(file);

    // =======================================================
    // SAVE FILE
    // =======================================================

    setImageFile(file);

    setImagePreview(previewUrl);

    // =======================================================
    // IMPORTANT
    // If user changes image after an old image was uploaded,
    // remove the old uploaded file reference.
    // =======================================================

    setUploadedImageFileName(null);
  };

  // =========================================================
  // REMOVE IMAGE
  // =========================================================

  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);

    setImagePreview(null);

    setUploadedImageFileName(null);
  };

  // =========================================================
  // WORD COUNT
  // =========================================================

  const wordCount = useMemo(() => {
    if (!content.trim()) {
      return 0;
    }

    return content.trim().split(/\s+/).length;
  }, [content]);

  // =========================================================
  // READ TIME
  // =========================================================

  const readTime = useMemo(() => {
    if (wordCount === 0) {
      return 1;
    }

    return Math.max(1, Math.ceil(wordCount / 200));
  }, [wordCount]);

  // =========================================================
  // UPLOAD IMAGE TO MEDIA SERVICE
  // =========================================================

  const uploadImageToCloud = async (file, token, userId, userEmail) => {
    if (!file) {
      return null;
    }

    setUploadingImage(true);

    try {
      // =====================================================
      // FORM DATA
      // =====================================================

      const formData = new FormData();

      formData.append("file", file);

      // =====================================================
      // REQUEST
      // =====================================================

      const response = await fetch(MEDIA_API_URL, {
        method: "POST",

        headers: {
          // DO NOT SET Content-Type HERE
          //
          // Browser automatically creates:
          // multipart/form-data; boundary=....

          Authorization: `Bearer ${token}`,

          "X-User-Id": userId,

          "X-User-Name": userEmail || "",

          "X-User-Email": userEmail || "",
        },

        body: formData,
      });

      // =====================================================
      // RESPONSE
      // =====================================================

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      console.log("Media upload response:", data);

      // =====================================================
      // ERROR
      // =====================================================

      if (!response.ok) {
        const errorMessage =
          data?.message ||
          data?.error ||
          "Failed to upload image.";

        throw new Error(errorMessage);
      }

      // =====================================================
      // FILE NAME FROM MEDIA SERVICE
      // =====================================================

      const fileName = data?.fileName;

      if (!fileName) {
        throw new Error(
          "Image uploaded but media service did not return fileName.",
        );
      }

      console.log(
        "Image uploaded successfully:",
        fileName,
      );

      setUploadedImageFileName(fileName);

      return fileName;
    } finally {
      setUploadingImage(false);
    }
  };

  // =========================================================
  // CREATE ARTICLE
  // =========================================================

  const handleCreateArticle = async () => {
    setError("");

    setSuccess("");

    // =======================================================
    // VALIDATION
    // =======================================================

    if (!title.trim()) {
      setError("Please enter an article title.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter an article description.");
      return;
    }

    if (!content.trim()) {
      setError("Please write some article content.");
      return;
    }

    if (!category) {
      setError("Please select a category.");
      return;
    }

    // =======================================================
    // LOGIN INFORMATION
    // =======================================================

    const token = localStorage.getItem("token");

    const userId = localStorage.getItem("userId");

    const userName = localStorage.getItem("userName");

    const userEmail = localStorage.getItem("userEmail");

    // =======================================================
    // DEBUG
    // =======================================================

    console.log("=================================");

    console.log("CREATE ARTICLE");

    console.log("Token:", token);

    console.log("User ID:", userId);

    console.log("User Name:", userName);

    console.log("User Email:", userEmail);

    console.log("Selected Image:", imageFile);

    console.log(
      "Uploaded Image:",
      uploadedImageFileName,
    );

    console.log("=================================");

    // =======================================================
    // AUTH CHECK
    // =======================================================

    if (!token) {
      setError(
        "You are not logged in. Please sign in first.",
      );

      return;
    }

    if (!userId) {
      setError(
        "User ID is missing. Please logout and login again.",
      );

      return;
    }

    if (!userEmail) {
      setError(
        "User email is missing. Please logout and login again.",
      );

      return;
    }

    try {
      setLoading(true);

      // =====================================================
      // STEP 1
      // UPLOAD IMAGE FIRST
      // =====================================================

      let imageFileName = uploadedImageFileName;

      if (imageFile && !imageFileName) {
        console.log(
          "Uploading image to Media Service...",
        );

        imageFileName = await uploadImageToCloud(
          imageFile,
          token,
          userId,
          userEmail,
        );
      }

      // =====================================================
      // STEP 2
      // CREATE ARTICLE
      // =====================================================

      console.log(
        "Creating article with image:",
        imageFileName,
      );

      const url =
        `${ARTICLE_API_URL}` +
        `?category=${encodeURIComponent(category)}`;

      // =====================================================
      // ARTICLE REQUEST
      // =====================================================

      const response = await fetch(url, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          // JWT
          Authorization: `Bearer ${token}`,

          // USER INFORMATION
          "X-User-Id": userId,

          "X-User-Name": userEmail,

          "X-User-Email": userEmail,
        },

        body: JSON.stringify({
          title: title.trim(),

          description: description.trim(),

          content: content.trim(),

          // IMPORTANT
          //
          // Your Article backend DTO/entity should have
          // a field like:
          //
          // private String imageFileName;
          //
          imageFileName: imageFileName || null,
        }),
      });

      // =====================================================
      // RESPONSE
      // =====================================================

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      console.log(
        "Create article response:",
        data,
      );

      // =====================================================
      // ERROR
      // =====================================================

      if (!response.ok) {
        const errorMessage =
          data?.message ||
          data?.error ||
          "Failed to create article.";

        throw new Error(errorMessage);
      }

      // =====================================================
      // SUCCESS
      // =====================================================

      console.log(
        "Article created successfully:",
        data,
      );

      setSuccess(
        "Article published successfully!",
      );

      // =====================================================
      // CLEAR FORM
      // =====================================================

      setTitle("");

      setDescription("");

      setContent("");

      setCategory("TECHNOLOGY");

      removeImage();

      // =====================================================
      // NAVIGATE
      // =====================================================

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (error) {
      console.error(
        "Create article error:",
        error,
      );

      setError(
        error?.message ||
          "Something went wrong while creating the article.",
      );
    } finally {
      setLoading(false);

      setUploadingImage(false);
    }
  };

  // =========================================================
  // RETURN
  // =========================================================

  return (
    <div className="min-h-screen bg-white text-black [font-family:'Gabarito',sans-serif]">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white">

        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">

          <button
            onClick={() => navigate("/dashboard")}
            className="text-2xl font-medium tracking-tighter text-black hover:cursor-pointer"
          >
            ArticleHub
          </button>

          <div className="flex items-center gap-3">

            <button
              onClick={handleCreateArticle}
              disabled={loading || uploadingImage}
              className="
                flex
                items-center
                gap-2
                rounded-lg
                bg-black
                px-5
                py-2.5
                text-sm
                font-medium
                text-white
                transition
                hover:opacity-80
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >

              <Send className="h-4 w-4" />

              {uploadingImage
                ? "Uploading image..."
                : loading
                  ? "Publishing..."
                  : "Publish"}

            </button>

          </div>

        </div>

      </header>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="border-b border-neutral-200 bg-white px-6 py-20 lg:px-8 lg:py-28">

        <div className="mx-auto max-w-7xl">

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">

              <p className="text-sm font-medium">
                02 / WRITE
              </p>

              <h1 className="mt-5 text-5xl font-medium leading-[0.95] tracking-tighter sm:text-6xl lg:text-8xl">

                Create
                <br />

                <span className="text-neutral-400">
                  article.
                </span>

              </h1>

            </div>

            <div className="lg:col-span-4">

              <p className="text-base leading-7 text-neutral-500 lg:text-lg">

                Share your ideas, perspectives, stories,
                and expertise with the ArticleHub community.

              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          ERROR / SUCCESS
      ===================================================== */}

      {(error || success) && (

        <section className="bg-neutral-50 px-6 pt-8 lg:px-8">

          <div className="mx-auto max-w-7xl">

            {error && (

              <div className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">

                {error}

              </div>

            )}

            {success && (

              <div className="rounded-lg border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-600">

                {success}

              </div>

            )}

          </div>

        </section>

      )}

      {/* =====================================================
          MAIN EDITOR
      ===================================================== */}

      <section className="bg-neutral-50 px-6 py-12 lg:px-8 lg:py-20">

        <div className="mx-auto max-w-7xl">

          <div className="grid gap-8 lg:grid-cols-12">

            {/* =================================================
                LEFT EDITOR
            ================================================= */}

            <div className="lg:col-span-8">

              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

                {/* EDITOR HEADER */}

                <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">

                  <div>

                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                      Article Editor
                    </p>

                    <h2 className="mt-1 text-lg font-medium">
                      New article
                    </h2>

                  </div>

                  <button
                    onClick={() => setPreview(true)}
                    className="
                      hidden
                      items-center
                      gap-2
                      rounded-lg
                      border
                      border-neutral-200
                      px-4
                      py-2
                      text-xs
                      font-medium
                      transition
                      hover:border-black
                      sm:flex
                    "
                  >

                    <Eye className="h-4 w-4" />

                    Preview

                  </button>

                </div>

                {/* EDITOR */}

                <div className="p-6 sm:p-8">

                  {/* CATEGORY */}

                  <div className="mb-8">

                    <div className="relative inline-block">

                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value)
                        }
                        className="
                          appearance-none
                          rounded-full
                          border
                          border-neutral-300
                          bg-white
                          py-2
                          pl-4
                          pr-10
                          text-xs
                          font-medium
                          outline-none
                          transition
                          focus:border-black
                        "
                      >

                        <option value="TECHNOLOGY">
                          TECHNOLOGY
                        </option>

                        <option value="DESIGN">
                          DESIGN
                        </option>

                        <option value="BUSINESS">
                          BUSINESS
                        </option>

                        <option value="LIFESTYLE">
                          LIFESTYLE
                        </option>

                      </select>

                      <ChevronDown
                        className="
                          pointer-events-none
                          absolute
                          right-3
                          top-1/2
                          h-3.5
                          w-3.5
                          -translate-y-1/2
                        "
                      />

                    </div>

                  </div>

                  {/* TITLE */}

                  <input
                    type="text"
                    value={title}
                    onChange={(e) =>
                      setTitle(e.target.value)
                    }
                    placeholder="Article title..."
                    className="
                      w-full
                      border-0
                      bg-transparent
                      text-4xl
                      font-medium
                      leading-tight
                      tracking-tighter
                      outline-none
                      placeholder:text-neutral-300
                      sm:text-5xl
                      lg:text-6xl
                    "
                  />

                  {/* DESCRIPTION */}

                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) =>
                      setDescription(e.target.value)
                    }
                    placeholder="Write a short description for your article..."
                    className="
                      mt-7
                      w-full
                      resize-none
                      border-0
                      bg-transparent
                      text-lg
                      leading-7
                      text-neutral-500
                      outline-none
                      placeholder:text-neutral-300
                    "
                  />

                  {/* TOOLBAR */}

                  <div className="mt-8 flex flex-wrap items-center gap-1 border-y border-neutral-200 py-3">

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
                    >
                      <Bold className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
                    >
                      <Italic className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
                    >
                      <Underline className="h-4 w-4" />
                    </button>

                    <div className="mx-2 h-5 w-px bg-neutral-200" />

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
                    >
                      <Link className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
                    >
                      <List className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
                    >
                      <ListOrdered className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-neutral-100"
                    >
                      <Quote className="h-4 w-4" />
                    </button>

                  </div>

                  {/* CONTENT */}

                  <textarea
                    value={content}
                    onChange={(e) =>
                      setContent(e.target.value)
                    }
                    placeholder="Start writing your story..."
                    className="
                      mt-8
                      min-h-[550px]
                      w-full
                      resize-none
                      border-0
                      bg-transparent
                      text-base
                      leading-8
                      outline-none
                      placeholder:text-neutral-300
                    "
                  />

                  {/* BOTTOM */}

                  <div className="mt-8 flex items-center justify-between border-t border-neutral-200 pt-5">

                    <span className="text-xs text-neutral-400">

                      {wordCount} words · {readTime} min read

                    </span>

                    <span className="text-xs text-neutral-400">

                      {uploadingImage
                        ? "Uploading image..."
                        : loading
                          ? "Publishing..."
                          : "Ready to publish"}

                    </span>

                  </div>

                </div>

              </div>

            </div>

            {/* =================================================
                RIGHT SIDEBAR
            ================================================= */}

            <aside className="space-y-6 lg:col-span-4">

              {/* =================================================
                  COVER IMAGE
              ================================================= */}

              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

                <div className="border-b border-neutral-200 px-5 py-4">

                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                    Cover Image
                  </p>

                </div>

                <div className="p-5">

                  {imagePreview ? (

                    <div className="relative overflow-hidden rounded-lg">

                      <img
                        src={imagePreview}
                        alt="Article cover"
                        className="aspect-[4/3] w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={removeImage}
                        className="
                          absolute
                          right-3
                          top-3
                          flex
                          h-9
                          w-9
                          items-center
                          justify-center
                          rounded-full
                          bg-black/80
                          text-white
                          transition
                          hover:bg-black
                        "
                      >

                        <X className="h-4 w-4" />

                      </button>

                      <div
                        className="
                          absolute
                          bottom-0
                          left-0
                          right-0
                          bg-gradient-to-t
                          from-black/70
                          to-transparent
                          px-4
                          pb-4
                          pt-12
                          text-xs
                          text-white
                        "
                      >

                        {uploadedImageFileName
                          ? "Image uploaded to cloud"
                          : "Ready to upload on publish"}

                      </div>

                    </div>

                  ) : (

                    <label
                      className="
                        group
                        flex
                        cursor-pointer
                        flex-col
                        items-center
                        justify-center
                        rounded-lg
                        border
                        border-dashed
                        border-neutral-300
                        bg-neutral-50
                        px-6
                        py-14
                        text-center
                        transition
                        hover:border-black
                        hover:bg-white
                      "
                    >

                      <div
                        className="
                          flex
                          h-14
                          w-14
                          items-center
                          justify-center
                          rounded-full
                          border
                          border-neutral-200
                          bg-white
                          transition
                          group-hover:border-black
                        "
                      >

                        <Upload className="h-5 w-5" />

                      </div>

                      <p className="mt-5 text-sm font-medium">
                        Upload cover image
                      </p>

                      <p className="mt-2 text-xs leading-5 text-neutral-400">

                        Drag and drop or click to browse

                        <br />

                        PNG, JPG or WEBP · Max 8MB

                      </p>

                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />

                    </label>

                  )}

                </div>

              </div>

              {/* =================================================
                  ARTICLE SETTINGS
              ================================================= */}

              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

                <div className="border-b border-neutral-200 px-5 py-4">

                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                    Article Settings
                  </p>

                </div>

                <div className="space-y-6 p-5">

                  {/* CATEGORY */}

                  <div>

                    <label className="mb-2 block text-sm font-medium">
                      Category
                    </label>

                    <div className="relative">

                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value)
                        }
                        className="
                          w-full
                          appearance-none
                          rounded-lg
                          border
                          border-neutral-200
                          bg-white
                          px-4
                          py-3
                          text-sm
                          outline-none
                          transition
                          focus:border-black
                        "
                      >

                        <option value="TECHNOLOGY">
                          Technology
                        </option>

                        <option value="DESIGN">
                          Design
                        </option>

                        <option value="BUSINESS">
                          Business
                        </option>

                        <option value="LIFESTYLE">
                          Lifestyle
                        </option>

                      </select>

                      <ChevronDown
                        className="
                          pointer-events-none
                          absolute
                          right-4
                          top-1/2
                          h-4
                          w-4
                          -translate-y-1/2
                          text-neutral-400
                        "
                      />

                    </div>

                  </div>

                  {/* PUBLISH BUTTON */}

                  <button
                    onClick={handleCreateArticle}
                    disabled={loading || uploadingImage}
                    className="
                      flex
                      w-full
                      items-center
                      justify-center
                      gap-2
                      rounded-lg
                      bg-black
                      px-5
                      py-3
                      text-sm
                      font-medium
                      text-white
                      transition
                      hover:opacity-80
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >

                    <Send className="h-4 w-4" />

                    {uploadingImage
                      ? "Uploading Image..."
                      : loading
                        ? "Publishing..."
                        : "Publish Article"}

                  </button>

                  {/* PREVIEW */}

                  <button
                    onClick={() => setPreview(true)}
                    className="
                      flex
                      w-full
                      items-center
                      justify-center
                      gap-2
                      rounded-lg
                      border
                      border-neutral-200
                      px-5
                      py-3
                      text-sm
                      font-medium
                      transition
                      hover:border-black
                    "
                  >

                    <Eye className="h-4 w-4" />

                    Preview Article

                  </button>

                </div>

              </div>

            </aside>

          </div>

        </div>

      </section>

      {/* =====================================================
          LIVE PREVIEW
      ===================================================== */}

      <section className="border-t border-neutral-200 bg-white px-6 py-20 lg:px-8">

        <div className="mx-auto max-w-5xl">

          <div className="mb-10">

            <p className="text-sm font-medium">
              LIVE PREVIEW
            </p>

            <h2 className="mt-2 text-3xl font-medium tracking-tighter sm:text-4xl">
              Your article preview.
            </h2>

          </div>

          <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

            {/* IMAGE */}

            {imagePreview ? (

              <img
                src={imagePreview}
                alt=""
                className="aspect-[21/9] w-full object-cover"
              />

            ) : (

              <div
                className="
                  flex
                  aspect-[21/9]
                  items-center
                  justify-center
                  bg-neutral-50
                "
              >

                <div className="text-center">

                  <ImageIcon className="mx-auto h-8 w-8 text-neutral-300" />

                  <p className="mt-3 text-sm text-neutral-400">
                    Cover image preview
                  </p>

                </div>

              </div>

            )}

            {/* ARTICLE */}

            <div className="p-7 sm:p-10">

              <span
                className="
                  rounded-full
                  border
                  border-neutral-300
                  px-3
                  py-1.5
                  text-[10px]
                  font-medium
                  tracking-wider
                "
              >
                {category}
              </span>

              {/* TITLE */}

              <h3
                className="
                  mt-6
                  text-4xl
                  font-medium
                  leading-tight
                  tracking-tighter
                  sm:text-6xl
                "
              >

                {title || "Your article title"}

              </h3>

              {/* DESCRIPTION */}

              <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-500">

                {description ||
                  "Your article description will appear here."}

              </p>

              {/* AUTHOR */}

              <div className="mt-8 border-t border-neutral-200 pt-6">

                <div className="flex items-center gap-3">

                  <div className="h-9 w-9 rounded-full bg-neutral-200" />

                  <div>

                    <p className="text-sm font-medium">

                      {localStorage.getItem("userName") ||
                        "Your Name"}

                    </p>

                    <p className="text-xs text-neutral-400">

                      Just now · {readTime} min read

                    </p>

                  </div>

                </div>

              </div>

              {/* CONTENT */}

              {content && (

                <div className="mt-10 whitespace-pre-wrap text-base leading-8 text-neutral-700">

                  {content}

                </div>

              )}

            </div>

          </article>

        </div>

      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="border-t border-neutral-200 bg-white">

        <div
          className="
            mx-auto
            flex
            max-w-7xl
            flex-col
            justify-between
            gap-5
            px-6
            py-10
            sm:flex-row
            sm:items-center
            lg:px-8
          "
        >

          <div>

            <div className="text-xl font-medium tracking-tighter">
              ArticleHub.
            </div>

            <p className="mt-1 text-xs text-neutral-500">
              Ideas worth reading.
            </p>

          </div>

          <div className="flex flex-wrap gap-6">

            <a
              href="/about"
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              About
            </a>

            <a
              href="/contact"
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Contact
            </a>

            <a
              href="/privacy"
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Privacy
            </a>

            <a
              href="/terms"
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Terms
            </a>

          </div>

          <p className="text-sm text-neutral-500">
            © 2026 ArticleHub.
          </p>

        </div>

      </footer>

      {/* =====================================================
          PREVIEW MODAL
      ===================================================== */}

      {preview && (

        <div
          className="
            fixed
            inset-0
            z-[100]
            flex
            items-center
            justify-center
            bg-black/60
            p-4
            backdrop-blur-sm
          "
          onClick={() => setPreview(false)}
        >

          <div
            className="
              max-h-[90vh]
              w-full
              max-w-4xl
              overflow-y-auto
              rounded-xl
              bg-white
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* HEADER */}

            <div
              className="
                sticky
                top-0
                z-10
                flex
                items-center
                justify-between
                border-b
                border-neutral-200
                bg-white
                px-6
                py-4
              "
            >

              <p className="text-sm font-medium">
                Article Preview
              </p>

              <button
                onClick={() => setPreview(false)}
                className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-neutral-200
                  transition
                  hover:border-black
                "
              >

                <X className="h-4 w-4" />

              </button>

            </div>

            {/* IMAGE */}

            {imagePreview && (

              <img
                src={imagePreview}
                alt=""
                className="aspect-[21/9] w-full object-cover"
              />
            )}

            {/* CONTENT */}

            <div className="p-8 sm:p-12">

              <span
                className="
                  rounded-full
                  border
                  border-neutral-300
                  px-3
                  py-1.5
                  text-[10px]
                  font-medium
                  tracking-wider
                "
              >
                {category}
              </span>

              <h2
                className="
                  mt-6
                  text-4xl
                  font-medium
                  leading-tight
                  tracking-tighter
                  sm:text-6xl
                "
              >

                {title || "Your article title"}

              </h2>

              <p className="mt-6 text-lg leading-8 text-neutral-500">

                {description ||
                  "Your article description will appear here."}

              </p>

              <div className="mt-8 border-t border-neutral-200 pt-6">

                <div className="flex items-center gap-3">

                  <div className="h-10 w-10 rounded-full bg-neutral-200" />

                  <div>

                    <p className="text-sm font-medium">

                      {localStorage.getItem("userName") ||
                        "Your Name"}

                    </p>

                    <p className="text-xs text-neutral-400">

                      Just now · {readTime} min read

                    </p>

                  </div>

                </div>

              </div>

              <div className="mt-10 whitespace-pre-wrap text-base leading-8 text-neutral-700">

                {content ||
                  "Your article content will appear here once you start writing."}

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}