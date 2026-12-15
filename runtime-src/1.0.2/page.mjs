// Build-time declarations only. The host validates the signed JSON before rendering.
export const ui = {
  text: text => ({ type: 'text', text }),
  button: (label, action) => ({ type: 'button', label, action }),
  table: source => ({ type: 'table', source }),
}

export function definePage({ features, tabs = [] } = {}) {
  return { template: 'software.versions', ...(features && { features }), tabs }
}
