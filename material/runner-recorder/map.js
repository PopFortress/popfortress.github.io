// 初始化地图，设置中心点和缩放级别
var map = L.map('map').setView([39.905530, 116.391305], 17); // 示例坐标：北京天安门广场

// 添加 OpenStreetMap 图层
L.tileLayer.chinaProvider('GaoDe.Normal.Map').addTo(map); // 使用高德地图瓦片

// 在JavaScript中添加以下代码
const measureControl = L.control.polylineMeasure({
    position: 'topleft', // 控件位置
    unit: 'kilometres', // 默认单位：公里 (可选 'landmiles', 'nauticalmiles')
    showBearings: true, // 是否显示方位角
    clearMeasurementsOnStop: false, // 停止绘制时是否清除测量结果
    showClearControl: true, // 显示一个清除所有测量的按钮
    clearControlTitle: '清除所有测量', // 自定义按钮提示文字
}).addTo(map);

L.control.locate({
    position: 'topleft', // 控件位置，可改为 'topright' 等
    setView: true,      // 定位成功后自动将地图移动到当前位置
    flyTo: false,        // 使用平滑的飞行动画（可选）
    keepCurrentZoomLevel: false, // 如果为 true，定位后保持当前缩放级别
    locateOptions: {
        enableHighAccuracy: true, // 请求 GPS 高精度定位（移动设备上更准）
        maxZoom: 16,              // 定位后允许的最大缩放级别
    }
}).addTo(map);

L.control.scale({
    metric: true,           // 显示公制 (m/km)
    imperial: false,
}).addTo(map); // 添加比例尺控件

// 假设你的地图实例变量名是 map
map.on("polylinemeasure:change", function (currentLine) {
    // currentLine 对象包含了当前测距线的所有信息
    currentMeasurementDistance = currentLine.distance ? (currentLine.distance / 1000).toFixed(1) : 0;
    console.log("总距离：", currentLine.distance);
    doms.labels.measurementDistance.innerText = `总距离：${currentMeasurementDistance} km`;
});

map.on("polylinemeasure:clear", function () {
    currentMeasurementDistance = 0;
    doms.labels.measurementDistance.innerText = `总距离：0 km`;
});

// map.on('locationfound', function (e) {
//   // 核心：将 WGS84 坐标转换为 GCJ-02
//   const gcjCoord = gcoord.transform([e.latlng.lng, e.latlng.lat], gcoord.WGS84, gcoord.GCJ02);
  
//   // 用转换后的坐标创建 Leaflet 的 LatLng 对象
//   const correctLatLng = L.latLng(gcjCoord[1], gcjCoord[0]);

//   L.marker(correctLatLng).addTo(map)
//     .bindPopup(`你的实际位置，精度为：${e.accuracy} 米`).openPopup();
//   L.circle(correctLatLng, { radius: e.accuracy }).addTo(map);
// });

// 调用纠偏插件，让高德瓦片自动“对齐”到 WGS84 坐标
// L.mapCorrection.enable(map, {
//   // 这里可以根据需要调整纠偏设置，通常留空即可自动处理
// });

// L.marker([39.905530,116.391305]).addTo(map).bindPopup('<p>我是WGS84坐标下，天安门广场国旗所在位置</p>').openPopup();
