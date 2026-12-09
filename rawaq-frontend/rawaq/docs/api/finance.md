# عقد واجهة المالية والمحاسبة (Finance API v1)

هذا الملف موجّه لفريق الباك اند. الواجهة الأمامية جاهزة وتتصل بهذي الروابط بالضبط.
فيه خادم تجريبي ينفّذ العقد كامل: `tools/mock-api.mjs`، فإذا اختلف وصف هنا عن سلوكه، **سلوك الخادم التجريبي هو المرجع**.

## الأساسيات

| البند | القيمة |
|---|---|
| العنوان الأساسي | يُضبط في `index.html`: `<meta name="rawaq-api" content="https://api.example.com/v1">` |
| مسار القسم | `{base}/orgs/{orgId}/finance/...` |
| الصيغة | JSON بترميز UTF-8 |
| التوثيق | `Authorization: Bearer <token>` (يُضبط بعد الدخول بـ `API.setToken(token)`) |
| اللغة | `Accept-Language: ar` أو `en` أو `zh` أو `es` (لرسائل الأخطاء) |
| التواريخ | `YYYY-MM-DD` للتواريخ، و ISO 8601 للأوقات (`2026-12-07T10:00:00Z`) |
| المبالغ | رقم بالريال بخانتين عشريتين كحد أقصى (`1250.5`). يُنصح بتخزينها في القاعدة بالهللة (integer) |
| المعرّفات | `id` نص يولّده الخادم |
| الترقيم | `no` رقم تسلسلي يولّده الخادم لكل نوع داخل الجمعية (سند قبض 1، 2، 3…) |
| CORS | لازم يسمح بعنوان الموقع، وبالترويسات `Authorization, Content-Type, Accept, Accept-Language` |

### القوائم

كل رابط قائمة يرجع:
```json
{ "items": [ ... ] }
```

### الأخطاء

أي خطأ يرجع بهذا الشكل، والواجهة تعرض `message` للمستخدم، وتحط `errors` تحت الحقول:
```json
{
  "message": "راجع الحقول المحددة",
  "errors": { "amount": "المبلغ يجب أن يكون أكبر من صفر", "date": "التاريخ مطلوب" }
}
```

| الحالة | متى | وش تسوي الواجهة |
|---|---|---|
| `401` | انتهت الجلسة | تستدعي `API.onUnauthorized` (يربطها الشخص الأول بشاشة الدخول) |
| `403` | الدور ما يسمح | تعرض الرسالة |
| `404` | السجل محذوف | تعرض الرسالة وتعيد تحميل بيانات القسم |
| `409` | تعارض (مثلاً الطلب تغيّرت حالته) | تعرض الرسالة وتعيد تحميل بيانات القسم |
| `422` | تحقق من الحقول | تعرض الرسالة وتحط الأخطاء تحت الحقول |
| `5xx` | خطأ خادم | تعرض الرسالة |

## الصلاحيات

الخادم **لازم** يتحقق منها، الواجهة تخفي الأزرار بس.

| الصلاحية | الأدوار | تفتح |
|---|---|---|
| `fin` | owner، manager، finance | العمليات المالية والرصيد الافتتاحي |
| `acct` | owner، manager، finance | السندات والعهد والقيود |
| `pay` | owner، finance | اعتماد طلبات الصرف ورفضها وصرفها، ورؤية كل الطلبات |
| `reqs` | owner، manager، finance، projects، editor | رفع طلب صرف ورؤية طلباته |

## القوائم الثابتة

الخادم يرفض أي قيمة خارجها (`422`).

- **بنود الإيرادات:** تبرعات، اشتراكات الأعضاء، منح ودعم حكومي، شراكات ورعايات، إيرادات أخرى
- **بنود المصروفات:** البرامج والمشاريع، رواتب ومكافآت، إيجار وتشغيل، تسويق وجمع تبرعات، مصروفات إدارية، مصروفات أخرى
- **طرق الدفع:** تحويل بنكي، بطاقة، نقدي، شيك (سندات الصرف والعهد بدون «بطاقة»)
- **مركز التكلفة `cc`:** `""` (عام / إداري)، أو `p:اسم المشروع`، أو `a:بند المصروف`
- **دليل الحسابات:** 1101 الصندوق، 1102 البنك، 1103 العهد، 1104 ذمم مدينة، 2101 ذمم دائنة، 3101 صافي الأصول، 4101–4105 الإيرادات (بترتيب البنود)، 5101–5106 المصروفات (بترتيب البنود)

---

## 1. العمليات المالية المباشرة

```
GET    /orgs/{orgId}/finance/transactions?year=2026     → { items: Transaction[] }   (مرتبة بالتاريخ تصاعدياً)
POST   /orgs/{orgId}/finance/transactions               → 201 Transaction
POST   /orgs/{orgId}/finance/transactions/bulk          → 201 { items: Transaction[] }
DELETE /orgs/{orgId}/finance/transactions/{id}          → 204
```
**الاستيراد الجماعي (`/bulk`):** يُستخدم في «استيراد من Excel».
- **الإرسال:** `{ "items": [TransactionInput, …] }`، والحد الأعلى 5000 عملية.
- **كلها أو ولا وحدة:** إذا فيه أي عملية غلط، ما يُحفظ شي، ويرجع `422`. أخطاء كل عملية بالمفتاح `items.{index}.{field}`، مثلاً:
  ```json
  { "message": "ما تم الاستيراد: العملية رقم 4 فيها خطأ (…)", "errors": { "items.3.amount": "المبلغ يجب أن يكون أكبر من صفر" } }
  ```
- **التكرار:** الواجهة تكشف المكرر قبل الإرسال وتعطي المستخدم خيار تجاهله، فالخادم ما يحتاج يرفضه.
`year` اختياري. الواجهة الحالية تطلب الكل بدونه.

```json
{
  "id": "a1b2", "date": "2026-03-05", "type": "in", "cat": "تبرعات", "amount": 42000,
  "project": "", "campaign": "سلة الخير الشتوية", "donor": "مؤسسة الخير", "method": "تحويل بنكي",
  "ref": "", "note": "تبرعات أفراد", "createdAt": "…", "createdBy": "user-id"
}
```
- **`type`:** `in` إيراد أو `out` مصروف، و`cat` لازم يكون من بنود نفس النوع.
- **`campaign` و`donor`:** للإيرادات فقط، ويُحفظان فاضيين للمصروفات. `donor` اسم المتبرع (اختياري، 120 حرف).
- **ملاحظة:** هذي العمليات المسجلة مباشرة فقط. العمليات اللي تطلع من السندات والعهد تحسبها الواجهة من السندات نفسها، فلا تكررها هنا.

## 2. الرصيد الافتتاحي

```
GET /orgs/{orgId}/finance/opening   → Opening
PUT /orgs/{orgId}/finance/opening   → Opening
```
```json
{ "amount": 150000, "date": "2026-01-01", "bank": "مصرف الراجحي" }
```

## 3. سندات القبض

```
GET    /orgs/{orgId}/finance/receipts         → { items: Receipt[] }   (مرتبة بـ no تصاعدياً)
POST   /orgs/{orgId}/finance/receipts         → 201 Receipt
PUT    /orgs/{orgId}/finance/receipts/{id}    → Receipt
DELETE /orgs/{orgId}/finance/receipts/{id}    → 204
```
**الإرسال:**
```json
{ "date": "2026-03-02", "party": "مؤسسة الخير", "amount": 50000, "cat": "تبرعات",
  "method": "تحويل بنكي", "project": "", "campaign": "", "note": "" }
```
**الرد:** نفس الحقول، ويضيف الخادم `id` و`no` و`by` و`at` و`updatedAt`.

## 4. سندات الصرف

```
GET    /orgs/{orgId}/finance/payments         → { items: Payment[] }
POST   /orgs/{orgId}/finance/payments         → 201 Payment
PUT    /orgs/{orgId}/finance/payments/{id}    → Payment
DELETE /orgs/{orgId}/finance/payments/{id}    → 204
```
**الإرسال:**
```json
{ "date": "2026-03-09", "party": "مؤسسة التموين", "amount": 12000, "cat": "البرامج والمشاريع",
  "method": "تحويل بنكي", "cc": "p:سلة الخير الشهرية", "note": "",
  "disbursementId": "اختياري" }
```
**صرف طلب صرف:** إذا وصل `disbursementId`، الخادم **في نفس العملية (transaction)**:
1. يتأكد إن المستخدم عنده `pay`، وإن الطلب حالته `approved`، وإلا يرجع `409`.
2. يحفظ السند ويضيف له `reqNo` (رقم الطلب) و`disbursementId`.
3. يحدّث الطلب: `status: "paid"`، و`payNo: "ص-{no}"`، ويضيف سطر في `trail`.

بعدها الواجهة تطلب `GET /disbursements/{id}` عشان تحدّث الطلب.

## 5. العهد

```
GET    /orgs/{orgId}/finance/custody                          → { items: Custody[] }
POST   /orgs/{orgId}/finance/custody                          → 201 Custody
PUT    /orgs/{orgId}/finance/custody/{id}                     → Custody
DELETE /orgs/{orgId}/finance/custody/{id}                     → 204
POST   /orgs/{orgId}/finance/custody/{id}/settlements         → 201 Custody   (العهدة كاملة بعد الإضافة)
DELETE /orgs/{orgId}/finance/custody/{id}/settlements/{sid}   → 200 Custody   (العهدة كاملة بعد الحذف)
```
**الإرسال:**
```json
{ "date": "2026-05-01", "party": "فهد الجهني", "amount": 5000, "method": "نقدي", "cc": "", "note": "مشتريات ميدانية" }
```
**الرد:** نفس الحقول، مع `id` و`no` و`settles: []`، ومعلومات الإنشاء.

**التسوية:**
```json
{ "kind": "exp", "date": "2026-05-10", "amount": 400, "cat": "البرامج والمشاريع", "note": "فاتورة",
  "file": { "fileId": "…", "name": "فاتورة.pdf", "url": "https://…" } }
```
- **`kind`:** `exp` مصروف بفاتورة، أو `ret` إعادة المتبقي للصندوق (و`cat` فاضي).
- **المبلغ:** لازم ما يتجاوز المتبقي = `amount − مجموع التسويات`، وإلا `422`.
- **تعديل العهدة:** المبلغ الجديد ما يقل عن مجموع التسويات.

## 6. القيود اليدوية

```
GET    /orgs/{orgId}/finance/journal         → { items: JournalEntry[] }   (اليدوية فقط)
POST   /orgs/{orgId}/finance/journal         → 201 JournalEntry
PUT    /orgs/{orgId}/finance/journal/{id}    → JournalEntry
DELETE /orgs/{orgId}/finance/journal/{id}    → 204
```
```json
{ "date": "2026-06-30", "desc": "إثبات مصروف مستحق",
  "lines": [ { "acc": "5105", "dr": 1000, "cr": 0, "cc": "" },
             { "acc": "2101", "dr": 0, "cr": 1000, "cc": "" } ] }
```
**الخادم يرفض (`422`، والخطأ على حقل `lines`):**
- أقل من سطرين.
- حساب مو موجود في الدليل.
- سطر مدين ودائن مع بعض، أو صفر في الاثنين.
- مجموع المدين ≠ مجموع الدائن.

**القيود المولّدة:** قيود السندات والعهد والرصيد الافتتاحي، وميزان المراجعة، تحسبها الواجهة حالياً من البيانات. (اقتراح للإصدار 2: الخادم يولّدها ويرجعها من `GET /journal?all=1` و`GET /trial-balance`.)

## 7. طلبات الصرف

```
GET  /orgs/{orgId}/finance/disbursements                 → { items: Disbursement[] }   (الأحدث أولاً)
GET  /orgs/{orgId}/finance/disbursements/{id}            → Disbursement
POST /orgs/{orgId}/finance/disbursements                 → 201 Disbursement
POST /orgs/{orgId}/finance/disbursements/{id}/actions    → Disbursement
```
- **من عنده `pay`:** يشوف كل الطلبات.
- **الباقين:** يشوفون طلباتهم بس.

**الإنشاء:**
```json
{ "amount": 3200, "cc": "a:مصروفات إدارية", "cat": "مصروفات إدارية", "purpose": "شراء طابعة", "file": null }
```
**الرد:**
```json
{ "id": "…", "no": 7, "by": "user-id", "at": "…", "updatedAt": "…", "amount": 3200, "cc": "…", "cat": "…",
  "purpose": "…", "file": null, "status": "submitted",
  "trail": [ { "at": "…", "by": "user-id", "a": "اعتمد الطلب", "note": "" } ], "payNo": "ص-3" }
```

**الإجراءات:** `{ "action": "approve" | "return" | "reject" | "resubmit", "note": "" }`

| الإجراء | من حالة | إلى حالة | الصلاحية | الملاحظة |
|---|---|---|---|---|
| `approve` | `submitted` | `approved` | `pay` | اختيارية |
| `return` | `submitted` | `returned` | `pay` | **مطلوبة** |
| `reject` | `submitted` | `rejected` | `pay` | **مطلوبة** |
| `resubmit` | `returned` | `submitted` | صاحب الطلب | اختيارية |
| (الصرف) | `approved` | `paid` | `pay` | عبر `POST /payments` مع `disbursementId` |

- **حالة غير مطابقة:** يرجع `409`.
- **كل إجراء:** يضيف سطر في `trail`، والنص في `a` يكون مثل اللي في الجدول بالخادم التجريبي (اعتمد الطلب، أعاد الطلب للاستكمال، رفض الطلب، أعاد إرسال الطلب).

## 8. المرفقات

```
POST /files     (multipart/form-data، الحقل: file)   → 201 { "id", "name", "type", "size", "url" }
```
- **الأنواع المسموحة:** PDF، PNG، JPEG، WebP، CSV، نص. والحد الأقصى 20 ميجابايت.
- **الرابط `url`:** يفتح الملف لمن له صلاحية (رابط موقّع أو يحتاج توكن).
- **الاستخدام:** الواجهة ترسل المرفق داخل السجلات بهذا الشكل: `{ "fileId", "name", "url" }`.

## سجل التدقيق

الخادم يسجّل كل إنشاء وتعديل وحذف: مين، ومتى، ووش تغيّر. الواجهة في وضع الخادم ما ترسل سجل نشاط.

## التجربة على جهازك

```bash
npm run mock-api          # يشغّل الخادم التجريبي على http://localhost:8787/api
npm run dev               # في نافذة ثانية
```
بعدها في Console المتصفح (F12):
```js
localStorage.setItem("rwaq-api", "http://localhost:8787/api"); location.reload();
```
وللرجوع للوضع المحلي:
```js
localStorage.removeItem("rwaq-api"); location.reload();
```

**خيارات الخادم التجريبي:**

| الخيار | يسوي |
|---|---|
| `DELAY=1500` | يأخر كل رد 1.5 ثانية، عشان تشوف شاشة التحميل |
| `FAIL=/disbursements` | يرجّع خطأ 500 لأي رابط ينتهي بهذا المسار، عشان تشوف شاشة الخطأ |
| `SEED=0` | يبدأ ببيانات فاضية |
| `PORT=9000` | يغيّر المنفذ |

في PowerShell على ويندوز تكتب الخيار قبل الأمر هكذا:
```powershell
$env:DELAY=1500; npm run mock-api
```
وتمسحه بـ `Remove-Item Env:DELAY`.

**الأدوار:** الدور يتحدد بالترويسة `X-Rawaq-Role` (الافتراضي `owner`). في الخادم الحقيقي يُقرأ الدور من التوكن.
