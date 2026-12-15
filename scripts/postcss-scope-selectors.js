/**
 * Scopes compiled widget CSS to its root container.
 *
 * Handles ordinary, document/theme, and escaped Tailwind selectors while
 * preserving nesting and leaving keyframes, custom properties, and fonts
 * global. The transform is idempotent.
 *
 * Pass the root wrapped in `:where()` to scope at zero specificity, for a
 * widget whose embedded third-party styles must keep outranking the reset.
 *
 * @param {string} rootSelector the widget root, e.g. `.my-widget` or `:where(.my-widget)`
 * @returns {import('postcss').Plugin}
 */
const scopeSelectors = (rootSelector) => {
  const DOC_ROOT = /^(html|body|:root|:host)([^\s>+~]*)/;
  // Apollo Wind theme classes may sit on a host ancestor or on an element
  // inside the widget (where a `theme` prop applies them), so both match.
  const THEME_HEAD =
    /^(\.(?:light-hc|dark-hc|future-dark|future-light|light|dark|wireframe)(?![\w-])[^\s>+~]*)/;
  const NESTING_AMPERSAND = /(?:^|[^\\])&/;

  const isScopable = (rule) => {
    for (let node = rule.parent; node; node = node.parent) {
      // Nested rules inherit their scoped parent; keyframe children are offsets.
      if (node.type === "rule") return false;
      if (node.type === "atrule" && /^(-\w+-)?keyframes$/i.test(node.name)) {
        return false;
      }
    }
    return true;
  };

  // The widget's own rules name the root as a bare class even when the scope is `:where(...)`.
  const bareRoot = rootSelector.replace(/^:where\((.+)\)$/, "$1");

  const scopeSelector = (selector) => {
    const trimmed = selector.trim();
    if (NESTING_AMPERSAND.test(trimmed)) return selector;
    if (trimmed.includes(bareRoot)) return selector;

    const docRoot = DOC_ROOT.exec(trimmed);
    if (docRoot) {
      const [head, , qualifiers] = docRoot;
      const rest = trimmed.slice(head.length);
      if (!qualifiers && !rest) return rootSelector;
      return `${head} ${rootSelector}${rest}`;
    }

    const themeHead = THEME_HEAD.exec(trimmed);
    if (themeHead) {
      const head = themeHead[1];
      const rest = trimmed.slice(head.length);
      return [`${head} ${rootSelector}${rest}`, `${rootSelector} ${trimmed}`];
    }

    return `${rootSelector} ${trimmed}`;
  };

  return {
    postcssPlugin: "postcss-scope-selectors",
    // Run after Tailwind and layer flattening have produced final selectors.
    OnceExit(root) {
      root.walkRules((rule) => {
        if (!isScopable(rule)) return;
        rule.selectors = rule.selectors.flatMap(scopeSelector);
      });
    },
  };
};

scopeSelectors.postcss = true;

export default scopeSelectors;
