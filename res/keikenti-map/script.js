async function embedSVG(filepath, target) {
  const response = await fetch(filepath);
  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
  }

  const textData = await response.text();
  target.innerHTML = textData;
}

function setupPanzoom(elm) {
  panzoom(elm, {
      minZoom: 1,
      maxZoom: 48,
      zoomSpeed: 0.3,
      pinchSpeed: 1,
  });
}

async function applyData(csvPath) {
  // 経県値読み込み
  const response = await fetch(csvPath);
  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
  }
  const textData = await response.text();
  const lines = textData.trim().split(/\n/);

  const codeIndex = 0;
  const valueIndex = 2;

  const valueMap = new Map();
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(',');
    const code = row[codeIndex];
    const value = row[valueIndex];

    valueMap.set(code, value)
  }

  // 画面タップに対応
  let isSingleTouch, touchStartX, touchStartY;

  // タップ開始時の処理
  container.addEventListener('touchstart', (e) => {
    if (e.touches.length == 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isSingleTouch = true;
    } else {
      isSingleTouch = false;
    }
  });

  // 市区町村ごとに処理
  const municipalities = document.getElementById("municipalities").children;
  Array.from(municipalities).forEach(elm => {
    // 色塗り
    const valueToSet = valueMap.get(elm.id);

    elm.setAttribute('fill', 
      valueToSet == 5 ? "#e87afd" : 
      valueToSet == 4 ? "#f56d64" : 
      valueToSet == 3 ? "#faff79" : 
      valueToSet == 2 ? "#bbf59d" : 
      valueToSet == 1 ? "#b7ddfd" : "#fff"
    );

    // マウスオーバー時の処理
    elm.addEventListener('mouseover', () => {
      const name = document.getElementById('muni-name');
      name.textContent = lines.find((line) => line.startsWith(elm.id)).split(",")[1];
    });

    // タップ終了時の処理
    elm.addEventListener('touchend', (e) => {
      const draggedDistance = Math.hypot(e.changedTouches[0].clientX - touchStartX, e.changedTouches[0].clientY - touchStartY);

      if (!isSingleTouch || e.touches.length != 0 || draggedDistance > 5) {
        isSingleTouch = false;
        return;
      }

      const name = document.getElementById('muni-name');
      name.textContent = lines.find((line) => line.startsWith(elm.id)).split(",")[1];

      isSingleTouch = false;
    });
  });

  // マウスリーブ時の処理
  document.getElementById("municipalities").addEventListener('mouseleave', () => {
    const name = document.getElementById('muni-name');
    name.textContent = "";
  });
}

window.addEventListener('DOMContentLoaded', async () => {
  await embedSVG('res/keikenti-map/map.svg', document.getElementById('container'))

  setupPanzoom(document.getElementById('container'))

  await applyData('res/keikenti-map/data.csv');
});
