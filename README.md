

# 🚀 GO-Gemini

**GO-Gemini** is a lightweight web-based AI assistant powered by the **Gemini 3.5 Flash API**.
It provides an interactive chat experience that mimics modern AI companions like Copilot or ChatGPT, with support for theme switching, smart typing animations, and contextual file uploads.

---

## 🧩 Features

✨ **Modern UI** – Minimal, responsive, and easy to navigate.
🌙 **Theme Toggle** – Instantly switch between light and dark modes.
📁 **File Upload Support** – Send images, PDFs, text, and CSV files directly to the AI.
💬 **Chat History** – Maintains user and bot messages for a continuous conversation.
⌨️ **Typing Animation** – Simulated typing for realistic AI responses.
💡 **Pre-built Suggestions** – One-click prompts for quick interactions.

---

## 🧠 Tech Stack

* **Frontend:** HTML, CSS, JavaScript
* **Font & Icons:** Google Fonts, Material Symbols
* **API:** Google Gemini 3.5 Flash

---

## ⚙️ Setup & Usage

1. **Clone this repository**

   ```bash
   git clone https://github.com/yourusername/go-gemini.git
   cd go-gemini
   ```

2. **Open the project**

   * Simply open the `index.html` file in your browser.
     *(No server setup required.)*

3. **Add your Gemini API Key**

   * In `script.js`, replace the placeholder with your Gemini API key:

     ```js
     const API_KEY = "YOUR_API_KEY_HERE";
     ```

4. **Start chatting!**

   * Type your query and hit **Enter** or the **Send** button.
   * Use the theme toggle 🌙 icon to switch between light and dark modes.

---

## 🧾 Example Queries

* “Design a home office setup for under $500.”
* “Suggest tools for debugging JavaScript code.”
* “Create a React component for this UI element.”

---

## 🔒 API Integration

The app communicates with **Google’s Gemini 3.5 Flash API** through a `fetch()` call in JavaScript.
Responses are dynamically rendered in the chat window with a smooth typing effect for a human-like experience.

---

## 🎯 Purpose

This project was developed as a **learning project** to explore:

* AI API integration
* Front-end UX enhancements
* Local storage handling (for theme persistence)
* Real-time chat simulation

---

## 🪪 License

This project is open for learning and experimentation.
Feel free to fork, explore, and enhance it.

