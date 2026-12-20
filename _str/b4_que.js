// タブレット（iPad / Androidタブレット）では PC レイアウト（--w_desktop_maxw）のまま縮小フィット表示する（ピンチズーム可）
const applyTabletViewport = () => {
    const ua = navigator.userAgent || '';
    const isIPad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const isAndroidTablet = /Android/i.test(ua) && !/Mobile/i.test(ua);

    if (!isIPad && !isAndroidTablet) return;

    const viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) return;

    const rawMaxWidth = getComputedStyle(document.documentElement)
        .getPropertyValue('--w_desktop_maxw')
        .trim();
    const targetWidth = Number.parseInt(rawMaxWidth, 10) || 1200;

    viewportMeta.setAttribute('content', `width=${targetWidth}`);
};

applyTabletViewport();

// SPメニュー内のリンクをクリックしたらハンバーガーメニュー（#_gmenu_on_）を閉じる
const initGmenuAutoClose = () => {
    document.addEventListener('click', (e) => {
        if (!(e.target instanceof Element)) return;
        if (!e.target.closest('.gmenu a[href]')) return;

        const gmenuToggle = document.getElementById('_gmenu_on_');
        if (gmenuToggle && gmenuToggle.checked) {
            gmenuToggle.checked = false;
        }
    });
};

initGmenuAutoClose();

const deferredTasks = [];

const basicUIInit = (options = {}) => {
    const deferStart = Boolean(options.deferStart);

    // パーツ関数が読み込まれているか確認してから実行（対象要素があるページだけ動作）
    if (window.B4 && typeof window.B4.simpleSlider === 'function') {
        const sliderElements = document.querySelectorAll('._simpleSlider_');
        if (sliderElements.length > 0) {
            const instances = window.B4.simpleSlider(sliderElements, {
                autoStart: !deferStart
            });
            if (deferStart && Array.isArray(instances)) {
                instances.forEach((instance) => {
                    deferredTasks.push(() => instance.start());
                });
            }
        }
    }

    // 他の b4_part_〇〇.js の初期化もここに並べていけます
};

// DOM構築完了イベントで発火（外部HTMLパーツの読み込み完了後にも再初期化）
document.addEventListener('DOMContentLoaded', async () => {
    const loaderElements = (window.B4 && typeof window.B4.screenLoader === 'function')
        ? document.querySelectorAll('._screenLoader_')
        : [];
    const hasLoader = loaderElements.length > 0;

    basicUIInit({ deferStart: hasLoader });

    let includePromise = Promise.resolve();
    if (window.B4 && typeof window.B4.include === 'function') {
        const includeElements = document.querySelectorAll('._include_');
        if (includeElements.length > 0) {
            includePromise = window.B4.include(includeElements);
        }
    }

    const loaderReadyPromise = hasLoader
        ? window.B4.screenLoader(loaderElements, { readyPromise: includePromise })
        : Promise.resolve();

    await includePromise;
    basicUIInit({ deferStart: hasLoader });

        if (hasLoader) {
            await loaderReadyPromise;
            while (deferredTasks.length > 0) {
                const startTask = deferredTasks.shift();
                startTask();
            }
        }

        document.body.classList.add('_ready_');
    });
