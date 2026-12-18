# راهنمای آپلود و نصب اپلیکیشن «مسیر فلوچارت» روی سرور

این اپلیکیشن کاملاً استاتیک است (نیاز به دیتابیس یا Node.js ندارد) و به‌گونه‌ای بسته‌بندی شده که **هیچ تداخلی با پورت‌ها و مسیرهای پروژه اولترا لایو** نداشته باشد.

- **مسیر اختصاصی فایل‌ها روی سرور:** `/var/www/flowchart-course-app`
- **مسیر URL اختصاصی:** `/flowchart/`
- **پورت اختصاصی پیش‌فرض (با چک خودکار آزاد بودن پورت):** `8742` (در صورت اشغال بودن، اسکریپت خودکار پورت آزاد بعدی را انتخاب می‌کند)

---

## گام ۱: آپلود فایل بسته به سرور (از سیستم خودتان)

```bash
scp /Users/amirhossein/.gemini/antigravity/scratch/flowchart-course-app.tar.gz root@YOUR_SERVER_IP:/tmp/
```

---

## گام ۲: استخراج و اجرای اسکریپت نصب (داخل سرور)

```bash
mkdir -p /tmp/flowchart-install
tar -xzf /tmp/flowchart-course-app.tar.gz -C /tmp/flowchart-install
cd /tmp/flowchart-install
sudo bash install.sh
```

> اگر می‌خواهید **هیچ پورت جدیدی باز نشود** و فقط به صورت مسیر `/flowchart/` روی دامنه اصلی (پورت ۸۰/۴۴۳ فعلی) اضافه شود، بزنید:
> ```bash
> sudo bash install.sh subpath
> ```
> و سپس این یک خط را داخل بلوک `server { ... }` فایل Nginx دامنه اصلی‌تان اضافه کنید:
> ```nginx
> include /etc/nginx/snippets/flowchart-course.conf;
> ```
> و در نهایت:
> ```bash
> sudo nginx -t && sudo systemctl reload nginx
> ```

---

## گام ۳: باز کردن اپلیکیشن

- **حالت مسیر روی دامنه اصلی (پیشنهادی، بدون پورت اضافه):**
  `https://YOUR_DOMAIN/flowchart/`
- **حالت پورت مستقل (بدون تداخل با اولترا لایو):**
  `http://YOUR_SERVER_IP:8742/flowchart/`
