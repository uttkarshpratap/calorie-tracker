# Fuel Log

A simple calorie and protein tracker for your phone. Daily target: 2800 kcal and 100 g protein. Weekly and monthly targets are worked out from the daily ones.

- **Daily**: log meals, edit or delete them, and see progress against your targets.
- **Weekly / Monthly**: totals against targets, a day-by-day bar chart (tap a bar to open that day), your daily average, and how many days you hit the target.
- **Budget**: ₹3000/month food budget, split per day (₹3000 ÷ days in month). Every food has a price, and spending is tracked daily, weekly and monthly.
- **Built-in Indian food list** (`foods.js`) with kcal, protein and approximate price per serving. Search by name, e.g. "dal" or "paneer".
- **Daily staples** button logs 6 eggs, an oats bowl (oats + milk + peanut butter) and 200 g raw rice in one tap.
- Foods you log are remembered, with your own kcal, protein and price, so they override the built-in values next time.
- Data stays in your browser on this device. Use **Settings → Export** to back it up.

Run it locally (for example in Termux): `python -m http.server 8000`, then open http://localhost:8000
