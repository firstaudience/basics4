const basicUIInit = () => {
    // パーツ関数が読み込まれているか確認してから実行（対象要素があるページだけ動作）
    if (window.B4 && typeof window.B4.simpleSlider === 'function') {
        const sliderElements = document.querySelectorAll('._simpleSlider_');
        if (sliderElements.length > 0) {
            window.B4.simpleSlider(sliderElements);
        }
    }

    // 他の b4_part_〇〇.js の初期化もここに並べていけます
};

// DOM構築完了イベントで発火（外部HTMLパーツの読み込み完了後にも再初期化）
document.addEventListener('DOMContentLoaded', async () => {
    basicUIInit();

    let includePromise = Promise.resolve();
    if (window.B4 && typeof window.B4.include === 'function') {
        const includeElements = document.querySelectorAll('._include_');
        if (includeElements.length > 0) {
            includePromise = window.B4.include(includeElements);
        }
    }

    if (window.B4 && typeof window.B4.screenLoader === 'function') {
        const loaderElements = document.querySelectorAll('._screenLoader_');
        if (loaderElements.length > 0) {
            window.B4.screenLoader(loaderElements, { readyPromise: includePromise });
        }
    }

    await includePromise;
    basicUIInit();
});
