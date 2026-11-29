#!/bin/sh
# Automated exit-code-aware static scanner for Hugo Luna's Jules Triad standards:
#   - Sentinel (Security & Strict CSP)
#   - Bolt (Performance & Render Loop)
#   - Palette (UX & Accessibility)
set -eu

TARGET_DIR="${1:-.}"
FAILURES=0

echo "================================================================"
echo " Jules Triad Static Audit (Bolt / Palette / Sentinel)"
echo " Target: $TARGET_DIR"
echo "================================================================"

echo ""
echo "[Sentinel — Security & Strict CSP Checks]"

# 1. Zero executable innerHTML sinks in production JS/TS (ignore // comment lines)
INNER_HTML_HITS=$(grep -rn --include="*.js" --include="*.ts" "innerHTML" "$TARGET_DIR" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents --exclude-dir=tests --exclude-dir=test-results \
  | grep -vE ":[0-9]+:[[:space:]]*(//|\*)" || true)
if [ -n "$INNER_HTML_HITS" ]; then
  echo "  FAIL: innerHTML sink detected:"
  echo "$INNER_HTML_HITS"
  FAILURES=$((FAILURES + 1))
else
  echo "  OK: Zero innerHTML sinks."
fi

# 2. Zero insecure Math.random() calls in production JS/TS (exclude jest.setup.js test polyfill)
RANDOM_HITS=$(grep -rn --include="*.js" --include="*.ts" "Math\.random()" "$TARGET_DIR" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents --exclude-dir=tests --exclude-dir=test-results \
  --exclude="jest.setup.js" \
  | grep -vE ":[0-9]+:[[:space:]]*(//|\*)" || true)
if [ -n "$RANDOM_HITS" ]; then
  echo "  FAIL: Math.random() detected in production code:"
  echo "$RANDOM_HITS"
  FAILURES=$((FAILURES + 1))
else
  echo "  OK: Zero Math.random() calls in production code."
fi

# 3. Zero inline HTML event handlers or inline style attributes
INLINE_EVENT_HITS=$(grep -rnE --include="*.html" "[[:space:]]on(click|load|error|mouseover|mouseout|focus|blur|submit|change|input|keydown|keyup)=" "$TARGET_DIR" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents --exclude-dir=tests --exclude-dir=test-results || true)
if [ -n "$INLINE_EVENT_HITS" ]; then
  echo "  FAIL: Inline HTML event handler attribute detected:"
  echo "$INLINE_EVENT_HITS"
  FAILURES=$((FAILURES + 1))
else
  echo "  OK: Zero inline HTML event attributes."
fi

INLINE_STYLE_HITS=$(grep -rnE --include="*.html" "[[:space:]]style=" "$TARGET_DIR" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents --exclude-dir=tests --exclude-dir=test-results || true)
if [ -n "$INLINE_STYLE_HITS" ]; then
  echo "  FAIL: Inline style=\"...\" attribute detected (violates style-src 'self'):"
  echo "$INLINE_STYLE_HITS"
  FAILURES=$((FAILURES + 1))
else
  echo "  OK: Zero inline style attributes."
fi

# 4. Outbound browser fetch() calls must use AbortController
for f in $(find "$TARGET_DIR" -type f \( -name "*.js" -o -name "*.ts" \) \
  ! -path "*/node_modules/*" ! -path "*/.git/*" ! -path "*/.agents/*" ! -path "*/tests/*" ! -path "*/worker/*"); do
  if grep -qE "(^|[^a-zA-Z0-9_])fetch\(" "$f" && ! grep -q "AbortController" "$f"; then
    echo "  FAIL: $f calls fetch() without AbortController"
    FAILURES=$((FAILURES + 1))
  fi
done
echo "  OK: Browser fetch() calls guarded by AbortController."

echo ""
echo "[Bolt — Performance & Render Loop Checks]"

# 5. Zero blocking external Google Fonts links
GFONTS_HITS=$(grep -rnE --include="*.html" --include="*.css" "fonts\.(googleapis|gstatic)\.com" "$TARGET_DIR" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents --exclude-dir=tests --exclude-dir=test-results || true)
if [ -n "$GFONTS_HITS" ]; then
  echo "  FAIL: External Google Fonts reference detected:"
  echo "$GFONTS_HITS"
  FAILURES=$((FAILURES + 1))
else
  echo "  OK: Zero external Google Fonts links."
fi

# 6. Zero Math.hypot() in hot loops
HYPOT_HITS=$(grep -rn --include="*.js" --include="*.ts" "Math\.hypot(" "$TARGET_DIR" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents --exclude-dir=tests --exclude-dir=test-results || true)
if [ -n "$HYPOT_HITS" ]; then
  echo "  FAIL: Math.hypot() detected:"
  echo "$HYPOT_HITS"
  FAILURES=$((FAILURES + 1))
else
  echo "  OK: Zero Math.hypot() calls."
fi

# 7. External <script src="..."> tags must use defer, async, or type="module"
BLOCKING_SCRIPT_HITS=$(grep -rn --include="*.html" "<script[^>]*src=" "$TARGET_DIR" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents --exclude-dir=tests --exclude-dir=test-results \
  | grep -vE "(defer|async|type=['\"]module['\"])" || true)
if [ -n "$BLOCKING_SCRIPT_HITS" ]; then
  echo "  FAIL: Render-blocking <script src> tag missing defer/async/module:"
  echo "$BLOCKING_SCRIPT_HITS"
  FAILURES=$((FAILURES + 1))
else
  echo "  OK: All external <script> tags use defer, async, or module."
fi

echo ""
echo "[Palette — UX & Accessibility Checks]"

# 8. Global prefers-reduced-motion support
if grep -rq "prefers-reduced-motion" "$TARGET_DIR" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents --exclude-dir=tests --exclude-dir=test-results; then
  echo "  OK: prefers-reduced-motion media query present."
else
  echo "  FAIL: Missing prefers-reduced-motion support."
  FAILURES=$((FAILURES + 1))
fi

echo ""
echo "================================================================"
if [ "$FAILURES" -gt 0 ]; then
  echo " Audit FAILED with $FAILURES violation(s)."
  echo "================================================================"
  exit 1
fi
echo " Audit PASSED (0 violations)."
echo "================================================================"
