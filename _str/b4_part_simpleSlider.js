// 共通の名前空間オブジェクトを準備（すでにあればそれを使う）
window.B4 = window.B4 || {};

window.B4.simpleSlider = function (target, options = {}) {
    const wrappers = typeof target === 'string'
        ? document.querySelectorAll(target)
        : (target instanceof Element ? [target] : Array.from(target || []));

    const autoStart = options.autoStart !== false;
    const instances = [];

    wrappers.forEach((wrapper) => {
        // 二重初期化の防止
        if (wrapper.dataset.sliderInitialized === 'true') return;

        const pages = Array.from(wrapper.children);
        const total = pages.length;

        if (total < 3) {
            alert('スライドショーを停止します。このスライドショーには3枚以上の画像が必要です。');
            return;
        }

        wrapper.dataset.sliderInitialized = 'true';

        const delayOrg = Number(wrapper.dataset.slider_delay) || 5000;
        const delayFirst = Number(wrapper.dataset.slider_delay_first) || delayOrg;

        let nextIndex = 1;
        let timerLoop = null;
        let isRunning = false;

        // --- 初期化処理（1枚目を表示状態にセット） ---
        if (!autoStart) {
            wrapper.classList.add('_paused_');
        }

        pages.forEach((page) => {
            page.style.transition = 'none';
            page.classList.add('_waiting_');
        });

        pages[0].classList.remove('_waiting_');
        pages[0].classList.add('_current_', '_at1st_');

        pages[nextIndex].classList.remove('_waiting_');
        pages[nextIndex].classList.add('_next_');

        void wrapper.offsetHeight; // 強制リフロー

        pages.forEach((page) => {
            page.style.transition = '';
        });

        // --- ループ処理 ---
        const loop = () => {
            if (!isRunning) return;

            const currentEl = pages.find((page) => page.classList.contains('_current_'));
            let delay = delayOrg;

            if (currentEl && currentEl.classList.contains('_at1st_')) {
                delay = delayFirst;
                currentEl.classList.remove('_at1st_');
            }

            timerLoop = window.setTimeout(() => {
                const activeEl = pages.find((page) => page.classList.contains('_current_'));
                if (activeEl) {
                    activeEl.classList.remove('_current_');
                    activeEl.classList.add('_waiting_');
                }

                pages[nextIndex].classList.remove('_next_');
                pages[nextIndex].classList.add('_current_');

                nextIndex = (nextIndex + 1) % total;
                pages[nextIndex].classList.remove('_waiting_');
                pages[nextIndex].classList.add('_next_');

                loop();
            }, delay);
        };

        const start = () => {
            if (isRunning) return;
            isRunning = true;
            wrapper.classList.remove('_paused_');
            loop();
        };

        const stop = () => {
            isRunning = false;
            wrapper.classList.add('_paused_');
            clearTimeout(timerLoop);
        };

        if (autoStart) {
            start();
        }
        instances.push({ element: wrapper, start, stop });
    });

    return instances;
};
