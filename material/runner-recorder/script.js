mdui.setColorScheme('#03A9F4');

const $ = (query) => mdui.$(query)[0];
let currentMeasurementDistance = 0; // 单位为千米

const doms = {
    labels: {
        weeklyPercentage: $('.percentage'),
        weeklyDistanceTraveled: $('.distance_traveled'),
        weeklyGoal: $('.goal'),
        totalMileageNum: $('.total-mileage-num'),
        sportsFieldLapsNum: $('.sports-field-laps-num'),
        weeklyCircularProgress: $('.weekly_circular_progress'),

        measurementDistance: $('.map_distance'),
    },
    actions: {
        newRecordBtn: $('.new_record_btn'),
        newPlanBtn : $('.new_plan_btn'),
        openMapBtn: $('.open_map_btn'),
        confirmMeasurementBtn: $('.confirm_measurement_btn'),
        closeMapBtn : $('.close_map_btn'),
    },
    overlay: $('.loading-overlay'),
};
let goal = +localStorage.runrc_goal;
let distanceTraveled = +localStorage.runrc_distanceTraveled;
let totalMileageNum = +localStorage.runrc_totalMileageNum;
doms.overlay.showModal();

function updateLabels() {
    doms.labels.weeklyGoal.innerText = goal ? `/ ${goal} km` : '/ 0 km';
    doms.labels.weeklyDistanceTraveled.innerText = distanceTraveled || 0;
    doms.labels.weeklyPercentage.innerText = goal && distanceTraveled ? `${Math.round(distanceTraveled / goal * 100)}%` : '0%';
    doms.labels.totalMileageNum.innerText = totalMileageNum || 0;
    doms.labels.sportsFieldLapsNum.innerText = totalMileageNum ? (totalMileageNum / 0.4).toFixed(1) : 0;

    doms.labels.weeklyCircularProgress.value = goal && distanceTraveled ? distanceTraveled / goal : 0;

    if (goal && +distanceTraveled > 0) {
        doms.labels.weeklyPercentage.style.color = 'rgb(var(--mdui-color-primary))';
    } else {
        doms.labels.weeklyPercentage.style.color = 'inherit';
    };

    if (goal && +distanceTraveled >= +goal) {
        doms.labels.weeklyPercentage.innerHTML = '<mdui-icon name="done"></mdui-icon>';
    };
};

updateLabels();


mdui.loadLocale((locale) => import(`https://unpkg.com/mdui@2/locales/${locale}.js`));
mdui.setLocale('zh-cn');

doms.actions.newPlanBtn.onclick = () => {
    mdui.prompt({
        headline: '新训练计划',
        description: '请输入目标里程',
        icon: 'add',
        closeOnEsc: true,
        closeOnOverlayClick: true,
        textFieldOptions: {
            defaultValue: goal || 5,
            value: goal || 5,
            suffix: 'km'
        },
        onConfirm: (value) => {
            if (+value) {
                goal = localStorage.runrc_goal = value;
                distanceTraveled = localStorage.runrc_distanceTraveled = 0;
                updateLabels();
            } else {
                return false;
            };
        },
    });
};

doms.actions.newRecordBtn.onclick = () => {
    mdui.prompt({
        headline: '新训练记录',
        description: '请输入本次训练里程',
        icon: 'directions_run--outlined',
        closeOnEsc: true,
        closeOnOverlayClick: true,
        textFieldOptions: {
            suffix: 'km',
        },
        onConfirm: (value) => {
            if (+value) {
                distanceTraveled = localStorage.runrc_distanceTraveled = ((+distanceTraveled || 0) + (+value)).toFixed(1);
                totalMileageNum = localStorage.runrc_totalMileageNum = ((+totalMileageNum || 0) + (+value)).toFixed(1);
                updateLabels();
            } else {
                return false;
            };
        },
    });
};

doms.actions.openMapBtn.onclick = () => {
    $('.app-frame#home').style.display = 'none';
    $('.app-frame#map-measurement').style.display = 'block';
}

doms.actions.closeMapBtn.onclick = () => {
    $('.app-frame#home').style.display = 'block';
    $('.app-frame#map-measurement').style.display = 'none';
};

document.addEventListener("DOMContentLoaded", () => {
    doms.overlay.close();
    $('.app-frame#home').style.display = 'block';
    $('.app-frame#map-measurement').style.display = 'none';
});

doms.actions.confirmMeasurementBtn.onclick = () => {
    if (currentMeasurementDistance > 0) {
        $('.app-frame#home').style.display = 'block';
        $('.app-frame#map-measurement').style.display = 'none';
        distanceTraveled = localStorage.runrc_distanceTraveled = ((+distanceTraveled || 0) + (+currentMeasurementDistance)).toFixed(1);
        totalMileageNum = localStorage.runrc_totalMileageNum = ((+totalMileageNum || 0) + (+currentMeasurementDistance)).toFixed(1);
        setTimeout(() => {
            updateLabels();
        }, 300);
        measureControl._clearMeasureControl.click();
    };
};