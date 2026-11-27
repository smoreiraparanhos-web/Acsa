/**
 * ACSA — Sacola de compras
 * ---------------------------------------------------------------
 * Estado da sacola persistido no localStorage e montagem da
 * solicitação de pedido enviada pelo WhatsApp.
 * Não há pagamento: a finalização é uma solicitação de pedido.
 */
window.ACSA = window.ACSA || {};

(function (ACSA) {
  'use strict';

  const { config, catalog } = ACSA;
  const KEY = config.commerce.cartStorageKey;
  const MAX = config.commerce.maxQuantityPerItem;
  const listeners = new Set();

  const lineKey = (slug, variant) => slug + '|' + (variant || '');
  const clampQty = (n) => Math.min(MAX, Math.max(1, Math.floor(Number(n)) || 1));

  function read() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((l) => l && catalog.getProduct(l.slug))
        .map((l) => ({ slug: l.slug, variant: l.variant || '', qty: clampQty(l.qty) }));
    } catch (e) {
      return [];
    }
  }

  let lines = read();

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch (e) {
      /* armazenamento indisponível (modo privado): a sacola segue funcionando na sessão */
    }
  }

  function commit(event) {
    persist();
    listeners.forEach((fn) => fn(event));
  }

  const cart = {
    MAX,

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    /** Linhas com o produto completo e o total da linha. */
    items() {
      return lines.map((l) => {
        const product = catalog.getProduct(l.slug);
        const priced = catalog.hasPrice(product);
        return {
          key: lineKey(l.slug, l.variant),
          product,
          variant: l.variant,
          qty: l.qty,
          lineTotal: priced ? product.price * l.qty : null,
        };
      });
    },

    count: () => lines.reduce((sum, l) => sum + l.qty, 0),

    /**
     * value: soma dos itens com preço cadastrado.
     * pending: quantidade de linhas sem preço (valor a confirmar no atendimento).
     */
    totals() {
      return this.items().reduce(
        (acc, item) => {
          if (item.lineTotal === null) acc.pending += 1;
          else acc.value += item.lineTotal;
          return acc;
        },
        { value: 0, pending: 0 }
      );
    },

    add(slug, variant, qty) {
      const product = catalog.getProduct(slug);
      if (!product) return null;
      if (product.variants && !product.variants.options.includes(variant)) {
        throw new Error('Variante inválida para ' + slug);
      }
      const key = lineKey(slug, variant);
      const existing = lines.find((l) => lineKey(l.slug, l.variant) === key);
      if (existing) existing.qty = clampQty(existing.qty + (qty || 1));
      else lines.push({ slug, variant: variant || '', qty: clampQty(qty || 1) });
      commit({ type: 'add', key, product });
      return key;
    },

    setQty(key, qty) {
      const line = lines.find((l) => lineKey(l.slug, l.variant) === key);
      if (!line) return;
      line.qty = clampQty(qty);
      commit({ type: 'update', key });
    },

    remove(key) {
      lines = lines.filter((l) => lineKey(l.slug, l.variant) !== key);
      commit({ type: 'remove', key });
    },

    /** Relê o localStorage (ex.: alteração feita em outra aba). */
    reload() {
      lines = read();
      commit({ type: 'reload' });
    },

    clear() {
      lines = [];
      commit({ type: 'clear' });
    },

    /* ---------- Solicitação de pedido ---------- */

    subtotalText() {
      const { value, pending } = this.totals();
      const label = config.commerce.priceOnRequestLabel.toLowerCase();
      if (!lines.length) return catalog.formatMoney(0);
      if (pending === lines.length) return 'A confirmar no atendimento';
      if (pending) return catalog.formatMoney(value) + ' + itens com ' + label;
      return catalog.formatMoney(value);
    },

    buildMessage({ name = '', notes = '' } = {}) {
      const rows = this.items().map((item, i) => {
        const p = item.product;
        const parts = [`${i + 1}. ${p.name}`];
        if (item.variant) parts.push(`${p.variants.name}: ${item.variant}`);
        parts.push(`Quantidade: ${item.qty}`);
        parts.push(
          item.lineTotal === null ? `Valor: ${config.commerce.priceOnRequestLabel}` : `Valor: ${catalog.formatMoney(item.lineTotal)}`
        );
        return parts.join('\n   ');
      });

      return [
        `Olá! Gostaria de fazer uma solicitação de pedido na ${config.brand.name}.`,
        name.trim() ? `Meu nome é ${name.trim()}.` : '',
        '',
        'Itens:',
        rows.join('\n\n'),
        '',
        `Subtotal: ${this.subtotalText()}`,
        notes.trim() ? `\nObservações: ${notes.trim()}` : '',
        '',
        'Aguardo a confirmação de disponibilidade, valores e entrega.',
      ]
        .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
        .join('\n')
        .trim();
    },

    whatsappUrl(message) {
      const number = String(config.contact.whatsappNumber || '').replace(/\D/g, '');
      if (!number) return '';
      return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    },
  };

  ACSA.cart = cart;
})(window.ACSA);
