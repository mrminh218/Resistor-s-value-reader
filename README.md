# **Resistor Reader AI 🔍🟣**

Instantly identify resistor values from photos using Gemini Vision (Gemini 3 Pro Vision). Upload or paste photos of resistors, get parsed band colors, computed resistance, and quick search results for component details.

Built with **React \+ Vite** and powered by **Gemini Vision** for image understanding and helpful search integration.

## **🚀 Features**

* **Bulk Image Handling:** Upload multiple images or paste directly from clipboard ✅  
* **AI Analysis:** Resistor band detection and resistance calculation with confidence levels ✅  
* **Smart Search:** Google-like search for part information and sources ✅  
* **User Feedback:** Short feedback/error messages for unclear photos ✅

## **🧰 Prerequisites**

* Node.js 18+  
* A Gemini API key (Gemini 3 Vision access)

## **⚙️ Quick Start**

### **1\. Install dependencies**

npm install  
\# or  
yarn install

### **2\. Configure Environment**

Add your Gemini API key to .env.local:

GEMINI\_API\_KEY=your\_api\_key\_here

### **3\. Run the dev server**

npm run dev

Open http://localhost:3000 (or the URL shown in your terminal) and test by uploading or pasting resistor photos.

## **📦 Build & Deploy**

### **Build for production**

npm run build

### **Preview the production build locally**

npm run preview

### **Deployment tips**

* Works well on static hosts (**Vercel, Netlify, Cloudflare Pages**) since it's a static Vite app.  
* Ensure the GEMINI\_API\_KEY is set in your host’s environment variables (**do not commit API keys**).  
* For serverless environments, consider storing the API key in your hosting provider’s secret manager and exposing only required endpoints.

## **🔐 Environment Variables**

* GEMINI\_API\_KEY: Your Gemini API key. Add it to .env.local (already referenced in vite.config.ts).

**Security note:** Never commit your API key. Add .env.local to .gitignore (already present in this repo).

## **📁 Project Structure (key files)**

* App.tsx: Main app, handles upload & global state.  
* ImageUploader.tsx: UI and file/paste handling.  
* ResistorCard.tsx: Shows results, search actions, and controls.  
* geminiService.ts: Wrapper for Gemini Vision calls and queries.  
* types.ts: TypeScript types: ResistorAnalysis, UploadedImage, etc.

## **🧪 Testing & Development Notes**

* No test suite included yet — consider adding unit tests for analysis/parsing functions and integration tests for service calls.  
* Codebase uses TypeScript \+ React (JSX) and Vite for dev tooling.

## **🐞 Troubleshooting**

* **If images produce errors:** Try a clearer photo with uniform lighting and ensure the resistor bands are visible.  
* **If you hit API rate limits:** Process uploads sequentially or add exponential backoff/retry in geminiService.ts.

## **🤝 Contributing**

1. Fork the repo.  
2. Open a PR with a clear description and tests for new behavior.  
3. Follow existing code style and add TypeScript types for new modules.

## **📄 License**

Include your preferred license (e.g., MIT).