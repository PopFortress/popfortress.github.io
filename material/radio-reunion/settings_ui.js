const settEles = {
    playerVolume: {
        slider: $('.sett__player_volume'),
        label: $('.sett__volume_label'),
    },
    playerPlayrate: {
        slider: $('.sett__player_playrate'),
        label: $('.sett__playrate_label'),
        preservePitchCheck: $('.sett__preserve_pitch_check'),
        options: document.querySelectorAll('.sett__player_playrate__options mdui-menu-item'),
    },
    noSleepCheck: $('.sett__no_sleep_check'),
    titleLyricsCheck: $('.sett__show_title_lyrics'),
    showPlayerFrameSwitch: $('.sett__switch_player_frame'),
    apiSourceSelect: $('.api_source_select'),
    viewCookie: {
        dlgOpenBtn: $('.sett_view_cookie'),
        dlg: $('#menu-drawer__view_cookie'),
        cookieFiled : $('.view_cookie_cookie_field'),
        copyBtn: $('.view_cookie_copy_btn')
    }
};

settEles.playerVolume.slider.onchange = () => {
    settEles.playerVolume.label.innerHTML = `音量 ${settEles.playerVolume.slider.value}`;
    audio.volume = settEles.playerVolume.slider.value / 100;
};

settEles.playerPlayrate.preservePitchCheck.onchange = () => {
    audio.preservesPitch = settEles.playerPlayrate.preservePitchCheck.checked;
};

settEles.playerPlayrate.options.forEach((option) => {
    option.onclick = () => {
        settEles.playerPlayrate.label.innerHTML = settEles.playerPlayrate.slider.value = `倍速 ${option.innerText}x`;
        audio.playbackRate = player.playbackRate = +option.innerText;
    };
});

settEles.noSleepCheck.onchange = () => {
    if (settEles.noSleepCheck.checked) {
        noSleep.enable();
        modifyAppSettings('keepScreenOn', true);
    } else {
        noSleep.disable();
        modifyAppSettings('keepScreenOn', false);
    };
};

if (appSettings.keepScreenOn) {
    settEles.noSleepCheck.checked = true;
    noSleep.enable();
};

settEles.titleLyricsCheck.onchange = () => {
    if (settEles.titleLyricsCheck.checked) {
        modifyAppSettings('showTitleLyrics', true);
    } else {
        modifyAppSettings('showTitleLyrics', false);
        document.title = APP_TITLE;
    };
};

if (appSettings.showTitleLyrics) {
    settEles.titleLyricsCheck.checked = true;
};

settEles.showPlayerFrameSwitch.onchange = () => {
    if (settEles.showPlayerFrameSwitch.checked) {
        modifyAppSettings('showPlayerFrame', true);
        player.showPlayerFrame(true);
    } else {
        player.showPlayerFrame(false);
        modifyAppSettings('showPlayerFrame', false);
    };
};

if (appSettings.showPlayerFrame) {
    settEles.showPlayerFrameSwitch.checked = true;
};

settEles.apiSourceSelect.onchange = (e) => {
    if (e.target.value) {
        switch (e.target.value) {
            case 'one':
                apiServer = 'https://seep.eu.org/https://ncm-api-enhanced.vercel.app';
                break;
            case 'nine':
                apiServer = 'https://seep.eu.org/https://ncm-api-enhanced-nine.vercel.app';
            default:
                break;
        }
    } else {
        e.target.value = 'one';
    }
}

settEles.viewCookie.dlgOpenBtn.onclick = () => {
    menudrawer.open(settEles.viewCookie.dlg);
    settEles.viewCookie.cookieFiled.value = authenticator.cookie;
};

settEles.viewCookie.copyBtn.onclick = () => {
    navigator.clipboard.writeText(authenticator.cookie).then(() => {
        mdui.snackbar({ message: '✅ 复制成功'});
        menudrawer.close(settEles.viewCookie.dlg);
    }).catch((err) => {
        mdui.snackbar({ message: `❌ 复制失败 err:${err}`});
    });
};