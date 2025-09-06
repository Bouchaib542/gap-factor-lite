# gap-factor-lite

Simplified factorization tool that first tries **CloseGap** (Fermat window near √N) and automatically switches to **WideGap** (Pollard–Rho Brent) for larger gaps.  
Supports very large integers using **JavaScript BigInt**, running entirely in the browser.

---

## 🚀 Online Demo

👉 **[Try gap-factor-lite on GitHub Pages](https://YOUR-USERNAME.github.io/gap-factor-lite/)**  
*(replace `YOUR-USERNAME` with your GitHub username)*

---

## ✨ Features

- **CloseGap** mode: short Fermat search around √N, ideal for balanced biprimes (p ≈ q).  
- **WideGap** mode: automatic Pollard–Rho (Brent variant), better for unbalanced biprimes (small p, large q).  
- **Auto-switch**: the program tries CloseGap first, then falls back to WideGap if no factor is found.  
- **BigInt-powered**: works for integers well beyond 20 digits.  
- **Browser-based**: no installation required, just open `index.html`.  
---

## 🔢 Example Inputs

- **Balanced** (factors close together):  
  `1000000016000000063` → `1000000007 × 1000000009`

- **Unbalanced** (large gap):  
  `1000000000000000037` → `37 × 270270270270270279`

---

## ⚠️ Practical Notes

- Efficient for numbers up to ~18–19 digits (≈10¹⁸–10¹⁹).  
- Works beyond 20 digits, but runtime depends heavily on input.  
- For very large numbers (>50 digits), hybrid approaches (ECM, GNFS) are recommended.  

---

## 👤 Author

Bahbouhi Bouchaib — Independent Scientist, Nantes, France.
---

## 📂 Repository Structure


