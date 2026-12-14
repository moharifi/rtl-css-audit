# RTL CSS Audit

فاحص لأنماط CSS يحدد المواضع التي قد تحتاج تعديلًا عند دعم العربية. يعرض رقم السطر والعمود والبديل المنطقي، ويترك التعديل لك. يفترض أن التصميم الأصلي أفقي ومن اليسار لليمين. راجع كل اقتراح بصريًا، فقد يكون تثبيت العنصر في جهة معينة مقصودًا.

Find layout declarations that deserve review when adding right-to-left support to an existing LTR interface. Uses PostCSS to parse CSS, including nested rules. Read-only, with no browser or server required.

## التشغيل · Quick start

Use Node.js 20+ from the repository root.

```sh
git clone https://github.com/moharifi/rtl-css-audit.git
cd rtl-css-audit
npm ci --ignore-scripts
node cli.js examples/physical.css
node cli.js --json examples/logical.css
npm test
```

The first check returns 1 with these findings. The second returns 0 with an empty array.

```text
"examples/physical.css":2:3  margin-left → margin-inline-start
"examples/physical.css":3:3  border-right → border-inline-end
"examples/physical.css":4:3  text-align: left → text-align: start
```

Pass one or more CSS paths. Exit codes are 0 for clean, 1 for review and 2 for a parser, file or usage error. Locations are one-based.

## Intentional placement

Use this comment immediately before a declaration that should stay physical.

```css
.map-pin {
  /* rtl-audit-ignore-next */
  left: 20%;
}
```

## Library

```js
import { audit } from './index.js';
const issues = audit('.item { padding-right: 4px }');
console.log(issues[0].suggestion); // padding-inline-end
```

Checks explicit left and right offsets, spacing, scroll spacing, borders and corner radii, plus literal values of text alignment, float and clear. Shorthands, transforms, background positions, CSS-in-JS and computed layout are outside scope. Existing direction selectors and fallback declarations can also be flagged. Test your changes in both directions before merging.

Contributions in Arabic or English are welcome. Include a minimal CSS sample and a test. [MIT](LICENSE).
