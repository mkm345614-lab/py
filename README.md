# سوالف

التشغيل: `node server.js` (Node 18+). التطبيق على `/` والمشرف على `/admin`.

## متغيرات البيئة (Render > Environment)
- `ADMIN_PASSWORD`: كلمة سر المشرف.
- `UPSTASH_REDIS_REST_URL` و `UPSTASH_REDIS_REST_TOKEN`: عشان الحسابات والبند ما ينمسحوا. من upstash.com > Redis (قسم REST API).
- `TURN_URL` و `TURN_USER` و `TURN_PASS` (اختياري): إذا الصوت ما وصل على شبكات الجوال.

كلمات سر الحسابات مشفّرة. المشرف بيقدر يغيّرها بس ما بيشوفها.
- `YOUTUBE_API_KEY` (اختياري): للبحث عن الأغاني بالاسم. من console.cloud.google.com فعّل YouTube Data API v3 واعمل API key. بدونه الصق رابط يوتيوب.
