// 共通の名前空間オブジェクトを準備（すでにあればそれを使う）
window.B4 = window.B4 || {};

window.B4.include = async function (target) {
    const elements = typeof target === 'string'
        ? Array.from(document.querySelectorAll(target))
        : (target instanceof Element ? [target] : Array.from(target || []));

    // 同一ファイルへの重複フェッチを防ぐキャッシュ
    const fetchCache = new Map();

    const loadDocument = (url) => {
        if (!fetchCache.has(url)) {
            const promise = fetch(url)
                .then((res) => {
                    if (!res.ok) {
                        throw new Error(`Failed to fetch ${url}: ${res.status}`);
                    }
                    return res.text();
                })
                .then((html) => {
                    const parser = new DOMParser();
                    return parser.parseFromString(html, 'text/html');
                });
            fetchCache.set(url, promise);
        }
        return fetchCache.get(url);
    };

    const tasks = elements.map(async (el) => {
        // 二重読み込みの防止
        if (el.dataset.includeLoaded === 'true') return;

        const rawSrc = el.dataset.include_src;
        if (!rawSrc) return;

        // "path/to/file.html#selector" 形式と data-include_target の両方に対応
        const hashIndex = rawSrc.indexOf('#');
        const url = hashIndex >= 0 ? rawSrc.slice(0, hashIndex) : rawSrc;
        const selector = el.dataset.include_target || (hashIndex >= 0 ? rawSrc.slice(hashIndex) : '');

        try {
            const doc = await loadDocument(url);
            if (selector) {
                const sourceEl = doc.querySelector(selector);
                if (!sourceEl) {
                    console.warn(`[B4.include] Selector "${selector}" not found in ${url}`);
                    return;
                }
                el.innerHTML = sourceEl.innerHTML;
            } else {
                el.innerHTML = doc.body.innerHTML;
            }
            el.dataset.includeLoaded = 'true';
        } catch (err) {
            console.error(`[B4.include] Error loading ${rawSrc}:`, err);
        }
    });

    await Promise.all(tasks);
};
