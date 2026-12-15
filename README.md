# سوالف

التشغيل: `node server.js` (Node 18+). التطبيق على `/` والمشرف على `/admin`.

## متغيرات البيئة (Render > Environment)
- `ADMIN_PASSWORD`: كلمة سر المشرف.
- `UPSTASH_REDIS_REST_URL` و `UPSTASH_REDIS_REST_TOKEN`: عشان الحسابات والبند ما ينمسحوا. من upstash.com > Redis (قسم REST API).
- `TURN_URL` و `TURN_USER` و `TURN_PASS` (اختياري): إذا الصوت ما وصل على شبكات الجوال.

كلمات سر الحسابات مشفّرة. المشرف بيقدر يغيّرها بس ما بيشوفها.
- `YOUTUBE_API_KEY` (اختياري): للبحث عن الأغاني بالاسم. من console.cloud.google.com فعّل YouTube Data API v3 واعمل API key. بدونه الصق رابط يوتيوب.

## مهم: عشان ما ينمسح إشي مع الرستارت
Render المجاني بيمسح ملفات السيرفر مع كل رستارت. لازم تضيف `UPSTASH_REDIS_REST_URL` و `UPSTASH_REDIS_REST_TOKEN`.
بلوحة المشرف لازم يظهر: «💾 آخر حفظ ... (Upstash)».

## الدخول بخطوتين للمشرف (اختياري وبنصح فيه)
1. بالترمنال: `node -e "console.log([...require('crypto').randomBytes(32)].map(b=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[b%32]).join(''))"`
2. بتطبيق Google Authenticator: إضافة > إدخال مفتاح الإعداد، والصق الناتج.
3. على Render ضيف متغير `ADMIN_TOTP_SECRET` بنفس الناتج.

## الملفات الإضافية
- `challenge.js`: تحدي السرعة. احذفه إذا ما بدك الميزة.
- `backup.js`: الحفظ التلقائي.

