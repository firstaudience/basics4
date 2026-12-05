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

// DOM構築完了イベントで発火（非同期パーツ読み込み後に呼ぶ場合はそちらから basicUIInit() を実行）
document.addEventListener('DOMContentLoaded', () => {
    basicUIInit();
});