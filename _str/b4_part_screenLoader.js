/* ==========================================================================
   Screen Loader Part (b4_part_screenLoader.js)
   - ページ全体の画像読み込み（window load）および共通パーツ挿入（B4.include）の
     完了後にローディング画面（._screenLoader_）をフェードアウトして削除します。
   - 戻り値として、フェードアウト開始時に解決（resolve）する Promise を返します。
     他パーツ（スライダー等）に直接依存せず、b4_que.js 側で必要に応じて待機できます。

   [HTML 記述例]
   <div class="_screenLoader_"></div>
   <div class="_screenLoader_" data-loader_fade="300" data-loader_min="600" data-loader_timeout="8000"></div>

   [data-* 属性オプション（すべて省略可）]
   - data-loader_fade    : フェードアウト時間（ミリ秒）。標準: 300
   - data-loader_min     : 最小表示時間（ミリ秒）。標準: 0
                           ※ローカル環境での動作確認時や一瞬のチラつき防止に 500〜800 等を指定可能
   - data-loader_timeout : 外部スクリプト遅延時などに画面が固まらないための最大待機時間（ミリ秒）。標準: 8000

   [関連 CSS 変数（b4_part_screenLoader.css / site.css で上書き可）]
   - --c_loader_bg       : ローディング画面の背景色
   - --img_loader        : 中央に表示する画像の url(...)
   - --w_loader_icon     : 中央画像の幅
   - --h_loader_icon     : 中央画像の高さ
   ========================================================================== */

// 共通の名前空間オブジェクトを準備（すでにあればそれを使う）
window.B4 = window.B4 || {};

window.B4.screenLoader = function (target, options = {}) {
    const loaders = typeof target === 'string'
        ? Array.from(document.querySelectorAll(target))
        : (target instanceof Element ? [target] : Array.from(target || []));

    if (loaders.length === 0) return Promise.resolve();

    const parseNumberAttr = (rawValue, fallback) => {
        if (rawValue === undefined || rawValue === '') return fallback;
        const num = Number(rawValue);
        return Number.isFinite(num) && num >= 0 ? num : fallback;
    };

    const windowLoadPromise = document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => {
            window.addEventListener('load', resolve, { once: true });
        });

    const externalReadyPromise = options.readyPromise instanceof Promise
        ? options.readyPromise.catch(() => {})
        : Promise.resolve();

    const scrollToHashIfPresent = () => {
        const hash = window.location.hash;
        if (!hash || hash === '#') return;

        const id = decodeURIComponent(hash.slice(1));
        const anchorEl = document.getElementById(id);
        if (anchorEl) {
            const top = anchorEl.getBoundingClientRect().top + window.scrollY;
            window.scrollTo(0, top);
        }
    };

    const dismissPromises = loaders.map((el) => {
        // 二重初期化の防止
        if (el.dataset.loaderInitialized === 'true') return Promise.resolve();
        el.dataset.loaderInitialized = 'true';

        const fadeDuration = parseNumberAttr(el.dataset.loader_fade, 300);
        const minDuration = parseNumberAttr(el.dataset.loader_min, 0);
        const timeoutDuration = parseNumberAttr(el.dataset.loader_timeout, 8000);

        return new Promise((resolveDismissStart) => {
            let isDismissed = false;

            const removeElement = () => {
                if (!el.isConnected) return;
                el.remove();
                scrollToHashIfPresent();
            };

            const dismiss = () => {
                if (isDismissed) return;
                isDismissed = true;
                resolveDismissStart();

                if (!el.isConnected) return;

                if (fadeDuration === 0) {
                    el.classList.add('_hiding_');
                    removeElement();
                    return;
                }

                el.style.transition = `opacity ${fadeDuration}ms ease`;
                void el.offsetHeight; // 強制リフロー
                el.classList.add('_hiding_');

                el.addEventListener('transitionend', removeElement, { once: true });
                window.setTimeout(removeElement, fadeDuration + 50);
            };

            const timeoutPromise = new Promise((resolve) => {
                window.setTimeout(resolve, timeoutDuration);
            });

            Promise.race([
                Promise.all([windowLoadPromise, externalReadyPromise]),
                timeoutPromise
            ]).then(() => {
                const elapsed = window.performance ? window.performance.now() : minDuration;
                const remainingMinWait = Math.max(0, minDuration - elapsed);

                if (remainingMinWait > 0) {
                    window.setTimeout(dismiss, remainingMinWait);
                } else {
                    dismiss();
                }
            });

            // ブラウザバック（bfcache 復帰）時にローダーが残らないようにする安全策
            window.addEventListener('pageshow', (event) => {
                if (event.persisted) {
                    if (el.isConnected) {
                        el.remove();
                    }
                    resolveDismissStart();
                }
            });
        });
    });

    return Promise.all(dismissPromises);
};
