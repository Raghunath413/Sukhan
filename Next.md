# Next.js Notes

## 1. Routing (App Router)

Next.js uses **file-based routing** inside the `app` folder.

If you create a folder inside `app` and add a `page.tsx` or `page.js` file, it automatically becomes a route.

**Example**

```
app/about/page.tsx
```

This will create the route:

```
http://localhost:3000/about
```

So the folder name becomes the **URL path**.

---

## 2. Layout (Navbar, Footer, etc.)

If you want a component like **Navbar, Sidebar, or Footer** to appear on every page, place it inside `app/layout.jsx` (or `layout.tsx`).

The layout wraps all pages using `{children}`.

**Example**

```jsx
export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
```

Anything above or below `{children}` will appear on every page.

---

## 3. Navigation (Link)

For client-side navigation in Next.js, use the `Link` component instead of `<a>`.

**Import**

```jsx
import Link from "next/link";
```

**Example**

```jsx
<Link href="/about">About</Link>
```

This allows **fast client-side navigation without full page reload**.

---

## 4. Components Structure

Create reusable components inside a `components` folder.

Recommended structure:

```
src/
  components/
    Navbar.jsx
    Footer.jsx
    Button.jsx
```

Then import them wherever needed.

**Example**

```jsx
import Navbar from "@/components/Navbar";
```

---

## 5. Using Images

Next.js provides the `Image` component for optimized images.

**Import**

```jsx
import Image from "next/image";
```

**Example**

```jsx
<Image 
  src="/profile.png" 
  alt="Profile Image"
  width={200}
  height={200}
/>
```

Benefits:

* Automatic image optimization
* Lazy loading
* Better performance

---
