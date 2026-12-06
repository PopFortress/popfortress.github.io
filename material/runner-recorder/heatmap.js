/**
 * 训练热力图
 * 以日历（周 × 星期）的形式展示每日训练里程，鼠标悬停 / 触摸时用 mdui-tooltip 查看当天里程。
 * 数据存放在 localStorage.runrc_dailyLog 中，格式：{ '2025-06-01': 5.2, ... }（单位 km）
 */
(function () {
    'use strict';

    const LOG_KEY = 'runrc_dailyLog';
    const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

    // 与 style.css 中 --heat-cell / --heat-gap / --heat-label-w 保持一致
    const CELL = 12;
    const GAP = 3;
    const LABEL_W = 16;

    const MIN_WEEKS = 10;
    const MAX_WEEKS = 53;
    const DEFAULT_WEEKS = 26;

    // 色阶参照下限（km）：当天最大值不足该数值时，用它作为最深一级的标准
    const MIN_DENOMINATOR = 5;

    const pad2 = (n) => String(n).padStart(2, '0');
    const dateKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

    function addDays(date, days) {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    }

    /** 该日期所在周的周一 */
    function mondayOf(date) {
        const d = startOfDay(date);
        d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
        return d;
    }

    function loadLog() {
        try {
            const log = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
            return log && typeof log === 'object' && !Array.isArray(log) ? log : {};
        } catch (e) {
            return {};
        }
    }

    function saveLog(log) {
        try {
            localStorage.setItem(LOG_KEY, JSON.stringify(log));
        } catch (e) {
            /* 隐私模式下可能写入失败，忽略即可 */
        }
    }

    /** 记录一次训练里程（单位 km），累加到当天 */
    function record(km) {
        const n = Number(km);
        if (!(n > 0)) return;

        const log = loadLog();
        const key = dateKey(new Date());
        log[key] = Number(((+log[key] || 0) + n).toFixed(1));
        saveLog(log);
        render();
    }

    const formatKm = (km) => (Math.round(km * 10) / 10).toFixed(1);

    /** 把里程换算成 1~4 档色阶 */
    function levelOf(km, denominator) {
        if (!(km > 0)) return 0;
        const ratio = km / denominator;
        if (ratio <= 0.25) return 1;
        if (ratio <= 0.5) return 2;
        if (ratio <= 0.75) return 3;
        return 4;
    }

    const refs = {};

    function collectRefs() {
        if (refs.ready) return true;
        refs.scroll = document.getElementById('heatmap-scroll');
        refs.months = document.getElementById('heatmap-months');
        refs.grid = document.getElementById('heatmap-grid');
        refs.range = document.getElementById('heatmap-range');
        refs.days = document.getElementById('heatmap-days');
        refs.distance = document.getElementById('heatmap-distance');
        refs.empty = document.getElementById('heatmap-empty');
        refs.ready = !!(refs.scroll && refs.grid && refs.months);
        return refs.ready;
    }

    /** 根据可用宽度决定显示多少周，尽量填满一行 */
    function calcWeeks(width) {
        if (!(width > 0)) return DEFAULT_WEEKS;
        const usable = width - LABEL_W - GAP;
        const weeks = Math.floor((usable + GAP) / (CELL + GAP));
        return Math.min(MAX_WEEKS, Math.max(MIN_WEEKS, weeks));
    }

    function tooltipText(date, km) {
        const dow = WEEKDAYS[(date.getDay() + 6) % 7];
        const day = `${date.getMonth() + 1}月${date.getDate()}日 ${dow}`;
        return km > 0 ? `${day} · ${formatKm(km)} km` : `${day} · 未记录`;
    }

    function render() {
        if (!collectRefs()) return;

        const log = loadLog();
        const weeks = calcWeeks(refs.scroll.clientWidth);
        const today = startOfDay(new Date());
        // 最后一列对齐到本周，往前推 weeks 列
        const start = mondayOf(addDays(today, -(weeks - 1) * 7));

        const days = [];
        let maxKm = 0;
        let sumKm = 0;
        let activeDays = 0;

        for (let col = 0; col < weeks; col++) {
            for (let row = 0; row < 7; row++) {
                const date = addDays(start, col * 7 + row);
                const future = date.getTime() > today.getTime();
                const km = future ? 0 : Number(log[dateKey(date)]) || 0;

                if (km > 0) {
                    activeDays += 1;
                    sumKm += km;
                    if (km > maxKm) maxKm = km;
                }

                days.push({ date, km, future });
            }
        }

        const denominator = Math.max(maxKm, MIN_DENOMINATOR);

        // 月份标签：标在包含「1 号」的那一列上方
        const monthFrag = document.createDocumentFragment();
        let lastLabeledMonth = -1;
        for (let col = 0; col < weeks; col++) {
            const label = document.createElement('span');
            let month = -1;
            for (let row = 0; row < 7; row++) {
                const date = days[col * 7 + row].date;
                if (date.getDate() === 1) {
                    month = date.getMonth();
                    break;
                }
            }
            // 第一列如果本列没有 1 号，就用该列首日的月份，避免开头空着
            if (month === -1 && col === 0) month = days[0].date.getMonth();

            if (month !== -1 && month !== lastLabeledMonth) {
                lastLabeledMonth = month;
                label.textContent = `${month + 1}月`;
            }
            monthFrag.appendChild(label);
        }

        // 日期格子
        const cellFrag = document.createDocumentFragment();
        days.forEach(({ date, km, future }) => {
            const cell = document.createElement('div');
            const level = levelOf(km, denominator);
            cell.className = `heatmap-cell${level ? ` lv${level}` : ''}${future ? ' is-future' : ''}`;

            if (future) {
                // 本周尚未到来的日子：占位，不显示提示
                cellFrag.appendChild(cell);
                return;
            }

            const tooltip = document.createElement('mdui-tooltip');
            tooltip.setAttribute('trigger', 'hover focus click');
            tooltip.setAttribute('open-delay', '0');
            tooltip.setAttribute('close-delay', '60');
            tooltip.setAttribute('content', tooltipText(date, km));
            tooltip.appendChild(cell);
            cellFrag.appendChild(tooltip);
        });

        refs.months.replaceChildren(monthFrag);
        refs.grid.replaceChildren(cellFrag);

        refs.range.textContent = `近 ${weeks} 周`;
        refs.days.textContent = activeDays;
        refs.distance.textContent = sumKm > 0 ? formatKm(sumKm) : '0';

        if (refs.empty) {
            refs.empty.hidden = Object.keys(log).length > 0;
        }

        refs.weeks = weeks;

        // 默认滚动到最近的一列
        requestAnimationFrame(() => {
            refs.scroll.scrollLeft = refs.scroll.scrollWidth;
        });
    }

    let resizeTimer = null;

    function onResize() {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
            if (!collectRefs()) return;
            if (calcWeeks(refs.scroll.clientWidth) !== refs.weeks) render();
        }, 150);
    }

    function init() {
        if (!collectRefs()) return;

        // 等容器拥有实际宽度后再渲染（#home 初始为 display:none）
        let tries = 0;
        (function attempt() {
            if (refs.scroll.clientWidth > 0 || tries++ > 40) {
                render();
            } else {
                requestAnimationFrame(attempt);
            }
        })();

        window.addEventListener('resize', onResize);
        // 字体等资源加载完成后宽度可能有变化，再对齐一次
        window.addEventListener('load', () => {
            if (refs.weeks !== calcWeeks(refs.scroll.clientWidth)) render();
        });
    }

    window.RunningHeatmap = { record, render };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
