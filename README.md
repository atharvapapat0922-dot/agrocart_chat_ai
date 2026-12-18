# 🌾 KisanMart - Farmer E-commerce Website

Pages: Login (`index.html`) → Home → Products → Medicines → Reels → Rent Machines → Cart  
Languages: English, हिन्दी, मराठी (switch in the top bar)  
Frontend: HTML + CSS + JS (`frontend/`) | Backend: Node.js + Express (`backend/`)

## 1. Run on your computer
```bash
cd backend && npm install && npm start      # API on http://localhost:3000
```
Open `frontend/js/config.js` → set `API_URL: "http://localhost:3000"`, then open `frontend/index.html`
(or run `npx serve frontend`).
Leave `API_URL` empty to use **demo mode** (data saved only in the browser).

## 2. Push to GitHub
```bash
git init
git add .
git commit -m "KisanMart website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/kisanmart.git
git push -u origin main
```

## 3. Make the website live (frontend)
GitHub repo → **Settings → Pages → Source: GitHub Actions**.  
After the push finishes (Actions tab), your site is live at  
`https://YOUR-USERNAME.github.io/kisanmart/`

## 4. Make the backend live (GitHub Pages cannot run Node)
1. Go to https://render.com → New → **Blueprint** → select your GitHub repo (it reads `render.yaml`).
2. After deploy, copy the URL, e.g. `https://kisanmart-api.onrender.com`.
3. Put it in `frontend/js/config.js`:  `API_URL: "https://kisanmart-api.onrender.com"`
4. Commit and push again. Login, orders and bookings now go to the backend.

## 5. Add your reel videos
Put vertical `.mp4` files in `frontend/videos/` with the names in `frontend/js/data.js`
(`drip-irrigation.mp4`, `vermicompost.mp4`, `sprayer.mp4`, `neem.mp4`, `tomato.mp4`, `wheat.mp4`, `cattle.mp4`, `fertilizer.mp4`).
Missing videos show a "Watch on YouTube" button. Keep each video small (GitHub limit 100 MB per file).

## Edit products / prices / machines
Backend data: `backend/data/seed.json`. Demo-mode copy: `frontend/js/data.js` (keep both the same).

## Notes
- Backend stores users, orders and bookings in `backend/data/db.json`. Free Render servers reset files on restart; for real use, switch to MongoDB/PostgreSQL.
- Payment is Cash on Delivery. Add Razorpay later for online payment.
