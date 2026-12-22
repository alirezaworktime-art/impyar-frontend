# تحویل کار — impyar-frontend · 2026-12-04

## وضعیت
- جداشده از مخزن قدیمی `IMPYar main project` (شاخه‌ی `hotco/restructure`، 1.0.1) با تاریخچه‌ی commitهایی که به `frontend/` دست زده بودند.
- خروجی: با impyar-backend، bundle دقیقاً همان md5 نسخه‌ی 1.0.1 است (`59daf295bbeac66aaf486d79c958bf49`).
- شاخه‌ها: `main`، `dev`، `staging`، `demo`، `production` (همه فعلاً روی همان commit 1.0.1).
- `npm test` (چک ساختار و syntax) سبز است و `npm run leak-check` → OK.

## کارهای باز
- اکشن‌های deploy در `.github/workflows/` (جلسه‌ی deploy-actions).
- refactor فرانت (لایه‌ها، فایل‌های کوچک، نام‌ها): انجام شد (3.0.0؛ `docs/RENAMES.md`).
- محیط `test.impyar.ir` قرار است به dev تغییر نام بدهد (سرور و DNS؛ با اجازه‌ی مالک).
