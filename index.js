import postcss from 'postcss';

// Suggestions assume a horizontal, LTR source. Physical placement can be intentional.
const properties = new Map();
for (const [side, logical] of [['left', 'start'], ['right', 'end']]) {
  properties.set(side, 'inset-inline-' + logical);
  for (const prefix of ['margin', 'padding', 'scroll-margin', 'scroll-padding']) {
    properties.set(prefix + '-' + side, prefix + '-inline-' + logical);
  }
  for (const suffix of ['', '-width', '-color', '-style']) {
    properties.set('border-' + side + suffix, 'border-inline-' + logical + suffix);
  }
  for (const [edge, block] of [['top', 'start'], ['bottom', 'end']]) {
    properties.set('border-' + edge + '-' + side + '-radius', 'border-' + block + '-' + logical + '-radius');
  }
}

export function audit(css) {
  const findings = [];
  const root = postcss.parse(css);
  root.walkDecls(decl => {
    const previous = decl.prev();
    if (previous?.type === 'comment' && previous.text.trim() === 'rtl-audit-ignore-next') return;
    const prop = decl.prop.toLowerCase();
    const value = decl.value.trim().toLowerCase();
    let from = prop;
    let suggestion = properties.get(prop);
    if (['text-align', 'text-align-last', 'float', 'clear'].includes(prop) && /^(left|right)$/.test(value)) {
      const side = value === 'left' ? 'start' : 'end';
      from += ': ' + value;
      suggestion = prop + ': ' + (prop.startsWith('text-') ? side : 'inline-' + side);
    }
    if (suggestion) {
      const {line, column} = decl.source.start;
      findings.push({line, column, from, suggestion});
    }
  });
  return findings;
}
